#!/usr/bin/env python3
"""Remove purple/magenta light reflections from skin (e.g. near the eyes)."""

from __future__ import annotations

import argparse
import sys
import urllib.request
from pathlib import Path

import cv2
import mediapipe as mp
import numpy as np

MODEL_PATH = Path(__file__).resolve().parent.parent / "models" / "face_landmarker.task"
MODEL_URL = (
    "https://storage.googleapis.com/mediapipe-models/"
    "face_landmarker/face_landmarker/float16/1/face_landmarker.task"
)

# Face oval indices from MediaPipe.
FACE_OVAL = [
    10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378,
    400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54,
    103, 67, 109,
]


def _ensure_model() -> None:
    if MODEL_PATH.exists():
        return
    MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
    print(f"Downloading face landmarker model to {MODEL_PATH}...")
    urllib.request.urlretrieve(MODEL_URL, MODEL_PATH)


def _face_mask(image_bgr: np.ndarray) -> np.ndarray | None:
    _ensure_model()
    h, w = image_bgr.shape[:2]
    rgb = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2RGB)
    options = mp.tasks.vision.FaceLandmarkerOptions(
        base_options=mp.tasks.BaseOptions(model_asset_path=str(MODEL_PATH)),
        running_mode=mp.tasks.vision.RunningMode.IMAGE,
    )
    with mp.tasks.vision.FaceLandmarker.create_from_options(options) as landmarker:
        mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb)
        result = landmarker.detect(mp_image)
    if not result.face_landmarks:
        return None

    pts = np.array(
        [(lm.x * w, lm.y * h) for lm in result.face_landmarks[0]],
        dtype=np.int32,
    )
    mask = np.zeros((h, w), dtype=np.uint8)
    oval = pts[FACE_OVAL]
    cv2.fillConvexPoly(mask, cv2.convexHull(oval), 255)
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15))
    mask = cv2.erode(mask, kernel, iterations=1)
    return mask


def remove_purple_reflections(image_bgr: np.ndarray) -> np.ndarray:
    h, w = image_bgr.shape[:2]
    hsv = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2HSV)
    ycrcb = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2YCrCb)

    purple_masks = [
        cv2.inRange(hsv, np.array([110, 30, 30]), np.array([175, 255, 255])),
        cv2.inRange(hsv, np.array([125, 20, 50]), np.array([165, 200, 255])),
    ]
    purple = purple_masks[0]
    for extra in purple_masks[1:]:
        purple = cv2.bitwise_or(purple, extra)

    skin = cv2.inRange(ycrcb, np.array([0, 133, 77]), np.array([255, 173, 140]))
    mask = cv2.bitwise_and(purple, skin)

    face = _face_mask(image_bgr)
    if face is not None:
        mask = cv2.bitwise_and(mask, face)
    else:
        # Close-up portraits: focus on upper two-thirds when no face is detected.
        upper = np.zeros((h, w), dtype=np.uint8)
        upper[: int(h * 0.72), :] = 255
        mask = cv2.bitwise_and(mask, upper)

    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))
    mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, kernel, iterations=1)
    mask = cv2.dilate(mask, kernel, iterations=1)

    if not mask.any():
        return image_bgr

    fixed = cv2.inpaint(image_bgr, mask, inpaintRadius=10, flags=cv2.INPAINT_NS)
    # Gentle blend so inpainted skin matches surrounding tone.
    alpha = cv2.GaussianBlur(mask.astype(np.float32) / 255.0, (21, 21), 0)[..., None]
    blended = (
        fixed.astype(np.float32) * alpha + image_bgr.astype(np.float32) * (1.0 - alpha)
    ).astype(np.uint8)
    return cv2.bilateralFilter(blended, d=5, sigmaColor=18, sigmaSpace=18)


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Remove purple light reflections from skin near the eyes."
    )
    parser.add_argument("input", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()

    image = cv2.imread(str(args.input))
    if image is None:
        print(f"Could not read {args.input}", file=sys.stderr)
        return 1

    fixed = remove_purple_reflections(image)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    suffix = args.output.suffix.lower()
    if suffix in {".jpg", ".jpeg"}:
        cv2.imwrite(str(args.output), fixed, [cv2.IMWRITE_JPEG_QUALITY, 95])
    else:
        cv2.imwrite(str(args.output), fixed)
    print(f"Wrote {args.output}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
