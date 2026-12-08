"""Áudio do Short 'José do Egito' (Palavra que Levanta): narração + pad de igreja sintetizado + efeitos CC0.
Uso: python3 tools/mixar_jose.py <narr_fit.wav> <palavras.json> <saida.wav>"""
import sys, json, subprocess, numpy as np
from scipy.signal import fftconvolve, butter, sosfilt
SR = 48000; DUR = 55.0; N = int(SR * DUR)
def ler(p):
    r = subprocess.run(["ffmpeg", "-v", "quiet", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True)
    return np.frombuffer(r.stdout, np.float32).copy()
voz = ler(sys.argv[1])[:N]; voz = np.pad(voz, (0, N - len(voz)))
D = json.load(open(sys.argv[2])); W = D["palavras"]; C = D["cenas"]; FIMF = D["fimFala"]
t_flash = next(w["f"] for w in W if w["w"].startswith("decidiu")) + 0.12 + 0.3
# ---------- pad ----------
nota = lambda n: 440 * 2 ** ((n - 69) / 12)
NOMES = {"C": 0, "C#": 1, "D": 2, "Eb": 3, "E": 4, "F": 5, "F#": 6, "G": 7, "Ab": 8, "A": 9, "Bb": 10, "B": 11}
def acorde(s):
    out = []
    for x in s.split():
        nome, oit = x[:-1], int(x[-1]); out.append(nota(12 * (oit + 1) + NOMES[nome]))
    return out
F = t_flash
c1, c2, c3, c4, c5, c6 = C[1:7]
PLANO = [  # (início, fim, notas, volume)
    (0.1, c1 + 0.2, "D2 A2 D3", 0.6),
    (c1, (c1 + c2) / 2 + 0.2, "D2 D3 F3 A3", 0.7), ((c1 + c2) / 2, c2 + 0.2, "Bb1 Bb2 D3 F3", 0.7),
    (c2, (c2 + c3) / 2 + 0.2, "G1 G2 Bb2 D3", 0.75), ((c2 + c3) / 2, c3 + 0.2, "D2 D3 F3 A3", 0.75),
    (c3, (c3 + F) / 2 + 0.2, "D2 A2 D3 F3", 0.65), ((c3 + F) / 2, F - 0.1, "A1 A2 C#3 E3", 0.8),
    (F - 0.15, F + 2.2, "F2 C3 F3 A3 C4", 1.15), (F + 2.0, F + 4.0, "C2 C3 E3 G3 C4", 1.1), (F + 3.8, c5 + 0.2, "F2 C3 F3 A3 C4", 1.1),
    (c5, c5 + 2.4, "Bb1 F2 D3 F3", 0.7), (c5 + 2.2, c5 + 4.6, "A1 F2 C3 F3", 0.7), (c5 + 4.4, c5 + 6.6, "G1 Bb2 D3 F3", 0.7), (c5 + 6.4, c6 + 0.2, "C2 G2 C3 E3", 0.75),
    (c6, c6 + 2.4, "Bb1 F2 D3 F3", 0.85), (c6 + 2.2, c6 + 4.6, "F1 F2 C3 A3", 0.95), (c6 + 4.4, FIMF - 1.0, "C2 G2 E3 G3", 1.05), (FIMF - 1.2, 56.5, "F1 F2 C3 F3 A3 C4", 1.25),
]
pad = np.zeros(N)
tt = np.arange(N) / SR
for a, b, s, vol in PLANO:
    i0, i1 = int(a * SR), min(N, int((b + 1.2) * SR))
    t = tt[i0:i1] - a; L = b - a
    env = np.clip(t / 0.9, 0, 1) * np.clip((L + 1.2 - t) / 1.4, 0, 1)
    sig = np.zeros(i1 - i0)
    for f in acorde(s):
        for det in (-0.004, 0, 0.0045):
            for h in range(1, 7):
                sig += np.sin(2 * np.pi * f * (1 + det) * h * t + h * 0.7) / h ** 1.6
    sig *= 1 + 0.08 * np.sin(2 * np.pi * 0.23 * t)
    pad[i0:i1] += sig * env * vol
pad = sosfilt(butter(2, 2600, fs=SR, output="sos"), pad)
rng = np.random.default_rng(1)
ir = rng.standard_normal(int(SR * 3.5)) * np.exp(-np.arange(int(SR * 3.5)) / (SR * 0.9))
pad = 0.6 * pad + 0.4 * fftconvolve(pad, ir)[:N] / 60
pad /= np.max(np.abs(pad)) + 1e-9
# subida do pad na virada e no chamado
ganho = np.interp(tt, [0, c4, F, F + 3, c5, c6, FIMF, FIMF + 0.8, 54.2, 55], [0.16, 0.16, 0.27, 0.24, 0.15, 0.16, 0.24, 0.34, 0.3, 0.0])
pad *= ganho
# ---------- efeitos ----------
fx = np.zeros(N)
def por(arq, t, vol, rev=False):
    s = ler(arq)
    if rev: s = s[::-1]
    i = int(t * SR); s = s[: N - i]; fx[i:i + len(s)] += s * vol
B = "biblioteca/sfx/"
por(B + "boom.wav", 0.08, 0.6); por(B + "impacto.wav", 0.08, 0.35)
por(B + "whoosh.wav", c2 - 0.35, 0.35); por(B + "whoosh.wav", c6 - 0.35, 0.35)
por(B + "whoosh.wav", c1 - 0.3, 0.18); por(B + "whoosh.wav", c3 - 0.3, 0.18); por(B + "whoosh.wav", c5 - 0.3, 0.18)
por(B + "impacto.wav", F - 0.05, 0.6); por(B + "boom.wav", F, 0.45)
por(B + "raw_sino.mp3", c5 + 0.3, 0.22); por(B + "raw_sino.mp3", FIMF + 0.3, 0.2)
fx = fftconvolve(fx, ir[: SR * 2])[:N] / 120 + fx * 0.8
# ---------- ducking da trilha sob a voz ----------
env = np.convolve(np.abs(voz), np.ones(2400) / 2400, mode="same")
duck = 1 - 0.45 * np.clip(env / (env.max() * 0.25), 0, 1)
duck = np.convolve(duck, np.ones(4800) / 4800, mode="same")
voz = voz / (np.max(np.abs(voz)) + 1e-9) * 0.9
mix = voz + pad * duck + fx * 0.7
mix *= np.interp(tt, [0, 54.3, 55], [1, 1, 0])
mix /= max(1.0, np.max(np.abs(mix)) / 0.97)
st = np.stack([mix, mix], 1)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-",
                "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", str(SR), sys.argv[3]], input=st.astype(np.float32).tobytes())
print("ok", sys.argv[3])
