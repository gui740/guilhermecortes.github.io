"""Trilha (pad atmosférico + piano) e efeitos de cada ato de "Deus não desistiu de você".
Lê TEXTO, TEMPOS, FALA_INICIO, TITULO_DUR e PLANOS direto do arquivo do ato, para os efeitos
caírem nas palavras certas. A narração NÃO entra: ela vai em faixa separada no CapCut.
Uso: python3 tools/trilha_pregacao.py <n_ato> [narracao_guia.wav]
Saída: public/pregacao/ato<n>_trilha.wav  (e, com a guia, videos/pregacao_jose/ato<n>_previa_audio.wav)"""
import re, sys, subprocess, numpy as np
from scipy.signal import fftconvolve, butter, sosfilt

SR = 48000
ATO = int(sys.argv[1])
src = open(f"src/pregacao/Ato{ATO}.tsx", encoding="utf-8").read()
TEXTO = re.search(r"export const TEXTO = `([^`]*)`", src).group(1)
TEMPOS = [float(x) for x in re.search(r"export const TEMPOS: number\[\] = \[([^\]]*)\]", src).group(1).split(",") if x.strip()]
FALA_INICIO = float(re.search(r"export const FALA_INICIO = ([\d.]+)", src).group(1))
TITULO_DUR = float(m.group(1)) if (m := re.search(r"export const TITULO_DUR = ([\d.]+)", src)) else 0.0
toks = [w.replace("*", "") for w in TEXTO.split()]
assert len(toks) == len(TEMPOS), "rode tools/tempos_pregacao.py antes"
limpa = lambda w: re.sub(r"[^\wÀ-ú]", "", w).lower()
FALA = [(w, FALA_INICIO + t) for w, t in zip(toks, TEMPOS)]
FIM_FALA = FALA[-1][1] + 0.6
def Q(trecho, n=0):
    if trecho == "fim": return FIM_FALA
    alvo = [limpa(x) for x in trecho.split()]; achou = 0
    for i in range(len(FALA) - len(alvo) + 1):
        if all(limpa(FALA[i + k][0]) == a for k, a in enumerate(alvo)):
            if achou == n: return FALA[i][1]
            achou += 1
    raise SystemExit(f"trecho não achado: {trecho}")

rng = np.random.default_rng(ATO)
nota = lambda n: 440 * 2 ** ((n - 69) / 12)
NOMES = {"C": 0, "C#": 1, "Db": 1, "D": 2, "Eb": 3, "E": 4, "F": 5, "F#": 6, "G": 7, "Ab": 8, "A": 9, "Bb": 10, "B": 11}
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

def fosforo(f, t0):
    n = int(0.5 * SR); t = np.arange(n) / SR
    risco = bp(rng.standard_normal(n), 1800, 7000) * np.exp(-t / 0.06) * 0.9
    chama = lp(rng.standard_normal(n), 900) * np.clip(t / 0.08, 0, 1) * np.exp(-np.maximum(t - 0.08, 0) / 0.25) * 0.6
    f.pos(risco + chama, t0, 1.0)
    for k in range(10):
        m = int(0.004 * SR); f.pos(rng.standard_normal(m) * np.exp(-np.arange(m) / (SR * 0.001)), t0 + 0.08 + rng.random() * 1.2, 0.12)
def relogio(f, a, b, vol=0.25):
    t = a
    while t < b:
        n = int(0.03 * SR); s = bp(rng.standard_normal(n), 2500, 6000) * np.exp(-np.arange(n) / (SR * 0.004))
        f.pos(s, t, vol); t += 0.5
def bip(f, t0, vol=0.08):
    n = int(0.16 * SR); t = np.arange(n) / SR
    f.pos(np.sin(2 * np.pi * 1000 * t) * np.clip(t / 0.005, 0, 1) * np.clip((0.16 - t) / 0.02, 0, 1), t0, vol)
def whoosh(f, t0, vol=0.3, dur=0.6):
    f.ruido(t0 - dur * 0.7, t0 + dur * 0.3, 300, 2500, [(0, 0), (0.7, 1), (1, 0)], vol)
def coracao(f, t0, vol=0.5):
    f.sub(t0, vol, 70, 40, 0.18); f.sub(t0 + 0.22, vol * 0.7, 70, 40, 0.15)

# ======================= ATO 1 =======================
if ATO == 1:
    T_TIT = FIM_FALA + 0.5; DUR = T_TIT + TITULO_DUR
    mus = Faixa(DUR); fx = Faixa(DUR)
    fosforo(fx, 0.35)
    fx.ruido(0.3, DUR, 200, 700, [(0, 0), (0.05, 0.05), (0.9, 0.05), (1, 0)], 0.6)  # vento/ar do quarto
    a = 0.6
    pad_plano = [  # (início, fim, acorde, vol)
        (a, Q("Deus desistiu"), "D1 A1 D2 A2", 0.5),
        (Q("Deus desistiu") - 0.2, Q("Talvez", 1), "Bb0 F1 D2 F2 C3", 0.55),
        (Q("Talvez", 1) - 0.2, Q("Se é isso"), "G0 D1 Bb1 D2 A2", 0.6),
        (Q("Se é isso") - 0.2, Q("Porque hoje"), "F1 C2 F2 A2 E3", 0.55),
        (Q("Porque hoje") - 0.2, Q("E no final"), "D1 A1 D2 F2 A2", 0.6),
        (Q("E no final") - 0.2, T_TIT, "Bb0 F1 Bb1 D2 F2", 0.55),
        (T_TIT - 0.05, DUR, "D1 A1 D2 F#2 A2 E3", 0.75),
    ]
    for ini, fim, ac, v in pad_plano: mus.pad(ini, fim, ac, v)
    mus.pad(a, Q("Se é isso"), "Eb3", 0.06, 3.0, 2.0, 1200)  # segunda menor: tensão por baixo
    # piano esparso
    notas = [("D4", 2.4), ("A3", 5.2), ("F4", Q("Deus desistiu") + 0.6), ("E4", Q("Você orou")), ("D4", Q("chorou")), ("A3", Q("nada mudou") + 0.3),
             ("C4", Q("Talvez", 1) + 0.3), ("D4", Q("Se é isso") + 0.2), ("F4", Q("fica comigo")), ("A4", Q("fica comigo") + 1.0),
             ("D4", Q("Porque hoje")), ("E4", Q("que tinha")), ("F4", Q("para achar")), ("D4", Q("E no final"))]
    for n_, t0 in notas: mus.piano(t0, n_, 0.16)
    for t0, ac in [(T_TIT + 0.5, "D3 A3 D4 F#4"), (T_TIT + 1.3, "A4"), (T_TIT + 1.9, "F#4"), (T_TIT + 2.6, "D4")]: mus.piano(t0, ac, 0.2, 3.5)
    # cortes rápidos: pulso + whoosh + flash
    for tr in ["Ou talvez", "tudo certo", "mesmo assim", "a sua vida"]:
        whoosh(fx, Q(tr), 0.22); coracao(fx, Q(tr), 0.45)
    fx.sub(Q("desabou"), 0.7, 55, 28, 1.2)
    relogio(fx, Q("esperou") - 0.3, Q("chorou"), 0.18)
    bip(fx, Q("tudo certo") + 0.15); bip(fx, Q("tudo certo") + 1.0)
    whoosh(fx, Q("Se é isso"), 0.15, 1.0)
    # subida para o título + impacto suave
    fx.ruido(T_TIT - 2.2, T_TIT, 300, 6000, [(0, 0), (0.85, 0.35), (1, 0.6)], 0.35)
    fx.sub(T_TIT + 0.05, 0.8, 65, 30, 1.6)
    fx.ruido(T_TIT, T_TIT + 3.5, 5000, 9000, [(0, 0.25), (0.2, 0.12), (1, 0)], 0.25)  # brilho
    mus.x = reverb(mus.x, 0.45); fx.x = reverb(fx.x, 0.2)
    m = mus.x / (np.max(np.abs(mus.x)) + 1e-9)
    ganho = np.interp(mus.tt, [0, 0.6, 3, Q("Se é isso"), Q("fica comigo"), T_TIT - 0.2, T_TIT + 0.3, DUR - 1.2, DUR], [0, 0.4, 0.5, 0.55, 0.5, 0.5, 0.8, 0.8, 0])
    trilha = m * ganho + fx.x * 0.8
else:
    raise SystemExit("ato ainda não definido")

def salvar(x, caminho, lufs):
    x = x / max(1.0, np.max(np.abs(x)) / 0.97)
    st = np.stack([x, x], 1).astype(np.float32)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-af", f"loudnorm=I={lufs}:TP=-2:LRA=11", "-ar", str(SR), caminho], input=st.tobytes())
salvar(trilha, f"public/pregacao/ato{ATO}_trilha.wav", -20)
print("ok trilha", DUR)
if len(sys.argv) > 2:  # prévia com a narração-guia (com ducking), só para revisão
    voz = ler(sys.argv[2]); N = len(trilha); v = np.zeros(N); i = int(FALA_INICIO * SR); v[i:i + len(voz)] = voz[: N - i]
    v = v / (np.max(np.abs(v)) + 1e-9) * 0.9
    env = np.convolve(np.abs(v), np.ones(2400) / 2400, mode="same"); duck = 1 - 0.45 * np.clip(env / (env.max() * 0.25), 0, 1)
    duck = np.convolve(duck, np.ones(4800) / 4800, mode="same")
    tr = ler(f"public/pregacao/ato{ATO}_trilha.wav")[:N]; tr = np.pad(tr, (0, N - len(tr)))
    salvar(v + tr * duck * 1.1, f"videos/pregacao_jose/ato{ATO}_previa_audio.wav", -14)
    print("ok prévia com guia")
