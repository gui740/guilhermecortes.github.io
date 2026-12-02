"""audio.py — synthesised score and paper sound effects for the short (numpy only).

  python3 audio.py cues.json out.wav

Score: light, spacey, 100 bpm, 56 beats (= the 33.6 s loop): felt-soft kick, brushed hat, warm pad, a plucked arp
with a ping-pong echo, a round bass. SFX from the cue list exported by scene.js: one paper flap per gesture, a page
turn at every change of system, a deep boom at Sirius, a dry knock when the Earth falls, half a second of silence
before "SO AQUI DEU CERTO".
"""
import json, sys, wave
import numpy as np

SR = 48000
cues = json.load(open(sys.argv[1]))
T = cues['T']; N = int(round(T * SR))
rng = np.random.default_rng(7)
BPM = 100; BEAT = 60 / BPM

def t_(d): return np.arange(int(d * SR)) / SR
def env(n, a, r, sus=None):
    e = np.ones(n)
    na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na)
    if sus is None:
        e[na:] = np.exp(-np.arange(n - na) / (r * SR))
    return e
def lp(x, fc):  # one-pole low-pass
    a = np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); s = 0.0
    for i, v in enumerate(x): s = (1 - a) * v + a * s; y[i] = s
    return y
def lp_fast(x, fc, passes=2):
    for _ in range(passes):
        x = lp(x, fc)
    return x
def hp(x, fc): return x - lp(x, fc)
def bp(x, lo, hi): return lp(hp(x, lo), hi)
def add(buf, x, t0, gain=1.0, pan=0.0):
    i = int(t0 * SR)
    if i < 0: x = x[-i:]; i = 0
    n = min(len(x), buf.shape[1] - i)
    if n <= 0: return
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    buf[0, i:i + n] += x[:n] * gain * l * 1.414
    buf[1, i:i + n] += x[:n] * gain * r * 1.414
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def conv_reverb(x, dur=2.4, damp=3000, seed=3):
    r = np.random.default_rng(seed); n = int(dur * SR)
    ir = r.standard_normal(n) * np.exp(-np.arange(n) / (SR * dur / 6.5))
    ir = lp(ir, damp); ir /= np.sqrt((ir ** 2).sum())
    L = len(x) + n; F = 1 << (L - 1).bit_length()
    y = np.fft.irfft(np.fft.rfft(x, F) * np.fft.rfft(ir, F), F)[:len(x) + n]
    # wrap the tail onto the start: the loop seam carries the reverb across
    out = y[:len(x)].copy(); out[:n] += y[len(x):len(x) + n]
    return out

# ============================================================================================ score
mus = np.zeros((2, N)); verb_send = np.zeros(N)
CHORDS = [  # (bass root midi, chord tones midi)
    (38, [50, 53, 57, 60, 64]),   # Dm9
    (34, [50, 53, 58, 62, 65]),   # Bbmaj7/add
    (41, [53, 57, 60, 64, 67]),   # Fmaj7
    (36, [48, 55, 57, 62, 64]),   # C6/9
]
bars = int(round(T / (BEAT * 8)))
for k in range(bars):            # 7 chords of 8 beats
    root, tones = CHORDS[k % 4]
    t0 = k * BEAT * 8; d = BEAT * 8 + 1.2
    tt = t_(d)
    pad = np.zeros_like(tt)
    for j, m in enumerate(tones):
        f = hz(m)
        for det in (-0.12, 0.0, 0.13):
            ph = rng.random() * 6.28
            pad += np.sin(2 * np.pi * f * (1 + det / 100) * tt + ph) * 0.6 + np.sin(2 * np.pi * 2 * f * (1 + det / 100) * tt + ph) * 0.12
    e = (np.minimum(1, tt / 1.0) if k else np.ones_like(tt)) * (np.minimum(1, np.maximum(0, (d - tt) / 1.2)) if k < bars - 1 else 1.0)  # first/last chords meet at the loop seam
    pad *= e * (1 + 0.15 * np.sin(2 * np.pi * 0.3 * tt)) * 0.018
    for c, pan in ((0, -0.4), (1, 0.4)):
        mus[c, int(t0 * SR):int(t0 * SR) + len(pad)][:N - int(t0 * SR)] += pad[:max(0, N - int(t0 * SR))] * (1.0 if c == 0 else 0.92)
    verb_send[int(t0 * SR):int(t0 * SR) + len(pad)][:N - int(t0 * SR)] += pad[:max(0, N - int(t0 * SR))] * 0.8
    # bass: round sine, root on 1, fifth-ish pickup
    for b, (off, m, L_) in enumerate([(0, root, 1.3), (2.5, root, 0.5), (4, root, 1.3), (6.5, root + 7, 0.5), (7.25, root, 0.4)]):
        x = t_(L_ + 0.3); s = np.sin(2 * np.pi * hz(m) * x) + 0.25 * np.sin(2 * np.pi * hz(m) * 2 * x)
        s *= env(len(x), 0.012, L_ * 0.6) * 0.16
        add(mus, s, t0 + off * BEAT, 1.0)
    # arp: 8ths through the chord, echoed
    pat = [0, 2, 1, 3, 4, 3, 2, 1]
    for i in range(16):
        m = tones[pat[i % 8]] + 12
        x = t_(0.9); f = hz(m)
        s = (np.sin(2 * np.pi * f * x) + 0.3 * np.sin(2 * np.pi * 2 * f * x) * np.exp(-x * 12)) * env(len(x), 0.004, 0.22)
        s *= 0.05 * (1.0 if i % 2 == 0 else 0.75)
        tt0 = t0 + i * BEAT / 2
        add(mus, s, tt0, 1.0, -0.3 if i % 2 else 0.3)
        add(mus, s, tt0 + BEAT * 0.75, 0.42, 0.7)
        add(mus, s, tt0 + BEAT * 1.5, 0.2, -0.7)
        a = int(tt0 * SR); verb_send[a:a + len(s)][:max(0, N - a)] += s[:max(0, N - a)] * 0.7
# drums: kick each beat (soft), brushed hat on the offbeats, a dry snap on 2 and 4
for b in range(int(round(T / BEAT))):
    tb = b * BEAT
    x = t_(0.45); f = 48 + 70 * np.exp(-x * 30)
    kick = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 7.5) * 0.36
    add(mus, kick, tb, 1.0)
    n = rng.standard_normal(int(0.09 * SR)); hat = hp(n, 6000) * np.exp(-np.arange(len(n)) / (0.022 * SR)) * 0.05
    add(mus, hat, tb + BEAT / 2, 1.0, 0.25)
    if b % 2 == 1:
        n = rng.standard_normal(int(0.2 * SR)); sn = bp(n, 900, 4000) * np.exp(-np.arange(len(n)) / (0.05 * SR)) * 0.12
        add(mus, sn, tb, 1.0, -0.1)
        a = int(tb * SR); verb_send[a:a + len(sn)][:max(0, N - a)] += sn[:max(0, N - a)] * 0.5
verb = conv_reverb(verb_send, 2.6, 2500)
mus[0] += verb * 0.35; mus[1] += np.roll(verb, int(0.013 * SR)) * 0.35

# music gain curve: the silence before "SO AQUI DEU CERTO", a small duck under the boom
g = np.ones(N); tt = np.arange(N) / SR
for c in cues['cues']:
    if c['type'] == 'silence':
        a, b = c['t'], c['t'] + c['dur']
        g *= np.where(tt < a - 0.06, 1, np.where(tt < a, (a - tt) / 0.06, np.where(tt < b, 0, np.minimum(1, (tt - b) / 0.02 + 0.0))))
    if c['type'] == 'boom':
        g *= 1 - 0.5 * np.exp(-np.maximum(0, tt - c['t']) / 0.8) * (tt >= c['t'])
mus *= g

# ============================================================================================ sound effects
sfx = np.zeros((2, N)); sfx_verb = np.zeros(N)
def noise(d): return rng.standard_normal(int(d * SR))
def flap(size=0.5, soft=False):
    d = 0.16 + 0.12 * size; n = noise(d)
    x = bp(n, 300 + 200 * (1 - size), 2200 - 600 * size) * env(len(n), 0.006, 0.035 + 0.03 * size)
    tt = t_(d); th = np.sin(2 * np.pi * (85 + 40 * (1 - size)) * tt) * np.exp(-tt * 28) * (0.6 + size)
    s = x * 1.4 + th * 0.35
    return s * (0.55 if soft else 1.0)
def turn():
    d = 0.6; n = noise(d); tt = t_(d)
    sweep = np.sin(np.pi * tt / d) ** 1.5
    x = bp(n, 600, 5000) * sweep * (0.7 + 0.3 * np.sin(2 * np.pi * 27 * tt)) * 0.7
    x += lp_fast(noise(d), 500) * sweep * 1.2
    return x
def whoosh(d=0.45, soft=False):
    n = noise(d); tt = t_(d); e = np.sin(np.pi * tt / d) ** 2
    return lp_fast(n, 900, 2) * e * (1.4 if not soft else 0.7)
def rip():
    d = 0.42; x = np.zeros(int(d * SR))
    for _ in range(90):
        i = int(rng.random() ** 0.8 * (len(x) - 400)); L_ = rng.integers(60, 380)
        x[i:i + L_] += rng.standard_normal(L_) * np.exp(-np.arange(L_) / 60) * (0.5 + rng.random())
    return bp(x, 700, 6000) * 0.9
def boom():
    d = 2.4; tt = t_(d); f = 30 + 34 * np.exp(-tt * 2.2)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 1.6) * 0.9
    s += lp_fast(noise(d), 120) * np.exp(-tt * 2.5) * 2.5
    s = np.tanh(s * 1.6) * 0.75
    return s
def thud():
    d = 0.3; tt = t_(d); f = 60 + 90 * np.exp(-tt * 40)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 22) * 0.9
    n = noise(d); s += bp(n, 400, 2500) * np.exp(-tt * 70) * 0.6
    return s
def impact():
    d = 1.4; tt = t_(d); f = 40 + 90 * np.exp(-tt * 18)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 4) * 0.8
    s += bp(noise(d), 500, 6000) * np.exp(-tt * 14) * 0.7
    return np.tanh(s * 1.4) * 0.8
def riser(d=0.35):
    tt = t_(d); return bp(noise(d), 1500, 7000) * (tt / d) ** 2 * 0.5
def click(g=1.0):
    d = 0.05; tt = t_(d); return (bp(noise(d), 1500, 7000) * np.exp(-tt * 300) + np.sin(2 * np.pi * 1800 * tt) * np.exp(-tt * 160) * 0.3) * g
def pop():
    d = 0.09; tt = t_(d); f = 380 + 600 * np.exp(-tt * 60)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 45) * 0.5 + bp(noise(d), 1000, 5000) * np.exp(-tt * 120) * 0.4)
def flare():
    d = 0.75; tt = t_(d); e = np.sin(np.pi * np.minimum(1, tt / d)) ** 1.2
    hiss = bp(noise(d), 1200, 6000) * e * 0.5
    crack = np.zeros(len(tt))
    for _ in range(40):
        i = rng.integers(0, len(tt) - 200); crack[i:i + 120] += rng.standard_normal(120) * np.exp(-np.arange(120) / 25)
    return hiss + bp(crack, 800, 5000) * 0.5 * e + lp_fast(noise(d), 300) * e * 1.2
def drop():
    d = 0.5; tt = t_(d); f = 220 * (1 + 0.6 * np.exp(-tt * 9))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 7) * 0.22
def bell(m, d=2.5):
    tt = t_(d); f = hz(m)
    return (np.sin(2 * np.pi * f * tt) + 0.4 * np.sin(2 * np.pi * f * 2.76 * tt) * np.exp(-tt * 3) + 0.2 * np.sin(2 * np.pi * f * 5.4 * tt) * np.exp(-tt * 6)) * np.exp(-tt * 1.4) * 0.12

last_flap = -9
def sendv(x, t0):
    a = int(t0 * SR); n = min(len(x), N - a)
    if n > 0: sfx_verb[a:a + n] += x[:n]
for c in cues['cues']:
    t0, ty = c['t'], c['type']
    if ty in ('flap', 'flapdown'):
        if t0 - last_flap < 0.45: continue
        last_flap = t0
        s = flap(c.get('size', 0.5), soft=ty == 'flapdown')
        add(sfx, s, t0, 0.32, rng.uniform(-0.3, 0.3)); sendv(s * 0.15, t0)
    elif ty == 'turn': add(sfx, turn(), t0, 0.42, -0.2)
    elif ty == 'whoosh': add(sfx, whoosh(0.45, c.get('soft')), t0, 0.3, 0.2)
    elif ty == 'swoosh': add(sfx, whoosh(0.9), t0, 0.25, 0.4)
    elif ty == 'spin': add(sfx, whoosh(0.5) * (0.6 + 0.4 * np.sin(2 * np.pi * 18 * t_(0.5))), t0, 0.3)
    elif ty == 'rip': add(sfx, rip(), t0, 0.45, 0.2)
    elif ty == 'boom': add(sfx, boom(), t0, 0.95)
    elif ty == 'thud': add(sfx, thud(), t0, 0.8)
    elif ty == 'fold': add(sfx, flap(0.8), t0, 0.4)
    elif ty == 'impact': add(sfx, riser(), t0 - 0.35, 0.5); add(sfx, impact(), t0, 0.85)
    elif ty == 'click': add(sfx, click(1.2), t0, 0.6); add(sfx, thud() * 0.4, t0, 0.5)
    elif ty == 'flare': add(sfx, flare(), t0, 0.42, -0.3)
    elif ty == 'drop': add(sfx, drop(), t0, 0.8, 0.3)
    elif ty == 'ticks':
        tt = 0.0; k = 0
        while tt < c['dur']:
            add(sfx, click(0.7), t0 + tt, 0.4, 0.4 if k % 2 else -0.1); k += 1
            tt += max(0.045, 0.32 * (1 - tt / c['dur']) ** 1.6)
    elif ty == 'count':
        k = 0
        while k * 0.09 < c['dur']: add(sfx, click(0.5), t0 + k * 0.09, 0.22, 0.0); k += 1
    elif ty == 'land':
        for m, dl in ((62, 0), (69, 0.07), (74, 0.14), (78, 0.21)): add(sfx, bell(m), t0 + dl, 1.0, (dl - 0.1) * 3)
        sendv(bell(62, 3.0) * 2, t0)
# paper pops for the ransom titles (one small run per word) and the captions
for t0, words in ((3.4, 2), (9.35, 2), (14.75, 1), (20.75, 2), (26.15, 2), (28.3, 4), (30.62, 5), (31.15, 1), (31.5, 2), (32.72, 5)):
    for w in range(words): add(sfx, pop(), t0 + w * 0.16, 0.22, rng.uniform(-0.4, 0.4))
for t0 in (3.95, 6.45, 7.6, 9.85, 12.35, 15.55, 16.7, 18.0, 21.15, 23.2, 24.25):
    add(sfx, pop(), t0, 0.14, 0.0)
sv = conv_reverb(sfx_verb, 2.0, 3500, 5)
sfx[0] += sv * 0.4; sfx[1] += sv * 0.4

# ============================================================================================ mix
mix = mus * 0.9 + sfx * 0.85
# voice-over (narration.py): music ducks ~9 dB under the voice, the effects ~3 dB
if len(sys.argv) > 3:
    with wave.open(sys.argv[3]) as w:
        vo = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64) / 32768
    vo = np.pad(vo, (0, max(0, N - len(vo))))[:N]
    spans = json.load(open(sys.argv[3].replace('.wav', '.json')))
    duck = np.zeros(N)
    for a, b in spans: duck[int(max(0, a - 0.12) * SR):int(min(T, b + 0.25) * SR)] = 1
    k = np.ones(int(0.12 * SR)) / int(0.12 * SR)
    duck = np.convolve(duck, k, 'same')
    gm, gs = 1 - duck * 0.65, 1 - duck * 0.3
    mix = mus * 0.9 * gm + sfx * 0.85 * gs + np.stack([vo, vo]) * 0.95
mix = np.tanh(mix * 1.15) / 1.15
peak = np.abs(mix).max(); mix *= 0.89 / peak
print('peak before norm', round(float(peak), 3), 'rms', round(float(np.sqrt((mix ** 2).mean())), 4))
pcm = (np.clip(mix.T, -1, 1) * 32767).astype(np.int16)
with wave.open(sys.argv[2], 'wb') as w:  # args: cues.json out.wav [narration.wav]
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
