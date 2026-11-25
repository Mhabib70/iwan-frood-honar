#!/usr/bin/env python3
"""Precise ball silhouette in new hero reference (v2).

ball = teal-saturated OR clearly darker than local interior (dark rim)
shadow = neutral gray soft → excluded
"""
import numpy as np
from PIL import Image
from scipy import ndimage

NEW = "/home/z/my-project/upload/file_000000002df08210ae20927beeaa6778.png"
im = Image.open(NEW).convert("RGB")
a = np.asarray(im).astype(np.float64)
H, W, _ = a.shape

x0w, x1w, y0w, y1w = 480, 780, 570, 890
sub = a[y0w:y1w, x0w:x1w]
r, g, b = sub[..., 0], sub[..., 1], sub[..., 2]
lum = 0.299 * r + 0.587 * g + 0.114 * b

teal = (g > r + 12) & (b > r + 4) & (g > 50)
dark = lum < 178
ball = teal | dark
ball = ndimage.binary_closing(ball, structure=np.ones((5, 5)))
ball = ndimage.binary_fill_holes(ball)
lab, n = ndimage.label(ball)
sizes = ndimage.sum(ball, lab, range(1, n + 1))
big = int(np.argmax(sizes)) + 1
ball = ndimage.binary_fill_holes(lab == big)

ys, xs = np.nonzero(ball)
bx0, bx1 = xs.min() + x0w, xs.max() + x0w
by0, by1 = ys.min() + y0w, ys.max() + y0w
bw, bh = bx1 - bx0 + 1, by1 - by0 + 1
ccx, ccy = (bx0 + bx1) / 2, (by0 + by1) / 2
print(f"ball silhouette bbox: x {bx0}..{bx1} (w {bw}), y {by0}..{by1} (h {bh})")
print(f"center ({ccx:.1f}, {ccy:.1f})  mean_d={(bw+bh)/2:.1f}  area={int(sizes.max())}")

# per-row widths every 15 rows → roundness
print("per-row widths:")
for yy in range(by0, by1 + 1, 15):
    row = ball[yy - y0w]
    xr = np.nonzero(row)[0]
    if len(xr):
        print(f"  y={yy}: x {xr.min()+x0w}..{xr.max()+x0w}  w={xr.max()-xr.min()+1}")

# teal-only bbox for comparison
t2 = (g > r + 25) & (b > r + 15) & (g > 60)
ys2, xs2 = np.nonzero(t2)
print(f"teal-core bbox: x {xs2.min()+x0w}..{xs2.max()+x0w}, y {ys2.min()+y0w}..{ys2.max()+y0w}")

# soft shadow extent (neutral, slightly darker than local bg) below-right
neutral = (np.abs(r - g) < 8) & (np.abs(g - b) < 8) & (lum < 238) & (lum >= 178)
neutral &= ~ball
lab2, n2 = ndimage.label(neutral)
if n2:
    sizes2 = ndimage.sum(neutral, lab2, range(1, n2 + 1))
    order = np.argsort(sizes2)[::-1][:3]
    for k in order:
        m = lab2 == (k + 1)
        ys3, xs3 = np.nonzero(m)
        print(f"neutral-dark blob: size {int(sizes2[k])}, x {xs3.min()+x0w}..{xs3.max()+x0w}, y {ys3.min()+y0w}..{ys3.max()+y0w}")

# ---- proposed component constants ----
import math
need_px = max(bw, bh) + 2                     # cover silhouette + 2px margin
box_px = int(math.ceil(need_px / 0.9359))     # static png ball visual = 0.9359 * box
scale = 1.1256
print(f"\nneed cover ≥ {need_px}px → SPHERE box {box_px}px square (ball visual {0.9359*box_px:.1f}px)")
l, t = ccx - box_px / 2, ccy - box_px / 2
cs = box_px * scale
cl, ct = ccx - cs / 2, ccy - cs / 2
print(f"SPHERE px: left {l:.1f} top {t:.1f} size {box_px}")
print(f"CANVAS px: left {cl:.1f} top {ct:.1f} size {cs:.1f} (silhouette ≈ {0.92*cs:.1f}px)")
print("\nSPHERE = {")
print(f"  left: {l/W:.6f},")
print(f"  top: {t/H:.6f},")
print(f"  width: {box_px/W:.6f},")
print(f"  height: {box_px/H:.6f},")
print("};")
print("CANVAS = {")
print(f"  left: {cl/W:.6f},")
print(f"  top: {ct/H:.6f},")
print(f"  width: {cs/W:.6f},")
print(f"  height: {cs/H:.6f},")
print("};")
print(f"aspectRatio: \"{W} / {H}\"")
