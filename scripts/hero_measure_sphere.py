"""Measure embedded sphere bbox (teal pixels) in current hero PNG + reference,
and detect stray specks outside the main frame on the right edge."""
from PIL import Image
import numpy as np

CUR = "/home/z/my-project/public/images/hero-arch-marble.png"
REF = "/home/z/my-project/upload/file_000000002df08210ae20927beeaa6778.png"


def teal_bbox(path, name, alpha_min=0):
    im = Image.open(path).convert("RGBA")
    a = np.array(im).astype(int)
    r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    teal = (g > r + 20) & (b > r + 20) & (g > 60) & (al > alpha_min)
    ys, xs = np.nonzero(teal)
    w, h = im.size
    print(f"--- {name} ({w}x{h}) ---")
    if len(xs) == 0:
        print("no teal pixels")
        return
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    print(f"teal bbox: x {x0}..{x1} (w={x1-x0+1}), y {y0}..{y1} (h={y1-y0+1})")
    print(f"center px: ({(x0+x1)/2:.1f}, {(y0+y1)/2:.1f})  diameter ~{(x1-x0+1+y1-y0+1)/2:.1f}")
    print(f"normalized: left {(x0)/w:.6f}, top {(y0)/h:.6f}, right {(x1+1)/w:.6f}, bottom {(y1+1)/h:.6f}")
    print(f"norm center: ({((x0+x1)/2)/w:.6f}, {((y0+y1)/2)/h:.6f}), norm diameter ~{((x1-x0+1)/w + (y1-y0+1)/h)/2:.6f}")
    return (x0, x1, y0, y1)


teal_bbox(CUR, "CURRENT hero-arch-marble.png")
teal_bbox(REF, "REFERENCE attached")

# stray specks: non-transparent pixels, per-column scan on right side
im = Image.open(CUR).convert("RGBA")
a = np.array(im)
al = a[..., 3]
w, h = im.size
print("\n--- opaque column profile (count of alpha>8 per column, right half) ---")
colcount = (al > 8).sum(axis=0)
# find main body columns (columns with substantial content)
main_cols = np.nonzero(colcount > h * 0.3)[0]
print("main body col range:", main_cols.min(), main_cols.max())
right = main_cols.max()
# any content beyond main body + 4px?
beyond = [(x, int(colcount[x])) for x in range(right + 5, w) if colcount[x] > 0]
print("columns with stray pixels beyond main body +5px:", beyond[:20])
if beyond:
    xs = [b[0] for b in beyond]
    sub = al[:, xs[0]:]
    ys = np.nonzero((sub > 8).any(axis=1))[0]
    print("stray y range:", ys.min(), ys.max(), "max count col:", max(beyond, key=lambda t: t[1]))
# same on left
left = main_cols.min()
beyond_l = [(x, int(colcount[x])) for x in range(0, left - 5) if colcount[x] > 0]
print("columns with stray pixels before main body -5px:", beyond_l[:20])
rowcount = (al > 8).sum(axis=1)
main_rows = np.nonzero(rowcount > w * 0.3)[0]
print("main body row range:", main_rows.min(), main_rows.max())
top_r = [(y, int(rowcount[y])) for y in range(0, main_rows.min() - 5) if rowcount[y] > 0]
bot_r = [(y, int(rowcount[y])) for y in range(main_rows.max() + 5, h) if rowcount[y] > 0]
print("stray rows above/below main body:", top_r[:10], bot_r[:10])
