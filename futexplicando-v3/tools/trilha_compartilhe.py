"""Trilha (pad + piano, cordas na bênção) e efeitos do Short "Se alguém te mandou esse vídeo...".
Lê TEXTO, TEMPOS, FALA_INICIO, PLANOS, BENCAO e ENVIO_EM de src/compartilhe/SeAlguem.tsx para os
efeitos caírem nas palavras certas.
Uso (dentro de futexplicando-v3): python3 tools/trilha_compartilhe.py [narracao.wav]
Saída: public/compartilhe/trilha.wav (só música/efeitos) e public/compartilhe/mix_com_narracao.wav
(narração + trilha com ducking). Sem argumento, usa public/compartilhe/narracao_guia.wav."""
import re, sys, subprocess, numpy as np
from scipy.signal import fftconvolve, butter, sosfilt

SR = 48000
ARQ = "src/compartilhe/SeAlguem.tsx"
src = open(ARQ, encoding="utf-8").read()
num = lambda nome: float(re.search(rf"export const {nome} = ([\d.]+)", src).group(1))
TEXTO = re.search(r"export const TEXTO = `([^`]*)`", src).group(1)
TEMPOS = [float(x) for x in re.search(r"export const TEMPOS: number\[\] = \[([^\]]*)\]", src).group(1).split(",") if x.strip()]
FALA_INICIO, DUR, ENVIO = num("FALA_INICIO"), num("DURACAO_S"), num("ENVIO_EM")
toks = [w.replace("*", "") for w in TEXTO.split()]
assert len(toks) == len(TEMPOS), "rode tools/tempos_pregacao.py antes"
limpa = lambda w: re.sub(r"[^\wÀ-ú]", "", w).lower()
FALA = [(w, FALA_INICIO + t) for w, t in zip(toks, TEMPOS)]
def Q(trecho, n=0):
    alvo = [limpa(x) for x in trecho.split()]; achou = 0
    for i in range(len(FALA) - len(alvo) + 1):
        if all(limpa(FALA[i + k][0]) == a for k, a in enumerate(alvo)):
            if achou == n: return FALA[i][1]
            achou += 1
    raise SystemExit(f"trecho não achado: {trecho}")
bloco = re.search(r"export const PLANOS: Plano\[\] = \[(.*?)\n\];", src, re.S).group(1)
TROCAS = [Q(m) - 0.12 for m in re.findall(r'em: "([^"]+)"', bloco) if m != "ENVIO"] + [ENVIO]
BEN = [Q(m) for m in re.findall(r'\{ em: "([^"]+)", texto:', src)]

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

C1, C2, C3, C4 = Q("Isso quer"), Q("Talvez essa"), Q("Então receba"), Q("Paz na")
C5 = Q("Agora é")
mus, fx, cor = Faixa(DUR), Faixa(DUR), Faixa(DUR)
# CENA 1: escuro, a tela acende
mus.pad(0.0, C1, "D2 A2", 0.08, 1.2, 1.5, 700)
fx.ruido(0.2, 0.9, 400, 3000, [(0, 0), (0.8, 0.6), (1, 0)], 0.08)
ding(fx, 0.62, 0.2)
# CENAS 2 e 3: piano em arpejo sobre o pad (D A Bm G), mais esparso na identificação
prog = [("D3 A3 D4", "D4 F#4 A4"), ("A2 E3 A3", "C#4 E4 A4"), ("B2 F#3 B3", "D4 F#4 B4"), ("G2 D3 G3", "B3 D4 G4")]
t = C1; k = 0
while t < C3 - 0.5:
    baixo, cima = prog[k % 4]
    mus.pad(t, t + 2.2, baixo, 0.09, 0.8, 1.6, 1100)
    arpejo(mus, t, t + 2.0, cima, 0.5 if t < C2 else 0.66, 0.11, 2.4)
    t += 2.0 if t < C2 else 2.6; k += 1
mus.pad(Q("Mas Deus") - 0.3, C3 + 0.5, "D3 A3 F#4", 0.12, 0.6, 1.5, 1600)
fx.sub(Q("Deus sabe"), 0.35, 60, 34, 1.0)
# CENA 4: cordas crescendo, um brilho a cada linha da bênção
acs = ["G2 D3 B3 D4", "D3 A3 F#4 A4", "A2 E3 C#4 E4", "B2 F#3 D4 F#4", "G2 D3 B3 G4", "A2 E3 C#4 A4"]
t = C3; k = 0
while t < C4 - 0.2:
    fim = min(t + 2.6, C4); prog_ = (t - C3) / (C4 - C3)
    cor.pad(t, fim, acs[k % len(acs)], 0.07 + 0.11 * prog_, 1.0, 1.2, 1600 + 2600 * prog_)
    if k % 2 == 0: mus.piano(t, acs[k % len(acs)].split()[-1], 0.09, 3)
    t += 2.6; k += 1
for b in BEN:
    brilho(fx, b, 0.13, 3); fx.sub(b, 0.22, 55, 34, 1.2)
subida(fx, C4, 2.2, 0.16)
# CENA 5: acorde cheio, uma nota de piano em cada palavra dourada
cor.pad(C4, C5 + 0.6, "D3 A3 D4 F#4 A4", 0.16, 0.3, 1.8, 3600)
mus.pad(C4, C5 + 0.6, "D2 A2", 0.12, 0.3, 1.8, 900)
fx.sub(C4, 0.5, 65, 32, 1.4)
for w, nt in (("Paz", "F#5"), ("Proteção", "A5"), ("Força", "B5"), ("Jesus", "D6")):
    mus.piano(Q(w), nt, 0.16, 4); brilho(fx, Q(w), 0.07, 1.5)
# CENA 6: volta ao piano
t = C5; k = 0
while t < ENVIO:
    baixo, cima = prog[k % 4]
    mus.pad(t, t + 2.0, baixo, 0.06, 0.8, 1.4, 900)
    arpejo(mus, t, t + 1.9, cima, 0.48, 0.11, 2.2)
    t += 2.0; k += 1
LOGO = Q("E escreve"); brilho(fx, LOGO, 0.16, 3); fx.sub(LOGO, 0.35, 60, 34, 1.0)
# envio: polegar toca, o vídeo voa, "enviado"
whoosh(fx, ENVIO + 1.0, 0.22, 0.7); ding(fx, ENVIO + 1.0, 0.13, (1975.5, 2637.0))
mus.piano(ENVIO + 0.9, "D4 F#4 A4 D5", 0.08, 2.6)
# fusões de luz: whoosh suave em cada troca
for tr in TROCAS[1:]:
    whoosh(fx, tr + 0.1, 0.07, 0.9)
cor.x = reverb(cor.x, 0.55); cor.x *= 0.9
mus.x = mus.x + cor.x
trilha = finaliza(mus, fx, [(0, 0.5), (C3, 0.55), (C4, 0.8), (C5, 0.6), (DUR - 1.2, 0.45), (DUR, 0)], 0.45)

def salvar(x, caminho, lufs):
    x = x / max(1.0, np.max(np.abs(x)) / 0.97)
    st = np.stack([x, x], 1).astype(np.float32)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-af", f"loudnorm=I={lufs}:TP=-2:LRA=11", "-ar", str(SR), caminho], input=st.tobytes())
salvar(trilha, "public/compartilhe/trilha.wav", -18)
voz_arq = sys.argv[1] if len(sys.argv) > 1 else "public/compartilhe/narracao_guia.wav"
voz = ler(voz_arq); N = len(trilha); v = np.zeros(N); v[: min(N, len(voz))] = voz[:N]
v = v / (np.max(np.abs(v)) + 1e-9) * 0.9
env = np.convolve(np.abs(v), np.ones(2400) / 2400, mode="same"); duck = 1 - 0.5 * np.clip(env / (env.max() * 0.25), 0, 1)
duck = np.convolve(duck, np.ones(4800) / 4800, mode="same")
tr = ler("public/compartilhe/trilha.wav")[:N]; tr = np.pad(tr, (0, N - len(tr)))
salvar(v + tr * duck * 1.05, "public/compartilhe/mix_com_narracao.wav", -14)
print("ok", DUR, "s · trocas", len(TROCAS))
