"""Final logo assets:

1. public/images/logo.png   — official circular crop, perfect 384x384 square canvas,
                              transparent outside circle, anti-aliased edge
2. src/app/icon.png         — 256x256 favicon from the same circular crop

Source: upload/IMG_20261022_185339.jpg (469x469)
Circle: center (241.5, 219), radius 189.5  (bbox half-diagonal 184.53 + 5px clearance)
  -> verified: max content distance 183.6 px, nothing clipped.
"""
from PIL import Image, ImageDraw
import numpy as np
import os

SRC = '/home/z/my-project/upload/IMG_20261022_185339.jpg'
OUT_LOGO = '/home/z/my-project/public/images/logo.png'
OUT_ICON = '/home/z/my-project/src/app/icon.png'
STALE = '/home/z/my-project/public/images/logo-circle.png'

CX, CY, R = 241.5, 219.0, 189.5
S = 384  # square output canvas

img = Image.open(SRC).convert('RGB')

# crop square region centered on circle center
left = int(round(CX - S / 2))   # 50
top = int(round(CY - S / 2))    # 27
crop = img.crop((left, top, left + S, top + S))
print('crop region:', (left, top, left + S, top + S), 'size:', crop.size)

# anti-aliased circular mask centered on the square canvas
SS = 4
mask_hi = Image.new('L', (S * SS, S * SS), 0)
c = (S / 2) * SS
r = R * SS
ImageDraw.Draw(mask_hi).ellipse([c - r, c - r, c + r, c + r], fill=255)
mask = mask_hi.resize((S, S), Image.LANCZOS)

rgba = crop.convert('RGBA')
rgba.putalpha(mask)
rgba.save(OUT_LOGO)
print('saved:', OUT_LOGO, rgba.size, os.path.getsize(OUT_LOGO), 'bytes')

# verify: all original content pixels present & fully opaque
a = np.array(img).astype(int)
m = a.min(axis=2) < 240
ys, xs = np.where(m)
oa = np.array(rgba)
alpha = oa[:, :, 3]
iy = ys - top
ix = xs - left
inside = (iy >= 0) & (iy < S) & (ix >= 0) & (ix < S)
av = alpha[iy[inside], ix[inside]]
print('content px:', inside.sum(), '| clipped (alpha<250):', (av < 250).sum())
# content distances from new circle center
d = np.hypot(xs - CX, ys - CY)
print('max content dist:', round(d.max(), 2), '| radius:', R, '| clearance:', round(R - d.max(), 2))
# corner transparency check
corners = [alpha[0, 0], alpha[0, -1], alpha[-1, 0], alpha[-1, -1]]
print('corner alphas (must be 0):', corners)

# favicon 256x256
icon = rgba.resize((256, 256), Image.LANCZOS)
icon.save(OUT_ICON)
print('saved:', OUT_ICON, icon.size, os.path.getsize(OUT_ICON), 'bytes')

# remove stale earlier-attempt file
if os.path.exists(STALE):
    os.remove(STALE)
    print('removed stale:', STALE)

# preview on brand-colored background
bgim = Image.new('RGB', (S + 40, S + 40), (50, 112, 126))
bgim.paste(rgba, (20, 20), rgba)
bgim.save('/tmp/logo_final_check.png')
print('preview saved')
