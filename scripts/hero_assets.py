# -*- coding: utf-8 -*-
"""
تولید دارایی‌های بخش Hero از تصویر مرجع:
  ۱) hero-arch-marble.jpg  — قاب ایوانی مرمری «بدون کره» (حذف و ترمیم نرم)
  ۲) hero-sphere-map.png   — تکسچر equirectangular کره (۱۰۲۴×۵۱۲، حذف سایه‌روشن کلی)
  ۳) hero-sphere-static.png— کرهٔ ثابت اصلی (جانشین در حالت Reduced-Motion/بدون WebGL)
  ۴) hero-geo-check.png    — بررسی هندسه (دایره بر روی برش اصلی)
"""
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
from scipy import ndimage

SRC = "upload/-408688121979396349_2580211636611.png"
CX, CY, R = 528.5, 877.5, 84.0   # هندسهٔ کره در تصویر اصلی

im = Image.open(SRC).convert("RGB")
a = np.asarray(im).astype(np.float32)
H, W = a.shape[:2]

# ---------- ۰) بررسی هندسه ----------
check = im.copy()
d = ImageDraw.Draw(check)
d.ellipse([CX - R, CY - R, CX + R, CY + R], outline=(255, 0, 0), width=3)
check.crop((int(CX) - 130, int(CY) - 130, int(CX) + 130, int(CY) + 130)).resize(
    (520, 520), Image.LANCZOS).save("/tmp/render/hero-geo-check.png")

# ---------- ۱) قاب بدون کره (درون‌یابی خطی افقی از دیوارهای سمت راست/چپ) ----------
yy, xx = np.mgrid[0:H, 0:W]
dist = np.sqrt((xx - CX) ** 2 + (yy - CY) ** 2)
GX = 46                      # فاصلهٔ نمونه‌گیری از مرز (خارج از هاله)
x0 = int(CX - R - GX)
x1 = int(CX + R + GX)
band_l = a[:, x0 - 5 : x0 + 5].mean(axis=1)   # (H,3) میانگین دیوار چپ
band_r = a[:, x1 - 5 : x1 + 5].mean(axis=1)   # دیوار راست
span = (xx - x0) / max(x1 - x0, 1)
interp = band_l[:, None, :] * (1 - span[..., None]) + band_r[:, None, :] * span[..., None]
hole = dist <= R + 40
mask = ndimage.gaussian_filter(hole.astype(np.float32), 4.0)[..., None]
out = a * (1 - mask) + interp * mask
frame = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))
frame.save("public/images/hero-arch-marble.jpg", quality=93, subsampling=1)
print("frame saved:", frame.size)

# ---------- ۲) تکسچر equirect از کره ----------
Rt = int(R)                      # شعاع نمونه‌برداری تکسچر
box = (int(CX) - Rt, int(CY) - Rt, int(CX) + Rt, int(CY) + Rt)
patch = np.asarray(im.crop(box)).astype(np.float32)   # (2R,2R,3)
ps = 2 * Rt
pyy, pxx = np.mgrid[0:ps, 0:ps]
pdx = (pxx - Rt + 0.5) / Rt      # -1..1
pdy = (pyy - Rt + 0.5) / Rt
pd = np.sqrt(pdx ** 2 + pdy ** 2)
disk = pd <= 1.0

# حذف سایه‌روشن کم‌بسامد (نور شیشه) برای آلبدوی خنثی
lum = patch @ np.array([0.299, 0.587, 0.114], dtype=np.float32)
core = pd <= 0.80
lum_f = np.where(core, lum, float(np.mean(lum[core])))
shade = ndimage.gaussian_filter(lum_f, 12.0)
shade = np.maximum(shade, 1.0)
albedo = patch * np.clip((float(np.mean(shade[core])) / shade), 0.45, 1.8)[..., None]
# نرم‌سازی کنتراست و روشن‌سازی کلی برای حس شیشه‌ای (نور در three.js اضافه می‌شود)
mean_rgb = albedo[core].mean(axis=0)
albedo[core] = mean_rgb + (albedo[core] - mean_rgb) * 0.78
albedo[core] = np.clip(albedo[core] * 1.06 + 6, 0, 255)
albedo = np.where(disk[..., None], albedo, 0.0)

# نگاشت equirect: طول جلو مستقیم + پشت آینه‌ای؛ عرض جغرافیایی محدود به
# نوار موجی |lat|<=40° (بازتاب عمودی به سمت قطب‌ها تا فقط محتوای موج دیده شود)
EW, EH = 1024, 512
col, row = np.mgrid[0:EW], np.mgrid[0:EH]
lon = (col + 0.5) / EW * 2 * np.pi - np.pi
lat = np.pi / 2 - (row + 0.5) / EH * np.pi
lam = np.where(np.cos(lon) >= 0, lon, np.pi - lon)
LAT_MAX = np.deg2rad(40)
tri = 2 * LAT_MAX
mu = np.abs(lat) % (2 * tri)
mu = np.where(mu > tri, 2 * tri - mu, mu) - LAT_MAX     # بازتابی در [-40°,+40°]
SX = (np.sin(lam)[None, :] * np.cos(mu)[:, None]) * 0.74      # فقط داخل ناحیهٔ آب
SY = (np.sin(mu)[:, None] * np.ones((1, EW))) * 0.74
mx = np.clip((SX * 0.5 + 0.5) * ps - 0.5, 0, ps - 1).astype(int)
my = np.clip((SY * 0.5 + 0.5) * ps - 0.5, 0, ps - 1).astype(int)
tex = albedo[my, mx]
tex_img = Image.fromarray(np.clip(tex, 0, 255).astype(np.uint8))
tex_img = tex_img.resize((EW, EH), Image.LANCZOS)
tex_img.save("public/images/hero-sphere-map.png")
print("texture saved:", tex_img.size)

# ---------- ۳) کرهٔ ثابت (جانشین) ----------
SS = 4
big = im.resize((W * SS, H * SS), Image.LANCZOS)
mask = Image.new("L", (W * SS, H * SS), 0)
ImageDraw.Draw(mask).ellipse(
    [(CX - R - 1) * SS, (CY - R - 1) * SS, (CX + R + 1) * SS, (CY + R + 1) * SS],
    fill=255)
mask = mask.resize((W, H), Image.LANCZOS)
stat = im.copy()
stat.putalpha(mask)
crop = stat.crop((int(CX - R - 1), int(CY - R - 1), int(CX + R + 1), int(CY + R + 1)))
crop = crop.resize((256, 256), Image.LANCZOS)
crop.save("public/images/hero-sphere-static.png")
print("static sphere saved:", crop.size)

# ---------- ۴) پیش‌نمایش ترکیب (قاب + کرهٔ ثابت) ----------
prev = frame.copy()
sph = crop.resize((int(2 * R), int(2 * R)), Image.LANCZOS)
prev.paste(sph, (int(CX - R), int(CY - R)), sph)
prev.crop((int(CX) - 130, int(CY) - 130, int(CX) + 130, int(CY) + 130)).resize(
    (520, 520), Image.LANCZOS).save("/tmp/render/hero-composite-check.png")
print("done")
