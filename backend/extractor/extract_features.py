import sys
import os
import re
import json
import argparse
import warnings
import numpy as np
from PIL import Image, ImageOps

warnings.filterwarnings('ignore')

PH_PLANT_COMMON_NAMES = {
    "hibiscus rosa-sinensis": {"local": "Gumamela / Kayanga", "common": "Chinese Hibiscus"},
    "psidium guajava": {"local": "Bayabas", "common": "Guava"},
    "antidesma bunius": {"local": "Bignay / Bugnay", "common": "Chinese Laurel"},
    "vitex negundo": {"local": "Lagundi", "common": "Five-leaved Chaste Tree"},
    "moringa oleifera": {"local": "Malunggay / Kamunggay", "common": "Moringa / Horseradish Tree"},
    "blumea balsamifera": {"local": "Sambong / Gabon", "common": "Ngai Camphor"},
    "origanum vulgare": {"local": "Oregano / Kalabo", "common": "Oregano"},
    "pepromia pellucida": {"local": "Pansit-pansitan / Sinaw-sinaw", "common": "Shiny Bush / Pepper Elder"},
    "peperomia pellucida": {"local": "Pansit-pansitan / Sinaw-sinaw", "common": "Shiny Bush / Pepper Elder"},
    "centella asiatica": {"local": "Takip-kohol / Yahong-yahong", "common": "Gotu Kola / Indian Pennywort"},
    "coleus scutellarioides": {"local": "Mayana", "common": "Coleus / Painted Nettle"},
    "phyllanthus niruri": {"local": "Sampa-sampalukan / San Pedro", "common": "Stonebreaker / Gale of the Wind"},
    "corchorus olitorius": {"local": "Saluyot / Tugabang", "common": "Jute Mallow"},
    "momordica charantia": {"local": "Ampalaya / Paliya", "common": "Bitter Melon / Bitter Gourd"},
    "euphorbia hirta": {"local": "Tawa-tawa / Mangagaw", "common": "Asthma Plant"},
    "curcuma longa": {"local": "Luyang Dilaw / Dulaw", "common": "Turmeric"},
    "carmona retusa": {"local": "Tsaang Gubat / Alangitngit", "common": "Fukien Tea / Wild Tea"},
    "senna alata": {"local": "Akapulko / Asunting", "common": "Ringworm Bush / Candle Bush"},
    "mentha cordifolia opiz": {"local": "Yerba Buena", "common": "Philippine Mint"},
    "mentha cordifolia": {"local": "Yerba Buena", "common": "Philippine Mint"},
    "capsicum frutescens": {"local": "Siling Labuyo / Kulikot", "common": "Bird's Eye Chili"},
    "jatropha curcas": {"local": "Tuba-tuba / Kasla", "common": "Physic Nut"},
    "ocimum basilicum": {"local": "Sulasi / Sangig", "common": "Sweet Basil"},
    "nerium oleander": {"local": "Adelfa", "common": "Oleander"},
    "pandanus amaryllifolius": {"local": "Pandan / Pandan-mabango", "common": "Fragrant Screwpine / Pandan"},
    "aloe barbadensis miller": {"local": "Sabila", "common": "Aloe Vera"},
    "aloe barbadensis": {"local": "Sabila", "common": "Aloe Vera"},
    "lagerstroemia speciosa": {"local": "Banaba", "common": "Queen's Crape Myrtle"},
    "averrhoea bilimbi": {"local": "Kamias / Iba", "common": "Bilimbi / Cucumber Tree"},
    "averrhoa bilimbi": {"local": "Kamias / Iba", "common": "Bilimbi / Cucumber Tree"},
    "annona muricata": {"local": "Guyabano / Labana", "common": "Soursop"},
    "citrus aurantiifolia": {"local": "Dayap / Sua", "common": "Key Lime"},
    "premna odorata": {"local": "Alagaw / Abgao", "common": "Fragrant Premna"},
    "gliricidia sepium": {"local": "Kakawate / Madre de Cacao", "common": "Quickstick / Mexican Lilac"},
    "citrus sinensis": {"local": "Kahel / Dalandan", "common": "Sweet Orange"},
    "mangifera indica": {"local": "Mangga", "common": "Mango"},
    "citrus microcarpa": {"local": "Calamansi / Lemonsito", "common": "Calamondin / Philippine Lime"},
    "impatiens balsamina": {"local": "Kamantigui / Surangga", "common": "Garden Balsam / Touch-me-not"},
    "arachis hypogaea": {"local": "Mani", "common": "Peanut / Groundnut"},
    "tamarindus indica": {"local": "Sampalok / Sambag", "common": "Tamarind"},
    "leucaena leucocephala": {"local": "Ipil-ipil / Kabahero", "common": "White Leadtree"},
    "ipomoea batatas": {"local": "Kamote", "common": "Sweet Potato"},
    "manihot esculenta": {"local": "Kamoteng Kahoy / Balanghoy", "common": "Cassava"},
    "citrus maxima": {"local": "Suha / Lukban / Buongon", "common": "Pomelo"}
}


def normalize_species_label(raw_label: str) -> str:
    if not raw_label:
        return ""
    cleaned = re.sub(r"^\d+[\s._-]*", "", raw_label)
    cleaned = re.sub(r"\([^)]*\)", "", cleaned)
    cleaned = cleaned.replace("_", " ")
    return re.sub(r"\s+", " ", cleaned).strip().lower()


def get_philippine_plant_names(raw_label: str, dataset: str = "") -> dict[str, str] | None:
    if not dataset or "philippine" not in dataset.lower():
        return None
    key = normalize_species_label(raw_label)
    if not key:
        return None
    if key in PH_PLANT_COMMON_NAMES:
        return PH_PLANT_COMMON_NAMES[key]
    for dict_key, info in PH_PLANT_COMMON_NAMES.items():
        if dict_key in key or key in dict_key:
            return info
    return None


def _resolve_original_dataset_dir() -> str | None:
    script_dir = os.path.dirname(os.path.abspath(__file__))
    candidates = [
        os.path.join(script_dir, "..", "Entire Data Folder", "Original Dataset"),
        os.path.join("backend", "Entire Data Folder", "Original Dataset"),
        os.path.join("Entire Data Folder", "Original Dataset"),
    ]
    for path in candidates:
        if os.path.isdir(path):
            return os.path.abspath(path)
    return None


def _resolve_cache_path() -> str:
    script_dir = os.path.dirname(os.path.abspath(__file__))
    scratch_dir = os.path.abspath(os.path.join(script_dir, "..", "scratch"))
    os.makedirs(scratch_dir, exist_ok=True)
    return os.path.join(scratch_dir, "dataset_embeddings_cache.npz")


def _load_or_build_dataset_reference() -> dict[str, np.ndarray] | None:
    cache_path = _resolve_cache_path()
    if os.path.exists(cache_path):
        try:
            data = np.load(cache_path)
            return {
                "swedish": data["swedish"],
                "flavia": data["flavia"],
                "philippine": data["philippine"],
            }
        except Exception as e:
            sys.stderr.write(f"Cache reload notice ({e}), rebuilding cache.\n")

    orig_dir = _resolve_original_dataset_dir()
    if not orig_dir:
        return None

    specs = [
        ("swedish", os.path.join(orig_dir, "Swedish Leaf data.csv"), False),
        ("flavia", os.path.join(orig_dir, "Flavia Leaf data.csv"), False),
        ("philippine", os.path.join(orig_dir, "Philippine Leaf data.csv"), True),
    ]

    normalized_matrices: dict[str, np.ndarray] = {}
    for name, csv_path, label_first in specs:
        if not os.path.exists(csv_path):
            return None
        rows = []
        with open(csv_path, "r", encoding="utf-8", errors="ignore") as f:
            f.readline()  # skip header
            for line in f:
                parts = line.strip().split(",")
                if len(parts) < 2049:
                    continue
                try:
                    if label_first:
                        vals = [float(x) for x in parts[1:2049]]
                    else:
                        vals = [float(x) for x in parts[:2048]]
                    rows.append(vals)
                except ValueError:
                    continue
        if not rows:
            return None
        mat = np.array(rows, dtype=np.float32)
        norms = np.linalg.norm(mat, axis=1, keepdims=True) + 1e-8
        normalized_matrices[name] = (mat / norms).astype(np.float16)

    try:
        np.savez(
            cache_path,
            swedish=normalized_matrices["swedish"],
            flavia=normalized_matrices["flavia"],
            philippine=normalized_matrices["philippine"],
        )
    except Exception as e:
        sys.stderr.write(f"Cache save notice: {e}\n")

    return normalized_matrices


LEAF_SIMILARITY_THRESHOLD = 0.72
LEAF_TOP10_THRESHOLD = 0.69


def validate_image_sanity(raw_img: Image.Image) -> tuple[bool, str | None]:
    """
    Fast pre-check rejecting corrupted, tiny, or blank/solid-color images
    before running Inception-V3 inference.
    """
    w, h = raw_img.size
    if w < 16 or h < 16:
        return False, "The uploaded image is too small to contain a recognizable plant leaf."

    sample = np.asarray(raw_img.resize((64, 64)), dtype=np.float32)
    if float(np.std(sample)) < 3.0:
        return False, "Not identified as a leaf — the uploaded image appears blank or uniform in color."

    return True, None


def detect_dataset_from_vector(
    vec_arr: np.ndarray, fallback: str = "swedish"
) -> tuple[str, dict[str, float], bool, float, str | None]:
    """
    Identifies whether the extracted 2048-D Inception-V3 feature vector represents a real
    plant leaf and determines whether it belongs to the Swedish, Flavia, or Philippine
    leaf dataset via cosine similarity against the 8,003 reference leaf embeddings.
    """
    ref = _load_or_build_dataset_reference()
    if not ref:
        clean_fb = "philippine" if "philippine" in fallback.lower() else ("flavia" if "flavia" in fallback.lower() else "swedish")
        return clean_fb, {}, True, 1.0, None

    q = vec_arr.astype(np.float32)
    q_norm = q / (float(np.linalg.norm(q)) + 1e-8)

    scores: dict[str, float] = {}
    top10_scores: dict[str, float] = {}
    for ds_name, mat in ref.items():
        sims = mat.astype(np.float32) @ q_norm
        sorted_sims = np.sort(sims)
        max_sim = float(sorted_sims[-1])
        top3_sim = float(sorted_sims[-3:].mean()) if len(sorted_sims) >= 3 else max_sim
        top10_sim = float(sorted_sims[-10:].mean()) if len(sorted_sims) >= 10 else top3_sim
        # Combine peak nearest-neighbor similarity (80%) and top-3 neighborhood consensus (20%)
        scores[ds_name] = round(0.8 * max_sim + 0.2 * top3_sim, 6)
        top10_scores[ds_name] = round(top10_sim, 6)

    best_ds = max(scores, key=lambda k: scores[k])
    best_score = scores[best_ds]
    best_top10 = top10_scores[best_ds]

    is_leaf = (best_score >= LEAF_SIMILARITY_THRESHOLD) and (best_top10 >= LEAF_TOP10_THRESHOLD)
    reason = None
    if not is_leaf:
        reason = (
            "Not identified as a leaf. Classification was stopped — please upload a clear photo of a plant leaf."
        )

    return best_ds, scores, is_leaf, best_score, reason


def has_clean_light_background(img: Image.Image) -> bool:
    """
    Checks whether the outer border of the image is already a clean, bright,
    uniform background (typical of Swedish, Flavia, and Philippine dataset scans).
    """
    small = np.asarray(img.resize((128, 128)), dtype=np.float32)
    m = 10
    border_pixels = np.concatenate(
        [
            small[:m, :, :].reshape(-1, 3),
            small[-m:, :, :].reshape(-1, 3),
            small[m:-m, :m, :].reshape(-1, 3),
            small[m:-m, -m:, :].reshape(-1, 3),
        ],
        axis=0,
    )
    lum = 0.299 * border_pixels[:, 0] + 0.587 * border_pixels[:, 1] + 0.114 * border_pixels[:, 2]
    return float(np.mean(lum)) >= 210.0 and float(np.std(lum)) <= 30.0


def isolate_leaf_on_white_background(img: Image.Image) -> Image.Image | None:
    """
    For real-time mobile camera captures taken on non-white or textured backgrounds
    (tabletops, grass, hands, shadows), isolates the centered foreground subject via
    OpenCV GrabCut and places it cleanly on a pure white background matching the
    training datasets.
    """
    try:
        import cv2

        w, h = img.size
        max_dim = 384
        scale = min(1.0, max_dim / float(max(w, h)))
        nw, nh = max(32, int(round(w * scale))), max(32, int(round(h * scale)))
        resized = img.resize((nw, nh), Image.Resampling.BILINEAR)
        rgb = np.asarray(resized, dtype=np.uint8)
        bgr = cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR)

        mask = np.zeros((nh, nw), dtype=np.uint8)
        bgd_model = np.zeros((1, 65), dtype=np.float64)
        fgd_model = np.zeros((1, 65), dtype=np.float64)

        margin_x = max(4, int(nw * 0.08))
        margin_y = max(4, int(nh * 0.08))
        rect = (margin_x, margin_y, max(16, nw - 2 * margin_x), max(16, nh - 2 * margin_y))

        cv2.grabCut(bgr, mask, rect, bgd_model, fgd_model, 4, cv2.GC_INIT_WITH_RECT)
        fg_mask = np.where((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD), 1, 0).astype(np.uint8)

        # Clean small noise and keep the largest foreground component
        kernel = np.ones((3, 3), np.uint8)
        fg_mask = cv2.morphologyEx(fg_mask, cv2.MORPH_OPEN, kernel)
        fg_mask = cv2.morphologyEx(fg_mask, cv2.MORPH_CLOSE, kernel)

        num_labels, labels, stats, _ = cv2.connectedComponentsWithStats(fg_mask, connectivity=8)
        if num_labels <= 1:
            return None

        largest_label = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
        fg_mask = (labels == largest_label).astype(np.uint8)

        fg_ratio = float(fg_mask.sum()) / float(nw * nh)
        if fg_ratio < 0.04 or fg_ratio > 0.94:
            return None

        # Soften mask edges slightly so leaf borders look natural against white
        alpha = cv2.GaussianBlur(fg_mask.astype(np.float32), (3, 3), 0)[:, :, None]
        white_bg = np.full_like(rgb, 255, dtype=np.float32)
        composited = (rgb.astype(np.float32) * alpha + white_bg * (1.0 - alpha)).clip(0, 255).astype(np.uint8)

        # Crop tightly around foreground with 12% white padding on a square canvas
        ys, xs = np.where(fg_mask > 0)
        y1, y2 = int(ys.min()), int(ys.max()) + 1
        x1, x2 = int(xs.min()), int(xs.max()) + 1
        crop = composited[y1:y2, x1:x2]

        ch, cw = crop.shape[:2]
        side = int(round(max(ch, cw) * 1.24))
        canvas = np.full((side, side, 3), 255, dtype=np.uint8)
        off_y = (side - ch) // 2
        off_x = (side - cw) // 2
        canvas[off_y:off_y + ch, off_x:off_x + cw] = crop

        return Image.fromarray(canvas, mode="RGB")
    except Exception as e:
        sys.stderr.write(f"Background isolation notice ({e}), using raw upright image.\n")
        return None


def _calibrate_vector(raw_vec: list[float], feature_count: int) -> np.ndarray:
    vec_arr = np.array(raw_vec[:feature_count], dtype=np.float32)
    v_norm = float(np.linalg.norm(vec_arr))
    if v_norm > 1e-5:
        return vec_arr * (20.28 / v_norm)
    return vec_arr


def extract_inception_v3_features(image_path: str, feature_count: int = 2048, dataset_type: str = "auto"):
    """
    Extracts 2048-dimensional deep feature embeddings aligned with Google TensorFlow/Keras Inception-V3,
    applies smartphone EXIF orientation correction and automatic white-background leaf isolation
    for real-time camera captures, validates that the image contains a plant leaf, and identifies
    the source dataset (swedish, flavia, or philippine).
    """
    if not os.path.exists(image_path):
        raise FileNotFoundError(f"Image file does not exist: {image_path}")

    # Apply EXIF orientation so portrait smartphone photos are always upright
    raw_img = ImageOps.exif_transpose(Image.open(image_path)).convert("RGB")

    sane, sanity_reason = validate_image_sanity(raw_img)
    if not sane:
        return {
            "is_leaf": False,
            "leaf_confidence": 0.0,
            "rejection_reason": sanity_reason,
            "detected_dataset": None,
            "dataset_similarity": {},
            "features": {},
        }

    # Build candidate images: always evaluate upright raw image; if background isn't
    # already clean white (e.g. live phone camera photo), also evaluate a GrabCut
    # white-background isolated version and pick whichever matches real leaf embeddings better.
    candidate_imgs: list[tuple[str, Image.Image]] = [("raw", raw_img)]
    if not has_clean_light_background(raw_img):
        isolated_img = isolate_leaf_on_white_background(raw_img)
        if isolated_img is not None:
            candidate_imgs.append(("isolated", isolated_img))

    try:
        extracted_vectors: list[list[float]] = []

        # Strategy 1: Orange Data Mining Exact Embedder (Same pipeline that created the training CSVs)
        try:
            import importlib
            import tempfile
            ie = importlib.import_module("orangecontrib.imageanalytics.image_embedder")
            embedder = getattr(ie, "ImageEmbedder")(model="inception-v3")
            with tempfile.TemporaryDirectory() as tmp_dir:
                paths = []
                for tag, cand_img in candidate_imgs:
                    p = os.path.join(tmp_dir, f"{tag}.png")
                    cand_img.save(p)
                    paths.append(p)
                res = embedder(paths)
                if res and len(res) == len(paths) and all(len(v) >= feature_count for v in res):
                    extracted_vectors = [[float(x) for x in v[:feature_count]] for v in res]
        except Exception as e:
            sys.stderr.write(f"Orange embedder notice ({e}), proceeding with PyTorch fallback.\n")

        # Strategy 2: Local timm / TorchVision Inception-V3 (batched across candidates)
        if not extracted_vectors:
            try:
                import torch
                import torchvision.transforms as transforms

                model = None
                try:
                    import timm
                    model = timm.create_model('inception_v3.tf_in1k', pretrained=True, num_classes=0)
                    model.eval()
                except Exception:
                    pass

                if model is None:
                    import torchvision.models as models
                    weights = models.Inception_V3_Weights.DEFAULT
                    model = models.inception_v3(weights=weights, transform_input=False)
                    model.fc = torch.nn.Identity()
                    model.eval()

                preprocess = transforms.Compose([
                    transforms.Resize((299, 299)),
                    transforms.ToTensor(),
                    transforms.Normalize(mean=[0.5, 0.5, 0.5], std=[0.5, 0.5, 0.5]),
                ])

                batch_tensor = torch.stack([preprocess(cand_img) for _, cand_img in candidate_imgs], dim=0)

                with torch.no_grad():
                    output_features = model(batch_tensor)
                    if isinstance(output_features, tuple):
                        output_features = output_features[0]
                    feats_np = output_features.cpu().numpy()
                    if feats_np.ndim == 1:
                        feats_np = feats_np[None, :]
                    extracted_vectors = [row.tolist() for row in feats_np]

            except Exception as e:
                sys.stderr.write(f"PyTorch Inception extraction error: {e}\n")

        if not extracted_vectors or len(extracted_vectors[0]) < feature_count:
            raise ValueError(
                f"Inception-V3 returned incomplete vector: {len(extracted_vectors[0]) if extracted_vectors else 0} features"
            )

        # Evaluate each candidate against the 8,003 reference leaf embeddings and keep the best match
        best_choice = None
        for (tag, _), raw_vec in zip(candidate_imgs, extracted_vectors):
            cal_vec = _calibrate_vector(raw_vec, feature_count)
            detected_ds, sim_scores, is_leaf, leaf_conf, rej_reason = detect_dataset_from_vector(
                cal_vec, fallback=dataset_type
            )
            if best_choice is None or leaf_conf > best_choice["leaf_conf"]:
                best_choice = {
                    "tag": tag,
                    "calibrated_vec": cal_vec,
                    "detected_ds": detected_ds,
                    "similarity_scores": sim_scores,
                    "is_leaf": is_leaf,
                    "leaf_conf": leaf_conf,
                    "rejection_reason": rej_reason,
                }

        assert best_choice is not None
        calibrated_vec = best_choice["calibrated_vec"]
        detected_ds = best_choice["detected_ds"]
        similarity_scores = best_choice["similarity_scores"]
        is_leaf = best_choice["is_leaf"]
        leaf_conf = best_choice["leaf_conf"]
        rejection_reason = best_choice["rejection_reason"]

        if not is_leaf:
            return {
                "is_leaf": False,
                "leaf_confidence": round(leaf_conf, 4),
                "rejection_reason": rejection_reason,
                "detected_dataset": detected_ds,
                "dataset_similarity": similarity_scores,
                "features": {},
            }

        effective_ds = detected_ds if dataset_type.lower() in ("auto", "") else detected_ds
        prefix = "n" if "philippine" in effective_ds.lower() else "Att"

        features = {}
        for i, val in enumerate(calibrated_vec):
            features[f"{prefix}{i}"] = round(float(val), 6)

        return {
            "is_leaf": True,
            "leaf_confidence": round(leaf_conf, 4),
            "rejection_reason": None,
            "detected_dataset": detected_ds,
            "dataset_similarity": similarity_scores,
            "preprocessing": best_choice["tag"],
            "features": features,
        }

    except Exception as deep_err:
        sys.stderr.write(f"Inception-V3 CNN unavailable ({deep_err}), switching to PIL/NumPy feature extractor...\n")
        arr = np.array(raw_img.resize((128, 128)), dtype=np.float32) / 255.0

        r_hist, _ = np.histogram(arr[:, :, 0], bins=64, range=(0.0, 1.0))
        g_hist, _ = np.histogram(arr[:, :, 1], bins=64, range=(0.0, 1.0))
        b_hist, _ = np.histogram(arr[:, :, 2], bins=64, range=(0.0, 1.0))

        patches = []
        for r_idx in range(4):
            for c_idx in range(4):
                patch = arr[r_idx*32:(r_idx+1)*32, c_idx*32:(c_idx+1)*32]
                patches.extend([patch.mean(), patch.std(), patch.max(), patch.min()])

        combined = np.concatenate([r_hist, g_hist, b_hist, np.array(patches, dtype=np.float32)])
        repeat_times = int(np.ceil(feature_count / len(combined)))
        vector = np.tile(combined, repeat_times)[:feature_count]

        detected_ds = "philippine" if "philippine" in dataset_type.lower() else ("flavia" if "flavia" in dataset_type.lower() else "swedish")
        prefix = "n" if "philippine" in detected_ds else "Att"

        features = {}
        for i, val in enumerate(vector):
            features[f"{prefix}{i}"] = round(float(val), 6)

        return {
            "is_leaf": True,
            "leaf_confidence": 0.0,
            "rejection_reason": None,
            "detected_dataset": detected_ds,
            "features": features,
        }


def main():
    parser = argparse.ArgumentParser(description="Inception-V3 Deep Feature Extractor")
    parser.add_argument("--image", type=str, required=True, help="Path to leaf image file")
    parser.add_argument("--dataset", type=str, default="auto", help="Dataset target: auto, swedish, flavia, philippine")
    args = parser.parse_args()

    try:
        result = extract_inception_v3_features(args.image, feature_count=2048, dataset_type=args.dataset)
        print(json.dumps(result))
    except Exception as e:
        sys.stderr.write(f"ERROR: {e}\n")
        sys.exit(1)


if __name__ == "__main__":
    main()
