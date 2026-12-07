"""Ilustrações vetoriais do vídeo das baratas (PIL, supersample 3x). Contorno preto, cores chapadas."""
import math
import numpy as np
from PIL import Image, ImageDraw
from engine import font

INK = (0, 0, 0, 255)
YEL = (255, 214, 60); RED = (255, 64, 72); CYAN = (60, 210, 255); GREEN = (70, 230, 130); WHITE = (255, 255, 255); NAVY = (10, 14, 38)
SS = 3
_cache = {}


def _canvas(size):
    s = size * SS
    return Image.new("RGBA", (s, s), (0, 0, 0, 0)), s


def _done(im, size):
    return im.resize((size, size), Image.LANCZOS)


def cached(key, size, fn):
    k = (key, size)
    if k not in _cache:
        im, s = _canvas(size)
        fn(ImageDraw.Draw(im), s, im)
        _cache[k] = _done(im, size)
    return _cache[k]


def ell(d, cx, cy, rx, ry, fill, w):
    d.ellipse((cx - rx, cy - ry, cx + rx, cy + ry), fill=fill, outline=INK, width=w)


# ---------------------------------------------------------------- a barata
def roach(size, phase=0.0, kind="esgoto", head=True, wings=0.0, antenna=0.0, scared=False):
    """barata vista de cima, cabeça para cima. phase: ciclo das patas (0..1); wings: 0 fechada, 1 aberta"""
    key = ("roach", size, round(phase * 12) % 12, kind, head, round(wings, 1), round(antenna, 1))
    if key in _cache:
        return _cache[key]
    im, s = _canvas(size)
    d = ImageDraw.Draw(im)
    w = int(s * 0.012)
    if kind == "esgoto":
        body, wing, shield, rim, dark = (120, 60, 25), (150, 75, 30), (160, 95, 40), (225, 175, 90), (70, 35, 15)
    else:   # francesinha
        body, wing, shield, rim, dark = (170, 120, 60), (195, 145, 80), (200, 150, 85), (215, 170, 110), (60, 40, 20)
    cx = s / 2
    # patas (marcha em tripé: dois grupos alternados)
    ph = phase * 2 * math.pi
    legs = [(0.40, -1, 0), (0.40, 1, 1), (0.50, -1, 1), (0.50, 1, 0), (0.60, -1, 0), (0.60, 1, 1)]
    base_ang = {0.40: -12, 0.50: 12, 0.60: 42}
    for y, side, grp in legs:
        sw = math.sin(ph + grp * math.pi) * 14
        a = math.radians(base_ang[y] + sw * (1 if side > 0 else -1) * side)
        x0, y0 = cx + side * s * 0.1, s * y
        L1, L2 = s * 0.17, s * 0.2
        x1 = x0 + side * math.cos(a) * L1; y1 = y0 + math.sin(a) * L1
        a2 = a + math.radians(35 if y > 0.45 else -20) * side * side
        x2 = x1 + side * math.cos(a2) * L2; y2 = y1 + math.sin(a2) * L2 + (s * 0.05 if y > 0.55 else 0)
        for (xa, ya, xb, yb, ww) in ((x0, y0, x1, y1, s * 0.03), (x1, y1, x2, y2, s * 0.022)):
            d.line((xa, ya, xb, yb), fill=INK, width=int(ww + 2 * w))
            d.line((xa, ya, xb, yb), fill=dark + (255,), width=int(ww))
        for k in range(3):   # espinhos
            u = 0.3 + k * 0.25
            px, py = x1 + (x2 - x1) * u, y1 + (y2 - y1) * u
            d.line((px, py, px + side * s * 0.02, py - s * 0.02), fill=INK, width=int(s * 0.006))
    # antenas
    if head:
        for side in (-1, 1):
            pts = []
            for k in range(14):
                u = k / 13
                ang = math.radians(-90 + side * (12 + 40 * u) + side * antenna * 12 * math.sin(u * 3))
                r = s * 0.42 * u
                pts.append((cx + side * s * 0.04 + math.cos(ang) * r * 0.9, s * 0.15 + math.sin(ang) * r))
            d.line(pts, fill=INK, width=int(s * 0.012), joint="curve")
    # asas traseiras (voando)
    if wings > 0.02:
        for side in (-1, 1):
            hw = Image.new("RGBA", im.size, (0, 0, 0, 0)); hd = ImageDraw.Draw(hw)
            hd.ellipse((cx - s * 0.12, s * 0.38, cx + s * 0.12, s * 0.95), fill=(230, 220, 200, 150), outline=INK, width=w)
            hw = hw.rotate(-side * 55 * wings, Image.BICUBIC, center=(cx, s * 0.42))
            im.alpha_composite(hw)
    # abdômen
    ell(d, cx, s * 0.66, s * 0.17, s * 0.27, body + (255,), w)
    for k in range(5):
        yy = s * (0.5 + k * 0.08)
        d.arc((cx - s * 0.16, yy - s * 0.04, cx + s * 0.16, yy + s * 0.04), 20, 160, fill=INK, width=int(w * 0.7))
    # asas de cima (élitros)
    for side in (-1, 1):
        lw = Image.new("RGBA", im.size, (0, 0, 0, 0)); ld = ImageDraw.Draw(lw)
        ld.ellipse((cx - s * 0.17 + side * s * 0.06, s * 0.36, cx + s * 0.17 + side * s * 0.06 - s * 0.1, s * 0.93), fill=wing + (255,), outline=INK, width=w)
        ld.line((cx + side * s * 0.03, s * 0.42, cx + side * s * 0.07, s * 0.88), fill=dark + (255,), width=int(w * 0.8))
        ld.ellipse((cx - s * 0.06 + side * s * 0.03, s * 0.44, cx - s * 0.02 + side * s * 0.03, s * 0.66), fill=(255, 255, 255, 70))
        if wings > 0.02:
            lw = lw.rotate(-side * 35 * wings, Image.BICUBIC, center=(cx, s * 0.4))
        im.alpha_composite(lw)
    d = ImageDraw.Draw(im)
    # escudo (pronoto)
    d.chord((cx - s * 0.16, s * 0.24, cx + s * 0.16, s * 0.48), 180, 360, fill=rim + (255,), outline=INK, width=w)
    d.rectangle((cx - s * 0.16, s * 0.355, cx + s * 0.16, s * 0.38), fill=rim + (255,))
    d.line((cx - s * 0.16, s * 0.36, cx - s * 0.16, s * 0.38), fill=INK, width=w)
    d.line((cx + s * 0.16, s * 0.36, cx + s * 0.16, s * 0.38), fill=INK, width=w)
    d.line((cx - s * 0.16, s * 0.38, cx + s * 0.16, s * 0.38), fill=INK, width=w)
    if kind == "esgoto":
        d.chord((cx - s * 0.1, s * 0.28, cx + s * 0.1, s * 0.44), 180, 360, fill=shield + (255,))
    else:
        for side in (-1, 1):
            d.rectangle((cx + side * s * 0.045 - s * 0.018, s * 0.27, cx + side * s * 0.045 + s * 0.018, s * 0.37), fill=dark + (255,))
    # cabeça
    if head:
        ell(d, cx, s * 0.205, s * 0.085, s * 0.07, (45, 22, 10, 255), w)
        for side in (-1, 1):
            r = s * (0.03 if scared else 0.024)
            ell(d, cx + side * s * 0.045, s * 0.195, r, r, (255, 255, 255, 255), int(w * 0.6))
            ell(d, cx + side * s * 0.045 + side * r * 0.2, s * 0.198, r * 0.5, r * 0.5, INK, 1)
    else:
        ell(d, cx, s * 0.25, s * 0.035, s * 0.015, (190, 230, 120, 255), int(w * 0.7))   # cotoco
    out = _done(im, size)
    _cache[key] = out
    return out


def roach_head(size):
    def f(d, s, im):
        w = int(s * 0.04)
        ell(d, s / 2, s * 0.6, s * 0.28, s * 0.24, (70, 35, 15, 255), w)
        for side in (-1, 1):
            ell(d, s / 2 + side * s * 0.13, s * 0.56, s * 0.08, s * 0.08, (255, 255, 255, 255), int(w * 0.6))
            d.line((s / 2 + side * s * 0.18, s * 0.5, s / 2 + side * s * 0.08, s * 0.62), fill=INK, width=int(w * 0.7))
            d.line((s / 2 + side * s * 0.08, s * 0.5, s / 2 + side * s * 0.18, s * 0.62), fill=INK, width=int(w * 0.7))
            d.line((s / 2 + side * s * 0.1, s * 0.4, s / 2 + side * s * 0.45, s * 0.02), fill=INK, width=int(w * 0.6))
    return cached("head", size, f)


# ---------------------------------------------------------------- ícones
def drop(size):
    def f(d, s, im):
        w = int(s * 0.035)
        d.polygon([(s * .5, s * .06), (s * .8, s * .56), (s * .2, s * .56)], fill=CYAN + (255,))
        ell(d, s * .5, s * .66, s * .3, s * .28, CYAN + (255,), w)
        d.line((s * .5, s * .06, s * .2, s * .56), fill=INK, width=w); d.line((s * .5, s * .06, s * .8, s * .56), fill=INK, width=w)
        ell(d, s * .4, s * .62, s * .06, s * .1, (255, 255, 255, 200), 0)
    return cached("drop", size, f)


def calendar(size, n):
    def f(d, s, im):
        w = int(s * 0.03)
        d.rounded_rectangle((s * .1, s * .14, s * .9, s * .9), int(s * .08), fill=WHITE + (255,), outline=INK, width=w)
        d.rectangle((s * .1, s * .14, s * .9, s * .34), fill=RED + (255,), outline=INK, width=w)
        for x in (.3, .7):
            d.rounded_rectangle((s * (x - .03), s * .06, s * (x + .03), s * .22), int(s * .02), fill=(200, 200, 200, 255), outline=INK, width=int(w * .7))
        d.text((s * .5, s * .63), str(n), font=font("anton", int(s * .4)), fill=INK, anchor="mm")
    return cached(("cal", n), size, f)


def trex(size, grey=0.0):
    pts = [(0.02, 0.42), (0.20, 0.36), (0.40, 0.30), (0.55, 0.28), (0.64, 0.24), (0.70, 0.15), (0.80, 0.11), (0.92, 0.12),
           (0.99, 0.17), (0.98, 0.23), (0.87, 0.25), (0.96, 0.28), (0.89, 0.33), (0.77, 0.33), (0.71, 0.40), (0.69, 0.47),
           (0.76, 0.53), (0.80, 0.58), (0.75, 0.58), (0.68, 0.55), (0.62, 0.62), (0.61, 0.70), (0.64, 0.82), (0.63, 0.89),
           (0.72, 0.94), (0.72, 0.98), (0.56, 0.98), (0.55, 0.86), (0.52, 0.74), (0.48, 0.71), (0.45, 0.79), (0.47, 0.89),
           (0.54, 0.94), (0.54, 0.98), (0.40, 0.98), (0.38, 0.85), (0.34, 0.67), (0.28, 0.57), (0.16, 0.49), (0.03, 0.45)]
    for _ in range(3):
        new = []
        for i in range(len(pts)):
            p, q = pts[i], pts[(i + 1) % len(pts)]
            new += [(0.75 * p[0] + 0.25 * q[0], 0.75 * p[1] + 0.25 * q[1]), (0.25 * p[0] + 0.75 * q[0], 0.25 * p[1] + 0.75 * q[1])]
        pts = new
    col = tuple(int(c * (1 - grey) + 140 * grey) for c in (90, 170, 80))

    def f(d, s, im):
        d.polygon([(x * s, y * s) for x, y in pts], fill=col + (255,), outline=INK, width=int(s * 0.012))
        ell(d, s * 0.86, s * 0.17, s * 0.015, s * 0.015, INK, 1)
    return cached(("trex", round(grey, 1)), size, f)


def meteor(size):
    def f(d, s, im):
        for k in range(10, 0, -1):
            r = s * (0.05 + k * 0.025)
            x, y = s * (0.25 + k * 0.05), s * (0.75 - k * 0.05)
            d.ellipse((x - r, y - r, x + r, y + r), fill=(255, 120 + k * 10, 40, int(255 * (1 - k / 11))))
        ell(d, s * .28, s * .72, s * .15, s * .15, (110, 90, 80, 255), int(s * .025))
    return cached("meteor", size, f)


def stopwatch(size, ang):
    im, s = _canvas(size); d = ImageDraw.Draw(im); w = int(s * 0.035)
    d.rounded_rectangle((s * .42, s * .02, s * .58, s * .12), int(s * .02), fill=(200, 200, 210, 255), outline=INK, width=w)
    ell(d, s / 2, s * .56, s * .4, s * .4, WHITE + (255,), w)
    for k in range(12):
        a = k / 12 * 2 * math.pi
        d.line((s / 2 + math.cos(a) * s * .32, s * .56 + math.sin(a) * s * .32, s / 2 + math.cos(a) * s * .37, s * .56 + math.sin(a) * s * .37), fill=INK, width=int(w * .6))
    d.pieslice((s * .16, s * .22, s * .84, s * .9), -90, -90 + (ang % 360), fill=(60, 210, 255, 120))
    d.line((s / 2, s * .56, s / 2 + math.cos(math.radians(ang - 90)) * s * .3, s * .56 + math.sin(math.radians(ang - 90)) * s * .3), fill=RED + (255,), width=w)
    return _done(im, size)


def glue(size):
    def f(d, s, im):
        w = int(s * 0.035)
        d.rounded_rectangle((s * .28, s * .3, s * .72, s * .92), int(s * .06), fill=WHITE + (255,), outline=INK, width=w)
        d.polygon([(s * .38, s * .3), (s * .5, s * .06), (s * .62, s * .3)], fill=(255, 140, 40, 255), outline=INK)
        d.rectangle((s * .28, s * .5, s * .72, s * .72), fill=(255, 140, 40, 255), outline=INK, width=w)
        d.text((s * .5, s * .61), "COLA", font=font("anton", int(s * .14)), fill=WHITE, anchor="mm")
    return cached("glue", size, f)


def soap(size):
    def f(d, s, im):
        w = int(s * 0.035)
        d.rounded_rectangle((s * .12, s * .4, s * .88, s * .82), int(s * .14), fill=(255, 170, 210, 255), outline=INK, width=w)
        for (x, y, r) in ((.3, .28, .09), (.5, .18, .06), (.66, .3, .08)):
            ell(d, s * x, s * y, s * r, s * r, (220, 240, 255, 200), int(w * .6))
    return cached("soap", size, f)


def paper(size):
    def f(d, s, im):
        w = int(s * 0.035)
        d.polygon([(s * .2, s * .08), (s * .66, s * .08), (s * .82, s * .24), (s * .82, s * .92), (s * .2, s * .92)], fill=WHITE + (255,), outline=INK)
        d.line([(s * .66, s * .08), (s * .66, s * .24), (s * .82, s * .24)], fill=INK, width=w)
        for k in range(5):
            d.line((s * .3, s * (.36 + k * .11), s * .72, s * (.36 + k * .11)), fill=(150, 150, 160, 255), width=int(w * .7))
    return cached("paper", size, f)


def hair(size):
    def f(d, s, im):
        for k in range(7):
            pts = [(s * (.15 + .7 * u), s * (.5 + .25 * math.sin(u * 6 + k) + (k - 3) * .03)) for u in np.linspace(0, 1, 20)]
            d.line(pts, fill=(60, 40, 25, 255), width=int(s * .02), joint="curve")
    return cached("hair", size, f)


def skin(size):
    def f(d, s, im):
        r = np.random.default_rng(2)
        for k in range(9):
            x, y = s * r.uniform(.2, .8), s * r.uniform(.2, .8)
            pts = [(x + math.cos(a) * s * r.uniform(.04, .09), y + math.sin(a) * s * r.uniform(.04, .09)) for a in np.linspace(0, 6.28, 7)]
            d.polygon(pts, fill=(250, 225, 200, 255), outline=INK)
    return cached("skin", size, f)


def wall(w_, h_):
    im = Image.new("RGBA", (w_, h_), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rectangle((0, 0, w_ - 1, h_ - 1), fill=(150, 150, 165, 255), outline=INK, width=6)
    for y in range(0, h_, 60):
        off = 0 if (y // 60) % 2 else 40
        for x in range(-off, w_, 80):
            d.rectangle((x + 4, y + 4, x + 76, y + 56), outline=(110, 110, 125, 255), width=4)
    return im


def weight(size, label="900x"):
    def f(d, s, im):
        w = int(s * 0.03)
        d.polygon([(s * .25, s * .2), (s * .75, s * .2), (s * .92, s * .9), (s * .08, s * .9)], fill=(60, 60, 70, 255), outline=INK)
        ell(d, s * .5, s * .14, s * .1, s * .08, (60, 60, 70, 255), w)
        d.text((s * .5, s * .6), label, font=font("anton", int(s * .26)), fill=WHITE, anchor="mm")
    return cached(("wt", label), size, f)


def speedo(size, val):
    im, s = _canvas(size); d = ImageDraw.Draw(im); w = int(s * 0.035)
    d.pieslice((s * .05, s * .1, s * .95, s * 1.0), 180, 360, fill=WHITE + (255,), outline=INK, width=w)
    d.arc((s * .12, s * .17, s * .88, s * .93), 290, 360, fill=RED + (255,), width=int(s * .06))
    a = math.radians(180 + 180 * min(1, val / 320))
    d.line((s / 2, s * .55, s / 2 + math.cos(a) * s * .38, s * .55 + math.sin(a) * s * .38), fill=RED + (255,), width=w)
    ell(d, s / 2, s * .55, s * .05, s * .05, INK, 1)
    return _done(im, size)


def human(size):
    def f(d, s, im):
        w = int(s * 0.03)
        ell(d, s * .5, s * .14, s * .09, s * .09, (245, 205, 170, 255), w)
        d.rounded_rectangle((s * .38, s * .26, s * .62, s * .6), int(s * .06), fill=(60, 120, 220, 255), outline=INK, width=w)
        for x in (.43, .57):
            d.rounded_rectangle((s * (x - .05), s * .58, s * (x + .05), s * .95), int(s * .04), fill=(40, 40, 60, 255), outline=INK, width=w)
    return cached("human", size, f)


def mushroom(size):
    def f(d, s, im):
        w = int(s * 0.03)
        d.rounded_rectangle((s * .42, s * .45, s * .58, s * .9), int(s * .05), fill=(255, 160, 60, 255), outline=INK, width=w)
        for (x, y, r, c) in ((.5, .32, .3, (255, 120, 40)), (.32, .3, .16, (255, 180, 70)), (.68, .3, .16, (255, 180, 70)), (.5, .2, .16, (255, 220, 120))):
            ell(d, s * x, s * y, s * r, s * r * .75, c + (255,), w)
        d.ellipse((s * .2, s * .82, s * .8, s * .96), fill=(255, 140, 50, 255), outline=INK, width=w)
    return cached("mush", size, f)


def radiation(size):
    def f(d, s, im):
        ell(d, s / 2, s / 2, s * .46, s * .46, YEL + (255,), int(s * .03))
        for k in range(3):
            a = -90 + k * 120
            d.pieslice((s * .14, s * .14, s * .86, s * .86), a - 30, a + 30, fill=INK)
        ell(d, s / 2, s / 2, s * .14, s * .14, YEL + (255,), 0)
        ell(d, s / 2, s / 2, s * .09, s * .09, INK, 0)
    return cached("rad", size, f)


def drain(size):
    def f(d, s, im):
        w = int(s * 0.03)
        ell(d, s / 2, s / 2, s * .44, s * .44, (190, 195, 205, 255), w)
        for k in range(-3, 4):
            d.rounded_rectangle((s * (.5 + k * .1 - .03), s * .25, s * (.5 + k * .1 + .03), s * .75), int(s * .02), fill=(20, 20, 25, 255))
    return cached("drain", size, f)


def stove(size):
    def f(d, s, im):
        w = int(s * 0.03)
        d.rectangle((s * .1, s * .2, s * .9, s * .92), fill=WHITE + (255,), outline=INK, width=w)
        d.rectangle((s * .1, s * .2, s * .9, s * .38), fill=(220, 220, 225, 255), outline=INK, width=w)
        for x in (.3, .7):
            ell(d, s * x, s * .29, s * .1, s * .05, (40, 40, 45, 255), int(w * .6))
        d.rectangle((s * .2, s * .48, s * .8, s * .82), fill=(50, 50, 60, 255), outline=INK, width=w)
    return cached("stove", size, f)


def sun(size, t=0.0):
    im, s = _canvas(size); d = ImageDraw.Draw(im)
    for k in range(12):
        a = k / 12 * 2 * math.pi + t
        d.polygon([(s / 2 + math.cos(a - .12) * s * .3, s / 2 + math.sin(a - .12) * s * .3), (s / 2 + math.cos(a) * s * .48, s / 2 + math.sin(a) * s * .48),
                   (s / 2 + math.cos(a + .12) * s * .3, s / 2 + math.sin(a + .12) * s * .3)], fill=(255, 170, 30, 255), outline=INK)
    ell(d, s / 2, s / 2, s * .28, s * .28, YEL + (255,), int(s * .03))
    return _done(im, size)


def scream(size):
    def f(d, s, im):
        w = int(s * 0.03)
        ell(d, s / 2, s / 2, s * .42, s * .46, (245, 205, 170, 255), w)
        for x in (.36, .64):
            ell(d, s * x, s * .38, s * .08, s * .1, WHITE + (255,), w); ell(d, s * x, s * .4, s * .03, s * .03, INK, 0)
        ell(d, s / 2, s * .68, s * .12, s * .16, (60, 10, 20, 255), w)
        for x in (.18, .82):
            d.line((s * x, s * .2, s * x, s * .05), fill=INK, width=w)
    return cached("scream", size, f)


def box(size):
    def f(d, s, im):
        w = int(s * 0.03)
        d.polygon([(s * .1, s * .35), (s * .5, s * .2), (s * .9, s * .35), (s * .5, s * .5)], fill=(225, 180, 120, 255), outline=INK)
        d.polygon([(s * .1, s * .35), (s * .5, s * .5), (s * .5, s * .92), (s * .1, s * .76)], fill=(200, 150, 90, 255), outline=INK)
        d.polygon([(s * .9, s * .35), (s * .5, s * .5), (s * .5, s * .92), (s * .9, s * .76)], fill=(180, 130, 75, 255), outline=INK)
        d.line((s * .3, s * .28, s * .7, s * .43), fill=(240, 220, 170, 255), width=int(s * .05))
    return cached("box", size, f)


def bag(size):
    def f(d, s, im):
        w = int(s * 0.03)
        d.arc((s * .32, s * .08, s * .68, s * .42), 180, 360, fill=INK, width=int(w * 1.3))
        d.polygon([(s * .18, s * .28), (s * .82, s * .28), (s * .9, s * .92), (s * .1, s * .92)], fill=(240, 240, 235, 255), outline=INK)
        d.text((s * .5, s * .62), "MERCADO", font=font("anton", int(s * .12)), fill=RED, anchor="mm")
    return cached("bag", size, f)


def microwave(size):
    def f(d, s, im):
        w = int(s * 0.03)
        d.rounded_rectangle((s * .06, s * .22, s * .94, s * .8), int(s * .05), fill=(230, 232, 238, 255), outline=INK, width=w)
        d.rectangle((s * .12, s * .3, s * .68, s * .72), fill=(40, 50, 60, 255), outline=INK, width=w)
        for k in range(3):
            ell(d, s * .82, s * (.38 + k * .12), s * .035, s * .035, (120, 120, 130, 255), int(w * .5))
    return cached("micro", size, f)


def house(size):
    def f(d, s, im):
        w = int(s * 0.03)
        d.polygon([(s * .08, s * .45), (s * .5, s * .1), (s * .92, s * .45)], fill=RED + (255,), outline=INK)
        d.rectangle((s * .16, s * .45, s * .84, s * .92), fill=(250, 240, 220, 255), outline=INK, width=w)
        d.rectangle((s * .42, s * .62, s * .58, s * .92), fill=(120, 70, 40, 255), outline=INK, width=w)
        d.rectangle((s * .22, s * .55, s * .36, s * .68), fill=CYAN + (255,), outline=INK, width=w)
    return cached("house", size, f)


def ootheca(size, open_=0.0):
    im, s = _canvas(size); d = ImageDraw.Draw(im); w = int(s * 0.03)
    for side in (-1, 1):
        dx = side * s * 0.12 * open_
        d.chord((s * .2 + dx, s * .3, s * .8 + dx, s * .7), 90 if side > 0 else 270, 270 if side > 0 else 450, fill=(110, 55, 25, 255), outline=INK, width=w)
    if open_ < 0.05:
        ell(d, s / 2, s / 2, s * .3, s * .2, (110, 55, 25, 255), w)
        for k in range(9):
            x = s * (.27 + k * .055)
            d.line((x, s * .34, x, s * .66), fill=(70, 30, 10, 255), width=int(w * .6))
    return _done(im, size)


def spray(size):
    def f(d, s, im):
        w = int(s * 0.03)
        d.rounded_rectangle((s * .3, s * .3, s * .66, s * .94), int(s * .06), fill=GREEN + (255,), outline=INK, width=w)
        d.rectangle((s * .4, s * .16, s * .56, s * .3), fill=(200, 200, 210, 255), outline=INK, width=w)
        d.rectangle((s * .54, s * .18, s * .66, s * .24), fill=(200, 200, 210, 255), outline=INK, width=int(w * .7))
        d.text((s * .48, s * .62), "X", font=font("anton", int(s * .24)), fill=INK, anchor="mm")
    return cached("spray", size, f)


def shield(size):
    def f(d, s, im):
        w = int(s * 0.035)
        d.polygon([(s * .5, s * .06), (s * .9, s * .2), (s * .84, s * .6), (s * .5, s * .94), (s * .16, s * .6), (s * .1, s * .2)], fill=CYAN + (255,), outline=INK)
        d.line([(s * .3, s * .5), (s * .45, s * .65), (s * .72, s * .35)], fill=WHITE + (255,), width=int(s * .07))
    return cached("shield", size, f)


def slipper(size):
    def f(d, s, im):
        w = int(s * 0.03)
        d.rounded_rectangle((s * .3, s * .06, s * .7, s * .94), int(s * .2), fill=(60, 160, 255, 255), outline=INK, width=w)
        d.line((s * .34, s * .35, s * .5, s * .2), fill=WHITE + (255,), width=int(s * .05)); d.line((s * .66, s * .35, s * .5, s * .2), fill=WHITE + (255,), width=int(s * .05))
    return cached("slip", size, f)


def runner(size):
    def f(d, s, im):
        w = int(s * 0.05)
        ell(d, s * .62, s * .14, s * .09, s * .09, (245, 205, 170, 255), int(s * .03))
        for seg in (((.58, .26), (.46, .56)), ((.56, .32), (.78, .42)), ((.56, .32), (.36, .36)), ((.46, .56), (.66, .74)), ((.66, .74), (.6, .94)),
                    ((.46, .56), (.3, .72)), ((.3, .72), (.14, .7))):
            (x1, y1), (x2, y2) = seg
            d.line((s * x1, s * y1, s * x2, s * y2), fill=INK, width=w)
        for k in range(3):
            d.line((s * .02, s * (.3 + k * .12), s * .22, s * (.3 + k * .12)), fill=(255, 255, 255, 180), width=int(s * .02))
    return cached("run", size, f)


def bubble(size):
    def f(d, s, im):
        w = int(s * 0.035)
        d.rounded_rectangle((s * .06, s * .1, s * .94, s * .7), int(s * .14), fill=WHITE + (255,), outline=INK, width=w)
        d.polygon([(s * .25, s * .66), (s * .2, s * .9), (s * .45, s * .68)], fill=WHITE + (255,), outline=INK)
        d.rectangle((s * .26, s * .6, s * .44, s * .72), fill=WHITE + (255,))
        for x in (.32, .5, .68):
            ell(d, s * x, s * .4, s * .05, s * .05, NAVY + (255,), 0)
    return cached("bub", size, f)


def party_hat(size):
    def f(d, s, im):
        d.polygon([(s * .5, s * .05), (s * .85, s * .9), (s * .15, s * .9)], fill=(255, 80, 180, 255), outline=INK)
        for k in range(4):
            y = s * (.3 + k * .15)
            d.ellipse((s * .45, y, s * .55, y + s * .08), fill=YEL + (255,))
        ell(d, s * .5, s * .05, s * .07, s * .07, YEL + (255,), 0)
    return cached("hat", size, f)
