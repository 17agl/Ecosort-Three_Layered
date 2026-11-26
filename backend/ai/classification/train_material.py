"""
EcoSort AI - Dedicated Material Classifier Training (MobileNetV3-Large)
=======================================================================
Trains an ImageNet-pretrained MobileNetV3-Large on our combined 5-dataset
material corpus (`datasets/processed/ecosort_material_cls`):
  - TrashNet + Keremberke crops + TACO crops + Omasteam + GIZ E-Waste crops

Outputs:
  models/material_classifier/best_material.pt
"""

import time
from collections import Counter
from pathlib import Path

import torch
import torch.nn as nn
from torch.utils.data import DataLoader
from torchvision import datasets, models, transforms

PROJECT_ROOT = Path(__file__).resolve().parents[2]
DATA_DIR = PROJECT_ROOT / "datasets" / "processed" / "ecosort_material_cls"
OUT_DIR = PROJECT_ROOT / "models" / "material_classifier"
OUT_PATH = OUT_DIR / "best_material.pt"

EPOCHS = 10
BATCH_SIZE = 64
IMG_SIZE = 224
LR_HEAD = 2e-3
LR_FT = 5e-4
FREEZE_EPOCHS = 1


def main():
    print("=" * 64)
    print("EcoSort AI - Training Material Classifier (MobileNetV3-Large)")
    print("=" * 64)

    if not (DATA_DIR / "train").exists():
        raise FileNotFoundError(f"Dataset not found: {DATA_DIR}")

    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"Device: {device} | Threads: {torch.get_num_threads()}")

    train_tf = transforms.Compose([
        transforms.RandomResizedCrop(IMG_SIZE, scale=(0.55, 1.0)),
        transforms.RandomHorizontalFlip(p=0.5),
        transforms.RandomVerticalFlip(p=0.15),
        transforms.RandomRotation(20),
        transforms.ColorJitter(brightness=0.25, contrast=0.25, saturation=0.20, hue=0.04),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
    ])

    val_tf = transforms.Compose([
        transforms.Resize(int(IMG_SIZE * 1.12)),
        transforms.CenterCrop(IMG_SIZE),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
    ])

    train_ds = datasets.ImageFolder(DATA_DIR / "train", transform=train_tf)
    val_ds = datasets.ImageFolder(DATA_DIR / "val", transform=val_tf)

    class_names = train_ds.classes
    num_classes = len(class_names)
    print(f"Classes ({num_classes}): {class_names}")
    print(f"Train samples: {len(train_ds)} | Val samples: {len(val_ds)}")

    counts = Counter(train_ds.targets)
    total = len(train_ds)
    weights = []
    for i in range(num_classes):
        c = max(1, counts.get(i, 1))
        w = (total / (num_classes * c)) ** 0.45
        weights.append(min(w, 4.5))
    class_weights = torch.tensor(weights, dtype=torch.float32, device=device)
    print("Class weights:", {class_names[i]: round(float(weights[i]), 2) for i in range(num_classes)})

    train_loader = DataLoader(train_ds, batch_size=BATCH_SIZE, shuffle=True, num_workers=2)
    val_loader = DataLoader(val_ds, batch_size=BATCH_SIZE, shuffle=False, num_workers=2)

    model = models.mobilenet_v3_large(weights=models.MobileNet_V3_Large_Weights.IMAGENET1K_V2)
    in_feats = model.classifier[3].in_features
    model.classifier[3] = nn.Linear(in_feats, num_classes)
    model = model.to(device)

    criterion = nn.CrossEntropyLoss(weight=class_weights, label_smoothing=0.05)

    for p in model.features.parameters():
        p.requires_grad = False
    optimizer = torch.optim.AdamW(model.classifier.parameters(), lr=LR_HEAD, weight_decay=1e-4)
    scheduler = None

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    best_acc = 0.0
    best_per_class = {}

    for epoch in range(1, EPOCHS + 1):
        if epoch == FREEZE_EPOCHS + 1:
            print("\n🔓 Unfreezing upper backbone blocks (features[6:]) for fine-tuning...")
            for idx, block in enumerate(model.features):
                if idx >= 6:
                    for p in block.parameters():
                        p.requires_grad = True
            optimizer = torch.optim.AdamW(
                filter(lambda p: p.requires_grad, model.parameters()),
                lr=LR_FT,
                weight_decay=1e-4,
            )
            scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(
                optimizer, T_max=EPOCHS - FREEZE_EPOCHS, eta_min=1e-5
            )

        t0 = time.time()
        model.train()
        train_loss, train_correct, train_total = 0.0, 0, 0
        num_batches = len(train_loader)

        for b_idx, (imgs, targets) in enumerate(train_loader, 1):
            imgs, targets = imgs.to(device), targets.to(device)
            optimizer.zero_grad()
            logits = model(imgs)
            loss = criterion(logits, targets)
            loss.backward()
            optimizer.step()

            train_loss += loss.item() * imgs.size(0)
            preds = logits.argmax(dim=1)
            train_correct += (preds == targets).sum().item()
            train_total += imgs.size(0)
            if b_idx % 30 == 0 or b_idx == num_batches:
                print(f"  Epoch {epoch:02d} batch {b_idx:02d}/{num_batches} ({time.time()-t0:.1f}s)", flush=True)

        if scheduler is not None:
            scheduler.step()

        model.eval()
        val_correct, val_total = 0, 0
        cls_correct = Counter()
        cls_total = Counter()
        with torch.no_grad():
            for imgs, targets in val_loader:
                imgs, targets = imgs.to(device), targets.to(device)
                logits = model(imgs)
                preds = logits.argmax(dim=1)
                val_correct += (preds == targets).sum().item()
                val_total += imgs.size(0)
                for t, p in zip(targets.tolist(), preds.tolist()):
                    cls_total[t] += 1
                    if t == p:
                        cls_correct[t] += 1

        train_acc = train_correct / max(1, train_total)
        val_acc = val_correct / max(1, val_total)
        elapsed = time.time() - t0
        print(
            f"Epoch {epoch:02d}/{EPOCHS} ({elapsed:5.1f}s) | "
            f"loss={train_loss/max(1,train_total):.4f} | "
            f"train_acc={train_acc:.2%} | val_acc={val_acc:.2%}",
            flush=True,
        )

        if val_acc > best_acc:
            best_acc = val_acc
            best_per_class = {
                class_names[i]: round(cls_correct[i] / max(1, cls_total[i]), 4)
                for i in range(num_classes)
            }
            torch.save({
                "arch": "mobilenet_v3_large",
                "img_size": IMG_SIZE,
                "class_names": class_names,
                "val_acc": best_acc,
                "per_class_acc": best_per_class,
                "state_dict": model.state_dict(),
            }, OUT_PATH)
            print(f"  💾 Saved new best model -> {OUT_PATH} (val_acc={best_acc:.2%})", flush=True)

    print("\n" + "=" * 64)
    print(f"MATERIAL CLASSIFIER TRAINING COMPLETE | Best Val Acc: {best_acc:.2%}")
    print("Per-class Val Accuracy:")
    for cname, acc in best_per_class.items():
        print(f"  {cname:<18}: {acc:.1%}")
    print("=" * 64)


if __name__ == "__main__":
    main()
