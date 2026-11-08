# -*- coding: utf-8 -*-
"""
استخراج نشان دایره‌ای قلم‌مویی از تصویر مرجع رسمی
(-5771775626342764454_121.jpg) — بدون بازطراحی؛ فقط:
  ۱) حذف پس‌زمینهٔ روشن و تبدیل آن به شفاف
  ۲) برش دقیق تا لبهٔ قلم‌مو (حذف فضای سفید اضافی)
  ۳) بوم مربعی شفاف برای حفظ نسبت ۱:۱ بدون کشیدگی
رنگ سبزآبی، بافت قلم‌مو و فرم اصلی نشان دست‌نخورده می‌مانند.
"""
from PIL import Image
import numpy as np

SRC = "upload/-5771775626342764454_121.jpg"
OUT = "public/images/enso.png"
MASTER = 512

im = Image.open(SRC).convert("RGB")
a = np.asarray(im).astype(np.float32)
h, w = a.shape[:2]

# --- رنگ پس‌زمینه: میانهٔ پیکسل‌های حاشیه ---
border = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]])
bg = np.median(border, axis=0)
print("background color:", bg.round(1))

# --- فاصلهٔ رنگی هر پیکسل تا پس‌زمینه ---
d = np.sqrt(((a - bg) ** 2).sum(axis=2))

# --- تحلیل آستانه‌ها ---
for t in (10, 16, 24, 40, 60):
    print(f"pixels with d>{t}: {(d > t).sum()} ({(d > t).mean() * 100:.2f}%)")

# --- آلفای نرم: شیب بین t0 و t1 (حفظ بافت قلم‌مو و لبه‌های پرزادار) ---
t0, t1 = 18.0, 60.0
alpha = np.clip((d - t0) / (t1 - t0), 0.0, 1.0)

# --- حذف نویز پراکندهٔ JPEG فقط در نقاط بسیار دور از جوهر ---
# (پیکسل‌های با آلفای ضعیف که همسایهٔ قوی ندارند)
from scipy import ndimage  # noqa

strong = alpha > 0.35
neighbor = ndimage.maximum_filter(strong.astype(np.uint8), size=9)
weak = (alpha > 0.02) & (alpha <= 0.35)
alpha[weak & (neighbor == 0)] = 0.0

alpha8 = (alpha * 255).astype(np.uint8)

# --- برش دقیق تا محتوای قلم‌مو ---
ys, xs = np.where(alpha8 > 8)
left, right = int(xs.min()), int(xs.max()) + 1
top, bottom = int(ys.min()), int(ys.max()) + 1
print("bbox:", left, top, right, bottom, "size:", right - left, bottom - top)

rgba = np.dstack([a.astype(np.uint8), alpha8])
crop = Image.fromarray(rgba, "RGBA").crop((left, top, right, bottom))

# --- بوم مربعی شفاف (محتوا وسط) ---
cw, ch = crop.size
side = max(cw, ch)
canvas = Image.new("RGBA", (side, side), (0, 0, 0, 0))
canvas.paste(crop, ((side - cw) // 2, (side - ch) // 2))

# --- خروجی نهایی ---
out = canvas.resize((MASTER, MASTER), Image.LANCZOS)
out.save(OUT)
print("saved:", OUT, out.size)

# --- اعتبارسنجی ---
o = np.asarray(out)
al = o[:, :, 3]
corners = [al[1, 1], al[1, -2], al[-2, 1], al[-2, -2]]
print("corner alphas (expect 0):", corners)
opaque = al > 200
print("opaque ratio:", round(opaque.mean(), 4))
rgb_op = o[:, :, :3][opaque]
print("mean stroke color:", rgb_op.mean(axis=0).round(1))
ys2, xs2 = np.where(al > 8)
print("content bbox in output:", xs2.min(), ys2.min(), xs2.max(), ys2.max())
# بیشترین فاصلهٔ محتوا از مرکز (برای اطمینان از عدم قطع شدگی)
cy, cx = MASTER / 2, MASTER / 2
dist = np.sqrt((xs2 - cx) ** 2 + (ys2 - cy) ** 2)
print("max content radius:", dist.max().round(1), "half canvas:", MASTER / 2)
