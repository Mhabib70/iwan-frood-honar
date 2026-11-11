# -*- coding: utf-8 -*-
"""اندازه‌گیری دقیق لبهٔ کره در تصویر مرجع: پروفایل ستونی/سطری teal-ness"""
from PIL import Image
import numpy as np

SRC = "upload/-408688121979396349_2580211636611.png"
CX, CY = 528, 877
WIN = 110  # پنجرهٔ جستجو

im = Image.open(SRC).convert("RGB")
a = np.asarray(im).astype(np.int16)

win = a[CY - WIN:CY + WIN, CX - WIN:CX + WIN]
r, g, b = win[:, :, 0], win[:, :, 1], win[:, :, 2]

# teal-ness: سبز و آبی بالاتر از قرمز (حتی لبهٔ تیرهٔ شیشه هم این ویژگی را دارد)
tn = np.minimum(g - r, b - r)

# پروفایل ستونی: حداکثر teal-ness در هر ستون
colmax = tn.max(axis=0)
rowmax = tn.max(axis=1)

TH = 8
cols = np.nonzero(colmax > TH)[0]
rows = np.nonzero(rowmax > TH)[0]
print("window origin:", CX - WIN, CY - WIN)
print("cols with teal:", cols.min() + CX - WIN, "..", cols.max() + CX - WIN,
      "-> width:", cols.max() - cols.min() + 1)
print("rows with teal:", rows.min() + CY - WIN, "..", rows.max() + CY - WIN,
      "-> height:", rows.max() - rows.min() + 1)

# مقادیر لبه‌ای با آستانه‌های مختلف برای بررسی پایداری
for th in (5, 8, 12, 20, 35):
    c = np.nonzero(colmax > th)[0]
    rr = np.nonzero(rowmax > th)[0]
    print(f"th={th}: x [{c.min()},{c.max()}] w={c.max()-c.min()+1} | "
          f"y [{rr.min()},{rr.max()}] h={rr.max()-rr.min()+1}")

# مرکز از میانگین لبه‌ها
x0, x1 = cols.min(), cols.max()
y0, y1 = rows.min(), rows.max()
ccx = CX - WIN + (x0 + x1) / 2
ccy = CY - WIN + (y0 + y1) / 2
print(f"\ncenter: ({ccx:.1f}, {ccy:.1f})  rx={(x1-x0)/2:.1f}  ry={(y1-y0)/2:.1f}")

# رنگ دیوار پیرامون برای مقایسه
wall = a[CY - WIN - 20:CY - WIN - 5, CX - 30:CX + 30].reshape(-1, 3)
print("wall color:", wall.mean(axis=0).round(1))

# نمونهٔ رنگ لبهٔ چپ کره (چند پیکسل روی لبه)
edge_y = int(ccy)
for dx in range(-95, -70, 5):
    px = a[edge_y, int(ccx) + dx]
    print(f"pixel at x=ccx{dx:+d}: {px}")
