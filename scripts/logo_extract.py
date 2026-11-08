"""Extract the brush-drawn circular mark (ensō) from the reference image
upload/Polish_۲۰۲۶۱۱۰۸_۲۳۲۹۴۰۵۴۶.jpg (original filename -5771775626342764454_121.jpg).

Reference layout: right thumbnail inside a black frame, light background ~RGB(249,250,250).
Measurements (region origin x=522, y=258):
  - content bbox: x 39-477, y 16-461  (439 x 446, nearly square)
  - background noise: d (max channel distance from bg) <= 10
  - stroke core d ~= 198-201  -> d_core = 200

White->transparent conversion (preserves brush texture exactly):
  alpha = clip((d - 10) * 255 / 190, 0, 255)      # bg -> 0, core -> 255
  color = bg - (bg - c) * 255 / alpha              # exact unmatting against bg
Core pixels keep the ORIGINAL colors at full opacity; edges/dry-brush streaks
keep smooth partial alpha, so compositing over white reproduces the reference 1:1.

Outputs:
  public/images/logo.png   464x464 RGBA (square canvas, transparent padding)
  src/app/icon.png         256x256 RGBA favicon
"""
from PIL import Image
import numpy as np
import os

SRC = '/home/z/my-project/upload/Polish_۲۰۲۶۱۱۰۸_۲۳۲۹۴۰۵۴۶.jpg'
OUT_LOGO = '/home/z/my-project/public/images/logo.png'
OUT_ICON = '/home/z/my-project/src/app/icon.png'

BG = np.array([249.3, 250.0, 249.7])
D_FLOOR = 10.0   # background noise ceiling -> alpha 0
D_CORE = 200.0   # stroke core distance -> alpha 255
X0, X1, Y0, Y1 = 522, 1016, 258, 764   # thumbnail interior (inside black frame)

img = Image.open(SRC).convert('RGB')
a = np.array(img).astype(float)
region = a[Y0:Y1, X0:X1]

# distance from background (max over channels, only darker deviations matter)
d = np.clip((BG[None, None, :] - region), 0, 255).max(axis=2)

# content bbox
ys, xs = np.where(d > 35)
bx0, bx1 = xs.min(), xs.max()
by0, by1 = ys.min(), ys.max()
print(f'content bbox in region: {bx0}-{bx1} x {by0}-{by1}  ({bx1-bx0+1} x {by1-by0+1})')

# alpha: ramp from D_FLOOR to D_CORE
alpha = np.clip((d - D_FLOOR) * (255.0 / (D_CORE - D_FLOOR)), 0, 255)

# unmatte color: c = col*(alpha/255) + bg*(1 - alpha/255)  ->  col = bg + (c-bg)*255/alpha
with np.errstate(divide='ignore', invalid='ignore'):
    col = BG[None, None, :] + (region - BG[None, None, :]) * (255.0 / np.maximum(alpha, 1))[:, :, None]
col = np.clip(col, 0, 255)
col[alpha <= 0] = 0

rgba = np.dstack([col, alpha]).astype(np.uint8)

# square canvas, content centered, 8px transparent margin
bw, bh = bx1 - bx0 + 1, by1 - by0 + 1
side = max(bw, bh) + 16
canvas = np.zeros((side, side, 4), dtype=np.uint8)
ox = (side - bw) // 2 - bx0
oy = (side - bh) // 2 - by0
# paste region content into canvas with offset
h, w = rgba.shape[:2]
cx0, cy0 = max(0, ox), max(0, oy)
cx1, cy1 = min(side, ox + w), min(side, oy + h)
canvas[cy0:cy1, cx0:cx1] = rgba[cy0 - oy:cy1 - oy, cx0 - ox:cx1 - ox]

out = Image.fromarray(canvas, 'RGBA')
out.save(OUT_LOGO)
print('saved:', OUT_LOGO, out.size, os.path.getsize(OUT_LOGO), 'bytes')

icon = out.resize((256, 256), Image.LANCZOS)
icon.save(OUT_ICON)
print('saved:', OUT_ICON, icon.size, os.path.getsize(OUT_ICON), 'bytes')

# ---- verification ----
va = np.array(out)
al = va[:, :, 3]
ys2, xs2 = np.where(al > 0)
print('opaque bbox:', xs2.min(), '-', xs2.max(), ' y', ys2.min(), '-', ys2.max())
print('transparent px ratio:', round(float((al == 0).mean()) * 100, 1), '%')
# core color fidelity: original stroke core (d>=195) should keep original color
core = (d >= 195)
oy_, ox_ = np.where(core)
ocx, ocy = ox_ + ox, oy_ + oy
m = (ocx >= 0) & (ocx < side) & (ocy >= 0) & (ocy < side)
oc = va[ocy[m], ocx[m]]
orig = region[oy_[m], ox_[m]]
err = np.abs(oc[:, :3].astype(float) - orig).max()
print('core color max error vs reference:', round(float(err), 1), '| core alpha min:', int(oc[:, 3].min()))

# previews: white / brand teal / mist backgrounds
for name, bgc in [('white', (255, 255, 255)), ('brand', (50, 112, 126)), ('mist', (246, 248, 248))]:
    bgim = Image.new('RGB', (side + 40, side + 40), bgc)
    bgim.paste(out, (20, 20), out)
    bgim.save(f'/tmp/logo2_{name}.png')
print('previews saved')
