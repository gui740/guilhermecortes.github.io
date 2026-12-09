"""Trilha do Short 'O Gigante' (Palavra que Levanta): narração + trilha épica sintetizada + efeitos.
Lê as durações das cenas, os textos e os TEMPOS direto de src/palavra/GiganteShort.tsx.
Uso: python3 tools/mixar_gigante.py <narr_fit.wav> <riso.wav> <saida.wav>

Estrutura da trilha:
  cenas 1-3  pad grave + tambor lento (pulsação)
  cenas 4-5  entram as cordas (ostinato) e o crescendo
  cena 6     a música CORTA (0,5 s de silêncio) e volta só um fio de cordas
  cena 7     explosão: coro + percussão (taikos) + impactos
  cena 8     virada maior, coro e cordas até o "vai cair"
  cena 9     só piano; no fim, o tremor do pé (loop)
"""
import re, sys, subprocess, numpy as np
from scipy.signal import fftconvolve, butter, sosfilt

SR = 48000
src = open("src/palavra/GiganteShort.tsx", encoding="utf-8").read()
DURS = [float(x) for x in re.findall(r'dur: ([\d.]+), texto', src)]
TEXTOS = re.findall(r'texto: "([^"]*)"', src)
TEMPOS = [float(x) for x in re.search(r"export const TEMPOS: number\[\] = \[([^\]]*)\]", src).group(1).split(",") if x.strip()]
S = list(np.cumsum([0] + DURS)); DUR = S[-1]; N = int(SR * DUR)
toks = [(c, w.replace("*", "").replace("^", "")) for c, t in enumerate(TEXTOS) for w in t.split()]
assert len(toks) == len(TEMPOS), (len(toks), len(TEMPOS))
limpa = lambda w: re.sub(r"[^\wÀ-ú]", "", w).lower()
def T(cena, w, frac, n=0):
    hits = [TEMPOS[i] for i, (c, x) in enumerate(toks) if c == cena and limpa(x) == limpa(w)]
    return hits[n] if len(hits) > n else S[cena] + DURS[cena] * frac
T_PISA = 0.15
C1b = T(0, "e", 0.55) - 0.1
C2b = T(1, "ansiedade", 0.25) - 0.12; C2c = T(1, "diagnóstico", 0.45) - 0.28; C2d = T(1, "todo", 0.62) - 0.1
T_PERDER = T(1, "perder", 0.9); C3b = T(2, "presta", 0.6) - 0.1; T_PEDRA = T(2, "pedra", 0.9)
C4b = T(3, "golias", 0.2) - 0.1; C4c = T(3, "toda", 0.45) - 0.1; C4d = T(3, "e", 0.72, 1) - 0.1; T_TREMIA = T(3, "tremia", 0.93)
C5b = T(4, "sem", 0.22) - 0.1; C5c = T(4, "só", 0.52) - 0.1; C5d = T(4, "todo", 0.83) - 0.1; T_RIU = T(4, "riu", 0.9)
C6b = T(5, "eu", 0.45) - 0.1
C7b = T(6, "tiro", 0.28) - 0.04; C7c = C7b + 0.85; T_ACERTO = C7c + 0.24; T_CHAO = T(6, "chão", 0.88)
C8b = T(7, "importa", 0.36, 1) - 0.1; C8c = T(7, "o", 0.74, 2) - 0.1; T_CAIR = T(7, "cair", 0.95)
C9b = T(8, "manda", 0.33) - 0.15; C9c = T(8, "e", 0.62) - 0.15
FIM_FALA = TEMPOS[-1] + 0.45; T_LOOP = DUR - 0.5
CORTES = [C1b, S[1], C2b, C2c, C2d, C3b, S[3], C4b, C4c, C4d, S[4], C5b, C5c, C5d, C6b, C7c, C8b, C8c, C9b, C9c]

tt = np.arange(N) / SR
rng = np.random.default_rng(3)
nota = lambda n: 440 * 2 ** ((n - 69) / 12)
NOMES = {"C": 0, "C#": 1, "Db": 1, "D": 2, "Eb": 3, "E": 4, "F": 5, "F#": 6, "G": 7, "Ab": 8, "A": 9, "Bb": 10, "B": 11}
def hz(x): return nota(12 * (int(x[-1]) + 1) + NOMES[x[:-1]])
def acorde(s): return [hz(x) for x in s.split()]
def lp(x, f, o=2): return sosfilt(butter(o, f, fs=SR, output="sos"), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, "high", fs=SR, output="sos"), x)
def bp(x, a, b, o=2): return sosfilt(butter(o, [a, b], "band", fs=SR, output="sos"), x)
def ler(p):
    r = subprocess.run(["ffmpeg", "-v", "quiet", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True)
    return np.frombuffer(r.stdout, np.float32).astype(np.float64)
def pos(buf, s, t, vol=1.0):
    i = int(t * SR)
    if i >= N: return
    s = s[: N - i]; buf[i:i + len(s)] += s * vol
IR = rng.standard_normal(int(SR * 4)) * np.exp(-np.arange(int(SR * 4)) / (SR * 1.1))
IR = lp(IR, 6000)
def reverb(x, mol=0.35):
    return (1 - mol) * x + mol * fftconvolve(x, IR)[: len(x)] / 90

# ---------------- instrumentos ----------------
def pad(buf, a, b, notas, vol, ataque=0.9, brilho=2400):
    i0, i1 = int(a * SR), min(N, int((b + 1.2) * SR)); t = tt[i0:i1] - a; L = b - a
    env = np.clip(t / ataque, 0, 1) * np.clip((L + 1.2 - t) / 1.2, 0, 1)
    sig = np.zeros(i1 - i0)
    for f in acorde(notas):
        for det in (-0.004, 0, 0.0045):
            for h in range(1, 7):
                sig += np.sin(2 * np.pi * f * (1 + det) * h * t + h * 0.7) / h ** 1.6
    buf[i0:i1] += lp(sig, brilho) * env * vol

def cordas(buf, a, b, notas, vol, ataque=0.35):
    i0, i1 = int(a * SR), min(N, int((b + 0.8) * SR)); t = tt[i0:i1] - a; L = b - a
    env = np.clip(t / ataque, 0, 1) * np.clip((L + 0.8 - t) / 0.8, 0, 1)
    vib = 1 + 0.004 * np.sin(2 * np.pi * 5.3 * t)
    sig = np.zeros(i1 - i0)
    for f in acorde(notas):
        for det in (-0.006, -0.002, 0.003, 0.007):
            ph = 2 * np.pi * f * (1 + det) * np.cumsum(vib) / SR
            for h in range(1, 12):
                sig += np.sin(h * ph + det * 100 * h) / h
    buf[i0:i1] += lp(sig, 3200) * env * vol

def ostinato(buf, a, b, notas, passo, vol):
    seq = acorde(notas); k = 0; t0 = a
    while t0 < b:
        f = seq[k % len(seq)]; L = passo * 0.9
        n = int((L + 0.15) * SR); t = np.arange(n) / SR
        env = np.minimum(t / 0.008, 1) * np.exp(-t / (passo * 0.55))
        s = sum(np.sin(2 * np.pi * f * h * t) / h for h in range(1, 10)) * env
        acento = 1.25 if k % 4 == 0 else 0.85
        pos(buf, lp(s, 2800), t0, vol * acento * (0.7 + 0.3 * (t0 - a) / max(0.1, b - a)))
        k += 1; t0 += passo

def coro(buf, a, b, notas, vol, ataque=0.25):
    i0, i1 = int(a * SR), min(N, int((b + 1.0) * SR)); t = tt[i0:i1] - a; L = b - a
    env = np.clip(t / ataque, 0, 1) * np.clip((L + 1.0 - t) / 1.0, 0, 1)
    sig = np.zeros(i1 - i0)
    for f in acorde(notas):
        for v in range(4):
            det = (v - 1.5) * 0.004
            vib = 1 + 0.006 * np.sin(2 * np.pi * (5 + v * 0.4) * t + v)
            ph = 2 * np.pi * f * (1 + det) * np.cumsum(vib) / SR
            sig += sum(np.sin(h * ph) / h for h in range(1, 26))
    # formantes da vogal "a"
    voz = bp(sig, 600, 850) * 1.0 + bp(sig, 1050, 1350) * 0.55 + bp(sig, 2400, 2800) * 0.25 + lp(sig, 400) * 0.4
    buf[i0:i1] += voz * env * vol

def taiko(buf, t0, vol, f0=110, f1=45, dec=0.55):
    n = int((dec * 3) * SR); t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t / 0.05)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / dec)
    clique = lp(rng.standard_normal(n), 1800) * np.exp(-t / 0.02) * 0.6
    pos(buf, s + clique, t0, vol)

def piano(buf, t0, notas, vol, dur=2.6):
    for f in acorde(notas):
        n = int((dur + 0.5) * SR); t = np.arange(n) / SR
        s = np.zeros(n)
        for h in range(1, 9):
            fh = f * h * (1 + 0.0004 * h * h)
            s += np.sin(2 * np.pi * fh * t) * np.exp(-t * (0.9 + h * 0.9)) / h ** 1.1
        s *= np.minimum(t / 0.004, 1) * np.clip((dur + 0.5 - t) / 0.5, 0, 1)
        pos(buf, s, t0, vol)

def sub(buf, t0, vol, f0=60, f1=32, dec=0.9):
    n = int(dec * 3 * SR); t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t / 0.15)
    pos(buf, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / dec), t0, vol)

def ruido(a, b, f_a, f_b, env_pts):
    n = int((b - a) * SR); x = rng.standard_normal(n)
    out = np.zeros(n); blocos = 24
    for k in range(blocos):
        i0, i1 = k * n // blocos, (k + 1) * n // blocos
        fc = f_a + (f_b - f_a) * k / (blocos - 1)
        out[i0:i1] = bp(x, fc * 0.7, min(fc * 1.4, SR / 2 - 100))[i0:i1]
    e = np.interp(np.arange(n) / SR, [p[0] * (b - a) for p in env_pts], [p[1] for p in env_pts])
    return out * e

# ---------------- trilha ----------------
mus = np.zeros(N)
# A: pad grave + tambor lento (cenas 1-3)
pad(mus, 0.1, S[1] + 0.1, "D1 D2 A2", 0.55)
pad(mus, S[1], C2d + 0.1, "Bb0 Bb1 F2 D3", 0.55)
pad(mus, C2d, S[2] + 0.1, "A0 A1 E2 C#3", 0.6)
pad(mus, S[2], S[3] + 0.1, "D1 D2 A2 F3", 0.55)
bt = 0.8
for k, t0 in enumerate(np.arange(T_PISA + bt * 2, S[3], bt)):
    taiko(mus, t0, 0.35 if k % 2 == 0 else 0.18, 80, 40, 0.5)
# B: cordas + ostinato + crescendo (cenas 4-5)
PROG = ["D2 A2 D3 F3", "Bb1 F2 D3 F3", "F2 C3 F3 A3", "A1 E2 C#3 A3"]
k = 0; t0 = S[3]
while t0 < S[5] - 0.05:
    t1 = min(t0 + 1.6, S[5] - 0.05)
    cordas(mus, t0, t1, PROG[k % 4], 0.07 + 0.05 * (t0 - S[3]) / (S[5] - S[3]))
    pad(mus, t0, t1, PROG[k % 4].replace("3", "2"), 0.35, 0.3)
    k += 1; t0 = t1
ostinato(mus, S[3], S[5] - 0.05, "D3 D3 A3 D3 F3 D3 A3 D3", 0.2, 0.09)
for k, t0 in enumerate(np.arange(S[3], S[5] - 0.1, 0.4)):
    dens = (t0 - S[3]) / (S[5] - S[3])
    if k % 2 == 0 or dens > 0.55: taiko(mus, t0, 0.22 + 0.25 * dens, 95, 42, 0.45)
pos(mus, ruido(S[5] - 2.2, S[5] - 0.05, 400, 5000, [(0, 0), (0.8, 0.12), (1, 0.25)]), S[5] - 2.2)
# corte seco: silêncio absoluto (inclusive caudas)
corte_i = int((S[5] - 0.05) * SR)
mus[corte_i:int(S[6] * SR)] = 0
# fio de cordas no versículo + swell reverso até a explosão
cordas(mus, S[5] + 0.5, S[6] - 0.05, "D4 A4", 0.03, 1.2)
swell = ruido(S[6] - 1.6, S[6], 3000, 9000, [(0, 0), (0.85, 0.2), (1, 0.45)])
mus[int((S[6] - 1.6) * SR):int((S[6] - 1.6) * SR) + len(swell)] += swell
# C: explosão (cena 7)
for a, b, ac in [(S[6], C7b, "D3 F3 A3 D4"), (C7b, T_ACERTO, "Bb2 D3 F3 Bb3"), (T_ACERTO, T_CHAO, "C3 E3 G3 C4"), (T_CHAO, S[7] + 0.2, "D3 F#3 A3 D4")]:
    coro(mus, a, b, ac, 0.05)
    cordas(mus, a, b, ac.replace("4", "3").replace("3", "2", 1), 0.09)
    pad(mus, a, b, ac.split()[0][:-1] + "1 " + ac, 0.35, 0.05)
ostinato(mus, S[6], S[7], "D3 D4 A3 D4 F3 D4 A3 D4", 0.2, 0.12)
for k, t0 in enumerate(np.arange(S[6], S[7], 0.2)):
    if k % 4 == 0: taiko(mus, t0, 0.6, 120, 45, 0.6)
    elif k % 2 == 0: taiko(mus, t0, 0.32, 150, 60, 0.35)
    elif t0 > T_ACERTO: taiko(mus, t0, 0.18, 180, 80, 0.2)
# D: virada maior (cena 8)
for a, b, ac in [(S[7], S[7] + 1.6, "Bb2 D3 F3 Bb3"), (S[7] + 1.6, S[7] + 3.2, "F2 A2 C3 F3"), (S[7] + 3.2, T_CAIR - 0.1, "G2 B2 D3 G3"), (T_CAIR - 0.1, S[8] + 0.3, "D3 F#3 A3 D4")]:
    cordas(mus, a, b, ac, 0.08)
    coro(mus, a, b, ac.replace("2", "3"), 0.03 if b < T_CAIR else 0.06)
    pad(mus, a, b, ac, 0.3)
for k, t0 in enumerate(np.arange(S[7], S[8] - 0.2, 0.8)):
    taiko(mus, t0, 0.3, 100, 45, 0.6)
taiko(mus, T_CAIR, 0.9, 130, 40, 0.9)
# E: só piano (cena 9)
ARP = [("D3", "F#3", "A3", "D4"), ("B2", "D3", "F#3", "B3"), ("G2", "B2", "D3", "G3"), ("A2", "C#3", "E3", "A3")]
t0 = S[8] + 0.25; k = 0
while t0 < C9c:
    acordes = ARP[k % 4]
    piano(mus, t0, acordes[0][:-1] + str(int(acordes[0][-1]) - 1), 0.22, 3.0)
    for j in range(4):
        piano(mus, t0 + j * 0.4, acordes[j], 0.13, 1.6)
    k += 1; t0 += 1.6
piano(mus, C9c + 0.05, "D2 A2 D3 F#3 A3 D4", 0.16, 3.4)
mus = reverb(mus, 0.4)
mus[corte_i:int((S[5] + 0.5) * SR)] = 0  # garante o silêncio após o reverb
mus /= np.max(np.abs(mus)) + 1e-9
ganho = np.interp(tt, [0, S[3], S[5] - 0.1, S[5] - 0.05, S[6] - 0.05, S[6], S[7], S[8], S[8] + 0.2, FIM_FALA, T_LOOP - 0.1, DUR],
                  [0.2, 0.24, 0.42, 0.42, 0.42, 0.55, 0.45, 0.42, 0.32, 0.32, 0.0, 0.0])
mus *= ganho

# ---------------- efeitos ----------------
fx = np.zeros(N)
B = "biblioteca/sfx/"
boom, impacto, whoosh, sino, swish = ler(B + "boom.wav"), ler(B + "impacto.wav"), ler(B + "whoosh.wav"), ler(B + "raw_sino.mp3"), ler(B + "raw_swish.mp3")
def eco(s, atrasos=(0.28, 0.56, 0.84), g=0.45):
    out = np.zeros(len(s) + int(SR * (atrasos[-1] + 0.1))); out[: len(s)] += s
    for k, d in enumerate(atrasos):
        i = int(d * SR); out[i:i + len(s)] += lp(s, 2500 - k * 600) * g ** (k + 1)
    return out
def passo(t0, vol):  # pisada pesada com sub
    pos(fx, boom, t0 - 0.02, 0.8 * vol); pos(fx, impacto, t0, 0.35 * vol); sub(fx, t0, 0.9 * vol, 55, 28, 1.0)
passo(T_PISA, 1.0)
# risada do gigante: mais grave, distante (passa-baixa + reverb)
riso = ler(sys.argv[2])
r_grave = subprocess.run(["ffmpeg", "-v", "quiet", "-i", sys.argv[2], "-af", "asetrate=48000*0.8,aresample=48000,atempo=1.05", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True)
riso = np.frombuffer(r_grave.stdout, np.float32).astype(np.float64)
riso = lp(hp(riso, 120), 2200); riso = reverb(riso, 0.55); riso /= np.max(np.abs(riso)) + 1e-9
pos(fx, riso[: int(1.4 * SR)] * np.clip((1.4 - np.arange(int(1.4 * SR)) / SR) / 0.3, 0, 1), C1b + 0.05, 0.22)
Lr = int((S[5] - 0.1 - (T_RIU - 0.45)) * SR)
pos(fx, riso[:Lr] * np.clip((Lr - np.arange(Lr)) / (0.25 * SR), 0, 1), T_RIU - 0.45, 0.32)
for c in CORTES:
    pos(fx, whoosh[: int(0.5 * SR)], c - 0.18, 0.12)
for t0 in (S[1] + 0.05, C2b, C2c):
    taiko(fx, t0, 0.35, 70, 35, 0.4)
pos(fx, eco(impacto), T_PERDER, 0.35); sub(fx, T_PERDER, 0.5)
pos(fx, sino[: int(2.5 * SR)], T_PEDRA, 0.08)
vento = ruido(S[3], S[5] - 0.05, 300, 900, [(0, 0), (0.1, 0.06), (0.5, 0.09), (0.9, 0.06), (1, 0)])
fx[int(S[3] * SR):int(S[3] * SR) + len(vento)] += lp(vento, 1200) * 0.8
rumor = ruido(T_TREMIA - 0.3, T_TREMIA + 1.0, 60, 140, [(0, 0), (0.3, 0.4), (1, 0)])
pos(fx, rumor, T_TREMIA - 0.3, 0.6)
pos(fx, boom, C4b, 0.3)
# funda girando: whoosh circular acelerando
fase = 0.0; t0 = S[6]
while t0 < C7b - 0.05:
    w = 14 + 20 * (t0 - S[6])
    per = 2 * np.pi / w
    n = int(per * SR); t = np.arange(n) / SR
    s = bp(rng.standard_normal(n), 500, 3500) * np.sin(np.pi * t / per) ** 2
    pos(fx, s, t0, 0.25 + 0.15 * (t0 - S[6]))
    t0 += per
pos(fx, swish, C7b - 0.05, 0.5); pos(fx, whoosh, C7b - 0.1, 0.5)
assobio = ruido(C7b, C7c + 0.25, 2500, 1200, [(0, 0.1), (0.8, 0.2), (1, 0)])
pos(fx, assobio, C7b, 0.25)
pos(fx, eco(impacto + 0, (0.3, 0.6, 0.9, 1.2)), T_ACERTO, 0.8); pos(fx, boom, T_ACERTO, 0.6); sub(fx, T_ACERTO, 0.8, 70, 30)
pos(fx, eco(boom, (0.35, 0.7)), T_CHAO - 0.02, 1.0); sub(fx, T_CHAO, 1.0, 50, 25, 1.4)
pos(fx, ruido(T_CHAO, T_CHAO + 1.6, 120, 400, [(0, 0.5), (0.2, 0.3), (1, 0)]), T_CHAO, 0.7)
pos(fx, impacto, T_CAIR, 0.45); sub(fx, T_CAIR, 0.6)
pos(fx, sino[: int(4 * SR)], C9c + 0.05, 0.12)
# loop: o tremor do pé volta a crescer e emenda na pisada do início
rr = ruido(T_LOOP - 0.1, DUR, 40, 120, [(0, 0), (1, 1)])
pos(fx, lp(rr, 200), T_LOOP - 0.1, 0.8)
fx = reverb(fx, 0.2)
# o silêncio antes do versículo vale para os efeitos também
g = np.ones(N); a_, b_ = int((S[5] - 0.08) * SR), int((S[5] + 0.45) * SR)
g[a_:b_] = 0; g[a_ - 1200:a_] = np.linspace(1, 0, 1200)
fx *= g

# ---------------- mix ----------------
voz = ler(sys.argv[1])[:N]; voz = np.pad(voz, (0, N - len(voz)))
voz = voz / (np.max(np.abs(voz)) + 1e-9) * 0.9
env = np.convolve(np.abs(voz), np.ones(2400) / 2400, mode="same")
duck = 1 - 0.5 * np.clip(env / (env.max() * 0.25), 0, 1)
duck = np.convolve(duck, np.ones(4800) / 4800, mode="same")
mixv = voz + mus * duck + fx * 0.75
mixv /= max(1.0, np.max(np.abs(mixv)) / 0.97)
st = np.stack([mixv, mixv], 1)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-",
                "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", str(SR), sys.argv[3]], input=st.astype(np.float32).tobytes())
print("ok", sys.argv[3], "dur", DUR)
