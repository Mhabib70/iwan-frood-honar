#!/usr/bin/env python3
"""Measure the exact sphere silhouette in the new hero reference.

- precise bbox including dark rim (not only saturated teal core)
- per-row silhouette widths to confirm roundness
- luminance profile below the ball (cast shadow detection)
- outputs proposed SPHERE / CANVAS normalized boxes for hero-marble.tsx
"""
import numpy as np
from PIL import Image

NEW = "/home/z/my-project/upload/file_000000002df08210ae20927beeaa6778.png"
im = Image.open(NEW).convert("RGB")
a = np.asarray(im).astype(np.float64)
H, W, _ = a.shape

# local window around the teal bbox (535..703, 628..804) with generous margin
x0w, x1w, y0w, y1w = 440, 800, 520, 940
sub = a[y0w:y1w, x0w:x1w]
r, g, b = sub[..., 0], sub[..., 1], sub[..., 2]
lum = 0.299 * r + 0.587 * g + 0.114 * b

# interior background estimate: ring just outside the teal bbox
m = 14
ring = []
for (yy, xx) in [(628 - m, 619), (804 + m, 619), (716, 535 - m), (716, 703 + m)]:
    y, x = yy - y0w, xx - x0w
    if 0 <= y < sub.shape[0] and 0 <= x < sub.shape[1]:
        ring.append(sub[max(0, y - 3):y + 4, max(0, x - 3):x + 4].reshape(-1, 3))
ring = np.concatenate(ring)
bg_mean = ring.mean(axis=0)
print("interior bg near sphere (mean RGB):", bg_mean.round(1))

# distance from interior background color
dist = np.sqrt(((sub - bg_mean[None, None, :]) ** 2).sum(axis=2))
sil = dist > 26.0  # clearly not interior background
ys, xs = np.nonzero(sil)
bx0, bx1, by0, by1 = xs.min() + x0w, xs.max() + x0w, ys.min() + y0w, ys.max() + y0w
print(f"silhouette bbox px: x {bx0}..{bx1} (w {bx1-bx0+1}), y {by0}..{by1} (h {by1-by0+1})")
print(f"silhouette center: ({(bx0+bx1)/2:.1f}, {(by0+by1)/2:.1f})  d={(bx1-bx0+by1-by0+2)/2:.1f}")

# per-row widths (roundness check) — sample every 10 rows
print("per-row widths:")
for yy in range(by0, by1 + 1, 10):
    row = sil[yy - y0w]
    xr = np.nonzero(row)[0]
    if len(xr):
        print(f"  y={yy}: x {xr.min()+x0w}..{xr.max()+x0w}  w={xr.max()-xr.min()+1}")

# luminance profile straight below the ball (cast shadow?)
cx = 619
col = lum[:, cx - x0w]
print("\nlum below ball center column (y 800..936 step 4):")
print("  ", [round(float(col[yy - y0w]), 0) for yy in range(800, 937, 4)])
print("lum above ball center column (y 520..630 step 4):")
print("  ", [round(float(col[yy - y0w]), 0) for yy in range(520, 631, 4)])

# darkest rows under the ball → shadow extent (delta vs interior bg lum)
bg_lum = 0.299 * bg_mean[0] + 0.587 * bg_mean[1] + 0.114 * bg_mean[2]
prof = lum[:, (619 - 60) - x0w:(619 + 60) - x0w].mean(axis=1)
ys_shadow = [yy + y0w for yy in range(by1 - y0w + 2, y1w - y0w) if prof[yy] < bg_lum - 4]
print("\nshadow rows below ball (mean-lum < bg-4):", ys_shadow[:5], "...", ys_shadow[-5:] if ys_shadow else "none",
      f"count={len(ys_shadow)}")

# --- proposed boxes ---
sw = bx1 - bx0 + 1  # silhouette w
sh = by1 - by0 + 1  # silhouette h
print(f"\nsilhouette: w={sw} h={sh}  aspect={sw/sh:.3f}")

# static overlay: square box; static png ball visual = 0.9359 * box  → box = max_dim / 0.9359 + margin
import math
need = max(sw, sh) / 0.9359
box_px = int(math.ceil(need / 2.0) * 2)  # even
ccx, ccy = (bx0 + bx1) / 2, (by0 + by1) / 2
print(f"proposed SPHERE box: {box_px}px square, center ({ccx:.1f},{ccy:.1f}) → "
      f"ball visual ≈ {0.9359*box_px:.1f}px (need ≥ {max(sw, sh)})")
l = ccx - box_px / 2
t = ccy - box_px / 2
print(f"  px: left={l:.1f} top={t:.1f}")
print(f"  norm: left={l/W:.6f} top={t/H:.6f} width={box_px/W:.6f} height={box_px/H:.6f}")
scale = 1.1256
cl, ct = ccx - box_px * scale / 2, ccy - box_px * scale / 2
cs = box_px * scale
print(f"proposed CANVAS box: {cs:.1f}px square → silhouette ≈ {0.92*cs:.1f}px")
print(f"  norm: left={cl/W:.6f} top={ct/H:.6f} width={cs/W:.6f} height={cs/H:.6f}")
print(f"\nimage: {W}x{H} aspect {W/H:.4f}")
