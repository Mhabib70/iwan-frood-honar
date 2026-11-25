"""Zoomed QA crops: tip, feet, right shadow, left edge — reference vs composite."""
import numpy as np
from PIL import Image

ref = Image.open("/home/z/my-project/upload/file_000000002df08210ae20927beeaa6778.png").convert("RGB")
comp = Image.open("/tmp/qa_white.png")
pat = Image.open("/tmp/qa_pattern.png")

regions = {
    "tip":   (520, 30, 740, 180),
    "feet":  (260, 1100, 560, 1240),
    "feetR": (700, 1100, 1000, 1240),
    "right": (860, 500, 1010, 900),
    "left":  (270, 500, 420, 900),
}
for name, (x0, y0, x1, y1) in regions.items():
    w, h = x1 - x0, y1 - y0
    combo = Image.new("RGB", (w * 3 + 24, h), (170, 170, 170))
    combo.paste(ref.crop((x0, y0, x1, y1)), (0, 0))
    combo.paste(comp.crop((x0, y0, x1, y1)), (w + 12, 0))
    combo.paste(pat.crop((x0, y0, x1, y1)), (w * 2 + 24, 0))
    combo.save(f"/tmp/qa_zoom_{name}.png")
    print("saved", f"/tmp/qa_zoom_{name}.png", combo.size)
