"""
EcoSort AI - Hybrid Two-Stage Waste Detection & Material Classification (v4)
============================================================================
Combines:
  1. Custom-trained 9-class YOLOv11n Waste Detector (models/object_detection/best.pt)
  2. Dedicated 9-class MobileNetV3-Large Material Classifier (models/material_classifier/best_material.pt)
     trained on TrashNet + Keremberke + TACO + Omasteam + GIZ E-Waste
  3. Auxiliary COCO YOLOv11n detector for everyday consumer electronics/utensils/food
     (with bottle/cup/bowl boxes refined by the Material Classifier so glass vs plastic
     vs metal is classified accurately!)

Every confidence score comes directly from the trained models (no fake inflation).
"""

import sys
from pathlib import Path
from PIL import Image, ImageEnhance, ImageOps
from ultralytics import YOLO

PROJECT_ROOT = Path(__file__).resolve().parents[2]
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from ai.classification import material_predictor  # noqa: E402

BEST_PT = PROJECT_ROOT / "models" / "object_detection" / "best.pt"
COCO_PT = PROJECT_ROOT / "yolo11n.pt"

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

# Only unambiguous COCO consumer items (never background furniture/people/animals)
COCO_DIRECT_WASTE = {
    # Electronics
    "tv": "electronics",
    "laptop": "electronics",
    "mouse": "electronics",
    "remote": "electronics",
    "keyboard": "electronics",
    "cell phone": "electronics",
    "microwave": "electronics",
    "oven": "electronics",
    "toaster": "electronics",
    "refrigerator": "electronics",
    "hair drier": "electronics",
    # Organics
    "banana": "organic_waste",
    "apple": "organic_waste",
    "sandwich": "organic_waste",
    "orange": "organic_waste",
    "broccoli": "organic_waste",
    "carrot": "organic_waste",
    "hot dog": "organic_waste",
    "pizza": "organic_waste",
    "donut": "organic_waste",
    "cake": "organic_waste",
    # Metal cutlery/tools
    "fork": "metal",
    "knife": "metal",
    "spoon": "metal",
    "scissors": "metal",
    # Glassware
    "wine glass": "glass",
    # Paper
    "book": "paper_cardboard",
    # Plastic toothbrush
    "toothbrush": "plastic",
}

# Ambiguous containers: let trained Material Classifier inspect the bbox crop!
COCO_MATERIAL_REFINED = {"bottle", "cup", "bowl", "vase"}

MAX_DETECTIONS = 6

_custom_model = None
_custom_mtime = None
_coco_model = None


def _get_custom_model():
    global _custom_model, _custom_mtime
    if not BEST_PT.exists() or BEST_PT.stat().st_size < 1_000_000:
        return None
    mtime = BEST_PT.stat().st_mtime
    if _custom_model is not None and _custom_mtime == mtime:
        return _custom_model
    m = YOLO(str(BEST_PT))
    # Ensure best.pt is actually a custom-trained model (not an 80-class COCO copy)
    if len(m.names) == 80:
        return None
    _custom_model = m
    _custom_mtime = mtime
    return _custom_model


def _get_coco_model():
    global _coco_model
    if _coco_model is not None:
        return _coco_model
    if COCO_PT.exists():
        _coco_model = YOLO(str(COCO_PT))
        return _coco_model
    return None


def _enhance_if_dark(pil_img: Image.Image) -> Image.Image:
    """Apply gentle adaptive brightening only when image is dark (webcam low-light)."""
    gray = list(pil_img.convert("L").resize((64, 64)).getdata())
    avg_b = sum(gray) / len(gray)
    if avg_b >= 95:
        return pil_img
    img = ImageOps.autocontrast(pil_img, cutoff=1)
    bf = 1.65 if avg_b < 60 else 1.30
    img = ImageEnhance.Brightness(img).enhance(bf)
    img = ImageEnhance.Contrast(img).enhance(1.15)
    return img


def _crop_box(img: Image.Image, bbox: list, pad_ratio: float = 0.10) -> Image.Image:
    w, h = img.size
    x1, y1, x2, y2 = bbox
    bw, bh = x2 - x1, y2 - y1
    px, py = bw * pad_ratio, bh * pad_ratio
    cx1 = max(0, int(x1 - px))
    cy1 = max(0, int(y1 - py))
    cx2 = min(w, int(x2 + px))
    cy2 = min(h, int(y2 + py))
    if (cx2 - cx1) < 16 or (cy2 - cy1) < 16:
        return img
    return img.crop((cx1, cy1, cx2, cy2))


def analyze_contamination(img: Image.Image, bbox: list) -> dict:
    try:
        w, h = img.size
        x1 = max(0, int(bbox[0]))
        y1 = max(0, int(bbox[1]))
        x2 = min(w, int(bbox[2]))
        y2 = min(h, int(bbox[3]))

        if (x2 - x1) > 10 and (y2 - y1) > 10:
            crop = img.crop((x1, y1, x2, y2)).resize((60, 60))
            pixels = list(crop.getdata())
            total = len(pixels)

            dark_ratio = sum(1 for p in pixels if (p[0] + p[1] + p[2]) / 3 < 55) / total
            stain_ratio = sum(1 for p in pixels if p[0] > 145 and p[1] < 115 and p[2] < 85) / total

            if dark_ratio > 0.42 or stain_ratio > 0.24:
                return {
                    "status": "Contaminated ⚠️",
                    "level": "High Soil / Food Grease",
                    "instruction": "Heavy residue detected. Rinse or separate soiled parts before recycling.",
                    "is_clean": False,
                }
            elif dark_ratio > 0.22 or stain_ratio > 0.10:
                return {
                    "status": "Slightly Soiled 🧽",
                    "level": "Mild Residue",
                    "instruction": "Mild residue detected. Quick 5-second rinse before placing in recycling bin.",
                    "is_clean": True,
                }
    except Exception:
        pass

    return {
        "status": "Clean & Dry ✨",
        "level": "Clean",
        "instruction": "Item is clean and approved for standard recycling!",
        "is_clean": True,
    }


def _box_iou(a, b) -> float:
    ix1, iy1 = max(a[0], b[0]), max(a[1], b[1])
    ix2, iy2 = min(a[2], b[2]), min(a[3], b[3])
    inter = max(0.0, ix2 - ix1) * max(0.0, iy2 - iy1)
    if inter == 0:
        return 0.0
    area_a = max(1.0, (a[2] - a[0]) * (a[3] - a[1]))
    area_b = max(1.0, (b[2] - b[0]) * (b[3] - b[1]))
    return inter / (area_a + area_b - inter)


def _apply_nms(detections: list, iou_threshold: float = 0.50) -> list:
    kept = []
    for det in detections:
        if not any(_box_iou(k["bbox"], det["bbox"]) > iou_threshold for k in kept):
            kept.append(det)
    return kept


def _fuse_yolo_and_material(yolo_cls: str, yolo_conf: float, crop_img: Image.Image) -> tuple:
    """Combine YOLO detection with trained MobileNetV3-Large Material Classifier."""
    if not material_predictor.is_available():
        return yolo_cls, round(yolo_conf, 4)

    mat = material_predictor.classify_crop(crop_img, tta=True)
    m_cls = mat["class_name"]
    m_conf = mat["confidence"]

    if m_cls == yolo_cls:
        # Both independent models agree -> real combined confidence
        fused = min(0.97, max(yolo_conf, m_conf) * 0.55 + ((yolo_conf + m_conf) / 2.0) * 0.45)
        return yolo_cls, round(fused, 4)

    # Disagreement: Material Classifier specializes in glass vs plastic vs metal vs paper
    if m_conf >= 0.62 and yolo_conf < 0.60:
        return m_cls, round(m_conf, 4)
    if yolo_conf >= 0.62 and m_conf < 0.58:
        return yolo_cls, round(yolo_conf, 4)

    # Otherwise choose higher calibrated probability
    if m_conf >= yolo_conf:
        return m_cls, round(m_conf, 4)
    return yolo_cls, round(yolo_conf, 4)


def predict(image_path) -> list:
    image_path = Path(image_path)
    if not image_path.exists():
        raise FileNotFoundError(f"Scan image not found: {image_path}")

    with Image.open(image_path) as im:
        orig_img = ImageOps.exif_transpose(im).convert("RGB")
    img_w, img_h = orig_img.size
    proc_img = _enhance_if_dark(orig_img)

    detections = []

    # ── Stage 1: Custom 9-class YOLO Waste Detector ─────────
    custom_yolo = _get_custom_model()
    if custom_yolo is not None:
        try:
            results = custom_yolo.predict(
                source=proc_img,
                imgsz=416,
                conf=0.22,
                iou=0.45,
                verbose=False,
            )
            for res in results:
                if res.boxes is None:
                    continue
                for box in res.boxes:
                    y_conf = float(box.conf[0])
                    cid = int(box.cls[0])
                    y_cls = str(res.names.get(cid, "plastic")).lower()
                    x1, y1, x2, y2 = box.xyxy[0].tolist()
                    bbox = [round(x1, 1), round(y1, 1), round(x2, 1), round(y2, 1)]
                    crop = _crop_box(orig_img, bbox)
                    final_cls, final_conf = _fuse_yolo_and_material(y_cls, y_conf, crop)
                    detections.append({
                        "class_id": CLASS_TO_ID.get(final_cls, 0),
                        "class_name": final_cls,
                        "confidence": final_conf,
                        "raw_confidence": round(y_conf, 4),
                        "bbox": bbox,
                        "img_dimensions": [img_w, img_h],
                        "contamination": analyze_contamination(orig_img, bbox),
                    })
        except Exception as e:
            print(f"⚠️ Custom YOLO warning: {e}")

    # ── Stage 2: Auxiliary COCO Consumer-Object Detector ────
    has_person = False
    coco_yolo = _get_coco_model()
    if coco_yolo is not None:
        try:
            c_results = coco_yolo.predict(
                source=proc_img,
                imgsz=416,
                conf=0.25,
                iou=0.45,
                verbose=False,
            )
            for res in c_results:
                if res.boxes is None:
                    continue
                for box in res.boxes:
                    c_conf = float(box.conf[0])
                    cid = int(box.cls[0])
                    cname = str(res.names.get(cid, "")).lower()
                    if cname == "person" and c_conf >= 0.30:
                        has_person = True
                        continue

                    x1, y1, x2, y2 = box.xyxy[0].tolist()
                    bbox = [round(x1, 1), round(y1, 1), round(x2, 1), round(y2, 1)]

                    # Skip if Stage 1 already covers this region
                    if any(_box_iou(d["bbox"], bbox) > 0.45 for d in detections):
                        continue

                    if cname in COCO_MATERIAL_REFINED:
                        crop = _crop_box(orig_img, bbox)
                        if material_predictor.is_available():
                            mat = material_predictor.classify_crop(crop, tta=True)
                            waste_cls = mat["class_name"]
                            final_conf = round(0.40 * c_conf + 0.60 * mat["confidence"], 4)
                        else:
                            waste_cls = "food_container" if cname in ("cup", "bowl") else "plastic"
                            final_conf = round(c_conf, 4)
                        detections.append({
                            "class_id": CLASS_TO_ID.get(waste_cls, 0),
                            "class_name": waste_cls,
                            "confidence": final_conf,
                            "raw_confidence": round(c_conf, 4),
                            "bbox": bbox,
                            "img_dimensions": [img_w, img_h],
                            "contamination": analyze_contamination(orig_img, bbox),
                        })
                    elif cname in COCO_DIRECT_WASTE and c_conf >= 0.30:
                        waste_cls = COCO_DIRECT_WASTE[cname]
                        detections.append({
                            "class_id": CLASS_TO_ID.get(waste_cls, 0),
                            "class_name": waste_cls,
                            "confidence": round(c_conf, 4),
                            "raw_confidence": round(c_conf, 4),
                            "bbox": bbox,
                            "img_dimensions": [img_w, img_h],
                            "contamination": analyze_contamination(orig_img, bbox),
                        })
        except Exception as e:
            print(f"⚠️ COCO YOLO warning: {e}")

    detections.sort(key=lambda d: d["confidence"], reverse=True)
    detections = _apply_nms(detections, iou_threshold=0.50)[:MAX_DETECTIONS]

    # ── Stage 3: Trained Material Classifier Multi-Crop Fallback ─
    if not detections and material_predictor.is_available():
        mat = material_predictor.classify_multi_crop(orig_img, has_person=has_person)
        cls_name = mat["class_name"]
        conf = mat["confidence"]
        bbox = (
            [round(img_w * 0.18, 1), round(img_h * 0.15, 1), round(img_w * 0.82, 1), round(img_h * 0.85, 1)]
            if has_person
            else [30.0, 30.0, float(max(60, img_w - 30)), float(max(60, img_h - 30))]
        )
        detections.append({
            "class_id": CLASS_TO_ID.get(cls_name, 0),
            "class_name": cls_name,
            "confidence": round(conf, 4),
            "raw_confidence": round(conf, 4),
            "bbox": bbox,
            "img_dimensions": [img_w, img_h],
            "contamination": analyze_contamination(orig_img, bbox),
        })

    return detections


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python predict.py <image_path>")
        sys.exit(1)
    target = Path(sys.argv[1])
    res = predict(target)
    print(f"Detected {len(res)} object(s) in {target.name}:")
    for r in res:
        print(f"  [{r['class_name'].upper():18s}] conf={r['confidence']:.1%} (raw={r['raw_confidence']:.1%}) bbox={r['bbox']}")
