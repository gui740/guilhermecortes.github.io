"""Mixagem do formato documentário: narração + trilha por ato (ducking ~10 dB) + efeitos reais nos eventos.
Uso: python3 tools/mixar_doc.py historias/<id>.json  ->  public/<id>/mix.wav (-14 LUFS / -1,5 dBTP)"""
import json, os, subprocess, sys, unicodedata, wave
import numpy as np
SR, FPS, TRANS = 48000, 30, 8
H = json.load(open(sys.argv[1])); vid = H["id"]; T = json.load(open(f"videos/{vid}/tempos.json"))
def load(p):
    raw = subprocess.run(["ffmpeg", "-v", "quiet", "-i", p, "-ac", "2", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.int16).reshape(-1, 2).astype(np.float64) / 32768
db = lambda x: 10 ** (x / 20); rms = lambda x: float(np.sqrt(np.mean(x ** 2)) + 1e-9)
def norm(s):
    s = unicodedata.normalize("NFD", s.lower()); return "".join(c for c in s if c.isalnum() or c == "º")
def quando(pal, chave, base, desde=0.0):
    if chave is None: return base
    if isinstance(chave, (int, float)): return base + chave
    k = norm(chave)
    for cond in (lambda p: p["t"] >= desde - 0.01 and norm(p["w"]) == k, lambda p: norm(p["w"]) == k, lambda p: p["t"] >= desde - 0.01 and norm(p["w"]).startswith(k)):
        m = next((p for p in pal if cond(p)), None)
        if m: return m["t"]
    return base
def inicios(pal, planos):
    ini = []
    for i, p in enumerate(planos): ini.append(0.0 if i == 0 else max(ini[-1] + 0.3, quando(pal, p.get("de"), ini[-1], ini[-1]) - 0.05))
    return ini
frames = [round(c["dur"] * FPS) for c in T]; ini_c, acc = [], 0
for f in frames: ini_c.append(acc / FPS); acc += f - TRANS
total = (sum(frames) - TRANS * (len(frames) - 1)) / FPS; N = int((total + 0.3) * SR)
voz = np.zeros((N, 2)); sfx = np.zeros((N, 2))
def place(bus, clip, at, g=1.0, fade=0.0):
    c = clip.copy()
    if fade:
        f = min(int(fade * SR), len(c) // 2); c[:f] *= np.linspace(0, 1, f)[:, None]; c[-f:] *= np.linspace(1, 0, f)[:, None]
    i = int(round(at * SR))
    if i < 0: c = c[-i:]; i = 0
    if i >= len(bus): return
    n = min(len(c), len(bus) - i); bus[i:i + n] += c[:n] * g
for k in range(len(T)): place(voz, load(f"videos/{vid}/narracao/cena_{k+1:02d}.wav"), ini_c[k] + 0.15)
VR = rms(voz[np.abs(voz).sum(1) > 1e-4])
S = {k: load(f"biblioteca/sfx/{k}.wav") for k in ["boom", "whoosh", "impacto", "torcida_festa"]}
for k in S: S[k] = S[k] / rms(S[k])
ev = []
for k, (c, tc) in enumerate(zip(H["cenas"], T)):
    pal = tc["palavras"]; ini = inicios(pal, c["planos"]); b = ini_c[k]
    if k > 0: ev.append((b - 0.15, "whoosh"))
    for i, p in enumerate(c["planos"]):
        if i > 0: ev.append((b + ini[i] - 0.1, "whoosh_leve"))
        for l in p["camadas"]:
            t0 = b + quando(pal, l.get("em"), ini[i], ini[i])
            if l["tipo"] == "capitulo": ev.append((b + ini[i], "boom"))
            if l["tipo"] in ("carimbo", "numero", "faixa"): ev.append((t0 + 0.1, "impacto"))
            if l["tipo"] == "placar": ev.append((b + ini[i], "torcida"))
            if l["tipo"] == "lista":
                for it in l["itens"]: ev.append((b + quando(pal, it["em"], ini[i], ini[i]) + 0.05, "impacto_leve"))
for t, tp in ev:
    if tp == "boom": place(sfx, S["boom"], t, db(-7) * VR)
    elif tp == "whoosh": place(sfx, S["whoosh"], t, db(-12) * VR)
    elif tp == "whoosh_leve": place(sfx, S["whoosh"], t, db(-20) * VR)
    elif tp == "impacto": place(sfx, S["impacto"], t, db(-12) * VR)
    elif tp == "impacto_leve": place(sfx, S["impacto"], t, db(-17) * VR)
    elif tp == "torcida": place(sfx, S["torcida_festa"], t, db(-14) * VR, fade=0.4)
# trilha por atos: auge (cenas 0-3), queda (4-10), fim (11-)
M = H["musica"]
def faixa(p, off=0.0):
    x = load(p); x = x[int(off * SR):]; x = x / rms(x[: int(30 * SR)])
    xf = int(2.5 * SR); base = x.copy()
    while len(x) < N:  # emenda com crossfade de 2,5 s para o loop não estalar
        r = np.linspace(0, 1, xf)[:, None]; x = np.concatenate([x[:-xf], x[-xf:] * (1 - r) + base[:xf] * r, base[xf:]])
    return x[:N]
if "atos" in H:
    A = H["atos"]; atos = [(a[0], A[i + 1][0] if i + 1 < len(A) else len(T), M[a[1]], a[2]) for i, a in enumerate(A)]
else:
    atos = [(0, 4, M["auge"], 20.0), (4, 11, M["queda"], 0.0), (11, len(T), M["fim"], 20.0)]
music = np.zeros((N, 2)); cross = int(1.2 * SR)
for a, b, p, off in atos:
    s0 = int(ini_c[a] * SR); s1 = int((ini_c[b - 1] + T[b - 1]["dur"]) * SR) if b <= len(T) else N
    env = np.zeros(N); env[s0:s1] = 1; env = np.convolve(env, np.ones(cross) / cross, mode="same")
    src = faixa(p, off); seg = np.zeros((N, 2)); seg[s0:] = src[: N - s0]
    music += seg * env[:, None]
e = np.convolve(np.abs(voz).mean(1), np.ones(int(0.25 * SR)) / int(0.25 * SR), mode="same")
duck = 1 - (1 - db(-10)) * np.clip(e / (np.percentile(e[e > 1e-4], 40) + 1e-9), 0, 1)
music = music * VR * db(-5) * duck[:, None]
music[: int(0.4 * SR)] *= np.linspace(0, 1, int(0.4 * SR))[:, None]; music[-int(2 * SR):] *= np.linspace(1, 0, int(2 * SR))[:, None]
mix = voz + music + sfx; mix = np.tanh(mix * 1.2) / np.tanh(1.2)
os.makedirs(f"public/{vid}", exist_ok=True); os.makedirs(f"videos/{vid}/render", exist_ok=True)
tmp = f"videos/{vid}/render/mix_bruto.wav"
w = wave.open(tmp, "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix * 0.7, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
med = subprocess.run(["ffmpeg", "-hide_banner", "-i", tmp, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
j = json.loads(med[med.rindex("{"): med.rindex("}") + 1])
af = f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", af, "-ar", str(SR), f"public/{vid}/mix.wav"], check=True)
print("mix ->", f"public/{vid}/mix.wav", "| total", round(total, 2), "s | eventos", len(ev))
