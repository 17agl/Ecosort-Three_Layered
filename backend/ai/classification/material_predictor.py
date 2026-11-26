"""
EcoSort AI - Trained Material Classifier Inference Helper
=========================================================
Loads models/material_classifier/best_material.pt (MobileNetV3-Large trained
on TrashNet + Keremberke + TACO + Omasteam + GIZ E-Waste) and provides
TTA-averaged material classification for bounding-box crops and full images.
"""

from pathlib import Path
from typing import Optional
import torch
import torch.nn as nn
from PIL import Image, ImageOps
from torchvision import models, transforms

PROJECT_ROOT = Path(__file__).resolve().parents[2]
MODEL_PATH = PROJECT_ROOT / "models" / "material_classifier" / "best_material.pt"

_model = None
_class_names = None
_transform = None


def is_available() -> bool:
    return MODEL_PATH.exists() and MODEL_PATH.stat().st_size > 1_000_000


def _load_classifier():
    global _model, _class_names, _transform
    if _model is not None:
        return _model, _class_names, _transform

    if not MODEL_PATH.exists():
        raise FileNotFoundError(f"Material classifier model not found: {MODEL_PATH}")

    ckpt = torch.load(MODEL_PATH, map_location="cpu", weights_only=True)
    class_names = ckpt["class_names"]
    img_size = int(ckpt.get("img_size", 224))
    arch = ckpt.get("arch", "mobilenet_v3_large")

    if arch == "efficientnet_b0":
        m = models.efficientnet_b0(weights=None)
        m.classifier[1] = nn.Linear(m.classifier[1].in_features, len(class_names))
    else:
        m = models.mobilenet_v3_large(weights=None)
        m.classifier[3] = nn.Linear(m.classifier[3].in_features, len(class_names))

    m.load_state_dict(ckpt["state_dict"])
    m.eval()

    tf = transforms.Compose([
        transforms.Resize(int(img_size * 1.12)),
        transforms.CenterCrop(img_size),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
    ])

    _model = m
    _class_names = class_names
    _transform = tf
    return _model, _class_names, _transform


def reload_classifier():
    """Force reload from disk (e.g., after retraining)."""
    global _model, _class_names, _transform
    _model = None
    _class_names = None
    _transform = None
    return _load_classifier()


def classify_crop(pil_img: Image.Image, tta: bool = True) -> dict:
    """
    Classify a PIL image (full image or object bbox crop) into exact waste material.
    Uses horizontal-flip Test-Time Augmentation for stable confidence.
    Returns: {"class_name": str, "confidence": float, "probs": dict[str, float]}
    """
    model, class_names, tf = _load_classifier()
    rgb = pil_img.convert("RGB")

    tensors = [tf(rgb)]
    if tta:
        tensors.append(tf(ImageOps.mirror(rgb)))

    batch = torch.stack(tensors, dim=0)
    with torch.no_grad():
        logits = model(batch)
        probs = torch.softmax(logits, dim=1).mean(dim=0)

    prob_map = {class_names[i]: round(float(probs[i]), 4) for i in range(len(class_names))}
    best_idx = int(torch.argmax(probs).item())
    return {
        "class_name": class_names[best_idx],
        "confidence": round(float(probs[best_idx]), 4),
        "probs": prob_map,
    }


def classify_multi_crop(pil_img: Image.Image, has_person: bool = False) -> dict:
    """
    Multi-region classification for scenes without tight bounding boxes:
      - full image
      - center crop (60% w x 70% h)
      - foreground upper-center crop (useful when holding item to webcam)
    Combines probability distributions weighted by peak confidence.
    """
    rgb = pil_img.convert("RGB")
    w, h = rgb.size

    views = [
        ("full", rgb, 0.75 if has_person else 1.15),
        ("center", rgb.crop((int(w * 0.18), int(h * 0.15), int(w * 0.82), int(h * 0.85))), 1.25),
        ("upper_mid", rgb.crop((int(w * 0.22), int(h * 0.08), int(w * 0.88), int(h * 0.72))), 1.05 if has_person else 0.90),
    ]

    agg_probs = {}
    for _, view, weight in views:
        if view.size[0] < 20 or view.size[1] < 20:
            continue
        res = classify_crop(view, tta=True)
        # Sharpen weight by prediction entropy/peak so clear crop outweighs noisy background
        eff_w = weight * (0.5 + res["confidence"])
        for cls, p in res["probs"].items():
            agg_probs[cls] = agg_probs.get(cls, 0.0) + p * eff_w

    total = sum(agg_probs.values()) or 1.0
    norm_probs = {k: round(v / total, 4) for k, v in agg_probs.items()}
    best_cls = max(norm_probs, key=norm_probs.get)
    return {
        "class_name": best_cls,
        "confidence": norm_probs[best_cls],
        "probs": norm_probs,
    }
