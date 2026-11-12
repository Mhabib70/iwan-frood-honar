# -*- coding: utf-8 -*-
"""
دارایی‌های بخش Hero (نسخهٔ ۲) از تصویر مرجع:
  ۱) hero-arch-marble.jpg   — قاب مرمری «بدون کره»؛ پرکردن هارمونیک دیسک کره.
                              سایهٔ افتادهٔ کره بیرونِ ناحیهٔ ترمیم حفظ می‌شود.
  ۲) hero-sphere-map.png    — تکسچر equirectangular (۱۰۲۴×۵۱۲) با نگاشت اورتوگرافیک معکوس؛
                              قطب‌های تکسچر روی محور X (محور چرخش) قرار می‌گیرند تا
                              هیچ‌گاه نقطهٔ قطبی یا درز در دید نباشد؛ نیم‌کرهٔ پشتی آینهٔ
                              جلو است و درز آینه روی خط سیلوئت پیوسته است.
  ۳) hero-sphere-static.png — دیسک کرهٔ ثابت (جانشین پیش از آماده‌شدن WebGL و در Reduced-Motion)
  ۴) پیش‌نمایش‌های کنترلی در /tmp/render/
"""
from PIL import Image, ImageDraw
import numpy as np
import json
from scipy import ndimage

SRC = "upload/-408688121979396349_2580211636611.png"
CX, CY, R = 531.0, 871.0, 77.0    # هندسهٔ اندازه‌گیری‌شدهٔ کره (پروفایل لبه)
HOLE = 81.0                        # شعاع ناحیهٔ ترمیم؛ سایه بیرون آن می‌ماند

im = Image.open(SRC).convert("RGB")
a = np.asarray(im).astype(np.float32)
H, W = a.shape[:2]

# ---------------------------------------------------------------- ۱) قاب
def upsample(src, shape):
    h, w2 = shape
    out = np.stack([
        ndimage.zoom(src[..., c], (h / src.shape[0], w2 / src.shape[1]), order=1)
        for c in range(3)], axis=-1)
    return out[:h, :w2]


def harmonic_fill(img, unknown):
    """پرکردن هارمونیک ناحیهٔ unknown با هرم گاوسی + هموارسازی Jacobi."""
    w_known = (~unknown).astype(np.float32)
    vals = img * w_known[..., None]

    # هرم: میانگین وزن‌دار پیکسل‌های معلوم در هر سطح
    lv, lw = [vals], [w_known]
    while min(lv[-1].shape[:2]) > 2:
        v, w = lv[-1], lw[-1]
        h2, w2 = v.shape[0] & ~1, v.shape[1] & ~1      # بُعد زوج برای نصف‌کردن
        v, w = v[:h2, :w2], w[:h2, :w2]
        lv.append(v[0::2, 0::2] + v[1::2, 0::2] + v[0::2, 1::2] + v[1::2, 1::2])
        lw.append(w[0::2, 0::2] + w[1::2, 0::2] + w[0::2, 1::2] + w[1::2, 1::2])

    # پایین‌ترین سطح: میانگین پیکسل‌های معلوم، بقیه با میانگین کل
    v, w = lv[-1], lw[-1]
    m = w > 0
    coarse = np.zeros_like(v)
    coarse[m] = v[m] / w[m][..., None]
    gmean = coarse[m].mean(axis=0) if m.any() else 0.0
    cur = np.where(m[..., None], coarse, gmean)

    # صعود در هرم: ناشناخته‌ها از سطح درشت‌تر (درون‌یابی دوبل) پر می‌شوند
    for lvl in range(len(lv) - 2, -1, -1):
        up = upsample(cur, lv[lvl].shape[:2])
        valid = lw[lvl] > 0
        cur = np.where(valid[..., None], lv[lvl] / np.maximum(lw[lvl], 1)[..., None], up)

    # هموارسازی Jacobi فقط داخل حفره
    for _ in range(150):
        sm = (np.roll(cur, 1, 0) + np.roll(cur, -1, 0) +
              np.roll(cur, 1, 1) + np.roll(cur, -1, 1)) / 4.0
        cur[unknown] = sm[unknown]
    return np.where(unknown[..., None], cur, img)


MARGIN = 72
x0, x1 = int(CX - HOLE) - MARGIN, int(CX + HOLE) + MARGIN
y0, y1 = int(CY - HOLE) - MARGIN, int(CY + HOLE) + MARGIN
sub = a[y0:y1, x0:x1]
syy, sxx = np.mgrid[0:sub.shape[0], 0:sub.shape[1]].astype(np.float32)
sd = np.sqrt((sxx - (CX - x0)) ** 2 + (syy - (CY - y0)) ** 2)
sub_filled = harmonic_fill(sub, sd <= HOLE)
sm = np.stack([ndimage.gaussian_filter(sub_filled[..., c], 0.8) for c in range(3)], axis=-1)
sub_filled = np.where((sd <= HOLE)[..., None], sm, sub_filled)

filled = a.copy()
filled[y0:y1, x0:x1] = sub_filled
frame = Image.fromarray(np.clip(filled, 0, 255).astype(np.uint8))
frame.save("public/images/hero-arch-marble.jpg", quality=93, subsampling=1)
print("frame saved:", frame.size)

# ------------------------------------------------- ۲) تکسچر equirectangular
Rt = int(round(R))
bx0, by0 = int(CX) - Rt, int(CY) - Rt
patch_box = (bx0, by0, bx0 + 2 * Rt, by0 + 2 * Rt)

EW, EH = 1024, 512
col, row = np.meshgrid(np.arange(EW), np.arange(EH))
u = (col + 0.5) / EW
v = (row + 0.5) / EH
alpha = u * 2 * np.pi                       # طول جغرافیایی حول محور X
beta = v * np.pi                            # فاصلهٔ قطبی از قطب +X
dx = np.cos(beta)                           # قطب‌ها روی محور X می‌مانند
dy = np.sin(beta) * np.cos(alpha)
dz = np.sin(beta) * np.sin(alpha)
S = 0.95    # فاصله از لبهٔ دیوار در حالت خطی
C = 0.85    # سقف شعاع نمونه‌برداری — رنگ پس‌زمینهٔ عکس وارد تکسچر نشود

# کلمپ نرم شعاع نمونه‌برداری: تا m<=0.80 خطی؛ از m>=0.99 به بعد روی حلقهٔ C
# تا نمونه‌ها همیشه داخل شیشهٔ کره بمانند (نه روی لبهٔ مات با پس‌زمینه).
m = np.sqrt(dx * dx + dy * dy)
tt = np.clip((m - 0.80) / (0.99 - 0.80), 0.0, 1.0)
tt = tt * tt * (3.0 - 2.0 * tt)             # smoothstep
r_eff = ((1.0 - tt) * (m * S) + tt * C) * Rt
k = r_eff / np.maximum(m, 1e-4)
sx = np.clip(CX + dx * k, patch_box[0], patch_box[2] - 1)
sy = np.clip(CY - dy * k, patch_box[1], patch_box[3] - 1)
tex = np.stack(
    [ndimage.map_coordinates(a[..., c], [sy, sx], order=1, mode="nearest")
     for c in range(3)], axis=-1)

# هموارسازی خطیِ ملایم نزدیک قطب‌ها برای کاهش رگه‌های طولی ناشی از تنگ‌شدن قطب
drow = np.minimum(row, EH - 1 - row)
wp = np.clip(1.0 - drow / (0.22 * EH), 0.0, 1.0)
wp = wp * wp * (3.0 - 2.0 * wp)
blur = np.stack([ndimage.gaussian_filter1d(tex[..., c], 3.0, axis=1) for c in range(3)], axis=-1)
tex = tex * (1.0 - wp[..., None]) + blur * wp[..., None]

# ---------------------------------------------------------------
# جداسازی «آلبدو» از «سایه‌زنی وابسته به دید»:
#   لوگاریتم لوما ≈ چندجمله‌ای هموار از جهت (مدل نورپردازی عکس)
#   آلبدو = تکسچر ÷ سایه‌زنی — در شیدر دوباره در سایه‌زنیِ «ثابت نسبت به بینا»
#   ضرب می‌شود؛ در نتیجه امواج می‌چرخند اما هایلایت هرگز به‌صورت نوارِ متحرک
#   از روی کره عبور نمی‌کند. در θ=۰ بازسازی دقیق پیکسل‌به‌پیکسل است.
LUMW = np.array([0.299, 0.587, 0.114], np.float32)
lum = tex @ LUMW
dirv = np.stack([dx.ravel(), dy.ravel(), dz.ravel()], axis=1)  # (N,3)
x, y, z = dirv[:, 0], dirv[:, 1], dirv[:, 2]
one = np.ones_like(x)

def poly_basis(x, y, z, deg):
    cols = [one]
    for d in range(1, deg + 1):
        for i in range(d + 1):
            for j in range(d + 1 - i):
                kk = d - i - j
                cols.append(x ** i * y ** j * z ** kk)
    return np.stack(cols, axis=1)

for DEG in (3, 4):
    A = poly_basis(x, y, z, DEG)
    b = np.log(np.maximum(lum.ravel(), 1.0) / lum.mean())
    coef, *_ = np.linalg.lstsq(A, b, rcond=None)
    resid = A @ coef - b
    print(f"shade fit deg={DEG}: rms={np.sqrt((resid**2).mean()):.4f} "
          f"max|resid|={np.abs(resid).max():.4f}")

DEG = 4
A = poly_basis(x, y, z, DEG)
b = np.log(np.maximum(lum.ravel(), 1.0) / lum.mean())
shade_coef, *_ = np.linalg.lstsq(A, b, rcond=None)
fvals = (A @ shade_coef).reshape(EH, EW)

# آلبدو با سقف نرم لوما (~۲۳۲) برای پرهیز از مقادیر افراطی پس از ضرب سایه‌زنی
alb = tex * np.exp(-fvals)[..., None]
alum = alb @ LUMW
AL0, AK = 205.0, 30.0
alum_c = AL0 + AK * np.tanh(np.maximum(alum - AL0, 0.0) / AK)
asc = np.where(alum > AL0, alum_c / np.maximum(alum, 1e-3), 1.0)[..., None]
alb = alb * asc

# مقیاس سراسری برای جا شدن در ۸ بیت (بدون کلیپ)؛ در شیدر با uGain جبران می‌شود
GAIN = 250.0 / alb.max()
alb = alb * GAIN

tex_img = Image.fromarray(np.clip(alb, 0, 255).astype(np.uint8))
tex_img.save("public/images/hero-sphere-map.png")
print("albedo texture saved:", tex_img.size, "gain:", f"{1/GAIN:.4f}")

# ضرایب سایه‌زنی برای شیدر (چندجمله‌ای درجهٔ ۴ روی جهت واحد)
with open("scripts/hero_shade_coeffs.json", "w") as fp:
    json.dump({"deg": DEG, "coef": [float(c) for c in shade_coef],
               "gain": float(1.0 / GAIN)}, fp)
print("shade coeffs:", " ".join(f"{c:.6f}" for c in shade_coef))

# ------------------------------------------------------- ۳) کرهٔ ثابت جانشین
RS = R + 1.0
mask = Image.new("L", (W, H), 0)
ImageDraw.Draw(mask).ellipse([CX - RS, CY - RS, CX + RS, CY + RS], fill=255)
stat = im.copy()
stat.putalpha(mask)
crop = stat.crop((int(CX - RS), int(CY - RS), int(round(CX + RS)), int(round(CY + RS))))
crop.save("public/images/hero-sphere-static.png")
print("static sphere saved:", crop.size)

# ------------------------------------------------------------- ۴) کنترل‌ها
chk = frame.copy()
d = ImageDraw.Draw(chk)
d.ellipse([CX - HOLE, CY - HOLE, CX + HOLE, CY + HOLE], outline=(255, 0, 0), width=2)
chk.crop((int(CX) - 130, int(CY) - 130, int(CX) + 130, int(CY) + 130)).resize(
    (520, 520), Image.LANCZOS).save("/tmp/render/hero-inpaint-check.png")

prev = frame.copy()
sph = crop.resize((int(2 * RS), int(2 * RS)), Image.LANCZOS)
prev.paste(sph, (int(CX - RS), int(CY - RS)), sph)
prev.crop((int(CX) - 130, int(CY) - 130, int(CX) + 130, int(CY) + 130)).resize(
    (520, 520), Image.LANCZOS).save("/tmp/render/hero-composite-check.png")

# ------------------------------------------------ ۵) ثابت‌های کامپوننت
RC = R * 1.14   # نصف ضلع بوم WebGL (کره درون آن با حاشیهٔ امن جا می‌شود)
print("\n--- SPHERE (تصویر ثابت کره) ---")
print(f"left: {(CX - RS) / W:.6f}, top: {(CY - RS) / H:.6f}, "
      f"width: {(2 * RS) / W:.6f}, height: {(2 * RS) / H:.6f}")
print("--- CANVAS (بوم WebGL) ---")
print(f"left: {(CX - RC) / W:.6f}, top: {(CY - RC) / H:.6f}, "
      f"width: {(2 * RC) / W:.6f}, height: {(2 * RC) / H:.6f}")
print(f"aspect frame: {W} / {H}")
print("done")
