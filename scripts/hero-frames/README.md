# Hero camera-move frames

`public/hero-frames/{desktop,mobile}/001–080.webp` are a 2.5D camera push-in
rendered from the real hero photograph. Nothing in them is generated: each
frame re-projects `public/images/hero.webp` using a depth map, so the couple,
the mandapam and the light are exactly what was photographed.

1. `depth.py` estimates depth with
   [Depth Anything V2 Small](https://huggingface.co/depth-anything/Depth-Anything-V2-Small-hf)
   (Apache-2.0). It runs on CPU in a few seconds.
2. `render.py` moves a virtual camera toward the couple: near layers (the
   pillar) grow faster than far ones (the corridor), which gives the parallax.
   Frame 1 is the untouched photograph, so it matches the static hero in
   `index.html`. Desktop frames are 1280×853; mobile frames are a 576×1024
   portrait crop around the couple, taken at source resolution (no upscaling).

```sh
pip install torch transformers pillow numpy opencv-python
python depth.py ../../public/images/hero.webp depth.npy
python render.py ../../public/images/hero.webp depth.npy ../../public/hero-frames
```

Replace the hero photograph, rerun both scripts, and update `FOCUS` in
`render.py` to the new subject's position.
