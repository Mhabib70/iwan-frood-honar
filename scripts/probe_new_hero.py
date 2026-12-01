"""Probe the new hero reference: background field, boundary contrast, sphere disc geometry."""
import numpy as np
from PIL import Image

NEW = "/home/z/my-project/upload/file_000000002df08210ae20927beeaa6778.png"
im = Image.open(NEW).convert("RGB")
a = np.asarray(im).astype(np.float64)
H, W, _ = a.shape
lum = 0.299 * a[..., 0] + 0.587 * a[..., 1] + 0.114 * a[..., 2]
print("== size:", W, H)

print("\n== bg luminance grid samples:")
for y in range(10, H, 118):
    row = [int(lum[y, x]) for x in range(10, W, 118)]
    print(f"  y={y:4d}: {row}")

from numpy.lib.stride_tricks import sliding_window_view
sw = sliding_window_view(lum, (5, 5))
std_map = sw.std(axis=(2, 3))
print("\n== std5: min %.2f p50 %.2f p95 %.2f p99.5 %.2f max %.2f" % (
    std_map.min(), np.percentile(std_map, 50), np.percentile(std_map, 95),
    np.percentile(std_map, 99.5), std_map.max()))

try:
    from scipy import ndimage
    tex = std_map > 2.0
    tex = ndimage.binary_closing(tex, structure=np.ones((5, 5)))
    lab, n = ndimage.label(tex)
    sizes = ndimage.sum(tex, lab, range(1, n + 1))
    big = int(np.argmax(sizes)) + 1
    subj = ndimage.binary_fill_holes(lab == big)
    subj = ndimage.binary_opening(subj, structure=np.ones((5, 5)))
    subj = ndimage.binary_fill_holes(subj)
    ys, xs = np.nonzero(subj)
    bw = xs.max() - xs.min() + 1
    bh = ys.max() - ys.min() + 1
    print("== texture-subject bbox: x %d..%d (w %d), y %d..%d (h %d), aspect %.4f" % (
        xs.min(), xs.max(), bw, ys.min(), ys.max(), bh, bw / bh))
    print("   subject fraction of image: %.3f" % subj.mean())
except ImportError:
    print("scipy unavailable")

print("\n== horizontal lum profiles near left boundary (x60..300 step 6):")
for y in [150, 300, 500, 700, 900, 1100, 1245]:
    prof = [int(lum[y, x]) for x in range(60, 300, 6)]
    print(f"  y={y:4d}: {prof}")

print("== right boundary (x W-300..W-60 step 6):")
for y in [150, 500, 900, 1245]:
    prof = [int(lum[y, x]) for x in range(W - 300, W - 60, 6)]
    print(f"  y={y:4d}: {prof}")

print("== vertical profile at center x (y5..250 step 5):")
print("  ", [int(lum[y, W // 2]) for y in range(5, 250, 5)])
print("== vertical profile at center x bottom (y H-160..H step 5):")
print("  ", [int(lum[y, W // 2]) for y in range(H - 160, H, 5)])

# ---- sphere disc geometry (per-row widths) ----
r, g, b = a[..., 0], a[..., 1], a[..., 2]
teal = (g > r + 25) & (b > r + 15) & (g > 60)
ys2, xs2 = np.nonzero(teal)
y0, y1 = ys2.min(), ys2.max()
widths = {}
for y in range(y0, y1 + 1):
    xr = np.nonzero(teal[y])[0]
    if len(xr):
        widths[y] = (int(xr.min()), int(xr.max()), len(xr))
maxw = max(v[2] for v in widths.values())
rows = sorted(widths)
print("\n== sphere teal rows: y %d..%d, max row width %d" % (y0, y1, maxw))
print("   per-row widths (y: w):", {y: widths[y][2] for y in rows[::8]})
core = [y for y in rows if widths[y][2] >= 0.9 * maxw]
cx_est = float(np.mean([(widths[y][0] + widths[y][1]) / 2 for y in core]))
cy_est = (core[0] + core[-1]) / 2
print("   core rows (w>=0.9max): %d..%d  center est (%.1f, %.1f)" % (core[0], core[-1], cx_est, cy_est))

# topmost and bottom extents at core width for diameter check
ytop = rows[0]
ybot = rows[-1]
print("   first/last teal rows widths:", widths[ytop][2], widths[ybot][2])
