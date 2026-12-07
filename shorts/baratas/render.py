"""PERA, OI? — POR QUE AS BARATAS SÃO TÃO RESISTENTES (motion graphics, vertical 1080x1920, 30 fps).
Cada frase da narração tem 1–4 cortes amarrados às palavras faladas.

  python render.py times | preview 3 10.5 ... | video
"""
import os, sys, math, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.append(os.path.join(HERE, "..", "planetas"))
import engine as E
from engine import W, H, FPS, clamp, smoother, ease_out_cubic, ease_out_back, rich_text, paste, rounded_panel, font
import plan as PL
import art as A

OUT = os.path.join(HERE, "out")
os.environ.setdefault("NARR", os.path.join(OUT, "narr"))
P = PL.load()
S, EN = P["S"], P["E"]
DUR, NFRAMES = P["DUR"], P["NFRAMES"]
CX, CY = 500, 760            # centro da área segura (x 40..960) e do palco visual
NAVY = (10, 14, 38); YEL = (255, 214, 60); CYAN = (60, 210, 255); RED = (255, 64, 72); GREEN = (70, 230, 130)
WHITE = (255, 255, 255); INK = (0, 0, 0)


def wt(line, frag, which="t", nth=0):
    frag = frag.lower(); k = 0
    for w in P["words"]:
        if w["line"] == line and w["w"].lower().startswith(frag):
            if k == nth:
                return w["t"] + (w["d"] if which == "end" else 0.0)
            k += 1
    return S[line]


def pop(t, a, dur=0.22, k=2.4):
    if t < a:
        return 0.0
    x = (t - a) / dur
    return 1.0 if x >= 1 else max(0.0, ease_out_back(x, k))


# ---------------------------------------------------------------- texto e números
_c = {}


def txt(img, s, size, cx, cy, sc=1.0, al=1.0, color=WHITE, hl=YEL, maxw=880, kind="mont", rot=0.0):
    """texto numa linha só; se passar de maxw, encolhe para caber"""
    key = (s, size, color, hl, maxw, kind)
    if key not in _c:
        im = rich_text(s, size, kind, maxw=4000, color=color, hl=hl, stroke=max(6, size // 9))
        if im.width > maxw:
            im = im.resize((maxw, int(im.height * maxw / im.width)), Image.LANCZOS)
        _c[key] = im
    paste(img, _c[key], cx, cy, sc, al, rot=rot)


def num(img, s, size, cx, cy, sc=1.0, al=1.0, color=WHITE, glow=CYAN, rot=0.0):
    key = ("n", s, size, color, glow)
    if key not in _c:
        t0_ = rich_text(s, size, "anton", color=color, stroke=max(8, size // 18), maxw=3000)
        pad = int(size * 0.35)
        t_ = Image.new("RGBA", (t0_.width + 2 * pad, t0_.height + 2 * pad), (0, 0, 0, 0)); t_.alpha_composite(t0_, (pad, pad))
        a = t_.getchannel("A").filter(ImageFilter.GaussianBlur(size * 0.1))
        g = Image.new("RGBA", t_.size, glow + (0,)); g.putalpha(a.point(lambda v: int(v * 0.9)))
        both = Image.new("RGBA", t_.size, (0, 0, 0, 0)); both.alpha_composite(g); both.alpha_composite(t_)
        _c[key] = both
    paste(img, _c[key], cx, cy, sc, al, rot=rot)


def pill(img, s, size, cx, cy, sc=1.0, al=1.0, bg=YEL, fg=NAVY):
    key = ("p", s, size, bg, fg)
    if key not in _c:
        f = font("mont", size); tl = int(f.getlength(s))
        im = rounded_panel(tl + 50, size + 34, bg + (255,), (size + 34) // 2, outline=INK + (255,), ow=5)
        ImageDraw.Draw(im).text((25, 14), s, font=f, fill=fg)
        _c[key] = im
    paste(img, _c[key], cx, cy, sc, al)


def stamp(img, s, t, t0, cx, cy, color=RED, size=130, rot=-12):
    """carimbo que bate na tela"""
    if t < t0:
        return
    u = clamp((t - t0) / 0.14)
    sc = 2.4 - 1.4 * ease_out_cubic(u)
    key = ("st", s, size, color)
    if key not in _c:
        f = font("mont", size); tl = int(f.getlength(s))
        im = Image.new("RGBA", (tl + 80, size + 70), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        d.rounded_rectangle((6, 6, tl + 74, size + 64), 18, outline=color + (255,), width=12)
        d.text((40, 22), s, font=f, fill=color, stroke_width=4, stroke_fill=INK)
        _c[key] = im
    paste(img, _c[key], cx, cy, sc, clamp(u * 3), rot=rot)


# ---------------------------------------------------------------- fundo
YY = np.linspace(0, 1, H, dtype=np.float32)[:, None, None]
THEMES = {  # (topo, base, brilho)
    "azul": ((8, 12, 40), (20, 40, 110), (60, 140, 255)), "vermelho": ((30, 4, 10), (110, 14, 24), (255, 60, 70)),
    "verde": ((4, 24, 20), (10, 80, 60), (70, 230, 160)), "roxo": ((20, 6, 40), (70, 20, 120), (190, 90, 255)),
    "amarelo": ((40, 26, 4), (120, 80, 10), (255, 200, 60)), "psico": ((10, 30, 10), (60, 10, 90), (120, 255, 120)),
}
STRIPES = None
VIG = None


def build_bg():
    global STRIPES, VIG
    ys, xs = np.mgrid[0:H, 0:W].astype(np.float32)
    STRIPES = (((xs + ys) // 90) % 2).astype(np.float32)[..., None] * 0.045
    r = np.sqrt(((xs - W / 2) / (W * 0.75)) ** 2 + ((ys - H / 2) / (H * 0.62)) ** 2)
    VIG = np.clip(1 - 0.75 * np.clip(r - 0.55, 0, 1) ** 1.2, 0, 1)[..., None]


def theme_at(t):
    seq = [(0, "azul"), (S["marca"], "amarelo"), (S["dinos"], "verde"), (S["cabeca"], "azul"), (S["folego"], "roxo"),
           (S["comida"], "amarelo"), (S["fresta"], "azul"), (S["corre"], "vermelho"), (S["bomba"], "psico"), (S["especies"], "roxo"),
           (S["tipos"], "verde"), (S["voa"], "vermelho"), (S["carona"], "azul"), (S["ovos"], "amarelo"), (S["dia"], "vermelho"),
           (S["veneno"], "verde"), (S["cta"], "azul")]
    cur, prev, ts = seq[0][1], seq[0][1], 0
    for a, name in seq:
        if t >= a:
            prev, cur, ts = cur, name, a
    return cur, prev, clamp((t - ts) / 0.25)
def background(t):
    cur, prev, u = theme_at(t)
    def grad(name):
        a, b, g = [np.array(c, np.float32) / 255 for c in THEMES[name]]
        return a + (b - a) * YY, g
    g1, gl1 = grad(cur)
    img = np.broadcast_to(g1, (H, 1, 3))
    if u < 1:
        g0, gl0 = grad(prev)
        img = g0 * (1 - u) + g1 * u
        gl1 = gl0 * (1 - u) + gl1 * u
    img = np.broadcast_to(img, (H, W, 3)).copy()
    sh = int(t * 60) % 180
    img += np.roll(STRIPES, sh, axis=1) * gl1
    ys = np.linspace(-1, 1, H, dtype=np.float32)[:, None]; xs = np.linspace(-1, 1, W, dtype=np.float32)[None, :]
    img += (np.exp(-((xs * 0.9) ** 2 + ((ys + 0.2) * 1.4) ** 2) * 2.2) * 0.22)[..., None] * gl1
    return img * VIG


RNG = np.random.default_rng(4)
PART = dict(x=RNG.random(60), y=RNG.random(60), s=RNG.uniform(1, 3, 60), v=RNG.uniform(0.04, 0.12, 60))


def particles(img, t):
    d = ImageDraw.Draw(img)
    for i in range(60):
        y = ((PART["y"][i] - t * PART["v"][i]) % 1.0) * H
        x = PART["x"][i] * W + 15 * math.sin(t + i)
        r = PART["s"][i]
        d.ellipse((x - r, y - r, x + r, y + r), fill=(255, 255, 255, 90))


# ---------------------------------------------------------------- cenas
SHOTS = []          # (início, função, flash?)
SHAKES, BOOMS, HITS, DINGS, STEPS = [], [], [], [], []


def shot(t0, flash=False):
    def deco(fn):
        SHOTS.append((t0, fn, flash))
        return fn
    return deco


def walk(t, speed=2.0):
    return (t * speed) % 1.0


def big_roach(img, t, x, y, size, rot=0.0, kind="esgoto", head=True, wings=0.0, sy=1.0, scared=False, speed=2.0, antenna=None):
    r = A.roach(size, walk(t, speed), kind, head, wings, math.sin(t * 7) if antenna is None else antenna * math.sin(t * 14), scared)
    if sy != 1.0:
        r = r.resize((r.width, max(1, int(r.height * sy))), Image.LANCZOS)
    paste(img, r, x, y, 1.0, rot=rot)


def build_shots():
    SHOTS.clear(); SHAKES.clear(); BOOMS.clear(); HITS.clear(); DINGS.clear(); STEPS.clear()

    # 1) GANCHO — cabeça arrancada, segue viva 7 dias, morre de sede
    tcab = wt("hook", "cabeça")
    SHAKES.append((tcab, 22)); HITS.append(tcab)

    @shot(0.0)
    def s_hook(img, lt, t):
        txt(img, "ARRANCARAM A *CABEÇA*", 82, CX, 360, pop(t, 0.05))
        head_on = t < tcab
        y = 830 + 6 * math.sin(t * 12)
        big_roach(img, t, CX, y, 640, -4 + 3 * math.sin(t * 2), head=head_on, speed=3)
        if not head_on:
            u = t - tcab
            hx, hy = CX + 40 + 500 * u, 560 - 900 * u + 1400 * u * u
            paste(img, A.roach_head(170), hx, hy, 1.0, rot=-720 * u)
            txt(img, "E ELA *CONTINUOU VIVA*", 76, CX, 1230, pop(t, wt("hook", "continuou") - 0.1))

    tsem = wt("hook", "semana")
    @shot(tsem - 0.05)
    def s_semana(img, lt, t):
        n = 1 + int(min(6, (t - tsem) / 0.12))
        paste(img, A.calendar(380, n), CX, 640, pop(t, tsem - 0.05, 0.25), rot=-5)
        num(img, f"{n} DIAS" if n > 1 else "1 DIA", 220, CX, 1000, pop(t, tsem), color=YEL, glow=RED)
        big_roach(img, t, CX + 260, 1240, 260, 70, head=False, speed=3)

    tsabe = wt("hook", "sabe"); tsede = wt("hook", "sede")
    DINGS.append(tsede)
    @shot(tsabe, flash=True)
    def s_sede(img, lt, t):
        txt(img, "MORREU DE QUÊ?", 96, CX, 470, pop(t, tsabe))
        if t >= tsede - 0.1:
            paste(img, A.drop(320), CX, 780, pop(t, tsede - 0.1, 0.25) * (1 + 0.05 * math.sin(t * 9)))
            stamp(img, "SEDE!", t, tsede, CX, 1080, RED, 140, rot=-10)

    # 2) MARCA
    BOOMS.append(S["marca"])
    @shot(S["marca"], flash=True)
    def s_marca(img, lt, t):
        num(img, "PERA, OI?", 230, CX, 760, pop(t, S["marca"], 0.2, 3) * (1 + 0.03 * math.sin(t * 10)), color=YEL, glow=CYAN, rot=-4)
        x = -300 + (t - S["marca"]) * 2400
        big_roach(img, t, x, 1120, 260, 90, speed=6)

    # 3) 300 MILHÕES DE ANOS / DINOSSAUROS
    t300 = wt("dinos", "trezentos"); tdino = wt("dinos", "dinossauros"); tmor = wt("dinos", "morrer")
    SHAKES.append((tmor, 30)); BOOMS.append(tmor)
    @shot(S["dinos"])
    def s_300(img, lt, t):
        v = 300 * ease_out_cubic(clamp((t - t300 + 0.1) / 0.9))
        num(img, f"{int(round(v))} MILHÕES", 170, CX, 640, pop(t, t300 - 0.1), color=YEL, glow=GREEN)
        txt(img, "DE ANOS", 100, CX, 800, pop(t, t300 + 0.3))
        big_roach(img, t, CX, 1110, 300, 0, speed=2.5)

    @shot(tdino - 0.05)
    def s_dino(img, lt, t):
        dead = clamp((t - tmor) / 0.5)
        paste(img, A.trex(560, dead), CX - 130, 720 + 120 * dead, 1.0, rot=-80 * ease_out_cubic(dead))
        if tmor - 0.6 <= t < tmor + 0.05:
            u = (t - (tmor - 0.6)) / 0.65
            paste(img, A.meteor(300), CX + 400 - 520 * u, 200 + 480 * u, 1.0)
        big_roach(img, t, CX + 280, 1080, 230, -20, speed=2)
        txt(img, "VIRAM OS *DINOSSAUROS*", 74, CX, 340, pop(t, tdino))
        if t >= tmor:
            stamp(img, "E ELAS FICARAM", t, tmor + 0.3, CX, 1300, GREEN, 70, rot=6)

    # 4) RESPIRAM PELO CORPO — CABEÇA OPCIONAL
    tfur = wt("cabeca", "furinhos"); topc = wt("cabeca", "opcional")
    @shot(S["cabeca"])
    def s_esp(img, lt, t):
        big_roach(img, t, CX, 800, 700, 0, head=t < topc, speed=0.6)
        if t >= tfur - 0.1:
            d = ImageDraw.Draw(img)
            for k in range(6):
                for side in (-1, 1):
                    x = CX + side * 108; y = 760 + k * 50
                    pr = (math.sin(t * 8 + k) + 1) / 2
                    r = 10 + 10 * pr
                    d.ellipse((x - r - 8, y - r - 8, x + r + 8, y + r + 8), fill=(60, 210, 255, int(90 * pr)))
                    d.ellipse((x - 8, y - 8, x + 8, y + 8), fill=CYAN + (255,), outline=INK + (255,), width=3)
            pill(img, "RESPIRA POR AQUI", 46, CX, 400, pop(t, tfur), bg=CYAN)
        if t >= topc:
            u = t - topc
            paste(img, A.roach_head(150), CX + 200 * u, 470 - 600 * u, 1.0, rot=300 * u)
            stamp(img, "CABEÇA OPCIONAL", t, topc + 0.1, CX, 1300, YEL, 76, rot=-8)

    # 5) 40 MINUTOS SEM RESPIRAR / 1 MÊS SEM COMER
    t40 = wt("folego", "quarenta"); tmes = wt("folego", "mês")
    @shot(S["folego"])
    def s_40(img, lt, t):
        paste(img, A.stopwatch(360, (t - S["folego"]) * 220), CX, 640, pop(t, S["folego"], 0.25))
        txt(img, "SEM RESPIRAR", 86, CX, 400, pop(t, S["folego"] + 0.1))
        num(img, "40 MIN", 220, CX, 1010, pop(t, t40 - 0.05), color=CYAN, glow=CYAN)

    @shot(tmes - 0.1, flash=True)
    def s_mes(img, lt, t):
        paste(img, A.calendar(380, 30), CX, 660, pop(t, tmes - 0.1, 0.25), rot=4)
        num(img, "1 MÊS", 220, CX, 1010, pop(t, tmes), color=YEL, glow=RED)
        txt(img, "*SEM COMER*", 100, CX, 1180, pop(t, wt("folego", "comer") - 0.1), hl=RED)

    # 6) COMEM QUALQUER COISA
    foods = [("cola", A.glue, "COLA"), ("sabão", A.soap, "SABÃO"), ("papel", A.paper, "PAPEL"), ("cabelo", A.hair, "CABELO"), ("pele", A.skin, "SUA PELE MORTA")]
    tf = [wt("comida", w) for w, _, _ in foods]
    @shot(S["comida"])
    def s_comida(img, lt, t):
        txt(img, "VALE *TUDO*", 120, CX, 380, pop(t, wt("comida", "vale") - 0.1))
        big_roach(img, t, CX, 1060, 380, 0, speed=0.8, antenna=1)
        for k, ((w, fn, lab), ta) in enumerate(zip(foods, tf)):
            if t < ta - 0.05:
                continue
            u = clamp((t - ta) / 0.7)
            ang = -math.pi / 2 + (k - 2) * 0.62
            x0, y0 = CX + math.cos(ang) * 390, 800 + math.sin(ang) * 230
            x, y = x0 + (CX - x0) * ease_out_cubic(clamp((u - 0.6) / 0.4)), y0 + (980 - y0) * ease_out_cubic(clamp((u - 0.6) / 0.4))
            sc = pop(t, ta - 0.05, 0.25) * (1 - 0.8 * clamp((u - 0.6) / 0.4))
            if sc > 0.05:
                paste(img, fn(250), x, y, sc)
            nxt = tf[k + 1] if k + 1 < len(tf) else 1e9
            if t < nxt - 0.05:
                pill(img, lab, 56, CX, 1330, pop(t, ta), bg=YEL if k < 4 else RED, fg=NAVY if k < 4 else WHITE)

    # 7) FRESTA DE 3 MM / 900x O PESO
    tach = wt("fresta", "achatando"); t900 = wt("fresta", "novecentas"); tmach = wt("fresta", "machucar")
    SHAKES.append((t900 + 0.35, 26)); BOOMS.append(t900 + 0.35)
    @shot(S["fresta"])
    def s_fresta(img, lt, t):
        gap_top, gap_bot = 820, 880
        img.alpha_composite(A.wall(1080, 400), (0, gap_top - 400))
        img.alpha_composite(A.wall(1080, 500), (0, gap_bot))
        txt(img, "FRESTA DE *3 MM*", 100, CX, 260, pop(t, wt("fresta", "três") - 0.1))
        sq = 1 - 0.75 * ease_out_cubic(clamp((t - tach) / 0.5))
        x = 1300 - 900 * ease_out_cubic(clamp((t - S["fresta"]) / 1.5)) - 700 * clamp((t - tach - 0.5) / 1.6)
        big_roach(img, t, x, (gap_top + gap_bot) / 2, 300, -90, sy=1.0, speed=3) if False else None
        r = A.roach(300, walk(t, 3), "esgoto", True, 0, math.sin(t * 7))
        r = r.rotate(90, expand=True)
        r = r.resize((r.width, max(1, int(r.height * sq))), Image.LANCZOS)
        paste(img, r, x, (gap_top + gap_bot) / 2 - 4, 1.0)
        if t >= tach:
            pill(img, "ACHATA ATÉ 1/4 DA ALTURA", 44, CX, 1500 - 120, pop(t, tach + 0.1), bg=CYAN)

    @shot(t900 - 0.1, flash=True)
    def s_900(img, lt, t):
        land = t900 + 0.35
        y = -200 + (700 + 200) * ease_out_cubic(clamp((t - t900) / 0.35)) if t < land else 700
        sq = 0.7 if t >= land and t < land + 0.25 else 1.0
        big_roach(img, t, CX, 1020, 340, 0, sy=sq, scared=True, speed=1)
        paste(img, A.weight(420, "900x"), CX, y, 1.0)
        if t >= tmach - 0.1:
            stamp(img, "NEM SENTIU", t, tmach - 0.1, CX, 1300, GREEN, 90, rot=-8)

    # 8) VELOCIDADE
    t50 = wt("corre", "cinquenta"); t300k = wt("corre", "trezentos"); ttam = wt("corre", "tamanho", nth=1)
    @shot(S["corre"])
    def s_corre(img, lt, t):
        d = ImageDraw.Draw(img)
        for k in range(14):
            y = 500 + k * 60
            x = (t * 2200 + k * 337) % 1500 - 200
            d.line((x, y, x + 260, y), fill=(255, 255, 255, 70), width=6)
        big_roach(img, t, CX + 30 * math.sin(t * 30), 860, 420, 90, speed=9)
        num(img, "50x", 260, CX, 420, pop(t, t50 - 0.05), color=YEL, glow=RED)
        txt(img, "O CORPO POR SEGUNDO", 70, CX, 1200, pop(t, t50 + 0.4))

    @shot(ttam - 0.1, flash=True)
    def s_300k(img, lt, t):
        paste(img, A.human(380), CX - 230, 780, pop(t, ttam - 0.1, 0.25))
        v = 300 * ease_out_cubic(clamp((t - t300k) / 0.8))
        paste(img, A.speedo(400, v), CX + 190, 760, pop(t, ttam, 0.25))
        num(img, f"{int(round(v))} KM/H", 200, CX, 1130, pop(t, t300k - 0.05), color=RED, glow=RED)

    # 9) BOMBA ATÔMICA
    tbom = wt("bomba", "bomba"); t10 = wt("bomba", "dez"); texp = wt("bomba", "explosão"); tmito = wt("bomba", "mito")
    BOOMS.append(texp); SHAKES.append((texp, 34))
    @shot(S["bomba"])
    def s_rad(img, lt, t):
        paste(img, A.mushroom(420), CX, 640, pop(t, tbom - 0.05, 0.3))
        if t >= t10 - 0.1:
            paste(img, A.radiation(200), CX - 300, 1000, pop(t, t10 - 0.1), rot=t * 60)
            num(img, "10x", 230, CX + 80, 1000, pop(t, t10), color=YEL, glow=GREEN)
            txt(img, "MAIS RADIAÇÃO", 70, CX, 1190, pop(t, t10 + 0.2))

    @shot(texp - 0.05, flash=True)
    def s_frita(img, lt, t):
        d = ImageDraw.Draw(img)
        for k in range(16):
            a = k / 16 * 2 * math.pi + t
            r = 300 + 40 * math.sin(t * 9 + k)
            d.polygon([(CX, 800), (CX + math.cos(a - .1) * r, 800 + math.sin(a - .1) * r), (CX + math.cos(a + .1) * r, 800 + math.sin(a + .1) * r)], fill=(255, 140, 40, 160))
        r = A.roach(380, 0, "esgoto", True, 0, 0, True)
        dark = Image.new("RGBA", r.size, (30, 20, 10, 255)); dark.putalpha(r.getchannel("A").point(lambda v: int(v * 0.6)))
        r2 = r.copy(); r2.alpha_composite(dark)
        paste(img, r2, CX, 800, 1.0, rot=180)
        txt(img, "A EXPLOSÃO *FRITA*", 86, CX, 380, pop(t, texp))
        stamp(img, "MITO PELA METADE", t, tmito - 0.05, CX, 1250, YEL, 80, rot=-7)

    # 10) ESPÉCIES
    t4m = wt("especies", "quatro"); t30 = wt("especies", "trinta")
    @shot(S["especies"])
    def s_esp2(img, lt, t):
        num(img, "4.000+", 230, CX, 420, pop(t, t4m - 0.05), color=WHITE, glow=CYAN)
        txt(img, "ESPÉCIES", 80, CX, 570, pop(t, t4m + 0.2))
        small = A.roach(70, walk(t, 1), "esgoto", True, 0, 0)
        hl = [3, 17, 24, 38, 51, 66, 72, 85]
        cols, rows = 11, 8
        appear = clamp((t - t4m) / 0.8)
        for k in range(int(cols * rows * appear)):
            r_, c_ = divmod(k, cols)
            x, y = CX - 5 * 84 + c_ * 84, 690 + r_ * 74
            on = t >= t30 and k in hl
            if on:
                d0 = ImageDraw.Draw(img); d0.ellipse((x - 46, y - 46, x + 46, y + 46), fill=YEL + (200,))
                paste(img, A.roach(96, walk(t + k, 2), "francesinha", True, 0, 0), x, y, 1.0)
            else:
                g = small.copy(); g.putalpha(small.getchannel("A").point(lambda v: v // 2))
                paste(img, g, x, y, 1.0)
        if t >= t30:
            txt(img, "SÓ *30* MORAM COM VOCÊ", 74, CX, 1330, pop(t, t30))

    # 11) ESGOTO x FRANCESINHA
    tfr = wt("tipos", "francesinha")
    @shot(S["tipos"])
    def s_esgoto(img, lt, t):
        pill(img, "BARATA DE ESGOTO", 56, CX, 360, pop(t, S["tipos"]), bg=(160, 95, 40), fg=WHITE)
        paste(img, A.drain(460), CX, 820, 1.0)
        rise = ease_out_cubic(clamp((t - wt("tipos", "sobe") + 0.2) / 0.8))
        big_roach(img, t, CX, 1000 - 250 * rise, 380, 0, speed=2.5)
        txt(img, "SOBE PELO *RALO*", 90, CX, 1250, pop(t, wt("tipos", "ralo") - 0.1))

    @shot(tfr - 0.05, flash=True)
    def s_franc(img, lt, t):
        pill(img, "FRANCESINHA", 60, CX, 360, pop(t, tfr), bg=(215, 170, 110), fg=NAVY)
        paste(img, A.stove(460), CX - 120, 820, pop(t, tfr, 0.25))
        x = CX + 260 - 80 * math.sin(t * 2)
        big_roach(img, t, x, 1000, 230, -30, kind="francesinha", speed=3)
        txt(img, "ATRÁS DA *GELADEIRA E DO FOGÃO*", 66, CX, 1250, pop(t, wt("tipos", "geladeira") - 0.1))

    # 12) VOA NO CALOR
    tcal = wt("voa", "calor"); tcara = wt("voa", "cara")
    SHAKES.append((tcara, 34)); HITS.append(tcara)
    @shot(S["voa"])
    def s_voa(img, lt, t):
        paste(img, A.sun(320, t), CX + 250, 420, pop(t, tcal - 0.1, 0.3))
        txt(img, "ELA *VOA*", 140, CX - 110, 430, pop(t, wt("voa", "voa") - 0.05), rot=-6)
        k = clamp((t - wt("voa", "escolhe")) / max(0.3, tcara - wt("voa", "escolhe")))
        size = int(300 + 900 * k ** 2)
        big_roach(img, t, CX + 60 * math.sin(t * 14), 900, size, 180 + 25 * math.sin(t * 9), wings=1.0, speed=8)
        if t >= tcara - 0.05:
            paste(img, A.scream(420), CX, 1300, pop(t, tcara - 0.05, 0.2))
            stamp(img, "NA SUA CARA!", t, tcara, CX, 640, RED, 120, rot=-10)

    # 13) CARONA
    items = [("caixa", A.box, "CAIXA DE PAPELÃO"), ("sacola", A.bag, "SACOLA DO MERCADO"), ("eletrodoméstico", A.microwave, "ELETRODOMÉSTICO")]
    @shot(S["carona"])
    def s_carona(img, lt, t):
        txt(img, "CHEGAM DE *CARONA*", 96, CX, 360, pop(t, wt("carona", "carona") - 0.1))
        paste(img, A.house(360), CX, 1250, pop(t, S["carona"], 0.3))
        for k, (w, fn, lab) in enumerate(items):
            ta = wt("carona", w)
            if t < ta - 0.05:
                continue
            x = CX + (k - 1) * 310
            nxt = wt("carona", items[k + 1][0]) if k + 1 < len(items) else S["ovos"]
            u = 0.6 + 0.4 * clamp((t - nxt + 0.4) / 0.4)
            yy = 720 + 300 * ease_out_cubic(clamp((u - 0.6) / 0.4))
            sc = pop(t, ta - 0.05, 0.25) * (1 - 0.6 * clamp((u - 0.6) / 0.4))
            paste(img, fn(280), x, yy, sc, rot=4 * math.sin(t * 5 + k))
            paste(img, A.roach(90, walk(t + k, 3), "francesinha", True, 0, 0), x + 70, yy - 80, sc, rot=30)
            nxt = wt("carona", items[k + 1][0]) if k + 1 < len(items) else 1e9
            if t < nxt - 0.05:
                pill(img, lab, 50, CX, 560, pop(t, ta), bg=CYAN)

    # 14) OVOS
    t40o = wt("ovos", "quarenta"); tfes = wt("ovos", "festa")
    DINGS.append(tfes)
    @shot(S["ovos"])
    def s_ovos(img, lt, t):
        op = clamp((t - t40o) / 0.4)
        paste(img, A.ootheca(420, op), CX, 720, pop(t, S["ovos"], 0.3) * (1 + 0.04 * math.sin(t * 14) * (1 - op)))
        txt(img, "1 CÁPSULA", 90, CX, 400, pop(t, wt("ovos", "cápsula") - 0.1))
        if t >= t40o:
            rng = np.random.default_rng(5)
            n = int(40 * clamp((t - t40o) / 0.8))
            for k in range(n):
                a = rng.uniform(0, 6.28); dist = rng.uniform(120, 420) * clamp((t - t40o) / 0.8)
                paste(img, A.roach(60, walk(t + k, 3), "francesinha", True, 0, 0), CX + math.cos(a) * dist, 760 + math.sin(a) * dist * 0.8, 1.0, rot=math.degrees(a) + 90)
            num(img, "40 OVOS", 180, CX, 1180, pop(t, t40o), color=YEL, glow=RED)
        if t >= tfes:
            paste(img, A.party_hat(160), CX, 560, pop(t, tfes))
            txt(img, "*FESTA MONTADA*", 90, CX, 1330, pop(t, tfes))

    # 15) DE DIA = INFESTAÇÃO
    tcabe = wt("dia", "cabe")
    SHAKES.append((tcabe, 20)); HITS.append(tcabe)
    @shot(S["dia"])
    def s_dia(img, lt, t):
        paste(img, A.sun(300, t), CX, 520, pop(t, wt("dia", "dia") - 0.1, 0.3))
        txt(img, "VIU *DE DIA?*", 110, CX, 330, pop(t, S["dia"]))
        big_roach(img, t, CX, 900, 300, 0, speed=2)
        if t >= tcabe:
            rng = np.random.default_rng(8)
            for k in range(26):
                x, y = rng.uniform(80, 920), rng.uniform(1050, 1420)
                paste(img, A.roach(110, walk(t + k, 3), "francesinha", True, 0, 0), x, y, pop(t, tcabe + k * 0.02), rot=rng.uniform(0, 360))
            stamp(img, "INFESTAÇÃO", t, tcabe, CX, 740, RED, 120, rot=-8)

    # 16) VENENO
    tger = wt("veneno", "geração")
    @shot(S["veneno"])
    def s_veneno(img, lt, t):
        paste(img, A.spray(360), CX - 250, 760, pop(t, S["veneno"], 0.25), rot=-20)
        d = ImageDraw.Draw(img)
        for k in range(10):
            ph = (t * 1.5 + k * 0.1) % 1
            x, y = CX - 120 + ph * 360, 700 - 60 * math.sin(ph * 3 + k)
            r = 20 + ph * 50
            d.ellipse((x - r, y - r, x + r, y + r), fill=(150, 255, 150, int(140 * (1 - ph))))
        big_roach(img, t, CX + 230, 840, 280, -30, speed=2)
        paste(img, A.shield(200), CX + 230, 840, pop(t, wt("veneno", "resistentes") - 0.1))
        txt(img, "*RESISTENTES*", 120, CX, 400, pop(t, wt("veneno", "resistentes") - 0.1), hl=GREEN)
        txt(img, "EM 1 GERAÇÃO", 90, CX, 1180, pop(t, tger - 0.1))

    # 17) CTA
    tcom = wt("cta", "comenta"); tmata = tcom + 0.9; tcorre = tcom + 2.0
    @shot(S["cta"], flash=True)
    def s_cta(img, lt, t):
        txt(img, "FECHA O *RALO*", 90, CX, 330, pop(t, S["cta"]))
        txt(img, "TAMPA O *LIXO*", 90, CX, 450, pop(t, wt("cta", "tampa") - 0.1))
        b = 1 + 0.06 * abs(math.sin(t * 6))
        for k, (ta, im_, lab, col) in enumerate(((tmata, A.slipper(260), "MATA", RED), (tcorre, A.runner(260), "CORRE", CYAN))):
            x = CX + (k * 2 - 1) * 230
            if t >= ta - 0.1:
                d = ImageDraw.Draw(img)
                d.rounded_rectangle((x - 200, 640, x + 200, 1120), 40, fill=col + (230,), outline=INK + (255,), width=8)
                paste(img, im_, x, 830, pop(t, ta - 0.1, 0.25) * b, rot=(-20 if k == 0 else 0) * math.sin(t * 8))
                txt(img, lab, 110, x, 1040, pop(t, ta))
        paste(img, A.bubble(220), CX, 1290, pop(t, wt("cta", "comenta") - 0.05) * b)

    SHOTS.sort(key=lambda s: s[0])


# ---------------------------------------------------------------- legendas
NUMS = [("trezentos milhões", "300 MILHÕES"), ("quarenta", "40"), ("três", "3"), ("novecentas", "900"), ("cinquenta", "50"),
        ("trezentos", "300"), ("dez", "10"), ("quatro mil", "4 MIL"), ("trinta", "30"), ("um quarto", "1/4"), ("um mês", "1 MÊS"), ("uma semana", "1 SEMANA")]
CHUNKS = []


def build_chunks():
    import json, re
    lines = json.load(open(os.path.join(HERE, "narracao.json")))
    by = {}
    for w in P["words"]:
        by.setdefault(w["line"], []).append(dict(w))
    for l in lines:
        ws = by.get(l["id"], [])
        orig = l["text"].split()
        if len(orig) == len(ws):
            for w, o in zip(ws, orig):
                w["w"] = o
        norm = lambda x: re.sub(r"[^\wÀ-ú]", "", x).lower()
        toks, j = [], 0
        while j < len(ws):
            hit = None
            for fr, rep in NUMS:
                fw = fr.split()
                if [norm(x["w"]) for x in ws[j:j + len(fw)]] == fw:
                    hit = (len(fw), rep); break
            if hit:
                n, rep = hit
                tail = re.sub(r"^[\wÀ-ú]+", "", ws[j + n - 1]["w"])
                toks.append({"w": rep + tail, "t": ws[j]["t"], "d": ws[j + n - 1]["t"] + ws[j + n - 1]["d"] - ws[j]["t"]}); j += n
            else:
                toks.append(ws[j]); j += 1
        cur = []
        for w in toks:
            if cur and (len(cur) >= 3 or sum(len(x["w"]) + 1 for x in cur) + len(w["w"]) > 18 or re.search(r"[.?!:…]$", cur[-1]["w"])):
                CHUNKS.append(cur); cur = []
            cur.append(w)
        if cur:
            CHUNKS.append(cur)


def caption(img, t):
    import re
    for i, ch in enumerate(CHUNKS):
        a = ch[0]["t"] - 0.04
        b = CHUNKS[i + 1][0]["t"] - 0.04 if i + 1 < len(CHUNKS) else ch[-1]["t"] + ch[-1]["d"] + 0.3
        b = min(b, ch[-1]["t"] + ch[-1]["d"] + 0.35)
        if a <= t < b:
            parts = []
            for w in ch:
                s_ = re.sub(r"[,.:;]+$", "", w["w"]).upper()
                act = t >= w["t"] - 0.03
                last_act = w is [x for x in ch if t >= x["t"] - 0.03][-1] if any(t >= x["t"] - 0.03 for x in ch) else False
                parts.append(f"*{s_}*" if last_act else s_)
            txt(img, " ".join(parts), 72, CX, 1470, 0.85 + 0.15 * pop(t, a, 0.15), maxw=900)
            return


# ---------------------------------------------------------------- render
def shake(t):
    ox = oy = 0.0
    for t0, amp in SHAKES:
        dt = t - t0
        if 0 <= dt < 0.7:
            a = amp * math.exp(-dt * 6)
            ox += a * math.sin(dt * 80); oy += a * math.cos(dt * 63)
    return ox, oy


def render_frame(f):
    t = f / FPS
    bg = background(t)
    img = Image.fromarray((np.clip(bg, 0, 1) * 255).astype(np.uint8)).convert("RGBA")
    particles(img, t)
    k = max(i for i, s_ in enumerate(SHOTS) if s_[0] <= t or i == 0)
    t0, fn, fl = SHOTS[k]
    stage = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    fn(stage, t - t0, t)
    # entrada do corte: zoom de impacto + leve zoom contínuo
    lt = t - t0
    # soco de zoom forte no corte + soco leve a cada bloco de legenda (~1 por segundo)
    beats = [c[0]["t"] for c in CHUNKS if t0 < c[0]["t"] <= t]
    lb = t - beats[-1] if beats else 9
    z = 1 + 0.18 * (1 - ease_out_cubic(clamp(lt / 0.2))) + 0.06 * (1 - ease_out_cubic(clamp(lb / 0.18))) + 0.03 * clamp(lt / 3)
    sx, sy = shake(t)
    if abs(z - 1) > 1e-3 or sx or sy:
        stage = stage.transform((W, H), Image.AFFINE, (1 / z, 0, CX - (CX + sx) / z, 0, 1 / z, CY - (CY + sy) / z), Image.BICUBIC)
    img.alpha_composite(stage)
    caption(img, t)
    if fl and lt < 0.12:
        img = Image.blend(img, Image.new("RGBA", img.size, (255, 255, 255, 255)), 0.85 * (1 - lt / 0.12))
    return img.convert("RGB")


def init():
    E.init()
    build_bg()
    build_shots()
    build_chunks()


def render_range(args):
    a, b, path = args
    init()
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                          "-c:v", "libx264", "-preset", "medium", "-crf", "15", "-pix_fmt", "yuv420p", path], stdin=subprocess.PIPE)
    for f in range(a, b):
        p.stdin.write(render_frame(f).tobytes())
    p.stdin.close(); p.wait()
    return path


def sound_events():
    init()
    return dict(cuts=[(s_[0], s_[2]) for s_ in SHOTS], S=S, E=EN, booms=BOOMS, hits=HITS, dings=DINGS, steps=STEPS,
                squash=wt("fresta", "achatando"), sizzle=wt("bomba", "frita"), buzz=(S["voa"], wt("voa", "cara")), spray=S["veneno"])


def main():
    os.makedirs(OUT, exist_ok=True)
    cmd = sys.argv[1] if len(sys.argv) > 1 else "preview"
    if cmd == "times":
        init()
        for t0, fn, fl in SHOTS:
            print(f"{t0:6.2f} {fn.__name__}{' (flash)' if fl else ''}")
        print("DUR", DUR)
    elif cmd == "preview":
        init()
        pd = os.path.join(OUT, os.environ.get("PDIR", "preview")); os.makedirs(pd, exist_ok=True)
        for ts in sys.argv[2:]:
            f = min(NFRAMES - 1, int(round(float(ts) * FPS)))
            im = render_frame(f)
            if os.environ.get("GUIDES"):
                d = ImageDraw.Draw(im); d.line((960, 0, 960, H), fill=(255, 0, 0), width=2); d.line((0, 1620, W, 1620), fill=(255, 0, 0), width=2)
            im.save(os.path.join(pd, f"f{f:04d}.png"))
        print("ok")
    elif cmd == "video":
        from multiprocessing import Pool
        nw = int(os.environ.get("WORKERS", 4))
        step = math.ceil(NFRAMES / (nw * 3))
        jobs = [(i, min(NFRAMES, i + step), os.path.join(OUT, f"seg{k:02d}.mp4")) for k, i in enumerate(range(0, NFRAMES, step))]
        with Pool(nw) as pool:
            segs = pool.map(render_range, jobs, chunksize=1)
        open(os.path.join(OUT, "segs.txt"), "w").write("".join(f"file '{s}'\n" for s in segs))
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", os.path.join(OUT, "segs.txt"), "-c", "copy",
                        os.path.join(OUT, "video_mudo.mp4")], check=True)
        print("video ok")


if __name__ == "__main__":
    main()
