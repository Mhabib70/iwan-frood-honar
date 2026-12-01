"""Inspect the attached reference image vs current hero image: size, alpha, bg colors."""
from PIL import Image
import os

REF = "/home/z/my-project/upload/file_000000002df08210ae20927beeaa6778.png"
CUR = "/home/z/my-project/public/images/hero-arch-marble.png"


def inspect(path, name):
    im = Image.open(path)
    print(f"=== {name} ===")
    print("file:", path, "size on disk:", os.path.getsize(path))
    print("size:", im.size, "mode:", im.mode, "format:", im.format)
    im_rgba = im.convert("RGBA")
    w, h = im_rgba.size
    px = im_rgba.load()
    corners = [px[0, 0], px[w - 1, 0], px[0, h - 1], px[w - 1, h - 1]]
    print("corners TL TR BL BR:", corners)
    # edge midpoints
    mids = [px[w // 2, 0], px[w // 2, h - 1], px[0, h // 2], px[w - 1, h // 2]]
    print("edge mids T B L R:", mids)
    # center
    print("center:", px[w // 2, h // 2])
    # alpha stats
    alpha = im_rgba.getchannel("A")
    amin, amax = alpha.getextrema()
    print("alpha min/max:", amin, amax)
    if amin < 255:
        hist = alpha.histogram()
        transparent = sum(hist[:16])
        print(f"pixels with alpha<16: {transparent} ({100*transparent/(w*h):.1f}%)")
    # sample a grid of RGB to see background uniformity (composite over white)
    from PIL import ImageStat
    comp = Image.alpha_composite(Image.new("RGBA", im_rgba.size, (255, 255, 255, 255)), im_rgba)
    rgb = comp.convert("RGB")
    print("composite-over-white mean RGB:", [round(v, 1) for v in ImageStat.Stat(rgb).mean])
    # border strip mean (outer 2px)
    bp = []
    p2 = rgb.load()
    for x in range(0, w, max(1, w // 200)):
        for y in [0, 1, h - 2, h - 1]:
            bp.append(p2[x, y])
    for y in range(0, h, max(1, h // 200)):
        for x in [0, 1, w - 2, w - 1]:
            bp.append(p2[x, y])
    n = len(bp)
    print("border strip mean RGB:", [round(sum(c[i] for c in bp) / n, 1) for i in range(3)])
    print()


inspect(REF, "ATTACHED REFERENCE (file_000000002df08210ae20927beeaa6778.png)")
inspect(CUR, "CURRENT HERO (hero-arch-marble.png)")
