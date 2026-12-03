"""Render a 2.5D camera push-in from one photograph and its depth map.

Every frame is a re-projection of the real photograph: nothing is invented.
Near layers (the pillar) grow faster than far ones (the corridor), which gives
the parallax of a camera moving into the mandapam. Frame 1 is the untouched
photograph, so it matches the static hero that paints before JavaScript.
"""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

src, depth_path, out_dir = sys.argv[1], sys.argv[2], Path(sys.argv[3])
FRAMES = 80
FOCUS = (0.66, 0.47)  # the couple, as a fraction of width and height
FAR_ZOOM, NEAR_ZOOM = 0.07, 0.22  # extra scale at the end of the move
DRIFT = (-0.018, -0.012)  # the camera eases slightly toward the couple
# Centre of the 576px-wide mobile crop. With the phone CSS (object-position
# 66%) the visible window on 9:19.5 to 9:16 phones falls inside this crop;
# src/animations/heroFrames.ts reads the same numbers from MOBILE_CROP.
MOBILE_CROP_X = 0.62

image = np.array(Image.open(src).convert("RGB"))
h, w = image.shape[:2]
depth = np.load(depth_path)
depth = cv2.GaussianBlur(depth, (0, 0), 12)
ys, xs = np.mgrid[0:h, 0:w].astype(np.float32)
fx, fy = FOCUS[0] * w, FOCUS[1] * h

targets = {
    # name: (crop box in source pixels, output size)
    "desktop": ((0, 0, w, h), (1280, 853)),
    "mobile": ((int(MOBILE_CROP_X * w) - 288, 0, int(MOBILE_CROP_X * w) + 288, h), (576, 1024)),
}
for name in targets:
    (out_dir / name).mkdir(parents=True, exist_ok=True)

for i in range(FRAMES):
    t = i / (FRAMES - 1)
    scale = 1 + t * (FAR_ZOOM + (NEAR_ZOOM - FAR_ZOOM) * depth)
    shift_x, shift_y = DRIFT[0] * w * t, DRIFT[1] * h * t
    map_x = (fx + (xs - fx) / scale - shift_x * depth).astype(np.float32)
    map_y = (fy + (ys - fy) / scale - shift_y * depth).astype(np.float32)
    frame = cv2.remap(image, map_x, map_y, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
    for name, ((x0, y0, x1, y1), size) in targets.items():
        crop = Image.fromarray(frame[y0:y1, x0:x1]).resize(size, Image.LANCZOS)
        quality = 60 if name == "desktop" else 58
        crop.save(out_dir / name / f"{i + 1:03d}.webp", quality=quality, method=6)

for name in targets:
    files = sorted((out_dir / name).glob("*.webp"))
    print(name, len(files), round(sum(f.stat().st_size for f in files) / 1e6, 2), "MB")
