"""Trilha e efeitos do Short "Não tenha medo" (Isaías 41:10): chuva e trovões na tempestade,
impactos na lista dos medos, virada para piano na esperança, cordas crescendo no versículo,
acorde quente no "Deus tem", piano no chamado e a chuva voltando no fim (loop).
Lê TEXTO, TEMPOS, FALA_INICIO, CAUDA e RAIOS de src/compartilhe/NaoTemas.tsx.
Uso (dentro de futexplicando-v3): python3 tools/trilha_naotemas.py [narracao.wav]
  (a narração precisa começar em FALA_INICIO; sem argumento usa a guia)
Saída: public/compartilhe/naotemas_trilha.wav e naotemas_mix.wav (narração + trilha com ducking)."""
import re, sys, subprocess, numpy as np
from scipy.signal import fftconvolve, butter, sosfilt

SR = 48000
src = open("src/compartilhe/NaoTemas.tsx", encoding="utf-8").read()
num = lambda nome: float(re.search(rf"export const {nome} = ([\d.]+)", src).group(1))
TEXTO = re.search(r"export const TEXTO = `([^`]*)`", src).group(1)
TEMPOS = [float(x) for x in re.search(r"export const TEMPOS: number\[\] = \[([^\]]*)\]", src).group(1).split(",") if x.strip()]
FALA_INICIO, CAUDA = num("FALA_INICIO"), num("CAUDA")
toks = [w.replace("*", "") for w in TEXTO.split()]
assert len(toks) == len(TEMPOS), "rode tools/tempos_pregacao.py antes"
limpa = lambda w: re.sub(r"[^\wÀ-ú]", "", w).lower()
FALA = [(w, FALA_INICIO + t) for w, t in zip(toks, TEMPOS)]
FIM_FALA = FALA[-1][1] + 0.6
DUR = round((FIM_FALA + CAUDA) * 10) / 10
def Q(trecho, n=0):
    alvo = [limpa(x) for x in trecho.split()]; achou = 0
    for i in range(len(FALA) - len(alvo) + 1):
        if all(limpa(FALA[i + k][0]) == a for k, a in enumerate(alvo)):
            if achou == n: return FALA[i][1]
            achou += 1
    raise SystemExit(f"trecho não achado: {trecho}")
RAIOS = []
for r in re.search(r"export const RAIOS[^=]*= \[([^\]]*)\]", src).group(1).split(","):
    r = r.strip().strip('"')
    RAIOS.append(DUR - 0.45 if r == "fim" else Q(r[5:]) if r.startswith("fala:") else float(r))
bloco = re.search(r"export const PLANOS: Plano\[\] = \[(.*?)\n\];", src, re.S).group(1)
TROCAS = [Q(m) - 0.1 for m in re.findall(r'em: "([^"]+)"', bloco)]
MEDOS = [Q(m) for m in re.findall(r'"(Medo [^"]+)"', re.search(r"export const MEDOS = \[([^\]]*)\]", src).group(1))]

rng = np.random.default_rng(7)
nota = lambda n: 440 * 2 ** ((n - 69) / 12)
NOMES = {"C": 0, "C#": 1, "Db": 1, "D": 2, "D#": 3, "Eb": 3, "E": 4, "F": 5, "F#": 6, "Gb": 6, "G": 7, "G#": 8, "Ab": 8, "A": 9, "A#": 10, "Bb": 10, "B": 11}
hz = lambda x: nota(12 * (int(x[-1]) + 1) + NOMES[x[:-1]])
acorde = lambda s: [hz(x) for x in s.split()]
lp = lambda x, f, o=2: sosfilt(butter(o, f, fs=SR, output="sos"), x)
hp = lambda x, f, o=2: sosfilt(butter(o, f, "high", fs=SR, output="sos"), x)
bp = lambda x, a, b, o=2: sosfilt(butter(o, [a, b], "band", fs=SR, output="sos"), x)
IR = lp(rng.standard_normal(int(SR * 5)) * np.exp(-np.arange(int(SR * 5)) / (SR * 1.5)), 5000)
def reverb(x, mol=0.4): return (1 - mol) * x + mol * fftconvolve(x, IR)[: len(x)] / 110
def ler(p):
    r = subprocess.run(["ffmpeg", "-v", "quiet", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True)
    return np.frombuffer(r.stdout, np.float32).astype(np.float64)

class Faixa:
    def __init__(self, dur): self.N = int(SR * dur); self.x = np.zeros(self.N); self.tt = np.arange(self.N) / SR
    def pos(self, s, t, vol=1.0):
        i = int(t * SR)
        if i >= self.N or i + len(s) <= 0: return
        if i < 0: s = s[-i:]; i = 0
        s = s[: self.N - i]; self.x[i:i + len(s)] += s * vol
    def pad(self, a, b, notas, vol, ataque=1.6, solta=2.0, brilho=1800):
        i0, i1 = int(a * SR), min(self.N, int((b + solta) * SR)); t = self.tt[i0:i1] - a; L = b - a
        env = np.clip(t / ataque, 0, 1) * np.clip((L + solta - t) / solta, 0, 1)
        sig = np.zeros(i1 - i0)
        for f in acorde(notas):
            for det in (-0.005, 0, 0.0052):
                for h in range(1, 7):
                    sig += np.sin(2 * np.pi * f * (1 + det) * h * t + h * 0.9 + det * 300) / h ** 1.7
        sig *= 1 + 0.12 * np.sin(2 * np.pi * 0.17 * t)
        self.x[i0:i1] += lp(sig, brilho) * env * vol
    def piano(self, t0, notas, vol, dur=4.0):
        for f in acorde(notas):
            n = int((dur + 0.5) * SR); t = np.arange(n) / SR; s = np.zeros(n)
            for h in range(1, 9):
                s += np.sin(2 * np.pi * f * h * (1 + 0.0004 * h * h) * t) * np.exp(-t * (0.6 + h * 0.7)) / h ** 1.15
            s *= np.minimum(t / 0.004, 1) * np.clip((dur + 0.5 - t) / 0.5, 0, 1)
            self.pos(s, t0, vol)
    def sub(self, t0, vol, f0=60, f1=34, dec=0.8):
        n = int(dec * 3 * SR); t = np.arange(n) / SR
        f = f1 + (f0 - f1) * np.exp(-t / 0.12)
        self.pos(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / dec), t0, vol)
    def ruido(self, a, b, f_a, f_b, env_pts, vol=1.0):
        n = int((b - a) * SR); x = rng.standard_normal(n); out = np.zeros(n); blocos = 24
        for k in range(blocos):
            i0, i1 = k * n // blocos, (k + 1) * n // blocos
            fc = f_a + (f_b - f_a) * k / (blocos - 1)
            out[i0:i1] = bp(x, fc * 0.7, min(fc * 1.4, SR / 2 - 100))[i0:i1]
        e = np.interp(np.arange(n) / SR, [p[0] * (b - a) for p in env_pts], [p[1] for p in env_pts])
        self.pos(out * e, a, vol)

def whoosh(f, t0, vol=0.3, dur=0.6):
    f.ruido(t0 - dur * 0.7, t0 + dur * 0.3, 300, 2500, [(0, 0), (0.7, 1), (1, 0)], vol)
def brilho(f, t0, vol=0.2, dur=3.0):
    f.ruido(t0, t0 + dur, 5000, 9000, [(0, 0.3), (0.15, 0.15), (1, 0)], vol)
def subida(f, t1, dur=2.4, vol=0.35):
    f.ruido(t1 - dur, t1, 300, 6000, [(0, 0), (0.85, 0.35), (1, 0.6)], vol)
def arpejo(m, a, b, notas, passo, vol, dur=2.2):
    ns = notas.split(); t = a; k = 0
    while t < b:
        m.piano(t, ns[k % len(ns)], vol * (1.0 if k % len(ns) == 0 else 0.75), dur); t += passo; k += 1
def finaliza(mus, fx, pontos, rev=0.45):
    mus.x = reverb(mus.x, rev); fx.x = reverb(fx.x, 0.22)
    m = mus.x / (np.max(np.abs(mus.x)) + 1e-9)
    ts, gs = zip(*pontos)
    return m * np.interp(mus.tt, ts, gs) + fx.x * 0.8


def ding(f, t0, vol=0.18, notas=(1318.5, 1975.5)):
    """notificação de celular: dois toques de sino suave"""
    for k, fr in enumerate(notas):
        n = int(1.2 * SR); t = np.arange(n) / SR
        s = (np.sin(2 * np.pi * fr * t) + 0.35 * np.sin(2 * np.pi * fr * 2.01 * t) + 0.12 * np.sin(2 * np.pi * fr * 3.03 * t)) * np.exp(-t * 4.5) * np.minimum(t / 0.003, 1)
        f.pos(s, t0 + k * 0.13, vol)


def trovao(f, t0, vol=0.6):
    """estalo + ronco longo"""
    n = int(4.5 * SR); t = np.arange(n) / SR
    ronco = lp(rng.standard_normal(n), 160, 4) * (np.exp(-t / 1.6) * np.clip(t / 0.25, 0, 1)) * (1 + 0.6 * np.sin(2 * np.pi * 1.3 * t) * np.exp(-t / 1.0))
    estalo = bp(rng.standard_normal(n), 400, 4000) * np.exp(-t / 0.09)
    f.pos(ronco * 1.6 + estalo * 0.5, t0, vol)
def chuva(f, a, b, vol, entra=1.0, sai=2.0):
    x = ler("biblioteca/sfx/chuva.wav"); n = int((b - a) * SR)
    x = np.tile(x, int(np.ceil(n / len(x))) + 1)[:n]
    e = np.clip(np.minimum(np.arange(n) / (SR * entra), (n - np.arange(n)) / (SR * sai)), 0, 1)
    f.pos(x / (np.max(np.abs(x)) + 1e-9) * e, a, vol)
def bate(f, t0, vol=0.7):
    """impacto do MEDO: sub + golpe + cauda metálica"""
    f.sub(t0, vol, 75, 30, 0.6)
    x = ler("biblioteca/sfx/impacto.wav"); f.pos(x / (np.max(np.abs(x)) + 1e-9), t0, vol * 0.5)
    f.ruido(t0 - 0.35, t0 + 0.02, 400, 5000, [(0, 0), (0.85, 0.5), (1, 0)], vol * 0.25)

VIRADA, VERSO, VERSO_FIM = Q("Mas escuta"), Q("Não temas"), Q("justiça.") + 0.6
VOCE, DEUSTEM, CHAMADO = Q("Você não"), Q("Deus tem"), Q("Se você crê")
LOOP = DUR - 1.1
mus, fx, cor = Faixa(DUR), Faixa(DUR), Faixa(DUR)
# TEMPESTADE: chuva, trovões, drone grave em ré menor
chuva(fx, 0, MEDOS[0] + 0.4, 0.55, 0.05, 0.6)
for r in RAIOS: trovao(fx, r + 0.05, 0.55 if r < DUR - 1 else 0.4)
mus.pad(0, MEDOS[0] + 1, "D2 A2 F3", 0.09, 0.4, 1.5, 600)
# MEDOS: um golpe por frase + pulso grave crescente
for k, m in enumerate(MEDOS):
    bate(fx, m, 0.6 + 0.08 * k)
    mus.pad(m, m + 2.2, ["D2 A2 D3", "Bb1 F2 D3", "G1 D2 Bb2", "A1 E2 C#3"][k], 0.1 + 0.02 * k, 0.05, 0.8, 500)
    for j in range(3): fx.sub(m + 0.6 + j * 0.55, 0.12 + 0.03 * k, 55, 40, 0.18)
# VIRADA: silêncio curto e piano em ré maior
subida(fx, VIRADA - 0.05, 1.6, 0.12); brilho(fx, VIRADA, 0.12, 3)
prog = [("D3 A3", "D4 F#4 A4"), ("B2 F#3", "D4 F#4 B4"), ("G2 D3", "B3 D4 G4"), ("A2 E3", "C#4 E4 A4")]
t = VIRADA; k = 0
while t < VERSO - 0.3:
    baixo, cima = prog[k % 4]
    mus.pad(t, t + 1.6, baixo, 0.08, 0.6, 1.3, 1000); arpejo(mus, t, t + 1.5, cima, 0.5, 0.11, 2.2)
    t += 1.6; k += 1
# VERSÍCULO: cordas crescendo, a chuva para, a luz rompe
chuva(fx, VERSO - 0.3, VERSO + 5.5, 0.4, 0.6, 4.5)
acs = ["D3 A3 F#4 A4", "B2 F#3 D4 F#4", "G2 D3 B3 D4", "A2 E3 C#4 E4", "D3 A3 F#4 D5", "G2 D3 B3 G4"]
t = VERSO; k = 0
while t < VERSO_FIM:
    p = (t - VERSO) / (VERSO_FIM - VERSO)
    cor.pad(t, min(t + 2.2, VERSO_FIM + 0.6), acs[k % len(acs)], 0.06 + 0.14 * p, 0.9, 1.4, 1500 + 3000 * p)
    mus.piano(t, acs[k % len(acs)].split()[-1], 0.08 + 0.05 * p, 3)
    t += 2.2; k += 1
for w in ("contigo;", "Deus;", "fortaleço,", "justiça."): brilho(fx, Q(w), 0.1, 2.5)
fx.sub(Q("justiça."), 0.45, 60, 32, 1.4)
# VOCÊ NÃO ESTÁ SOZINHO: acorde quente, piano
cor.pad(VOCE - 0.2, CHAMADO, "D3 A3 D4 F#4", 0.11, 0.8, 1.5, 2600)
arpejo(mus, VOCE, DEUSTEM - 0.4, "F#4 A4 D5 A4", 0.45, 0.1, 2.4)
bate(fx, DEUSTEM, 0.4); cor.pad(DEUSTEM, CHAMADO + 1, "D3 A3 D4 F#4 A4 D5", 0.18, 0.1, 1.8, 4200); brilho(fx, DEUSTEM, 0.18, 3)
# CHAMADO: volta ao piano
t = CHAMADO; k = 0
while t < LOOP - 0.3:
    baixo, cima = prog[k % 4]
    mus.pad(t, t + 1.8, baixo, 0.06, 0.6, 1.2, 900); arpejo(mus, t, t + 1.7, cima, 0.45, 0.1, 2.2)
    t += 1.8; k += 1
LOGO = FIM_FALA + 0.2; brilho(fx, LOGO, 0.15, 2.5); fx.sub(LOGO, 0.3, 60, 34, 1.0)
# LOOP: a chuva volta e emenda com o começo
chuva(fx, LOOP, DUR, 0.55, 0.9, 0.02); mus.pad(LOOP, DUR, "D2 A2 F3", 0.09, 0.9, 0.05, 600)
for tr in TROCAS[1:]:
    if all(abs(tr - m) > 0.3 for m in MEDOS): whoosh(fx, tr + 0.1, 0.08, 0.9)
cor.x = reverb(cor.x, 0.55)
mus.x = mus.x + cor.x * 0.9
trilha = finaliza(mus, fx, [(0, 0.5), (MEDOS[0], 0.6), (VIRADA, 0.5), (VERSO_FIM, 0.85), (CHAMADO, 0.6), (DUR, 0.55)], 0.45)

def salvar(x, caminho, lufs):
    x = x / max(1.0, np.max(np.abs(x)) / 0.97)
    st = np.stack([x, x], 1).astype(np.float32)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-af", f"loudnorm=I={lufs}:TP=-2:LRA=11", "-ar", str(SR), caminho], input=st.tobytes())
salvar(trilha, "public/compartilhe/naotemas_trilha.wav", -18)
voz = ler(sys.argv[1] if len(sys.argv) > 1 else "public/compartilhe/naotemas_narracao_guia.wav"); N = len(trilha); v = np.zeros(N); v[: min(N, len(voz))] = voz[:N]
v = v / (np.max(np.abs(v)) + 1e-9) * 0.9
env = np.convolve(np.abs(v), np.ones(2400) / 2400, mode="same"); duck = 1 - 0.5 * np.clip(env / (env.max() * 0.25), 0, 1)
duck = np.convolve(duck, np.ones(4800) / 4800, mode="same")
tr = ler("public/compartilhe/naotemas_trilha.wav")[:N]; tr = np.pad(tr, (0, N - len(tr)))
salvar(v + tr * duck * 1.05, "public/compartilhe/naotemas_mix.wav", -14)
print("ok", DUR, "s · raios", [round(r, 2) for r in RAIOS])
