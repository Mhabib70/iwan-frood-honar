#!/usr/bin/env python3
"""حذف پس‌زمینهٔ خاکستری hero-arch-marble → PNG شفاف.

- میدان روشنایی دیوار (B) با چندجمله‌ای درجه ۳ روی نوارهای مرزی + رد تکراری نقاط سایه‌دار
- سیلوئت بیرونی: لبهٔ روشن بِوِل سمت چپ per-row + تقارن حول مرکز کالیبره‌شده + برون‌یابی نوک
- سوژه (قاب + داخل طاقچه) اوپک با رنگ اصلی؛ بیرون: سایه به‌صورت آلفای نیمه‌شفاف
  (alpha = 1 - v/B → روی سفید دقیقاً 255*s'، الگوی پس‌زمینه از داخل سایه کمی پیدا است)
- QA: کامپوزیت روی سفید/الگو + پروفایل مرزی
"""
import numpy as np
from PIL import Image, ImageFilter

SRC = "public/images/hero-arch-marble.jpg"
OUT = "public/images/hero-arch-marble.png"

im = Image.open(SRC).convert("RGB")
a = np.asarray(im).astype(np.float64)
H, W, _ = a.shape
lum = 0.299 * a[:, :, 0] + 0.587 * a[:, :, 1] + 0.114 * a[:, :, 2]

# ---------- 1) میدان دیوار B(x, y) ----------
yy, xx = np.mgrid[0:H, 0:W]
border = np.zeros((H, W), bool)
b = 62
border[:b, :] = True; border[-b:, :] = True
border[:, :b] = True; border[:, -b:] = True

def poly_features(xn, yn):
    return np.stack([
        np.ones_like(xn), xn, yn, xn * xn, xn * yn, yn * yn,
        xn ** 3, xn * xn * yn, xn * yn * yn, yn ** 3,
    ], axis=-1)

xn_all, yn_all = xx / W, yy / H
mask_fit = border.copy()
for it in range(4):
    F = poly_features(xn_all[mask_fit], yn_all[mask_fit])
    v = lum[mask_fit]
    coef, *_ = np.linalg.lstsq(F, v, rcond=None)
    pred = poly_features(xn_all, yn_all) @ coef
    resid = lum - pred
    # نقاط تاریک‌تر از拟合 → سایه/پرتاب → کنار بگذار (فقط داخل نوار مرزی)
    bad = mask_fit & (resid < -6)
    if not bad.any() or it == 3:
        break
    mask_fit &= ~bad
B = pred.copy()
res_in = resid[mask_fit]
print(f"B-field: fit px={mask_fit.sum()}  resid mean={res_in.mean():.2f} std={res_in.std():.2f} min={res_in.min():.1f} max={res_in.max():.1f}")

# ---------- 2) لبهٔ چپ per-row ----------
row_wallL = np.median(lum[:, 10:90], axis=1)
xL = np.full(H, -1, int)
for y in range(H):
    thr = max(240.0, row_wallL[y] + 7.0)
    row = lum[y]
    run = 0
    for x in range(0, W - 150):
        if row[x] >= thr:
            run += 1
            if run >= 5:
                xL[y] = x - 4
                break
        else:
            run = 0
det = xL >= 0
print(f"left-edge rows: {det.sum()}  first={np.argmax(det)}  last={H - 1 - np.argmax(det[::-1])}")
# median smoothing (only on detected rows)
xLs = xL.astype(float)
xs = xL[det].astype(float)
med = np.copy(xs)
for i in range(len(xs)):
    lo, hi = max(0, i - 3), min(len(xs), i + 4)
    med[i] = np.median(xs[lo:hi])
xLs[det] = med

# ---------- 3) کالیبراسیون مرکز c با امتیاز بِوِل-ریم در سمت راست ----------
def rim_score(c):
    xR = 2 * c - xLs
    s = 0.0
    n = 0
    for y in range(130, 1300):
        if not det[y]:
            continue
        xr = int(round(xR[y]))
        if xr + 26 >= W:
            continue
        rim = lum[y, max(0, xr - 6):xr + 1].mean()
        out = lum[y, xr + 10:xr + 26].mean()
        s += rim - out
        n += 1
    return s / max(n, 1)

best_c, best_s = None, -1e9
for c in np.arange(516, 540, 0.5):
    sc = rim_score(c)
    if sc > best_s:
        best_s, best_c = sc, c
print(f"center c = {best_c}  rim-score = {best_s:.1f}")
c = float(best_c)
xR = 2 * c - xLs  # rows بدون لبه هم مقدار می‌گیرند ولی استفاده نمی‌شوند

# ---------- 4) برون‌یابی نوک تیز بالا ----------
ys = np.where(det)[0]
y_top, y_bot = ys[0], ys[-1]
slope = (xLs[y_top + 12] - xLs[y_top]) / 12.0  # px per row (به سمت پایین بیرون)
print(f"apex extrapolation: y_top={y_top} slope={slope:.2f}")
y_tip = y_top
for y in range(y_top - 1, 0, -1):
    xl = xLs[y_top] - slope * (y_top - y)
    if xl >= c - 1.5:
        y_tip = y + 1
        break
    xLs[y] = xl
    det[y] = True
print(f"tip row = {y_tip}")
# fill هموار پایین (بین ردیف‌های بی‌لبهٔ پرشی احتمالی)
have = np.where(det)[0]
for y in range(have[0], have[-1] + 1):
    if not det[y]:
        lo = have[have < y][-1]; hi = have[have > y][0]
        xLs[y] = xLs[lo] + (xLs[hi] - xLs[lo]) * (y - lo) / (hi - lo)

# ---------- 5) ماسک سوژه per-row ----------
margin = 1
subj = np.zeros((H, W), np.float64)
for y in range(y_tip, y_bot + 1):
    if not det[y]:
        continue
    l = int(round(xLs[y])) - margin
    r = int(round(xR[y])) + margin
    l = max(0, l); r = min(W - 1, r)
    if r <= l:
        continue
    subj[y, l:r + 1] = 1.0

# ---------- 6) آلفای سایه در ناحیهٔ بیرون ----------
s_ratio = lum / np.maximum(B, 1.0)
alpha_shadow = np.clip((1.0 - s_ratio) * 255.0, 0, 240)
alpha_shadow[s_ratio >= 0.995] = 0.0
# نرم‌سازی خفیف فقط بیرون از سوژه
outer = subj < 0.5
asm = alpha_shadow.copy()
asm_img = Image.fromarray(asm.astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.9))
asm = np.asarray(asm_img).astype(np.float64)
alpha_shadow = np.where(outer, asm, alpha_shadow)
alpha_shadow[alpha_shadow < 4] = 0.0
# مرز تصویر → صفر (ضد شبح مستطیل)
edge_ramp = np.ones((H, W))
er = 2
ramp = np.minimum(1.0, np.arange(W) / er) * np.minimum(1.0, np.arange(H)[:, None] / er)
ramp = np.minimum(ramp, np.minimum(1.0, (W - 1 - np.arange(W)[None, :]) / er))
ramp = np.minimum(ramp, np.minimum(1.0, (H - 1 - np.arange(H)[:, None]) / er))
alpha_shadow *= ramp

# ---------- 7) ترکیب آلفا و رنگ ----------
subj_soft_img = Image.fromarray((subj * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.1))
subj_soft = np.asarray(subj_soft_img).astype(np.float64) / 255.0
alpha = np.clip(subj_soft * 255.0 + alpha_shadow * (1.0 - subj_soft), 0, 255)

tint = np.array([12.0, 16.0, 20.0])
rgb_out = a * subj_soft[:, :, None] + tint[None, None, :] * (1.0 - subj_soft[:, :, None])
rgba = np.dstack([np.clip(rgb_out, 0, 255).astype(np.uint8), np.clip(alpha, 0, 255).astype(np.uint8)])
Image.fromarray(rgba, "RGBA").save(OUT, optimize=True)
import os
print("saved", OUT, os.path.getsize(OUT) // 1024, "KB")

# ---------- 8) QA ----------
# کامپوزیت روی سفید خالص
al = rgba[:, :, 3:4].astype(np.float64) / 255.0
comp_white = rgba[:, :, :3].astype(np.float64) * al + 255.0 * (1 - al)
Image.fromarray(np.clip(comp_white, 0, 255).astype(np.uint8)).save("/tmp/qa_white.png")
# کامپوزیت روی الگوی آزمایشی (نوارهای مورب نرم)
pat = np.full((H, W, 3), 255.0)
patv = 245 + 8 * np.sin((xx + yy) / 14.0)
pat[:, :, 0] = patv; pat[:, :, 1] = patv - 2; pat[:, :, 2] = patv - 4
comp_pat = rgba[:, :, :3].astype(np.float64) * al + pat * (1 - al)
Image.fromarray(np.clip(comp_pat, 0, 255).astype(np.uint8)).save("/tmp/qa_pattern.png")
# ماسک
Image.fromarray(np.clip(alpha, 0, 255).astype(np.uint8)).save("/tmp/qa_alpha.png")

# پروفایل مرزی در کامپوزیت سفید (y=746، چپ): پیوستگی؟
rowc = comp_white[746, 150:260].astype(int)
print("comp-white y=746 x150..250:", rowc[::4])
rowc2 = comp_white[746, 830:960].astype(int)
print("comp-white y=746 x830..950:", rowc2[::4])
