"""Cut the pizza-builder topping pieces out of the photos in this folder.
usage: python3 cut.py <this_folder> <folder_with_old_mozzarella.png> <out_dir>
Writes <out_dir>/<topping>-<n>.png (256x256, transparent background).
Mozzarella comes from the earlier cut-out (git history: images/toppings/mozzarella.png),
because the mozzarella photo here was too white-on-white to cut cleanly.
"""
import sys, os
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi

SRC, OLD, OUT = sys.argv[1:4]
os.makedirs(OUT, exist_ok=True)
SIZE = 256


def load(name):
    return np.asarray(Image.open(os.path.join(SRC, name + ".jpg")).convert("RGB")).astype(np.float32)


def hsv(rgb):
    r, g, b = rgb[..., 0] / 255, rgb[..., 1] / 255, rgb[..., 2] / 255
    mx, mn = np.max(rgb / 255, -1), np.min(rgb / 255, -1)
    d = mx - mn + 1e-6
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    s = np.where(mx > 0, (mx - mn) / (mx + 1e-6), 0)
    return h, s, mx


def clean(mask, close=3):
    mask = ndi.binary_opening(mask, iterations=2)
    mask = ndi.binary_closing(mask, iterations=close)
    return ndi.binary_fill_holes(mask)


def components(mask):
    lab, n = ndi.label(mask)
    sizes = ndi.sum(mask, lab, range(1, n + 1))
    order = np.argsort(sizes)[::-1]
    return [(lab == i + 1) for i in order], sizes[order]


def largest(mask):
    comps, _ = components(mask)
    return comps[0]


def save(rgb, mask, name, margin=0.04, feather=1.1):
    """Crop to the piece, square it, scale to SIZE, feather the edge."""
    ys, xs = np.nonzero(mask)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    side = int(max(y1 - y0, x1 - x0) * (1 + 2 * margin))
    cy, cx = (y0 + y1) // 2, (x0 + x1) // 2
    canvas = np.zeros((side, side, 4), np.float32)
    sy0, sx0 = cy - side // 2, cx - side // 2
    H, W = mask.shape
    a0y, a0x = max(sy0, 0), max(sx0, 0)
    a1y, a1x = min(sy0 + side, H), min(sx0 + side, W)
    canvas[a0y - sy0:a1y - sy0, a0x - sx0:a1x - sx0, :3] = rgb[a0y:a1y, a0x:a1x]
    # shrink the mask a touch so no background fringe survives
    m = ndi.binary_erosion(mask, iterations=max(1, side // 220))
    canvas[a0y - sy0:a1y - sy0, a0x - sx0:a1x - sx0, 3] = m[a0y:a1y, a0x:a1x] * 255
    # bleed edge colours outward so the feathered rim isn't dark/light-fringed
    alpha = canvas[..., 3] > 0
    if (~alpha).any():
        idx = ndi.distance_transform_edt(~alpha, return_distances=False, return_indices=True)
        canvas[..., :3] = canvas[..., :3][idx[0], idx[1]]
    im = Image.fromarray(canvas.clip(0, 255).astype(np.uint8), "RGBA").resize((SIZE, SIZE), Image.LANCZOS)
    a = im.getchannel("A").filter(ImageFilter.GaussianBlur(feather))
    im.putalpha(a)
    im.save(os.path.join(OUT, name + ".png"), optimize=True)


def grade(rgb, mult=(1, 1, 1), gamma=1.0, sat=1.0):
    x = rgb / 255 * np.array(mult, np.float32)
    grey = x.mean(-1, keepdims=True)
    x = grey + (x - grey) * sat
    return (np.clip(x, 0, 1) ** gamma) * 255


# ---------- Cherry tomato: two halves on white ----------
rgb = load("tomato")
h, s, v = hsv(rgb)
comps, _ = components(clean(s > 0.28))
for i in range(2):
    save(rgb, comps[i], f"tomato-{i}")

# ---------- Basil: one leaf on white, plus a lighter, slimmer variant ----------
rgb = load("basil")
h, s, v = hsv(rgb)
leaf = largest(clean(s > 0.18))
save(grade(rgb, (0.92, 1.08, 0.9), 0.95, 1.15), leaf, "basil-0")
ys, xs = np.nonzero(leaf)
sub = slice(ys.min() - 10, ys.max() + 10), slice(xs.min() - 10, xs.max() + 10)
lrgb, lmask = rgb[sub], leaf[sub]
slim = lambda arr, mode: np.asarray(Image.fromarray(arr).resize((int(arr.shape[1] * 0.8), arr.shape[0]), mode))
save(grade(slim(lrgb.astype(np.uint8), Image.LANCZOS).astype(np.float32), (0.95, 1.12, 0.85), 0.85, 1.25),
     slim((lmask * 255).astype(np.uint8), Image.NEAREST) > 127, "basil-1")

# ---------- Mushroom: loose slices on the dark cloth beside the board ----------
rgb = load("mushroom")
h, s, v = hsv(rgb)
mask = clean(v > 0.17, 2)  # low enough to keep the brown caps; the cloth is near black
k = rgb.shape[1] / 640  # boxes were picked on a 640px-wide preview
for i, (x0, y0, x1, y1) in enumerate([(44, 30, 104, 98), (10, 328, 70, 398), (510, 278, 562, 350)]):
    box = np.zeros_like(mask)
    box[int(y0 * k):int(y1 * k), int(x0 * k):int(x1 * k)] = True
    save(grade(rgb, (1.08, 1.02, 0.94), 0.8, 1.1), largest(mask & box), f"mushroom-{i}")

# ---------- Pepperoni: whole salami slices, graded to a cured-pepperoni red ----------
rgb = load("pepperoni")
H, W = rgb.shape[:2]
yy, xx = np.mgrid[:H, :W]
pink = (rgb[..., 0] > 110) & (rgb[..., 0] > rgb[..., 1] + 25)
for i, (cx, cy, r) in enumerate([(972, 320, 184), (974, 700, 210)]):
    dd = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2) / r
    m = largest(clean((dd < 0.88) & pink, 4))
    # map the salami's light/dark grain onto a cured-pepperoni ramp:
    # dark meat -> deep red, fat flecks -> pale orange-pink
    lum = rgb @ np.array([0.3, 0.55, 0.15], np.float32)
    lo, hi = np.percentile(lum[m], [3, 97])
    t = np.clip((lum - lo) / (hi - lo), 0, 1)[..., None] ** 1.15
    ramp = np.array([[92, 14, 10], [168, 38, 24], [214, 92, 64], [238, 168, 140]], np.float32)
    x = t * 3
    i0 = np.clip(np.floor(x).astype(int), 0, 2)
    f = x - i0
    g = ramp[i0[..., 0]] * (1 - f) + ramp[i0[..., 0] + 1] * f
    g = g * np.clip(1.3 - 0.5 * dd, 0.62, 1.0)[..., None]  # cured edge is darker
    save(g, m, f"pepperoni-{i}", feather=1.0)

# ---------- Peppers: ring arcs on wood (red), recoloured for green pepper ----------
rgb = load("redpepper")
h, s, v = hsv(rgb)
red_flesh = ((h < 30) | (h > 340)) & (s > 0.75) & (v > 0.6)
pith = (h > 8) & (h < 48) & (s > 0.2) & (v > 0.88)
pep = ndi.binary_closing(ndi.binary_opening(red_flesh | pith, iterations=3), iterations=2)
k = rgb.shape[1] / 533  # boxes were picked on a 533px-wide preview
boxes = [(378, 95, 533, 185), (300, 245, 415, 400), (15, 560, 120, 800)]
arcs = []
for (x0, y0, x1, y1) in boxes:
    box = np.zeros_like(pep)
    box[int(y0 * k):int(y1 * k), int(x0 * k):int(x1 * k)] = True
    m = largest(pep & box)
    holes = ndi.binary_fill_holes(m) & ~m
    hl, hn = ndi.label(holes)
    if hn:
        small = np.isin(hl, 1 + np.nonzero(ndi.sum(holes, hl, range(1, hn + 1)) < 1500)[0])
        m = m | small
    arcs.append(m)
for i, m in enumerate(arcs):
    save(grade(rgb, (1, 0.97, 0.97), 1.0, 1.05), m, f"redpepper-{i}")
# green: rotate the hue of the red flesh into bell-pepper green, pith toward pale yellow-green
gh = np.where(h > 300, h - 360, h)
newh = 100 + (gh - 5) * 0.6
cmax = v
c = s * v
hp = (newh % 360) / 60
xch = c * (1 - np.abs(hp % 2 - 1))
z = np.zeros_like(c)
sel = [(hp < 1), (hp < 2), (hp < 3), (hp < 4), (hp < 5), (hp >= 5)]
r1 = np.select(sel, [c, xch, z, z, xch, c]); g1 = np.select(sel, [xch, c, c, xch, z, z]); b1 = np.select(sel, [z, z, xch, c, c, xch])
m0 = cmax - c
green = np.stack([r1 + m0, g1 + m0, b1 + m0], -1) * 255
green = grade(green, (0.78, 0.74, 0.62), 1.3, 0.8)
for i, m in enumerate(arcs):
    save(green, m, f"peppers-{i}")

# ---------- Black olives: whole olives from the bowl, punched into rings ----------
rgb = load("olives")
H, W = rgb.shape[:2]
yy, xx = np.mgrid[:H, :W]
for i, (cx, cy, rx, ry) in enumerate([(749, 1618, 98, 108), (600, 776, 110, 108), (869, 1172, 120, 112)]):
    rs = np.random.default_rng(i + 3)
    ang = np.arctan2(yy - cy, xx - cx)
    wob = sum(rs.uniform(0.01, 0.03) * np.sin(k * ang + rs.uniform(0, 6.3)) for k in (2, 3, 5))
    d = np.sqrt(((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2) * (1 + wob)
    hx, hy = cx + rs.uniform(-0.06, 0.06) * rx, cy + rs.uniform(-0.06, 0.06) * ry
    dh = np.sqrt(((xx - hx) / rx) ** 2 + ((yy - hy) / ry) ** 2) * (1 - wob)
    hole = 0.44
    ring = (d < 0.96) & (dh > hole)
    shade = grade(rgb, (0.92, 0.9, 0.92), 1.0, 0.7)
    rim = np.clip(1 - (dh - hole) / 0.12, 0, 1)[..., None]  # purple-brown flesh at the cut
    shade = shade * (1 - 0.55 * rim) + np.array([70, 48, 52]) * 0.55 * rim
    save(shade, ring, f"olives-{i}", feather=0.9)

# ---------- Mozzarella: keep the current cut-out, just clean the edge ----------
if os.path.exists(os.path.join(OLD, "mozzarella.png")):
    im = Image.open(os.path.join(OLD, "mozzarella.png")).convert("RGBA")
    a = np.asarray(im.getchannel("A")) > 128
    a = ndi.binary_erosion(largest(a), iterations=2)
    rgb = np.asarray(im.convert("RGB")).astype(np.float32)
    save(rgb, a, "mozzarella-0", feather=1.4)

print(sorted(os.listdir(OUT)))
