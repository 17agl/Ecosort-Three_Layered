"""
EcoSort AI - Unified Multi-Dataset Builder
==========================================
Combines 5 real waste datasets into two clean, balanced training datasets:
  1. datasets/processed/ecosort_yolo/          (Object Detection YOLO format, 9 classes)
  2. datasets/processed/ecosort_material_cls/  (Image Classification folder format, 9 classes)

Sources combined:
  - TrashNet (plastic, glass, metal, paper, cardboard)
  - Keremberke Garbage Object Detection (plastic, glass, metal, paper, cardboard, biodegradable)
  - TACO Waste Recognition (cluttered real-world litter, food containers, broken glass, etc.)
  - Omasteam Waste Management (battery, biological, plastic, glass, metal, paper, cardboard)
  - GIZ E-Waste YOLO Dataset (electronics: laptops, TVs, computers, appliances)
"""

import json
import random
import shutil
from collections import Counter, defaultdict
from pathlib import Path
from PIL import Image

random.seed(42)

PROJECT_ROOT = Path(__file__).resolve().parents[2]
RAW_DIR = PROJECT_ROOT / "datasets" / "raw"
PROCESSED_DIR = PROJECT_ROOT / "datasets" / "processed"

YOLO_OUT = PROCESSED_DIR / "ecosort_yolo"
CLS_OUT = PROCESSED_DIR / "ecosort_material_cls"

ECOSORT_CLASSES = [
    "plastic",          # 0
    "glass",            # 1
    "metal",            # 2
    "paper_cardboard",  # 3
    "food_container",   # 4
    "battery",          # 5
    "electronics",      # 6
    "organic_waste",    # 7
    "hazardous_waste",  # 8
]
CLASS_TO_ID = {c: i for i, c in enumerate(ECOSORT_CLASSES)}


def map_taco_name(name: str):
    n = name.lower().strip()
    if "battery" in n:
        return "battery"
    if any(k in n for k in ["aerosol", "blister pack", "squeezable tube"]):
        return "hazardous_waste"
    if any(k in n for k in [
        "food container", "foam cup", "paper cup", "disposable plastic cup",
        "other plastic cup", "meal carton", "pizza box", "spread tub",
        "tupperware", "other plastic container", "egg carton"
    ]):
        return "food_container"
    if "food waste" in n:
        return "organic_waste"
    if any(k in n for k in ["broken glass", "glass bottle", "glass jar", "glass cup", "glass"]):
        return "glass"
    if any(k in n for k in [
        "drink can", "food can", "metal bottle cap", "metal lid",
        "aluminium foil", "pop tab", "scrap metal", "can"
    ]):
        return "metal"
    if any(k in n for k in [
        "carton", "paper", "tissues", "magazine", "wrapping paper", "toilet tube"
    ]):
        return "paper_cardboard"
    if any(k in n for k in [
        "plastic", "styrofoam", "polypropylene", "six pack", "crisp packet",
        "garbage bag", "single-use carrier bag", "tupperware"
    ]):
        return "plastic"
    return None


def map_keremberke_name(name: str):
    n = name.lower().strip()
    mapping = {
        "plastic": "plastic",
        "glass": "glass",
        "metal": "metal",
        "paper": "paper_cardboard",
        "cardboard": "paper_cardboard",
        "biodegradable": "organic_waste",
    }
    return mapping.get(n)


def save_crop(img: Image.Image, bbox_xywh, dest: Path, min_size: int = 36) -> bool:
    x, y, w, h = bbox_xywh
    iw, ih = img.size
    # Add 10% context padding
    pad_x = w * 0.10
    pad_y = h * 0.10
    x1 = max(0, int(x - pad_x))
    y1 = max(0, int(y - pad_y))
    x2 = min(iw, int(x + w + pad_x))
    y2 = min(ih, int(y + h + pad_y))
    if (x2 - x1) < min_size or (y2 - y1) < min_size:
        return False
    crop = img.crop((x1, y1, x2, y2)).convert("RGB")
    dest.parent.mkdir(parents=True, exist_ok=True)
    crop.save(dest, quality=92)
    return True


def build_yolo_and_cls():
    # Clean previous outputs cleanly
    for out_dir in (YOLO_OUT, CLS_OUT):
        if out_dir.exists():
            shutil.rmtree(out_dir)

    for split in ["train", "val", "test"]:
        (YOLO_OUT / "images" / split).mkdir(parents=True, exist_ok=True)
        (YOLO_OUT / "labels" / split).mkdir(parents=True, exist_ok=True)

    for split in ["train", "val"]:
        for cls in ECOSORT_CLASSES:
            (CLS_OUT / split / cls).mkdir(parents=True, exist_ok=True)

    # Collect classification candidate paths/crops by class: list of (source_tag, path)
    cls_pool = defaultdict(list)
    temp_crops_dir = PROCESSED_DIR / "_temp_crops"
    if temp_crops_dir.exists():
        shutil.rmtree(temp_crops_dir)
    temp_crops_dir.mkdir(parents=True, exist_ok=True)

    yolo_pairs = []  # list of (split_hint, img_path, list_of_yolo_lines, primary_cls)

    # ========================================================
    # 1. TRASHNET (Clean material images -> Classification)
    # ========================================================
    print("\n[1/5] Processing TrashNet...")
    tn_root = RAW_DIR / "trashnet" / "dataset-resized"
    tn_map = {
        "plastic": "plastic",
        "glass": "glass",
        "metal": "metal",
        "paper": "paper_cardboard",
        "cardboard": "paper_cardboard",
    }
    if tn_root.exists():
        for src_cls, dst_cls in tn_map.items():
            d = tn_root / src_cls
            if d.exists():
                files = [p for p in d.glob("*") if p.suffix.lower() in {".jpg", ".jpeg", ".png"}]
                for p in files:
                    cls_pool[dst_cls].append(p)
        print("  TrashNet loaded.")

    # ========================================================
    # 2. OMASTEAM WASTE MANAGEMENT (battery, biological, materials)
    # ========================================================
    print("[2/5] Processing Omasteam Waste Management...")
    omas_root = RAW_DIR / "omasteam_waste"
    omas_map = {
        "battery": "battery",
        "biological": "organic_waste",
        "plastic": "plastic",
        "glass": "glass",
        "metal": "metal",
        "paper": "paper_cardboard",
        "cardboard": "paper_cardboard",
    }
    if omas_root.exists():
        for src_cls, dst_cls in omas_map.items():
            d = omas_root / src_cls
            if d.exists():
                files = [p for p in d.glob("*") if p.suffix.lower() in {".jpg", ".jpeg", ".png"}]
                for p in files:
                    cls_pool[dst_cls].append(p)
                # Also add battery & biological to YOLO with whole-object bbox
                if src_cls in ("battery", "biological"):
                    sample_n = 260 if src_cls == "battery" else 140
                    random.shuffle(files)
                    cid = CLASS_TO_ID[dst_cls]
                    for p in files[:sample_n]:
                        yolo_pairs.append((None, p, [f"{cid} 0.500000 0.500000 0.820000 0.820000"], dst_cls))
        print("  Omasteam loaded.")

    # ========================================================
    # 3. GIZ E-WASTE YOLO DATASET (electronics)
    # ========================================================
    print("[3/5] Processing GIZ E-Waste YOLO Dataset...")
    giz_root = RAW_DIR / "giz_ewaste"
    if (giz_root / "images").exists() and (giz_root / "labels").exists():
        elec_id = CLASS_TO_ID["electronics"]
        giz_count = 0
        crop_idx = 0
        for img_p in sorted((giz_root / "images").glob("*")):
            lbl_p = giz_root / "labels" / f"{img_p.stem}.txt"
            if not lbl_p.exists():
                continue
            lines = []
            raw_lines = [ln.strip() for ln in lbl_p.read_text(encoding="utf-8").splitlines() if ln.strip()]
            try:
                with Image.open(img_p) as im:
                    iw, ih = im.size
                    for ln in raw_lines:
                        parts = ln.split()
                        if len(parts) != 5:
                            continue
                        orig_cid = int(parts[0])
                        if orig_cid == 7:  # 'unsure' in GIZ classes.txt
                            continue
                        xc, yc, bw, bh = map(float, parts[1:])
                        if bw <= 0.03 or bh <= 0.03:
                            continue
                        lines.append(f"{elec_id} {xc:.6f} {yc:.6f} {bw:.6f} {bh:.6f}")
                        # Save crop for material classifier
                        x = (xc - bw / 2) * iw
                        y = (yc - bh / 2) * ih
                        crop_dest = temp_crops_dir / f"giz_{crop_idx}.jpg"
                        if save_crop(im, (x, y, bw * iw, bh * ih), crop_dest, min_size=48):
                            cls_pool["electronics"].append(crop_dest)
                            crop_idx += 1
            except Exception:
                continue
            if lines:
                yolo_pairs.append((None, img_p, lines, "electronics"))
                giz_count += 1
        print(f"  GIZ E-Waste loaded: {giz_count} YOLO images, {crop_idx} crops.")

    # ========================================================
    # 4. TACO REAL-WORLD LITTER (cluttered scenes, food_container, broken glass, etc.)
    # ========================================================
    print("[4/5] Processing TACO Waste Recognition...")
    taco_root = RAW_DIR / "taco" / "data"
    taco_ann = taco_root / "annotations.json"
    if taco_ann.exists():
        coco = json.loads(taco_ann.read_text(encoding="utf-8"))
        cats = {c["id"]: c["name"] for c in coco["categories"]}
        anns_by_img = defaultdict(list)
        for a in coco["annotations"]:
            anns_by_img[a["image_id"]].append(a)

        taco_img_count = 0
        taco_crop_idx = 0
        for im_info in coco["images"]:
            img_p = taco_root / im_info["file_name"]
            if not img_p.exists():
                continue
            anns = anns_by_img.get(im_info["id"], [])
            if not anns:
                continue
            try:
                with Image.open(img_p) as im:
                    iw, ih = im.size
                    lines = []
                    cls_counts = Counter()
                    for a in anns:
                        cname = cats.get(a["category_id"], "")
                        dst_cls = map_taco_name(cname)
                        if not dst_cls:
                            continue
                        x, y, w, h = a["bbox"]
                        if w < 20 or h < 20:
                            continue
                        cid = CLASS_TO_ID[dst_cls]
                        xc = max(0, min(1, (x + w / 2) / iw))
                        yc = max(0, min(1, (y + h / 2) / ih))
                        bw = max(0, min(1, w / iw))
                        bh = max(0, min(1, h / ih))
                        lines.append(f"{cid} {xc:.6f} {yc:.6f} {bw:.6f} {bh:.6f}")
                        cls_counts[dst_cls] += 1

                        # Save crop for classifier (cap massive plastic dominance slightly, keep all rare classes)
                        crop_dest = temp_crops_dir / f"taco_{taco_crop_idx}.jpg"
                        if save_crop(im, (x, y, w, h), crop_dest, min_size=40):
                            cls_pool[dst_cls].append(crop_dest)
                            taco_crop_idx += 1

                    if lines:
                        primary = cls_counts.most_common(1)[0][0]
                        yolo_pairs.append((None, img_p, lines, primary))
                        taco_img_count += 1
            except Exception:
                continue
        print(f"  TACO loaded: {taco_img_count} YOLO images, {taco_crop_idx} crops.")

    # ========================================================
    # 5. KEREMBERKE GARBAGE DETECTION (balanced clean boxes)
    # ========================================================
    print("[5/5] Processing Keremberke Garbage Detection (balanced sampling)...")
    ker_root = RAW_DIR / "keremberke_garbage"
    ker_by_class = defaultdict(list)
    ker_crop_counts = Counter()
    ker_crop_idx = 0

    for split_name, yolo_split in [("train", "train"), ("valid", "val"), ("test", "test")]:
        ann_p = ker_root / split_name / "_annotations.coco.json"
        if not ann_p.exists():
            continue
        coco = json.loads(ann_p.read_text(encoding="utf-8"))
        cats = {c["id"]: c["name"] for c in coco["categories"]}
        anns_by_img = defaultdict(list)
        for a in coco["annotations"]:
            anns_by_img[a["image_id"]].append(a)

        for im_info in coco["images"]:
            img_p = ker_root / split_name / im_info["file_name"]
            if not img_p.exists():
                continue
            anns = anns_by_img.get(im_info["id"], [])
            # Skip empty or excessively cluttered tiny-box images (>10 boxes hurts small detector convergence)
            if not (1 <= len(anns) <= 10):
                continue

            iw = im_info.get("width") or 640
            ih = im_info.get("height") or 640
            lines = []
            cls_counts = Counter()
            valid_boxes = []
            for a in anns:
                dst_cls = map_keremberke_name(cats.get(a["category_id"], ""))
                if not dst_cls:
                    continue
                x, y, w, h = a["bbox"]
                if w < 24 or h < 24:
                    continue
                cid = CLASS_TO_ID[dst_cls]
                xc = max(0, min(1, (x + w / 2) / iw))
                yc = max(0, min(1, (y + h / 2) / ih))
                bw = max(0, min(1, w / iw))
                bh = max(0, min(1, h / ih))
                lines.append(f"{cid} {xc:.6f} {yc:.6f} {bw:.6f} {bh:.6f}")
                cls_counts[dst_cls] += 1
                valid_boxes.append((dst_cls, (x, y, w, h)))

            if lines:
                primary = cls_counts.most_common(1)[0][0]
                ker_by_class[(yolo_split, primary)].append((yolo_split, img_p, lines, primary, valid_boxes))

    # Balance Keremberke images per class so organic_waste doesn't dominate plastic/glass/metal
    ker_split_caps = {
        "train": 220,
        "val": 60,
        "test": 40,
    }
    ker_added = 0
    for (yolo_split, primary), items in ker_by_class.items():
        random.shuffle(items)
        cap = ker_split_caps[yolo_split]
        for _, img_p, lines, pri, valid_boxes in items[:cap]:
            yolo_pairs.append((yolo_split, img_p, lines, pri))
            ker_added += 1
            # Extract up to 2 crops per selected image for classifier
            if ker_crop_counts[pri] < 450:
                try:
                    with Image.open(img_p) as im:
                        for dst_cls, bbox in valid_boxes[:2]:
                            if ker_crop_counts[dst_cls] >= 450:
                                continue
                            crop_dest = temp_crops_dir / f"ker_{ker_crop_idx}.jpg"
                            if save_crop(im, bbox, crop_dest, min_size=48):
                                cls_pool[dst_cls].append(crop_dest)
                                ker_crop_counts[dst_cls] += 1
                                ker_crop_idx += 1
                except Exception:
                    pass
    print(f"  Keremberke balanced loaded: {ker_added} YOLO images, {ker_crop_idx} crops.")

    # ========================================================
    # WRITE CLASSIFICATION DATASET (ecosort_material_cls)
    # ========================================================
    print("\n=== Writing Material Classification Dataset ===")
    cls_stats = {}
    for cls in ECOSORT_CLASSES:
        items = cls_pool[cls]
        random.shuffle(items)
        # Cap huge classes at 1,100 so classifier stays balanced
        items = items[:1100]
        if not items:
            print(f"  WARNING: 0 samples for class {cls}!")
            continue
        split_idx = max(1, int(len(items) * 0.85))
        train_items = items[:split_idx]
        val_items = items[split_idx:] or items[:1]

        for idx, src in enumerate(train_items):
            dst = CLS_OUT / "train" / cls / f"{cls}_{idx:05d}{src.suffix.lower() if src.suffix else '.jpg'}"
            shutil.copy2(src, dst)
        for idx, src in enumerate(val_items):
            dst = CLS_OUT / "val" / cls / f"{cls}_{idx:05d}{src.suffix.lower() if src.suffix else '.jpg'}"
            shutil.copy2(src, dst)

        cls_stats[cls] = (len(train_items), len(val_items))
        print(f"  {cls:<18}: train={len(train_items):4d}, val={len(val_items):4d}")

    # ========================================================
    # WRITE YOLO DETECTION DATASET (ecosort_yolo)
    # ========================================================
    print("\n=== Writing YOLO Detection Dataset ===")
    unassigned = [x for x in yolo_pairs if x[0] is None]
    assigned = [x for x in yolo_pairs if x[0] is not None]
    random.shuffle(unassigned)

    n_un = len(unassigned)
    t_end = int(n_un * 0.78)
    v_end = t_end + int(n_un * 0.14)

    final_yolo = list(assigned)
    for item in unassigned[:t_end]:
        final_yolo.append(("train", item[1], item[2], item[3]))
    for item in unassigned[t_end:v_end]:
        final_yolo.append(("val", item[1], item[2], item[3]))
    for item in unassigned[v_end:]:
        final_yolo.append(("test", item[1], item[2], item[3]))

    yolo_counts = Counter()
    box_counts = Counter()
    for idx, (split, img_p, lines, pri) in enumerate(final_yolo):
        stem = f"eco_{idx:05d}_{pri}"
        ext = img_p.suffix.lower()
        if ext not in {".jpg", ".jpeg", ".png", ".webp", ".bmp"}:
            ext = ".jpg"
        dst_img = YOLO_OUT / "images" / split / f"{stem}{ext}"
        dst_lbl = YOLO_OUT / "labels" / split / f"{stem}.txt"
        shutil.copy2(img_p, dst_img)
        dst_lbl.write_text("\n".join(lines), encoding="utf-8")
        yolo_counts[split] += 1
        for ln in lines:
            cid = int(ln.split()[0])
            box_counts[ECOSORT_CLASSES[cid]] += 1

    # Write data.yaml
    names_yaml = "\n".join(f"  {i}: {name}" for i, name in enumerate(ECOSORT_CLASSES))
    yaml_content = (
        f"path: {str(YOLO_OUT).replace(chr(92), '/')}\n"
        f"train: images/train\n"
        f"val: images/val\n"
        f"test: images/test\n\n"
        f"nc: {len(ECOSORT_CLASSES)}\n"
        f"names:\n{names_yaml}\n"
    )
    (YOLO_OUT / "data.yaml").write_text(yaml_content, encoding="utf-8")

    # Clean temp crops
    if temp_crops_dir.exists():
        shutil.rmtree(temp_crops_dir)

    print(f"  YOLO splits: {dict(yolo_counts)}")
    print("  YOLO bounding boxes per class:")
    for cls in ECOSORT_CLASSES:
        print(f"    {cls:<18}: {box_counts[cls]}")
    print(f"\n✅ Built datasets at:\n  - {YOLO_OUT}\n  - {CLS_OUT}")


if __name__ == "__main__":
    build_yolo_and_cls()
