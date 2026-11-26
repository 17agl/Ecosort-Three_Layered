"""
Download additional balanced waste datasets from HuggingFace:
  1. TACO real-world waste images (RandyHuynh5815/TACO-Waste-Recognition)
  2. Omasteam Waste Management (battery, biological/organic, plastic, glass, metal, paper, cardboard)
  3. GIZ E-Waste YOLO Dataset (electronics with real YOLO bounding boxes)
"""

import json
import random
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
import requests

RAW_DIR = Path(r"c:\Random projects\EcoSortAI\backend\datasets\raw")
random.seed(42)

SESSION = requests.Session()
adapter = requests.adapters.HTTPAdapter(pool_connections=20, pool_maxsize=20)
SESSION.mount("https://", adapter)


def fetch_file(url: str, dest: Path) -> bool:
    if dest.exists() and dest.stat().st_size > 500:
        return True
    dest.parent.mkdir(parents=True, exist_ok=True)
    try:
        r = SESSION.get(url, timeout=30)
        if r.status_code == 200 and len(r.content) > 500:
            dest.write_bytes(r.content)
            return True
    except Exception:
        pass
    return False


def download_batch(tasks, label: str, max_workers: int = 12):
    ok = 0
    total = len(tasks)
    with ThreadPoolExecutor(max_workers=max_workers) as ex:
        futs = [ex.submit(fetch_file, url, dest) for url, dest in tasks]
        for i, f in enumerate(as_completed(futs), 1):
            if f.result():
                ok += 1
            if i % 100 == 0 or i == total:
                print(f"  [{label}] {i}/{total} processed ({ok} ok)")
    print(f"  [{label}] Finished: {ok}/{total} downloaded.")


def download_taco_subset():
    print("\n=== 1. Downloading TACO Waste Recognition images ===")
    taco_root = RAW_DIR / "taco" / "data"
    ann_path = taco_root / "annotations.json"
    coco = json.loads(ann_path.read_text(encoding="utf-8"))

    # Select images containing our key EcoSort categories (especially rare ones + glass/plastic/metal/food_container)
    # Download up to 700 TACO images (prioritizing food_container, glass, battery, hazardous, metal, plastic)
    cats = {c["id"]: c["name"].lower() for c in coco["categories"]}
    imgs = {im["id"]: im for im in coco["images"]}

    priority_keywords = [
        "battery", "blister pack", "aerosol", "food container", "tupperware", "spread tub",
        "foam cup", "paper cup", "disposable plastic cup", "meal carton", "pizza box",
        "broken glass", "glass bottle", "glass jar", "glass cup",
        "food waste", "drink can", "food can", "aluminium foil", "scrap metal",
        "clear plastic bottle", "other plastic bottle", "plastic film", "other carton", "corrugated carton"
    ]

    priority_img_ids = set()
    other_img_ids = set()
    for ann in coco["annotations"]:
        cname = cats.get(ann["category_id"], "")
        if any(k in cname for k in priority_keywords):
            priority_img_ids.add(ann["image_id"])
        else:
            other_img_ids.add(ann["image_id"])

    selected_ids = list(priority_img_ids)
    remaining = [i for i in other_img_ids if i not in priority_img_ids]
    random.shuffle(remaining)
    selected_ids.extend(remaining[:max(0, 750 - len(selected_ids))])

    tasks = []
    for iid in selected_ids:
        fn = imgs[iid]["file_name"]
        url = f"https://huggingface.co/datasets/RandyHuynh5815/TACO-Waste-Recognition/resolve/main/{fn}"
        dest = taco_root / fn
        tasks.append((url, dest))

    download_batch(tasks, "TACO", max_workers=12)


def download_omasteam():
    print("\n=== 2. Downloading Omasteam Waste Management (balanced per class) ===")
    repo_info = SESSION.get("https://huggingface.co/api/datasets/omasteam/waste-garbage-management-dataset", timeout=20).json()
    siblings = [s["rfilename"] for s in repo_info["siblings"] if s["rfilename"].lower().endswith((".jpg", ".jpeg", ".png"))]

    by_class = {}
    for fn in siblings:
        if "/" in fn:
            cls = fn.split("/")[0]
            by_class.setdefault(cls, []).append(fn)

    # Targets per class: get plenty of battery & biological (missing from TrashNet) plus balanced extras
    limits = {
        "battery": 500,
        "biological": 500,
        "plastic": 300,
        "glass": 300,
        "metal": 300,
        "paper": 250,
        "cardboard": 250,
    }

    omas_dir = RAW_DIR / "omasteam_waste"
    tasks = []
    for cls, limit in limits.items():
        files = by_class.get(cls, [])
        random.shuffle(files)
        for fn in files[:limit]:
            url = f"https://huggingface.co/datasets/omasteam/waste-garbage-management-dataset/resolve/main/{fn}"
            tasks.append((url, omas_dir / fn))

    download_batch(tasks, "Omasteam", max_workers=14)


def download_giz_ewaste():
    print("\n=== 3. Downloading GIZ E-Waste YOLO Dataset (electronics) ===")
    repo_info = SESSION.get("https://huggingface.co/api/datasets/GIZ/e-waste-dataset-yolo-labels", timeout=20).json()
    siblings = [s["rfilename"] for s in repo_info["siblings"]]

    img_files = [f for f in siblings if f.startswith("YOLO with Pictures/images/") and f.lower().endswith((".jpg", ".jpeg", ".png"))]
    lbl_set = {Path(f).stem: f for f in siblings if f.startswith("YOLO with Pictures/labels/") and f.endswith(".txt")}

    paired = [(img_f, lbl_set[Path(img_f).stem]) for img_f in img_files if Path(img_f).stem in lbl_set]
    random.shuffle(paired)
    paired = paired[:350]  # 350 clean image+label pairs for electronics

    giz_dir = RAW_DIR / "giz_ewaste"
    tasks = []
    # Also fetch classes.txt
    for extra in ["YOLO with Pictures/classes.txt"]:
        if extra in siblings:
            url = f"https://huggingface.co/datasets/GIZ/e-waste-dataset-yolo-labels/resolve/main/{extra.replace(' ', '%20')}"
            tasks.append((url, giz_dir / "classes.txt"))

    for img_f, lbl_f in paired:
        img_url = f"https://huggingface.co/datasets/GIZ/e-waste-dataset-yolo-labels/resolve/main/{img_f.replace(' ', '%20')}"
        lbl_url = f"https://huggingface.co/datasets/GIZ/e-waste-dataset-yolo-labels/resolve/main/{lbl_f.replace(' ', '%20')}"
        tasks.append((img_url, giz_dir / "images" / Path(img_f).name))
        tasks.append((lbl_url, giz_dir / "labels" / Path(lbl_f).name))

    download_batch(tasks, "GIZ-EWaste", max_workers=12)


if __name__ == "__main__":
    download_taco_subset()
    download_omasteam()
    download_giz_ewaste()
    print("\n✅ All extra waste datasets downloaded successfully!")
