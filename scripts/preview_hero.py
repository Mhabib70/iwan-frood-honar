"""Side-by-side visual preview of new upload vs current hero PNG + sphere crops."""
from PIL import Image

NEW = "/home/z/my-project/upload/file_000000002df08210ae20927beeaa6778.png"
CUR = "/home/z/my-project/public/images/hero-arch-marble.png"
STATIC = "/home/z/my-project/public/images/hero-sphere-static.png"
OUT = "/home/z/my-project/scripts/preview_hero.png"
OUT_SPHERE = "/home/z/my-project/scripts/preview_sphere.png"

new = Image.open(NEW).convert("RGB")
cur = Image.open(CUR)

# composite current RGBA onto white for fair comparison
cur_w = Image.new("RGB", cur.size, (255, 255, 255))
cur_w.paste(cur, mask=cur.split()[3])

H = 640
new_r = new.resize((round(new.width * H / new.height), H))
cur_r = cur_w.resize((round(cur_w.width * H / cur_w.height), H))
combo = Image.new("RGB", (new_r.width + cur_r.width + 24, H), (200, 200, 200))
combo.paste(new_r, (0, 0))
combo.paste(cur_r, (new_r.width + 24, 0))
combo.save(OUT)
print("saved", OUT, combo.size)

# sphere crops: new image sphere area vs static fallback (upscaled)
s = new.crop((505, 598, 735, 835))  # around teal bbox 535-703 x 628-804
st = Image.open(STATIC).convert("RGB").resize((s.width, s.height), Image.LANCZOS)
combo2 = Image.new("RGB", (s.width * 2 + 16, s.height), (200, 200, 200))
combo2.paste(s, (0, 0))
combo2.paste(st, (s.width + 16, 0))
combo2.save(OUT_SPHERE)
print("saved", OUT_SPHERE, combo2.size)
