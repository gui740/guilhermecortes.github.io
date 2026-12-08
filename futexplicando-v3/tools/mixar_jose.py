"""Áudio do Short 'José do Egito' (Palavra que Levanta): narração + pad de igreja sintetizado + efeitos CC0.
Uso: python3 tools/mixar_jose.py <narr_fit.wav> <palavras.json> <saida.wav>"""
import sys, json, subprocess, numpy as np
from scipy.signal import fftconvolve, butter, sosfilt
SR = 48000; DUR = 55.0; N = int(SR * DUR)
def ler(p):
    r = subprocess.run(["ffmpeg", "-v", "quiet", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True)
    return np.frombuffer(r.stdout, np.float32).copy()
voz = ler(sys.argv[1])[:N]; voz = np.pad(voz, (0, N - len(voz)))
W = json.load(open(sys.argv[2]))
t_dec = next(w["f"] for w in W if w["w"].startswith("decidiu")) + 0.25
t_flash = t_dec + 0.33
# ---------- pad ----------
nota = lambda n: 440 * 2 ** ((n - 69) / 12)
NOMES = {"C": 0, "C#": 1, "D": 2, "Eb": 3, "E": 4, "F": 5, "F#": 6, "G": 7, "Ab": 8, "A": 9, "Bb": 10, "B": 11}
def acorde(s):
    out = []
    for x in s.split():
        nome, oit = x[:-1], int(x[-1]); out.append(nota(12 * (oit + 1) + NOMES[nome]))
    return out
F = t_flash
PLANO = [  # (início, fim, notas, volume)
    (0.3, 4.2, "D2 A2 D3", 0.55),
    (4.0, 9.2, "D2 D3 F3 A3", 0.7), (9.0, 14.2, "Bb1 Bb2 D3 F3", 0.7),
    (14.0, 18.2, "G1 G2 Bb2 D3", 0.75), (18.0, 22.2, "D2 D3 F3 A3", 0.75),
    (22.0, 26.2, "D2 A2 D3 F3", 0.65), (26.0, F - 0.1, "A1 A2 C#3 E3", 0.75),
    (F - 0.15, F + 2.2, "F2 C3 F3 A3 C4", 1.15), (F + 2.0, F + 4.0, "C2 C3 E3 G3 C4", 1.1), (F + 3.8, 38.3, "F2 C3 F3 A3 C4", 1.1),
    (38.0, 41.2, "Bb1 F2 D3 F3", 0.7), (41.0, 44.2, "A1 F2 C3 F3", 0.7), (44.0, 46.2, "G1 Bb2 D3 F3", 0.7), (46.0, 48.2, "C2 G2 C3 E3", 0.75),
    (48.0, 50.2, "Bb1 F2 D3 F3", 0.85), (50.0, 52.2, "F1 F2 C3 A3", 0.95), (52.0, 53.8, "C2 G2 E3 G3", 1.05), (53.6, 55.0, "F1 F2 C3 F3 A3 C4", 1.2),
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
ganho = np.interp(tt, [0, 30, F, F + 3, 38, 47.6, 54, 55], [0.16, 0.16, 0.26, 0.24, 0.15, 0.15, 0.26, 0.22])
pad *= ganho
# ---------- efeitos ----------
fx = np.zeros(N)
def por(arq, t, vol, rev=False):
    s = ler(arq)
    if rev: s = s[::-1]
    i = int(t * SR); s = s[: N - i]; fx[i:i + len(s)] += s * vol
B = "biblioteca/sfx/"
por(B + "boom.wav", 0.33, 0.55)
por(B + "whoosh.wav", 13.75, 0.35); por(B + "whoosh.wav", 47.25, 0.35)
por(B + "whoosh.wav", 3.8, 0.18); por(B + "whoosh.wav", 21.8, 0.18)
por(B + "impacto.wav", F - 0.05, 0.6); por(B + "boom.wav", F, 0.45)
por(B + "raw_sino.mp3", 38.2, 0.22)
fx = fftconvolve(fx, ir[: SR * 2])[:N] / 120 + fx * 0.8
# ---------- ducking da trilha sob a voz ----------
env = np.convolve(np.abs(voz), np.ones(2400) / 2400, mode="same")
duck = 1 - 0.45 * np.clip(env / (env.max() * 0.25), 0, 1)
duck = np.convolve(duck, np.ones(4800) / 4800, mode="same")
voz = voz / (np.max(np.abs(voz)) + 1e-9) * 0.9
mix = voz + pad * duck + fx * 0.7
mix /= max(1.0, np.max(np.abs(mix)) / 0.97)
st = np.stack([mix, mix], 1)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-",
                "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", str(SR), sys.argv[3]], input=st.astype(np.float32).tobytes())
print("ok", sys.argv[3])
