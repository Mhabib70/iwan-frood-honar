"""Inspect the new uploaded hero reference image vs current hero assets."""
import numpy as np
from PIL import Image

NEW = "/home/z/my-project/upload/file_000000002df08210ae20927beeaa6778.png"
CUR = "/home/z/my-project/public/images/hero-arch-marble.png"
STATIC = "/home/z/my-project/public/images/hero-sphere-static.png"


def report(path, label):
    im = Image.open(path)
    print(f"\n== {label} | {path}")
    print("   size:", im.size, "mode:", im.mode,
          "aspect(w/h):", round(im.size[0] / im.size[1], 4))
    a = np.asarray(im.convert("RGB")).astype(int)
    h, w = a.shape[:2]
    pts = {"TL": a[2, 2], "TR": a[2, w - 3], "BL": a[h - 3, 2], "BR": a[h - 3, w - 3],
           "top": a[2, w // 2], "bottom": a[h - 3, w // 2],
           "left": a[h // 2, 2], "right": a[h // 2, w - 3]}
    print("   corners/edges:", {k: tuple(int(x) for x in v) for k, v in pts.items()})
    band = np.concatenate([a[:2].reshape(-1, 3), a[-2:].reshape(-1, 3),
                           a[:, :2].reshape(-1, 3), a[:, -2:].reshape(-1, 3)])
    print("   edge band mean:", band.mean(axis=0).round(2),
          "min:", band.min(axis=0), "max:", band.max(axis=0))
    white = np.all(band == 255, axis=1).mean()
    print(f"   edge band pure-white fraction: {white:.3f}")
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    teal = (g > r + 25) & (b > r + 15) & (g > 60)
    n = int(teal.sum())
    print("   teal px:", n)
    if n > 50:
        ys, xs = np.nonzero(teal)
        x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
        print(f"   sphere bbox px: x {x0}-{x1} (w {x1 - x0 + 1}), y {y0}-{y1} (h {y1 - y0 + 1})")
        print(f"   sphere norm: left {x0 / w:.4f}, top {y0 / h:.4f}, "
              f"w {(x1 - x0 + 1) / w:.4f}, h {(y1 - y0 + 1) / h:.4f}")
        print(f"   sphere center px: ({(x0 + x1) / 2:.0f}, {(y0 + y1) / 2:.0f})")
    return im.size


report(NEW, "NEW UPLOAD (reference)")
report(CUR, "CURRENT HERO JPG")
report(STATIC, "STATIC FALLBACK SPHERE")
