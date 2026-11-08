"""Circular crop of the official institute logo.

- Content bbox (threshold 240, dense): x 155-328, y 56-382
- Circle: centered at bbox center, radius = bbox half-diagonal + 5px clearance
  -> guarantees arch tip (top) and text (bottom) fully inside, nothing clipped
- Inside circle: original pixels (white background preserved)
- Outside circle: transparent (alpha 0), anti-aliased edge via 4x supersampling
- Output: public/images/logo.png
"""
from PIL import Image, ImageDraw
import numpy as np

SRC = '/home/z/my-project/upload/IMG_20261022_185339.jpg'
OUT = '/home/z/my-project/public/images/logo.png'

img = Image.open(SRC).convert('RGB')
W, H = img.size

# --- content bbox (verified stable at threshold 240; outliers at 245+ are isolated JPEG noise)
a = np.array(img).astype(int)
m = a.min(axis=2) < 240
ys, xs = np.where(m)
x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
cx = (x0 + x1) / 2.0
cy = (y0 + y1) / 2.0
half_diag = np.hypot((x1 - x0) / 2.0, (y1 - y0) / 2.0)
radius = half_diag + 5.0  # safety margin for anti-aliased edges
print(f'bbox: ({x0},{y0})-({x1},{y1})  center=({cx:.1f},{cy:.1f})  half_diag={half_diag:.2f}  radius={radius:.1f}')

# verify all dense-content pixels are inside circle with clearance
d = np.hypot(xs - cx, ys - cy)
print(f'max content distance from center: {d.max():.2f}  (radius {radius:.1f}, clearance {radius - d.max():.2f}px)')

# --- anti-aliased circular mask via 4x supersampling
SS = 4
mask_hi = Image.new('L', (W * SS, H * SS), 0)
ImageDraw.Draw(mask_hi).ellipse(
    [(cx - radius) * SS, (cy - radius) * SS, (cx + radius) * SS, (cy + radius) * SS],
    fill=255,
)
mask = mask_hi.resize((W, H), Image.LANCZOS)

# --- compose RGBA: original RGB inside, transparent outside
rgba = img.convert('RGBA')
rgba.putalpha(mask)

# --- crop to square tightly bounding the circle (with 2px breathing room)
pad = 2
left = int(np.floor(cx - radius)) - pad
top = int(np.floor(cy - radius)) - pad
right = int(np.ceil(cx + radius)) + pad
bottom = int(np.ceil(cy + radius)) + pad
left, top = max(0, left), max(0, top)
right, bottom = min(W, right), min(H, bottom)
out = rgba.crop((left, top, right, bottom))
print('output size:', out.size)

# --- verify: alpha coverage & content integrity inside circle
oa = np.array(out)
alpha = oa[:, :, 3]
print('fully transparent px:', (alpha == 0).sum(), '/', alpha.size,
      f'({(alpha == 0).sum() / alpha.size * 100:.1f}%)')
print('fully opaque px:', (alpha == 255).sum(), '/', alpha.size)

# content check: every original content pixel must remain fully opaque
ocx, ocy = cx - left, cy - top
oy, ox = np.where(m)
od = np.hypot(ox - ocx, oy - ocy)
od_alpha = alpha[np.clip(oy, 0, out.size[1] - 1), np.clip(ox, 0, out.size[0] - 1)]
clipped = ((od <= radius - 0.5) & (od_alpha < 250)).sum()
print('content pixels accidentally clipped:', clipped)

out.save(OUT)
print('saved:', OUT)

# --- preview on gray + colored background for visual check
for name, bg in [('check', (240, 240, 240)), ('check_dark', (50, 112, 126))]:
    bgim = Image.new('RGB', (out.size[0] + 40, out.size[1] + 40), bg)
    bgim.paste(out, (20, 20), out)
    bgim.save(f'/tmp/logo_{name}.png')
print('previews saved')
