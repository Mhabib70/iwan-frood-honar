#!/usr/bin/env python3
"""Validate generated images: decode, dimensions, blankness check."""
from PIL import Image
import os

d = "/home/z/my-project/public/images"
issues = []
for f in sorted(os.listdir(d)):
    p = os.path.join(d, f)
    try:
        im = Image.open(p).convert("RGB")
        w, h = im.size
        small = im.resize((64, 64))
        px = list(small.getdata())
        # near-white ratio & stddev of luminance
        lum = [0.299 * r + 0.587 * g + 0.114 * b for r, g, b in px]
        mean = sum(lum) / len(lum)
        var = sum((x - mean) ** 2 for x in lum) / len(lum)
        near_white = sum(1 for x in lum if x > 245) / len(lum)
        status = "OK"
        if var < 40 or near_white > 0.95:
            status = "SUSPECT-BLANK"
            issues.append(f)
        print(f"{f:28s} {w}x{h}  var={var:7.0f} white%={near_white*100:4.1f}  {status}")
    except Exception as e:
        print(f"{f:28s} ERROR {e}")
        issues.append(f)
print("\nISSUES:", issues if issues else "none")
