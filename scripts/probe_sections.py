"""Cross-sections across boundaries + std5 stats + precise sphere circle fit."""
import numpy as np
from PIL import Image
from numpy.lib.stride_tricks import sliding_window_view

NEW = "/home/z/my-project/upload/file_000000002df08210ae20927beeaa6778.png"
im = Image.open(NEW).convert("RGB")
a = np.asarray(im).astype(np.float64)
H, W, _ = a.shape
lum = 0.299 * a[..., 0] + 0.587 * a[..., 1] + 0.114 * a[..., 2]

pad = np.pad(lum, 2, mode="edge")
sw = sliding_window_view(pad, (5, 5))
std5 = sw.std(axis=(2, 3))  # std5[y, x] corresponds to window centered at (y, x)

def section(name, pts):
    print(f"\n== {name}")
    out = []
    for y, x in pts:
        out.append(f"({x},{y}):{int(lum[y, x])}/{std5[y, x]:.1f}")
    print("  " + "  ".join(out))

# A: right edge at y=700 (x 890..990)
section("A right edge y=700", [(700, x) for x in range(890, 992, 4)])
# B: left edge at y=700 (x 290..390)
section("B left edge y=700", [(700, x) for x in range(290, 392, 4)])
# C: tip vertical x=619 (y 40..130)
section("C tip x=619", [(y, 619) for y in range(40, 132, 4)])
# D: base bottom x=630 (y 1150..1245)
section("D base x=630", [(y, 630) for y in range(1150, 1246, 4)])
# E: recess interior row y=700 (x 500..740)
section("E recess y=700", [(700, x) for x in range(500, 742, 8)])
# F: marble face y=690 (x 345..435)
section("F marble y=690", [(690, x) for x in range(345, 436, 4)])

# ---- circle fit on teal boundary ----
r, g, b = a[..., 0], a[..., 1], a[..., 2]
teal = (g > r + 25) & (b > r + 15) & (g > 60)
from scipy import ndimage
teal = ndimage.binary_opening(teal, np.ones((3, 3)))
lab, n = ndimage.label(teal)
sizes = ndimage.sum(teal, lab, range(1, n + 1))
big = int(np.argmax(sizes)) + 1
teal = lab == big
boundary = teal & ~ndimage.binary_erosion(teal, np.ones((3, 3)))
ys, xs = np.nonzero(boundary)
pts = np.stack([xs.astype(float), ys.astype(float)], axis=1)

def fit_circle(p):
    x, y = p[:, 0], p[:, 1]
    A = np.stack([x, y, np.ones_like(x)], axis=1)
    bb = x * x + y * y
    c, *_ = np.linalg.lstsq(A, bb, rcond=None)
    cx, cy = c[0] / 2, c[1] / 2
    R = np.sqrt(c[2] + cx * cx + cy * cy)
    return cx, cy, R

p = pts
for it in range(4):
    cx, cy, R = fit_circle(p)
    d = np.abs(np.hypot(p[:, 0] - cx, p[:, 1] - cy) - R)
    keep = d < max(3.0, np.percentile(d, 80))
    print(f"fit {it}: n={len(p)} center=({cx:.1f},{cy:.1f}) R={R:.1f} D={2*R:.1f} medres={np.median(d):.2f}")
    p = p[keep]

D = 2 * R
print(f"\nFINAL disc: center=({cx:.2f},{cy:.2f}) D={D:.2f}")
Wimg, Himg = W, H
side_s = D / 0.915          # static box: static sphere (93% of frame) renders >= disc
side_c = max(D / 0.9207, side_s) * 1.03   # canvas: silhouette 92.07% of box, +3% margin
for name, side in (("SPHERE", side_s), ("CANVAS", side_c)):
    print(f"{name}: side={side:.1f}px  left={(cx-side/2)/Wimg:.6f} top={(cy-side/2)/Himg:.6f} "
          f"w={side/Wimg:.6f} h={side/Himg:.6f}")
