"""Estimate a depth map for the hero photograph with Depth Anything V2 Small."""
import sys

import numpy as np
from PIL import Image
from transformers import pipeline

src, out = sys.argv[1], sys.argv[2]
image = Image.open(src).convert("RGB")
estimator = pipeline(
    "depth-estimation", model="depth-anything/Depth-Anything-V2-Small-hf", device="cpu"
)
depth = estimator(image)["predicted_depth"].squeeze().numpy().astype(np.float32)
depth = np.array(Image.fromarray(depth).resize(image.size, Image.BICUBIC))
# Depth Anything returns relative inverse depth: larger means nearer.
depth = (depth - depth.min()) / (depth.max() - depth.min())
np.save(out, depth)
Image.fromarray((depth * 255).astype(np.uint8)).save(out.replace(".npy", ".png"))
print("depth", depth.shape, float(depth.mean()))
