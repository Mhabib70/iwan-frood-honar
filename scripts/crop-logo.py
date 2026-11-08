# -*- coding: utf-8 -*-
"""برش دایره‌ای لوگوی رسمی مؤسسه — بدون تغییر در اجزا، با حاشیه شفاف."""
import numpy as np
from PIL import Image, ImageDraw

SRC = "/home/z/my-project/upload/IMG_20261022_185339.jpg"
OUT_MAIN = "/home/z/my-project/public/images/logo-circle.png"
OUT_FAVICON = "/home/z/my-project/src/app/icon.png"

img = Image.open(SRC).convert("RGB")
W, H = img.size
arr = np.asarray(img).astype(np.int16)

# ---- محتوا = پیکسل‌های تیره‌تر از آستانه (خطوط مشکی + نقطه سبزآبی) ----
# متن/خطوط مشکی و نقطه‌ی سبزآبی همگی «تاریک» هستند؛ وینت گراف JPEG روشن است.
gray = arr.mean(axis=2)
content_mask = gray < 205

ys, xs = np.where(content_mask)
x0, x1 = xs.min(), xs.max()
y0, y1 = ys.min(), ys.max()
bw, bh = x1 - x0 + 1, y1 - y0 + 1
print(f"content bbox: x {x0}..{x1}  y {y0}..{y1}  ({bw}x{bh})")

# ---- مرکز و شعاع دایره: همه‌ی گوشه‌های کادر محتوا باید داخل دایره باشند ----
cx, cy = (x0 + x1) / 2.0, (y0 + y1) / 2.0
pad = 8  # چند پیکسل فضای تنفس داخل دایره
r = max(
    ((x0 - cx) ** 2 + (y0 - cy) ** 2) ** 0.5,
    ((x1 - cx) ** 2 + (y0 - cy) ** 2) ** 0.5,
    ((x0 - cx) ** 2 + (y1 - cy) ** 2) ** 0.5,
    ((x1 - cx) ** 2 + (y1 - cy) ** 2) ** 0.5,
) + pad
r = int(np.ceil(r))

# اگر دایره از کادر تصویر بیرون بزند، مرکز را جابه‌جا می‌کنیم (بدون کوچک‌ترکردن شعاع)
cx = int(min(max(cx, r), W - r))
cy = int(min(max(cy, r), H - r))
print(f"circle: center=({cx},{cy}) r={r}  diameter={2 * r}  fits={cx - r >= 0 and cy - r >= 0 and cx + r <= W and cy + r <= H}")

# ---- برش مربعی دور دایره ----
box = (cx - r, cy - r, cx + r, cy + r)
crop = img.crop(box).convert("RGBA")

# ---- پاک‌سازی نویز JPEG: هر پیکسل تقریباً سفید → سفید خالص (خطوط و نقطه دست‌نخورده) ----
carr = np.asarray(crop).copy()
rgb = carr[:, :, :3].astype(np.int16)
near_white = rgb.min(axis=2) >= 238
carr[:, :, :3][near_white] = 255
crop = Image.fromarray(carr)

# ---- ماسک دایره‌ای با لبه‌ی نرم (supersampling 4x) ----
S = 4
mask = Image.new("L", (2 * r * S, 2 * r * S), 0)
d = ImageDraw.Draw(mask)
d.ellipse((0, 0, 2 * r * S - 1, 2 * r * S - 1), fill=255)
mask = mask.resize((2 * r, 2 * r), Image.LANCZOS)
crop.putalpha(mask)

crop.save(OUT_MAIN, "PNG", optimize=True)
print(f"saved {OUT_MAIN}  {crop.size[0]}x{crop.size[1]}")

# ---- آیکون سایت (فاوآیکون) از همین برش ----
fav = crop.resize((256, 256), Image.LANCZOS)
fav.save(OUT_FAVICON, "PNG", optimize=True)
print(f"saved {OUT_FAVICON}  256x256")

# ---- کنترل کیفیت: هیچ جزء محتوایی بیرون دایره نمانده باشد؟ ----
# نقاط محتوا نسبت به مرکز دایره
dys = np.maximum(np.abs(ys - cy) - 0, 0)
dxs = np.maximum(np.abs(xs - cx), 0)
dist = np.sqrt((xs - cx) ** 2.0 + (ys - cy) ** 2.0)
print(f"max content distance from center: {dist.max():.1f}  (r - pad = {r - pad})")
print("ALL CONTENT INSIDE CIRCLE:", bool(dist.max() <= r - pad))
