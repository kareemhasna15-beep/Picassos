"""Draws the cheese that the hero slice hangs from: img/cheese.webp and img/cheese-roots.webp.

Units are pizza radii. In cheese.webp the slice's tip is at x=0, v=0 and v grows
upwards; strands leave the slice's two cut edges and run up under the pizza.
cheese-roots.webp is what stays on the pizza: drips along the cut edges, with the
pizza's centre at the top middle. Run from source/: python3 scripts/cheese.py
"""
import numpy as np
from PIL import Image

SIN, COS = np.sin(np.radians(25)), np.cos(np.radians(25))
S = 2  # drawn at twice the size, then reduced
smooth = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1))
fan = lambda v: 1 + .2 * np.maximum(0, v)

# side, distance along the cut, thickness, height where it joins another strand, which one
STRANDS = [
    (-1, .34, .060, None, None), (1, .24, .058, None, None), (1, .56, .054, None, None),
    (-1, .56, .048, 3.5, 0), (-1, .74, .050, 1.9, 0), (1, .74, .044, 2.5, 2),
    (1, .89, .036, 1.15, 2), (-1, .90, .034, .95, 3), (-1, .16, .040, 1.5, 0),
]


def paint(img, x, half, y0, y1, shade, dx=0):
    """One strand: x and half width (pixels) for every row between y0 and y1."""
    H, W = img.shape[:2]
    xs = np.arange(W)[None, :] + .5
    rows = slice(max(0, y0), min(H, y1))
    cx, h = x[rows][:, None] + dx, np.maximum(half[rows][:, None], .01)
    e = (xs - cx) / h
    a = np.abs(e)
    if shade:
        k = .2 * (1 - smooth((a - .2) / .9))
        rgb = np.broadcast_to(np.array([42, 11, 15.]), e.shape + (3,))
    else:
        k = np.clip((1 - a) * h / S, 0, 1)
        t = smooth((a + e * .14 - .4) / .6)[..., None]
        rgb = np.array([254, 213, 111.]) * (1 - t) + np.array([222, 148, 38.]) * t
        g = (.85 * np.exp(-((e + .34) / .26) ** 2))[..., None]
        rgb = rgb * (1 - g) + np.array([255, 246, 207.]) * g
    k = k[..., None]
    img[rows, :, :3] = rgb * k + img[rows, :, :3] * (1 - k)  # premultiplied
    img[rows, :, 3:] = k + img[rows, :, 3:] * (1 - k)


def save(img, name, q):
    h, w = img.shape[0] // S, img.shape[1] // S
    small = img.reshape(h, S, w, S, 4).mean((1, 3))
    a = small[..., 3:]
    rgb = np.where(a > 0, small[..., :3] / np.maximum(a, 1e-4), [250, 205, 100])
    Image.fromarray(np.concatenate([rgb, a * 255], -1).clip(0, 255).astype("uint8"), "RGBA").save(f"public/img/{name}", quality=q, method=6, alpha_quality=85)


# The strands
R, TOP, LOW, WIDE = 360 * S, 5.6, .95, 1.2
H, W = int(round((TOP + LOW) * 360)) * S, int(round(WIDE * 360)) * S
v = TOP - (np.arange(H) + .5) / R
line, wide = {}, {}
for i, (side, r, w, join, to) in enumerate(STRANDS):
    base = side * SIN * r
    x = base * fan(v) + .012 * np.sin(v * 2.1 + i * 1.7) * smooth((v - .2) / 1.2) + .006 * np.sin(v * 5.3 + i * 2.6) * smooth((v - .5) / 1)
    up = np.maximum(0, v + COS * r)  # height above where it leaves the slice
    hw = w * (.40 + .52 * np.exp(-up / .055) + .22 * np.exp(-up / .2)) * fan(v) ** .5 * (1 + .1 * np.sin(v * 7 + i * 2))
    x = x - side * .062 * np.exp(-up / .05)  # the foot tucks in under the slice
    if join:
        t = smooth((v - join + 1.25) / 1.25)
        x = x * (1 - t) + line[to] * t
        hw = hw * (1 - .45 * t)
        # A little web of cheese where two strands meet.
        wide[to] = wide[to] + .012 * np.exp(-((v - join + .12) / .16) ** 2)
    line[i], wide[i] = x, hw
img = np.zeros((H, W, 4))
span = lambda i: (0 if STRANDS[i][3] is None else int((TOP - STRANDS[i][3]) * R), int((TOP + COS * STRANDS[i][1] + (.2 if STRANDS[i][1] < .3 else .1)) * R))
for shade in (True, False):
    for i in reversed(range(len(STRANDS))):
        paint(img, line[i] * R + W / 2, wide[i] * R * (1.25 if shade else 1), *span(i), shade, dx=.016 * R if shade else 0)
save(img, "cheese.webp", 80)

# The drips left on the pizza
H2, W2 = 440 * S, 396 * S
y = (np.arange(H2) + .5) / R
img = np.zeros((H2, W2, 4))
for shade in (True, False):
    for i, (side, r, w, *_ ) in enumerate(STRANDS):
        down = y - COS * r + .03
        length = .13 + .5 * w * (2 + np.sin(i * 2.3))
        hw = w * (.75 * np.exp(-np.maximum(0, down) / .05) + .3 * (1 - np.clip(down / length, 0, 1)) ** .8)
        x = np.full(H2, side * SIN * r) + side * .05 * np.exp(-np.maximum(0, down) / .04)
        paint(img, x * R + W2 / 2, hw * R * (1.2 if shade else 1), int((COS * r - .13) * R), int((COS * r - .03 + length) * R), shade, dx=.012 * R if shade else 0)
save(img, "cheese-roots.webp", 80)
