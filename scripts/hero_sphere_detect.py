# -*- coding: utf-8 -*-
"""
تشخیص هندسهٔ کرهٔ سبزآبی در تصویر مرجع (-408688121979396349_2580211636611.png)
خروجی: مرکز، شعاع (پیکسل) و نسبت‌های نسبی برای درج در کامپوننت.
"""
from PIL import Image
import numpy as np

SRC = "upload/-408688121979396349_2580211636611.png"

im = Image.open(SRC).convert("RGB")
a = np.asarray(im).astype(np.int16)
H, W = a.shape[:2]
r, g, b = a[:, :, 0], a[:, :, 1], a[:, :, 2]

# --- جداسازی رنگ فیروزه‌ای: کانال سبز و آبی به‌وضوح بالاتر از قرمز ---
teal = (g - r > 18) & (b - r > 12) & (g > 90)
ys, xs = np.nonzero(teal)
print("teal pixels:", len(xs))

# بزرگ‌ترین تودهٔ متصل (حذف نویز پراکنده)
from scipy import ndimage
lbl, n = ndimage.label(teal)
sizes = ndimage.sum(teal, lbl, range(1, n + 1))
big = (sizes.argmax() + 1)
blob = lbl == big
ys, xs = np.nonzero(blob)
cx_f, cy_f = xs.mean(), ys.mean()
print("centroid:", round(cx_f, 1), round(cy_f, 1), "| blob px:", len(xs))

# شعاع: برازش دایره — فاصلهٔ ۹۸ درصدی پیکسل‌ها از مرکز
d = np.sqrt((xs - cx_f) ** 2 + (ys - cy_f) ** 2)
rad98 = np.percentile(d, 98.5)
print("radius p98.5:", round(rad98, 1), "| max dist:", round(d.max(), 1))

# تصحیح مرکز: میانگین پیکسل‌های نزدیک به شعاع (لبه)
edge = (d > rad98 * 0.75) & (d < rad98 * 1.05)
cx = xs[edge].mean(); cy = ys[edge].mean()
d2 = np.sqrt((xs[edge] - cx) ** 2 + (ys[edge] - cy) ** 2)
rad = np.percentile(d2, 97)
print("refined center:", round(cx, 1), round(cy, 1), "| radius:", round(rad, 1))

print("\n--- نسبتی (برای کامپوننت) ---")
print(f"cx: {cx/W:.6f}, cy: {cy/H:.6f}, r_w: {rad/W:.6f}, r_h: {rad/H:.6f}")
print(f"left: {(cx-rad)/W:.6f}, top: {(cy-rad)/H:.6f}, w: {2*rad/W:.6f}, h: {2*rad/H:.6f}")

# --- نمونهٔ رنگ‌ها ---
pad = int(rad * 0.45)
core = a[int(cy)-pad:int(cy)+pad, int(cx)-pad:int(cx)+pad].reshape(-1, 3)
print("core mean color:", core.mean(axis=0).round(1))
top = a[int(cy-rad*0.7):int(cy-rad*0.35), int(cx)-int(rad*0.3):int(cx)+int(rad*0.3)].reshape(-1,3)
print("top band mean (glass highlight):", top.mean(axis=0).round(1))
bot = a[int(cy+rad*0.45):int(cy+rad*0.8), int(cx)-int(rad*0.3):int(cx)+int(rad*0.3)].reshape(-1,3)
print("bottom band mean:", bot.mean(axis=0).round(1))
