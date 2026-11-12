# -*- coding: utf-8 -*-
"""پیش‌نمایش فازهای چرخش کره — شبیه‌سازی دقیق شیدر ShaderMaterial کامپوننت

رندر: color = albedo(uv(body)) · exp(f(n_view) - f(body))
که albedo = تکسچر تقسیم بر سایه‌زنی چندجمله‌ای و f همان مدل برازش‌شده است.
در θ=۰ باید بازسازی پیکسل‌به‌پیکسل کرهٔ مرجع باشد.
"""
from PIL import Image, ImageChops
import numpy as np
import json

tex = np.asarray(Image.open("public/images/hero-sphere-map.png").convert("RGB")).astype(np.float32)
TH, TW = tex.shape[:2]
meta = json.load(open("scripts/hero_shade_coeffs.json"))
coef = np.array(meta["coef"], np.float32)
DEG = meta["deg"]
GAIN = np.float32(meta["gain"])

LUMW = np.array([0.299, 0.587, 0.114], np.float32)


def poly_basis(x, y, z, deg):
    cols = [np.ones_like(x)]
    for d in range(1, deg + 1):
        for i in range(d + 1):
            for j in range(d + 1 - i):
                kk = d - i - j
                cols.append(x ** i * y ** j * z ** kk)
    return np.stack(cols, axis=-1)


def shade(nv):
    """f(n) — چندجمله‌ای روی بردار جهت واحد؛ ورودی (...,3)"""
    return poly_basis(nv[..., 0], nv[..., 1], nv[..., 2], DEG) @ coef


def texel_of(d):
    """نقشهٔ جهت بدنه → (row, col) تکسچر — مطابق هندسهٔ کامپوننت"""
    beta = np.arccos(np.clip(d[..., 0], -1, 1))
    alpha = np.arctan2(d[..., 2], d[..., 1])
    col = ((alpha / (2 * np.pi)) % 1.0 * TW).astype(int)
    row = np.clip((beta / np.pi) * TH, 0, TH - 1).astype(int)
    return row, col


N = 220
yy, xx = np.mgrid[0:N, 0:N]
nx = (xx + 0.5) / N * 2 - 1
ny = 1 - (yy + 0.5) / N * 2          # +Y جهان = بالای تصویر (مطابق دوربین three.js)
rr = nx * nx + ny * ny
inside = rr <= 1.0
nzw = np.sqrt(np.clip(1.0 - rr, 0, 1))
n_view = np.stack([nx, ny, nzw], axis=-1)          # جهت دید (جهان)
fv = shade(n_view)

phases = [0, 45, 90, 128, 180, 225, 270, 315]
tiles = []
for deg_ in phases:
    th = np.deg2rad(deg_)
    c, s = np.cos(th), np.sin(th)
    bx = n_view[..., 0]
    by = n_view[..., 1] * c + n_view[..., 2] * s      # Rx(-θ)
    bz = -n_view[..., 1] * s + n_view[..., 2] * c
    body = np.stack([bx, by, bz], axis=-1)
    row, col = texel_of(body)
    alb = tex[row, col]
    out = alb * np.exp(fv)[..., None] * GAIN   # آلبدو × سایه‌زنیِ ثابتِ دید × بهره
    img = np.zeros((N, N, 3), np.float32)
    img[inside] = out[inside]
    tiles.append((deg_, Image.fromarray(np.clip(img, 0, 255).astype(np.uint8))))

# ─── کنترل ۱: بازسازی θ=۰ در برابر کرهٔ ثابت مرجع ───
static = np.asarray(Image.open("public/images/hero-sphere-static.png").convert("RGB")).astype(np.float32)
t0 = np.asarray(tiles[0][1].resize(static.shape[:2][::-1], Image.LANCZOS)).astype(np.float32)
d0 = np.abs(t0 - static).mean()
print(f"theta=0 reconstruction mean|diff| vs reference disk: {d0:.2f}/255")

# ─── نوار پیش‌نمایش ───
S2, pad = N, 10
sheet = Image.new("RGB", (S2 * len(phases) + pad * (len(phases) + 1), S2 + 2 * pad), (232, 232, 230))
for i, (_, t) in enumerate(tiles):
    sheet.paste(t, (pad + i * (S2 + pad), pad))
sheet.save("/tmp/render/hero-phases.png")
print("phases:", [p for p, _ in tiles])

# ─── نسخهٔ اندازهٔ واقعی (~44px) ───
tiles44 = [t.resize((44, 44), Image.LANCZOS) for _, t in tiles]
sheet2 = Image.new("RGB", (198 * len(tiles44) + 12 * (len(tiles44) + 1), 198 + 24), (235, 235, 233))
for i, t in enumerate(tiles44):
    sheet2.paste(t.resize((198, 198), Image.NEAREST), (12 + i * 210, 12))
sheet2.save("/tmp/render/hero-phases-actual.png")
