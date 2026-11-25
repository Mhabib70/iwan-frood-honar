#!/usr/bin/env python3
"""Circle fit v4: strict teal core, Kasa least-squares, shadow arc excluded."""
import numpy as np
from PIL import Image

NEW = "/home/z/my-project/upload/file_000000002df08210ae20927beeaa6778.png"
im = Image.open(NEW).convert("RGB")
a = np.asarray(im).astype(np.float64)
H, W, _ = a.shape
r, g, b = a[..., 0], a[..., 1], a[..., 2]

# strict teal core (saturated glass body; shadow is neutral/near-neutral)
core = (g > r + 25) & (b > r + 15) & (g > 60)
ys, xs = np.nonzero(core)
x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
cx0, cy0 = (x0 + x1) / 2, (y0 + y1) / 2
print(f"strict teal core: x {x0}..{x1} (w {x1-x0+1}), y {y0}..{y1} (h {y1-y0+1}), center ({cx0:.1f},{cy0:.1f})")

# per-row extent
print("per-row [xmin..xmax] width:")
rows = {}
for yy in range(y0, y1 + 1, 8):
    xr = xs[ys == yy]
    if len(xr):
        rows[yy] = (xr.min(), xr.max())
        print(f"  y={yy}: {xr.min()}..{xr.max()}  w={xr.max()-xr.min()+1}")

# edge points for circle fit: left edge all rows; right edge only y <= cy0+10 (shadow-free)
pts = []
for yy in sorted(rows):
    xl, xr = rows[yy]
    pts.append((xl, yy))
    if yy <= cy0 + 10:
        pts.append((xr, yy))
pts = np.array(pts, float)
# also top/bottom extremes near center column
col = xs[(ys > cy0 - 6) & (ys < cy0 + 6)]
pts = np.vstack([pts, [[col.min(), cy0], [col.max(), cy0]]])

# Kasa circle fit: minimize |x²+y² + D·x + E·y + F|²
A = np.c_[pts[:, 0], pts[:, 1], np.ones(len(pts))]
bb = -(pts[:, 0] ** 2 + pts[:, 1] ** 2)
D, E, F = np.linalg.lstsq(A, bb, rcond=None)[0]
cx, cy = -D / 2, -E / 2
R = np.sqrt(cx * cx + cy * cy - F)
resid = np.sqrt((pts[:, 0] - cx) ** 2 + (pts[:, 1] - cy) ** 2) - R
print(f"\ncircle fit: center ({cx:.1f}, {cy:.1f})  R={R:.1f}  D={2*R:.1f}")
print(f"residual: mean {resid.mean():.2f}  std {resid.std():.2f}  max|{np.abs(resid).max():.1f}|")

# sanity: implied extents
print(f"implied bbox: x {cx-R:.0f}..{cx+R:.0f}, y {cy-R:.0f}..{cy+R:.0f}")

# dark rim just outside teal core (bottom): check chroma band y 800..820
band = a[800:822, int(cx-40):int(cx+40)]
rb, gb, bb2 = band[..., 0], band[..., 1], band[..., 2]
chroma_b = np.maximum(np.maximum(rb, gb), bb2) - np.minimum(np.minimum(rb, gb), bb2)
lum_b = 0.299 * rb + 0.587 * gb + 0.114 * bb2
teal_dark = (gb > rb + 8) & (chroma_b > 10) & (lum_b < 200)
ysb, xsb = np.nonzero(teal_dark)
if len(ysb):
    print(f"dark-teal rim below core: y {800+ysb.min()}..{800+ysb.max()}, x {int(cx-40)+xsb.min()}..{int(cx-40)+xsb.max()}")

# ---- final component constants ----
import math
cx, cy, R = float(cx), float(cy), float(R)
need = 2 * R + 6                       # cover circle + 6px margin (soft edge)
box_px = int(math.ceil(need / 0.9359))
scale = 1.1256
print(f"\ncover ≥ {need:.1f}px → SPHERE box {box_px}px (static ball visual {0.9359*box_px:.1f}px)")
l, t = cx - box_px / 2, cy - box_px / 2
cs = box_px * scale
cl, ct = cx - cs / 2, cy - cs / 2
print(f"CANVAS {cs:.1f}px → silhouette {0.92*cs:.1f}px (covers static ball by {0.92*cs - 0.9359*box_px:.1f}px)")
print(f"\nSPHERE = {{")
print(f"  left: {l/W:.6f},")
print(f"  top: {t/H:.6f},")
print(f"  width: {box_px/W:.6f},")
print(f"  height: {box_px/H:.6f},")
print("};")
print(f"CANVAS = {{")
print(f"  left: {cl/W:.6f},")
print(f"  top: {ct/H:.6f},")
print(f"  width: {cs/W:.6f},")
print(f"  height: {cs/H:.6f},")
print("};")
