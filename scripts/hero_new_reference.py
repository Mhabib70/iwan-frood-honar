#!/usr/bin/env python3
"""جایگزینی تصویر مرجع جدید Hero + حذف کامل پس‌زمینه (شفاف) — خروجی hero-arch-marble.png.

مرجع قطعی: upload/file_000000002df08210ae20927beeaa6778.png (۱۲۳۹×۱۲۷۰، پس‌زمینهٔ سفید 253-255).
- سیلوئت قاب: اسکن per-row از چپ (خط تیز لبه روی سفید) و از راست (باند سایه → جهش به مرمر)
- بیرون از سیلوئت: مدل جوهر — rgb=سیاه، alpha=1-lum/255 → روی سفید دقیقاً برابر مرجع؛
  الگوی تزئینی سایت از داخل سایه‌ها کمی پیدا می‌ماند (مطابق نسخهٔ تأییدشدهٔ قبلی)
- سوژه (قاب + داخل طاقچه + کره) اوپک کامل
- کرهٔ سبزآبی داخل تصویر باقی می‌ماند؛ لایه‌های ثابت/WebGL دقیقاً روی آن قرار می‌گیرند
"""
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

SRC = "/home/z/my-project/upload/file_000000002df08210ae20927beeaa6778.png"
OUT = "/home/z/my-project/public/images/hero-arch-marble.png"

im = Image.open(SRC).convert("RGB")
a = np.asarray(im).astype(np.float64)
H, W, _ = a.shape
lum = 0.299 * a[..., 0] + 0.587 * a[..., 1] + 0.114 * a[..., 2]
# min-pool افقی ۱×۳: خطوط تیز ۱ پیکسلی را نگه می‌دارد بدون خون‌ریزی عمودی به
# ردیف‌های مجاور (کانتور مورب نوک تیز وگرنه در پنجرهٔ ۳×۳ ردیابی را خراب می‌کند)
pool = ndimage.minimum_filter(lum, size=(1, 3))

# ---------------- اسکن لبهٔ چپ: اولین خط تیرهٔ تماس با سفید ----------------
xL = np.full(H, -1, int)
half = W // 2 + 60
for y in range(H):
    row = pool[y]
    for x in range(4, half):
        if row[x] < 248.0 and row[x - 2] >= 251.5 and row[x - 3] >= 251.5:
            xL[y] = x - 1
            break

# ---------------- اسکن لبهٔ راست: سایهٔ نرم → جهش به مرمر ----------------
xR = np.full(H, -1, int)
for y in range(H):
    row = pool[y]
    xs = None
    for x in range(W - 4, half, -1):
        if row[x] < 249.5:
            xs = x
            break
    if xs is None:
        continue
    # حالت تیز: تماس crisp با سفید در سمت بیرونی (کانتور نوک/شیب‌ها ممکن است
    # روشن‌تر از ۲۴۶ باشند؛ شرط سفید-بعدِ-آن خودش ضد سایهٔ نرم است)
    if row[xs] < 249.5 and row[xs + 1] >= 251.5 and row[xs + 2] >= 251.5:
        xR[y] = xs + 1
        continue
    # حالت سایه: نزول تدریجی تا مینیمم تماس، سپس جهش ≥22 به مرمر
    m, pm = 255.0, xs
    fired = False
    for x in range(xs, max(xs - 110, half), -1):
        v = row[x]
        if v < m:
            m, pm = v, x
        if v >= m + 22.0 and row[x - 1] >= m + 15.0 and row[x - 2] >= m + 15.0:
            xR[y] = pm + 1
            fired = True
            break
    # if not fired: row stays -1 (دمِ ضعیف سایه → خارج از سوژه)

detL, detR = xL >= 0, xR >= 0
both = detL & detR
rows = np.where(both & (xR - xL >= 4))[0]
print(f"rows: left={detL.sum()} right={detR.sum()} both={both.sum()} valid={len(rows)}")
assert len(rows), "no valid rows detected"
y0, y1 = rows[0], rows[-1]
print(f"span rows: {y0}..{y1}")
gaps = np.where(~both[y0:y1 + 1])[0]
print(f"gap rows inside span: {len(gaps)}")
# آمار لبه‌ها در چند نوار ارتفاعی برای diagnóstico
for band in range(0, H, 160):
    sel = rows[(rows >= band) & (rows < band + 160)]
    if len(sel):
        print(f"  band y{band:4d}-{band+159:4d}: n={len(sel):3d}  xL[{xL[sel].min()},{xL[sel].max()}]  xR[{xR[sel].min()},{xR[sel].max()}]")

# ---------------- ماسک سوژه per-row + پرش شکاف‌ها ----------------
subj = np.zeros((H, W), bool)
prev = None
for y in range(y0, y1 + 1):
    if both[y] and xR[y] - xL[y] >= 4:
        l, r = max(0, xL[y]), min(W - 1, xR[y])
        subj[y, l:r + 1] = True
        prev = y
    elif prev is not None and y - prev <= 10:
        # درون‌یابی خطی بین دو ردیف معتبر مجاور
        nxt = y
        while nxt <= y1 and not (both[nxt] and xR[nxt] - xL[nxt] >= 4):
            nxt += 1
        if nxt <= y1:
            t = (y - prev) / (nxt - prev)
            l = int(round(xL[prev] + (xL[nxt] - xL[prev]) * t))
            r = int(round(xR[prev] + (xR[nxt] - xR[prev]) * t))
            if r - l >= 4:
                subj[y, max(0, l):min(W - 1, r) + 1] = True
subj = ndimage.binary_closing(subj, structure=np.ones((3, 3)))
subj = ndimage.binary_fill_holes(subj)

# ترمیم کلاهک نوک تیز: ردیف‌های بالاترین ردیف معتبر ممکن است به‌خاطر کانتور
# محو (۲۴۹-۲۵۱) کشف نشده باشند. رشد ناحیه‌ای محدود از ماسک به سمت پیکسل‌های
# «قطعاً غیرسفید» (lum<252) فقط داخل پنجرهٔ نوک — در سفید 253+ متوقف می‌شود.
if len(rows):
    wy1 = min(H, rows[0] + 16)
    win = np.zeros((H, W), bool)
    win[:wy1, 460:780] = True
    grow = subj & win
    for _ in range(60):
        nxt = ndimage.binary_dilation(grow) & win & (lum < 252.0)
        if (nxt == grow).all():
            break
        grow = nxt
    subj |= grow
    print(f"tip repair: grew {int(grow.sum())} px in window y<{wy1}")

subj = ndimage.binary_closing(subj, structure=np.ones((3, 3)))
subj = ndimage.binary_fill_holes(subj)

# کنترل: کره باید کامل داخل سوژه باشد
r_, g_, b_ = a[..., 0], a[..., 1], a[..., 2]
teal = (g_ > r_ + 25) & (b_ > r_ + 15) & (g_ > 60)
ys_t, xs_t = np.nonzero(teal)
disc = (slice(ys_t.min() - 2, ys_t.max() + 3), slice(xs_t.min() - 2, xs_t.max() + 3))
assert subj[disc].all(), "sphere disc not fully inside subject mask!"
print("sphere disc fully inside subject: OK")

# ---------------- آلفا: سوژه اوپک؛ بیرون مدل جوهر ----------------
alpha = np.zeros((H, W), np.float64)
alpha[subj] = 255.0
ink = np.clip((255.0 - lum) / 255.0, 0.0, 1.0) * 255.0
ink[lum >= 252.5] = 0.0
outer = ~subj
ink_img = Image.fromarray(ink.astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.9))
ink_s = np.asarray(ink_img).astype(np.float64)
alpha[outer] = ink_s[outer]
alpha[alpha < 2.5] = 0.0
# رمپ لبهٔ تصویر (ضد هرگونه مرز مستطیلی)
ramp = np.minimum(1.0, np.arange(W) / 3.0) * np.minimum(1.0, np.arange(H)[:, None] / 3.0)
ramp = np.minimum(ramp, np.minimum(1.0, (W - 1 - np.arange(W)[None, :]) / 3.0))
ramp = np.minimum(ramp, np.minimum(1.0, (H - 1 - np.arange(H)[:, None]) / 3.0))
alpha *= ramp

rgb_out = np.zeros((H, W, 3), np.float64)
rgb_out[subj] = a[subj]
rgba = np.dstack([np.clip(rgb_out, 0, 255).astype(np.uint8),
                  np.clip(alpha, 0, 255).astype(np.uint8)])
Image.fromarray(rgba, "RGBA").save(OUT, optimize=True)
import os
print("saved", OUT, f"{os.path.getsize(OUT) / 1024:.0f} KB", f"size={W}x{H}")

# ---------------- QA ----------------
al = alpha / 255.0
comp_white = rgb_out * al[..., None] + 255.0 * (1 - al[..., None])
diff = np.abs(comp_white - a)
print(f"\nQA on-white diff vs reference: mean={diff.mean():.3f} p99={np.percentile(diff, 99):.2f} max={diff.max():.1f}")
diff_subject = diff[subj]
print(f"  subject diff: mean={diff_subject.mean():.4f} max={diff_subject.max():.1f}")
Image.fromarray(np.clip(comp_white, 0, 255).astype(np.uint8)).save("/tmp/qa_white.png")

# کامپوزیت روی الگوی تزئینی شبیه‌سازی‌شده (نقوش آرکِ برند خیلی محو)
yy, xx = np.mgrid[0:H, 0:W]
pat = np.full((H, W, 3), 255.0)
arch_w = 190 + 26 * np.sin(xx / 60.0) + 18 * np.sin(yy / 47.0 + xx / 90.0)
line = np.abs(np.sin((xx * 0.055 + yy * 0.041))) > 0.985
line2 = np.abs(np.sin((xx * 0.031 - yy * 0.052 + 1.2))) > 0.988
pat[line] = [212, 227, 231]
pat[line2] = [222, 234, 237]
comp_pat = rgb_out * al[..., None] + pat * (1 - al[..., None])
Image.fromarray(np.clip(comp_pat, 0, 255).astype(np.uint8)).save("/tmp/qa_pattern.png")
print("QA images: /tmp/qa_white.png /tmp/qa_pattern.png")

# مقایسهٔ کنارهم: مرجع | کامپوزیت سفید | کامپوزیت الگو
ref_r = im.resize((W // 2, H // 2))
cw = Image.fromarray(np.clip(comp_white, 0, 255).astype(np.uint8)).resize((W // 2, H // 2))
cp = Image.fromarray(np.clip(comp_pat, 0, 255).astype(np.uint8)).resize((W // 2, H // 2))
combo = Image.new("RGB", (cw.width * 3 + 32, cw.height), (180, 180, 180))
combo.paste(ref_r, (0, 0)); combo.paste(cw, (cw.width + 16, 0)); combo.paste(cp, (cw.width * 2 + 32, 0))
combo.save("/tmp/qa_combo.png")
print("combo: /tmp/qa_combo.png (ref | on-white | on-pattern)")
