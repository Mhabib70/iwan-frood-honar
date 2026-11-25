#!/usr/bin/env python3
"""Crop hero-arch-marble.png to its ink bbox (frame + soft shadow), pad 4px.

- crop on alpha>2 bbox so no semi-transparent shadow ink is clipped
- border rows/cols of the crop must be alpha==0 (no hard rectangle edge)
- then re-measure the ball silhouette on the cropped image and print
  the final SPHERE / CANVAS constants + aspectRatio for hero-marble.tsx
"""
import numpy as np
from PIL import Image
from scipy import ndimage

SRC = "/home/z/my-project/public/images/hero-arch-marble.png"
im = Image.open(SRC)
a = np.asarray(im)
H, W = a.shape[:2]
al = a[..., 3].astype(int)

ys, xs = np.nonzero(al > 2)
x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
print(f"ink bbox (alpha>2): x {x0}..{x1}, y {y0}..{y1}  (of {W}x{H})")
solid = al > 250
ys2, xs2 = np.nonzero(solid)
print(f"solid bbox (alpha>250): x {xs2.min()}..{xs2.max()}, y {ys2.min()}..{ys2.max()}")

PAD = 4
cx0 = max(0, x0 - PAD)
cy0 = max(0, y0 - PAD)
cx1 = min(W - 1, x1 + PAD)
cy1 = min(H - 1, y1 + PAD)
crop = a[cy0:cy1 + 1, cx0:cx1 + 1]
ch, cw = crop.shape[:2]
print(f"crop: x {cx0}..{cx1}, y {cy0}..{cy1}  → {cw}x{ch}  aspect {cw/ch:.4f}")

# QA: border of crop must be fully transparent
border = np.concatenate([
    crop[0, :, 3], crop[-1, :, 3], crop[:, 0, 3], crop[:, -1, 3]
])
print(f"crop border alpha: max {border.max()} (must be 0)")
assert border.max() == 0, "crop clips ink!"

Image.fromarray(crop, "RGBA").save(SRC, optimize=True)
import os
print(f"saved {SRC}  {os.path.getsize(SRC)/1024:.0f} KB  {cw}x{ch}")

# ---------- re-measure ball on cropped image ----------
b = crop.astype(np.float64)
r_, g_, b_ = b[..., 0], b[..., 1], b[..., 2]
core = (g_ > r_ + 25) & (b_ > r_ + 15) & (g_ > 60)
ys3, xs3 = np.nonzero(core)
bx0, bx1, by0, by1 = xs3.min(), xs3.max(), ys3.min(), ys3.max()
print(f"\nteal core on cropped: x {bx0}..{bx1} (w {bx1-bx0+1}), y {by0}..{by1} (h {by1-by0+1})")

# soft silhouette: pixels clearly not interior background (local bg is light ~208-250)
lum = 0.299 * r_ + 0.587 * g_ + 0.114 * b_
win = (slice(max(0, by0 - 40), min(ch, by1 + 46)), slice(max(0, bx0 - 40), min(cw, bx1 + 46)))
# visible silhouette: chroma OR dark
chroma = np.maximum(np.maximum(r_, g_), b_) - np.minimum(np.minimum(r_, g_), b_)
sil = ((g_ > r_ + 12) & (chroma > 14)) | (lum < 172)
sil_w = np.zeros(b.shape[:2], bool)
sil_w[win] = sil[win]
sil_w = ndimage.binary_closing(sil_w, structure=np.ones((5, 5)))
sil_w = ndimage.binary_fill_holes(sil_w)
lab, n = ndimage.label(sil_w)
if n > 1:
    sizes = ndimage.sum(sil_w, lab, range(1, n + 1))
    sil_w = lab == int(np.argmax(sizes)) + 1
sil_w = ndimage.binary_fill_holes(sil_w)
ys4, xs4 = np.nonzero(sil_w)
sx0, sx1, sy0, sy1 = xs4.min(), xs4.max(), ys4.min(), ys4.max()
scx, scy = (sx0 + sx1) / 2, (sy0 + sy1) / 2
dw, dh = sx1 - sx0 + 1, sy1 - sy0 + 1
print(f"visible silhouette bbox: x {sx0}..{sx1} (w {dw}), y {sy0}..{sy1} (h {dh}), center ({scx:.1f},{scy:.1f})")

# ---- component constants (static ball D = SPHERE box; no png offset) ----
import math
D_need = max(dw, dh) + 6          # cover soft silhouette + 6px margin
box = int(math.ceil(D_need))
scale = 1.1256                    # old-design canvas/sphere ratio
cs = box * scale
l, t = scx - box / 2, scy - box / 2
cl, ct = scx - cs / 2, scy - cs / 2
print(f"\ncover D≥{D_need:.0f}px → SPHERE box {box}px (static ball D={box}px)")
print(f"CANVAS {cs:.1f}px → silhouette {0.9207*cs:.1f}px (margin over static ball {(0.9207-1)*cs/2 + (cs-box)/2:.1f}px... check: {0.9207*cs:.1f} vs {box})")
assert 0.9207 * cs >= box + 2, "canvas silhouette must cover static ball"
print(f"\nSPHERE = {{")
print(f"  left: {l/cw:.6f},")
print(f"  top: {t/ch:.6f},")
print(f"  width: {box/cw:.6f},")
print(f"  height: {box/ch:.6f},")
print("};")
print(f"CANVAS = {{")
print(f"  left: {cl/cw:.6f},")
print(f"  top: {ct/ch:.6f},")
print(f"  width: {cs/cw:.6f},")
print(f"  height: {cs/ch:.6f},")
print("};")
print(f'aspectRatio: "{cw} / {ch}"')
