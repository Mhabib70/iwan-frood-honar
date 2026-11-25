#!/usr/bin/env python3
"""Ball silhouette v3: chroma-based + radial circle fit (excludes neutral shadow)."""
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

# chroma: teal tint only (shadow is neutral r≈g≈b)
chroma = np.maximum(np.maximum(r, g), b) - np.minimum(np.minimum(r, g), b)
tealish = (g - r > 9) & (g > 45) & (chroma > 12)
tealish = ndimage.binary_closing(tealish, structure=np.ones((5, 5)))
tealish = ndimage.binary_fill_holes(tealish)
lab, n = ndimage.label(tealish)
sizes = ndimage.sum(tealish, lab, range(1, n + 1))
ball = ndimage.binary_fill_holes(lab == int(np.argmax(sizes)) + 1)

ys, xs = np.nonzero(ball)
bx0, bx1, by0, by1 = xs.min() + x0w, xs.max() + x0w, ys.min() + y0w, ys.max() + y0w
print(f"chroma-ball bbox: x {bx0}..{bx1} (w {bx1-bx0+1}), y {by0}..{by1} (h {by1-by0+1})")

# radial fit: for each angle, max radius of mask
cy0, cx0 = (by0 + by1) / 2 - y0w, (bx0 + bx1) / 2 - x0w
angs = np.linspace(0, 2 * np.pi, 720, endpoint=False)
rad = np.zeros(720)
for i, th in enumerate(angs):
    rr = 0
    for t in np.arange(2, 130, 1.0):
        yy = int(round(cy0 + t * np.sin(th)))
        xx = int(round(cx0 + t * np.cos(th)))
        if 0 <= yy < ball.shape[0] and 0 <= xx < ball.shape[1] and ball[yy, xx]:
            rr = t
    rad[i] = rr
print(f"radial: median {np.median(rad):.1f}  mean {rad.mean():.1f}  p10 {np.percentile(rad,10):.1f}  p90 {np.percentile(rad,90):.1f}  min {rad.min():.1f} max {rad.max():.1f}")

# refine center: minimize variance of radius
best = None
for dy in np.arange(-6, 6.5, 1.0):
    for dx in np.arange(-6, 6.5, 1.0):
        cy, cx = cy0 + dy, cx0 + dx
        rr = np.zeros(720)
        for i, th in enumerate(angs):
            t = 0
            for q in np.arange(2, 130, 1.0):
                yy = int(round(cy + q * np.sin(th)))
                xx = int(round(cx + q * np.cos(th)))
                if 0 <= yy < ball.shape[0] and 0 <= xx < ball.shape[1] and ball[yy, xx]:
                    t = q
            rr[i] = t
        v = rr.std()
        if best is None or v < best[0]:
            best = (v, cx + x0w, cy + y0w, rr.mean())
v, ccx, ccy, rmean = best
print(f"circle fit: center ({ccx:.1f}, {ccy:.1f})  r_mean={rmean:.1f}  d={2*rmean:.1f}  std={v:.2f}")

# where does chroma fall below threshold radially (soft edge extent)? use lower threshold
soft = (g - r > 4) & (chroma > 6)
rs = np.zeros(720)
for i, th in enumerate(angs):
    t = 0
    for q in np.arange(2, 150, 1.0):
        yy = int(round((ccy - y0w) + q * np.sin(th)))
        xx = int(round((ccx - x0w) + q * np.cos(th)))
        if 0 <= yy < soft.shape[0] and 0 <= xx < soft.shape[1] and soft[yy, xx]:
            t = q
    rs[i] = t
print(f"soft-edge radial: median {np.median(rs):.1f}  p95 {np.percentile(rs,95):.1f}  max {rs.max():.1f}")

# ---- component constants ----
import math
d_hard = 2 * rmean
d_soft = 2 * np.percentile(rs, 95)
need = max(d_soft + 2, d_hard + 4)
box_px = int(math.ceil(need / 0.9359))
scale = 1.1256
print(f"\nhard d={d_hard:.1f}px  soft d={d_soft:.1f}px  → cover ≥ {need:.1f}px")
print(f"SPHERE box {box_px}px → static ball visual {0.9359*box_px:.1f}px")
l, t = ccx - box_px / 2, ccy - box_px / 2
cs = box_px * scale
cl, ct = ccx - cs / 2, ccy - cs / 2
print(f"CANVAS {cs:.1f}px → silhouette {0.92*cs:.1f}px  (margin over static ball: {0.92*cs - 0.9359*box_px:.1f}px)")
print(f"\nSPHERE = {{ left: {l/W:.6f}, top: {t/H:.6f}, width: {box_px/W:.6f}, height: {box_px/H:.6f} }};")
print(f"CANVAS = {{ left: {cl/W:.6f}, top: {ct/H:.6f}, width: {cs/W:.6f}, height: {cs/H:.6f} }};")
