"""Analyze logo image: find content bounding box and minimal enclosing circle."""
from PIL import Image
import numpy as np

img = Image.open('/home/z/my-project/upload/IMG_20261022_185339.jpg').convert('RGB')
a = np.array(img).astype(int)
h, w = a.shape[:2]
print('image:', w, 'x', h)

# Non-white mask (threshold: pixel considered content if noticeably darker than white)
thresh = 240
mask = (a.min(axis=2) < thresh)
ys, xs = np.where(mask)
print('content pixels:', len(xs))

x0, x1 = xs.min(), xs.max()
y0, y1 = ys.min(), ys.max()
print('content bbox: x', x0, '-', x1, ' y', y0, '-', y1)
print('bbox size:', x1 - x0 + 1, 'x', y1 - y0 + 1)
cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
print('bbox center:', cx, cy)

# Minimal enclosing circle around ALL content pixels
# For a bbox, the minimal circle enclosing the bbox corners:
corners = [(x0, y0), (x1, y0), (x0, y1), (x1, y1)]
# Try circle centered at bbox center covering farthest corner
r_center = max(np.hypot(px - cx, py - cy) for px, py in corners)
print('radius from bbox-center:', r_center)

# Also compute per-pixel minimal enclosing circle (Welzl-like approximation via convex hull)
from scipy.spatial import ConvexHull
pts = np.column_stack([xs, ys]).astype(float)
# Downsample for speed: use only bbox-relevant extreme points
hull_pts = pts
try:
    hull = ConvexHull(hull_pts)
    hp = hull_pts[hull.vertices]
except Exception:
    hp = hull_pts

# Iterative minimal enclosing circle (average of farthest-point moves)
def min_enclosing_circle(points):
    c = points.mean(axis=0)
    lr = 1.0
    for _ in range(2000):
        d = np.hypot(*(points - c).T)
        far = points[d.argmax()]
        c = c + (far - c) * lr
        lr *= 0.999
        if d.max() - np.hypot(*(far - c).T) < 0.01:
            break
    d = np.hypot(*(points - c).T)
    return c, d.max()

# Use hull points for speed
try:
    c2, r2 = min_enclosing_circle(hp)
    print('MEC center:', c2, 'radius:', r2)
except Exception as e:
    print('MEC failed:', e)

# Check where content density is (to understand layout)
row_counts = mask.sum(axis=1)
col_counts = mask.sum(axis=0)
nz_rows = np.where(row_counts > 0)[0]
nz_cols = np.where(col_counts > 0)[0]
print('first/last content row:', nz_rows[0], nz_rows[-1])
print('first/last content col:', nz_cols[0], nz_cols[-1])

# Sample: how strong are edges? check corner whiteness
print('corner pixel (0,0):', a[0, 0])
print('center pixel:', a[h//2, w//2])
