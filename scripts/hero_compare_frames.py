"""Compare frame/sphere geometry: old hero (pre-task) vs new hero (post-task).
The component renders at fixed height H with w-auto, so rendered size = bbox_norm * H."""
from PIL import Image
import numpy as np

OLD = "/tmp/old_hero.png"
NEW = "/home/z/my-project/public/images/hero-arch-marble.png"
REF = "/home/z/my-project/upload/file_000000002df08210ae20927beeaa6778.png"


def load(p):
    im = Image.open(p).convert("RGBA")
    return im, np.array(im).astype(int)


def frame_bbox(a):
    al = a[..., 3]
    mask = al > 8
    cols = mask.sum(axis=0)
    rows = mask.sum(axis=1)
    mc = np.nonzero(cols > 0)[0]
    mr = np.nonzero(rows > 0)[0]
    # main body = columns/rows with substantial content (exclude stray specks)
    mc_main = np.nonzero(cols > a.shape[1] * 0)[0]
    return mc.min(), mc.max(), mr.min(), mr.max(), cols, rows


for name, path in [("OLD pre-task", OLD), ("NEW current", NEW)]:
    im, a = load(path)
    H, W = a.shape[0], a.shape[1]
    al = a[..., 3]
    mask = al > 8
    cols = mask.sum(axis=0)
    rows = mask.sum(axis=1)
    # main frame: columns where count > 5% of height (strays are tiny)
    mc = np.nonzero(cols > H * 0.05)[0]
    mr = np.nonzero(rows > W * 0.05)[0]
    fx0, fx1, fy0, fy1 = mc.min(), mc.max(), mr.min(), mr.max()
    fw, fh = fx1 - fx0 + 1, fy1 - fy0 + 1
    print(f"--- {name} image {W}x{H} ---")
    print(f"frame bbox: x {fx0}..{fx1} (w={fw}), y {fy0}..{fy1} (h={fh})")
    print(f"frame norm: w {fw/W:.4f} h {fh/H:.4f}  aspect {fw/fh:.4f}")
    # stray pixels beyond frame bbox
    stray_cols = [(x, int(cols[x])) for x in range(0, W) if cols[x] > 0 and (x < fx0 - 3 or x > fx1 + 3)]
    stray_rows = [(y, int(rows[y])) for y in range(0, H) if rows[y] > 0 and (y < fy0 - 3 or y > fy1 + 3)]
    print("stray cols:", stray_cols[:12])
    print("stray rows:", stray_rows[:12])
    # teal sphere bbox
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    teal = (g > r + 20) & (b > r + 20) & (g > 60) & (al > 8)
    ys, xs = np.nonzero(teal)
    if len(xs):
        sx0, sx1, sy0, sy1 = xs.min(), xs.max(), ys.min(), ys.max()
        sw, sh = sx1 - sx0 + 1, sy1 - sy0 + 1
        print(f"sphere bbox: x {sx0}..{sx1} (w={sw}), y {sy0}..{sy1} (h={sh}), center ({(sx0+sx1)/2:.0f},{(sy0+sy1)/2:.0f}), dia ~{(sw+sh)/2:.1f}")
        print(f"sphere norm: left {sx0/W:.6f} top {sy0/H:.6f} w {sw/W:.6f} h {sh/H:.6f} center ({((sx0+sx1)/2)/W:.6f},{((sy0+sy1)/2)/H:.6f})")
    # rendered frame size at component heights
    ar = H / W
    for Hpx in (280, 320, 400):
        Wpx = Hpx / ar
        print(f"at H={Hpx}px: box {Wpx:.0f}x{Hpx}px -> frame renders {fw/W*Wpx:.0f}x{fh/H*Hpx:.0f}px")
    print()

# reference: frame bbox via non-white
im, a = load(REF)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
nonwhite = (np.abs(r - 255) + np.abs(g - 255) + np.abs(b - 255)) > 30
cols = nonwhite.sum(axis=0)
rows = nonwhite.sum(axis=1)
H, W = a.shape[0], a.shape[1]
mc = np.nonzero(cols > H * 0.05)[0]
mr = np.nonzero(rows > W * 0.05)[0]
fx0, fx1, fy0, fy1 = mc.min(), mc.max(), mr.min(), mr.max()
fw, fh = fx1 - fx0 + 1, fy1 - fy0 + 1
print(f"--- REFERENCE image {W}x{H} ---")
print(f"frame bbox: x {fx0}..{fx1} (w={fw}), y {fy0}..{fy1} (h={fh}), aspect {fw/fh:.4f}")
teal = (g > r + 20) & (b > r + 20) & (g > 60)
ys, xs = np.nonzero(teal)
if len(xs):
    sx0, sx1, sy0, sy1 = xs.min(), xs.max(), ys.min(), ys.max()
    print(f"sphere bbox: x {sx0}..{sx1} (w={sx1-sx0+1}), y {sy0}..{sy1} (h={sy1-sy0+1}), dia ~{((sx1-sx0+1)+(sy1-sy0+1))/2:.1f}")
