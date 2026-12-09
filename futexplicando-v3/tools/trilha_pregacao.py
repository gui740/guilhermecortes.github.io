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
CAUDA = float(m.group(1)) if (m := re.search(r"export const CAUDA = ([\d.]+)", src)) else 0.0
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


def corrente(f, t0, n=6, vol=0.22, dur=0.9):
    """elos de corrente batendo: parciais metálicos inarmônicos em sequência irregular"""
    t = t0
    for k in range(n):
        m = int(0.35 * SR); tt = np.arange(m) / SR; s = np.zeros(m)
        for fr in (1870, 2730, 3910, 5230):
            fr *= 1 + (rng.random() - 0.5) * 0.12
            s += np.sin(2 * np.pi * fr * tt) * np.exp(-tt * (18 + rng.random() * 14))
        s += bp(rng.standard_normal(m), 2000, 8000) * np.exp(-tt * 60) * 0.6
        f.pos(s, t, vol * (0.6 + 0.4 * rng.random())); t += dur / n * (0.5 + rng.random())
def porta(f, t0, vol=0.9):
    """porta pesada batendo: baque grave + madeira + trinco"""
    f.sub(t0, vol, 85, 38, 0.35)
    n = int(0.5 * SR); tt = np.arange(n) / SR
    f.pos(lp(rng.standard_normal(n), 900) * np.exp(-tt / 0.07), t0, vol * 0.9)
    f.pos(bp(rng.standard_normal(n), 1500, 5000) * np.exp(-tt / 0.02), t0 + 0.004, vol * 0.4)
    corrente(f, t0 + 0.12, 3, 0.12, 0.4)
def vento(f, a, b, vol=0.3, f0=250, f1=900):
    pts = [(0, 0)] + [(k / 8, 0.55 + 0.45 * np.sin(k * 1.7 + ATO)) for k in range(1, 8)] + [(1, 0)]
    f.ruido(a, b, f0, f1, pts, vol)
def multidao(f, a, b, vol=0.3):
    x = ler("biblioteca/sfx/torcida_amb.wav"); n = int((b - a) * SR)
    x = np.tile(x, int(np.ceil(n / len(x))) + 1)[:n]; x = lp(x, 900, 4)
    e = np.clip(np.minimum(np.arange(n) / (SR * 1.2), (n - np.arange(n)) / (SR * 1.5)), 0, 1)
    f.pos(x / (np.max(np.abs(x)) + 1e-9) * e, a, vol)
def soluco(f, t0, vol=0.12):
    """respiração entrecortada de choro, bem sutil"""
    for k, d in enumerate((0.0, 0.32, 0.55, 1.4)):
        n = int(0.22 * SR); tt = np.arange(n) / SR
        f.pos(bp(rng.standard_normal(n), 700, 3000) * np.sin(np.pi * tt / 0.22) ** 2, t0 + d, vol * (1 if k < 3 else 0.7))
def sinos(f, a, b, vol=0.05):
    """sininhos de camelo tilintando ao passo da caravana"""
    t = a
    while t < b:
        m = int(0.6 * SR); tt = np.arange(m) / SR
        fr = 2400 * (1 + (rng.random() - 0.5) * 0.08)
        s = (np.sin(2 * np.pi * fr * tt) + 0.5 * np.sin(2 * np.pi * fr * 2.76 * tt)) * np.exp(-tt * 9)
        f.pos(s, t, vol); t += 0.45 + rng.random() * 0.25
def moedas(f, t0, vol=0.12):
    for k in range(9):
        m = int(0.3 * SR); tt = np.arange(m) / SR; fr = 4200 + rng.random() * 2500
        f.pos(np.sin(2 * np.pi * fr * tt) * np.exp(-tt * 30), t0 + k * 0.06 + rng.random() * 0.05, vol)
def gota(f, a, b, passo=1.3, vol=0.08):
    t = a
    while t < b:
        m = int(0.12 * SR); tt = np.arange(m) / SR
        f.pos(np.sin(2 * np.pi * (1400 - 600 * tt / 0.12) * tt) * np.exp(-tt * 45), t, vol); t += passo * (0.8 + 0.4 * rng.random())
def tambor(f, t0, vol=0.5):
    f.sub(t0, vol, 120, 60, 0.22); n = int(0.1 * SR)
    f.pos(lp(rng.standard_normal(n), 400) * np.exp(-np.arange(n) / (SR * 0.02)), t0, vol * 0.4)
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
elif ATO == 2:  # O SONHO — piano suave e quente que fica tenso
    DUR = FIM_FALA + CAUDA; mus = Faixa(DUR); fx = Faixa(DUR)
    T_IRM = Q("Os irmãos"); T_CAR = Q("viram uma caravana")
    vento(fx, 0, DUR, 0.18, 200, 600)
    claro = [(0, "F1 C2 F2 A2 E3"), (Q("Ganhou do pai"), "C2 G2 C3 E3"), (Q("E Deus deu"), "A1 E2 A2 C3 E3"), (Q("Num deles"), "F1 C2 A2 C3 G3"), (Q("José era jovem"), "G1 D2 G2 B2 D3")]
    for k, (a, ac) in enumerate(claro):
        b = claro[k + 1][0] if k + 1 < len(claro) else T_IRM
        mus.pad(max(0, a - 0.2), b, ac, 0.5, 1.2 if k else 2.5, 1.8, 2200)
    arpejo(mus, 0.8, Q("Num deles"), "F4 A4 C5 E5 C5 A4", 0.42, 0.11)
    arpejo(mus, Q("Num deles"), T_IRM - 0.3, "A4 C5 E5 G5 E5 C5", 0.36, 0.12)
    brilho(fx, Q("Num deles") + 0.4, 0.22, 5.0)
    tenso = [(T_IRM, "D1 A1 D2 F2 A2"), (Q("Um dia"), "Bb0 F1 Bb1 D2 F2"), (Q("Eles o viram"), "G0 D1 G1 Bb1 D2 Eb2"), (Q("Depois"), "D1 A1 D2 F2 A2"), (T_CAR, "Bb0 F1 D2 F2 A2"), (Q("Imagina"), "G0 D1 G1 Bb1 D2"), (Q("Ontem ele"), "F1 C2 F2 A2"), (Q("Hoje era"), "D1 A1 D2 F2 Ab2")]
    for k, (a, ac) in enumerate(tenso):
        b = tenso[k + 1][0] if k + 1 < len(tenso) else DUR
        mus.pad(a - 0.2, b, ac, 0.6, 1.0, 1.8, 1500)
    for t0 in np.arange(T_IRM, Q("Imagina"), 1.0): mus.sub(t0, 0.18, 55, 40, 0.25)  # pulso grave
    whoosh(fx, T_IRM, 0.2, 0.9); coracao(fx, Q("Arrancaram"), 0.55); fx.sub(Q("poço vazio"), 0.75, 55, 26, 1.4)
    sinos(fx, T_CAR, Q("Imagina") + 9, 0.035); moedas(fx, Q("vinte moedas"), 0.14)
    vento(fx, Q("olhando pra trás"), DUR, 0.35, 300, 1200)
    for n_, t0 in [("D4", Q("Imagina")), ("F4", Q("olhando pra trás") + 0.4), ("E4", Q("Ontem ele")), ("D4", Q("Hoje era")), ("A3", Q("Se alguém") + 0.3), ("D3", FIM_FALA)]: mus.piano(t0, n_, 0.15, 4.5)
    fx.sub(Q("Hoje era"), 0.6, 55, 30, 1.2)
    trilha = finaliza(mus, fx, [(0, 0), (0.8, 0.45), (T_IRM, 0.5), (Q("Imagina"), 0.55), (DUR - 1.5, 0.5), (DUR, 0)])
elif ATO == 3:  # O FUNDO DO POÇO — grave e escuro, abre esperança no fim
    DUR = FIM_FALA + CAUDA; mus = Faixa(DUR); fx = Faixa(DUR)
    T_MAS = Q("Mas o céu")
    pl = [(0, "C1 G1 C2 Eb2 G2"), (Q("José trabalhou"), "Ab0 Eb1 Ab1 C2 Eb2"), (Q("Potifar entregou"), "F1 C2 F2 Ab2 C3"), (Q("Mas a mulher"), "G0 D1 G1 B1 D2"), (Q("Uma acusação"), "C1 G1 C2 Eb2 Gb2"),
          (Q("Mesmo na prisão"), "Ab0 Eb1 Ab1 C2 Eb2"), (Q("O copeiro saiu"), "F0 C1 F1 Ab1 C2"), (Q("Um dia"), "C1 G1 C2 Eb2 G2"), (Q("Do lado"), "Ab0 Eb1 Ab1 C2"), (T_MAS, "Ab1 Eb2 Ab2 C3 Eb3"), (Q("Deus estava preparando"), "Eb1 Bb1 Eb2 G2 Bb2 F3")]
    for k, (a, ac) in enumerate(pl):
        b = pl[k + 1][0] if k + 1 < len(pl) else DUR
        mus.pad(max(0, a - 0.2), b, ac, 0.55 if a < T_MAS else 0.7, 2.0 if k == 0 else 1.2, 2.0, 1300 if a < T_MAS else 2600)
    for n_, t0 in [("C4", 1.2), ("G3", 4.0), ("Eb4", Q("José trabalhou")), ("D4", Q("o Senhor")), ("C4", Q("Potifar entregou")), ("G3", Q("José disse")), ("Eb4", Q("Ele foi fiel")),
                   ("C4", Q("Talvez você")), ("Bb3", Q("Mesmo na prisão")), ("Ab3", Q("Disse ao copeiro")), ("G3", Q("e esqueceu")), ("C4", Q("Dois anos esquecido"))]:
        mus.piano(t0, n_, 0.15, 4.5)
    arpejo(mus, T_MAS, DUR - 1, "Eb4 G4 Bb4 Eb5 Bb4 G4", 0.4, 0.12)
    multidao(fx, 0.2, Q("um oficial") + 1, 0.14)  # mercado
    vento(fx, 0, DUR, 0.12, 180, 500)
    whoosh(fx, Q("Uma acusação"), 0.2); porta(fx, Q("José foi jogado") + 0.9, 0.95)
    corrente(fx, Q("por um crime"), 7, 0.2, 1.4); corrente(fx, Q("Pensa nisso") + 0.3, 5, 0.14, 1.2)
    gota(fx, Q("Mesmo na prisão"), Q("Do lado"), 1.6, 0.06)
    fx.sub(Q("e esqueceu"), 0.55, 50, 28, 1.3)
    for k, t0 in enumerate(np.linspace(Q("Um dia"), Q("Dois anos esquecido"), 14)):  # riscos na parede
        n = int(0.09 * SR); fx.pos(bp(rng.standard_normal(n), 2500, 7000) * np.exp(-np.arange(n) / (SR * 0.03)), t0, 0.12)
    subida(fx, T_MAS + 0.2, 2.0, 0.25); brilho(fx, T_MAS + 0.2, 0.18, 4); fx.sub(Q("Deus estava preparando"), 0.5, 60, 32, 1.4)
    trilha = finaliza(mus, fx, [(0, 0), (1.0, 0.45), (T_MAS, 0.45), (T_MAS + 1.5, 0.75), (DUR - 1.5, 0.75), (DUR, 0)])
elif ATO == 4:  # O DIA EM QUE DEUS DECIDIU — cresce até explodir no abraço
    DUR = FIM_FALA + CAUDA; mus = Faixa(DUR); fx = Faixa(DUR)
    T_VER = Q("Vocês planejaram"); T_ABR = Q("e abraçou"); T_DIA = Q("Foi num dia")
    pl = [(0, "E1 B1 E2 G2 B2"), (Q("E de repente"), "C1 G1 C2 E2 G2"), (Q("Naquele mesmo"), "A0 E1 A1 C2 E2"), (Q("José explicou"), "F1 C2 F2 A2 C3"), (Q("e sete anos de fome"), "D1 A1 D2 F2 A2"),
          (Q("Colocou o anel"), "C1 G1 C2 E2 G2 D3"), (Q("Treze anos"), "A0 E1 A1 C#2 E2"), (T_DIA, "D1 A1 D2 F#2 A2 E3"), (Q("Veio a fome"), "B0 F#1 B1 D2 F#2"), (Q("Os irmãos"), "G0 D1 G1 B1 D2"),
          (Q("Mas ele chorou"), "E1 B1 E2 G2 B2"), (T_ABR, "C1 G1 C2 E2 G2 B2 E3"), (T_VER, "F1 C2 F2 A2 C3 G3"), (T_VER + 3.5, "C1 G1 C2 E2 G2 D3")]
    for k, (a, ac) in enumerate(pl):
        b = pl[k + 1][0] if k + 1 < len(pl) else DUR
        v = 0.75 if a >= T_ABR else (0.65 if Q("Treze anos") <= a < Q("Veio a fome") else 0.55)
        mus.pad(max(0, a - 0.2), b, ac, v, 1.0 if k else 2.0, 2.0, 2600 if v > 0.6 else 1600)
    gota(fx, 0.5, Q("E de repente"), 0.75, 0.05)  # relógio da noite
    whoosh(fx, Q("teve dois sonhos"), 0.2, 1.0)
    fx.sub(Q("E de repente"), 0.4, 70, 40, 0.5)
    porta(fx, Q("Naquele mesmo") + 0.4, 0.6); brilho(fx, Q("Naquele mesmo") + 0.5, 0.22, 3.5)
    for t0 in np.arange(Q("Naquele mesmo"), Q("José explicou"), 0.5): tambor(fx, t0, 0.18)
    fx.sub(Q("e sete anos de fome"), 0.6, 55, 28, 1.2); brilho(fx, Q("Colocou o anel") + 0.1, 0.25, 2.5)
    multidao(fx, Q("Treze anos") - 0.3, Q("Não foi") + 2.5, 0.3)
    for k, t0 in enumerate(np.arange(Q("governador"), T_DIA, 0.5)): tambor(fx, t0, 0.2 + 0.25 * k / 20)
    subida(fx, T_DIA, 2.6, 0.4); fx.sub(T_DIA, 0.95, 70, 28, 1.8); brilho(fx, T_DIA, 0.25, 3.5)
    vento(fx, Q("Veio a fome"), Q("Os irmãos") + 1, 0.3, 250, 800)
    for t0 in np.arange(Q("Os irmãos"), Q("Mas ele chorou"), 1.0): mus.sub(t0, 0.2, 55, 40, 0.25)
    soluco(fx, Q("Mas ele chorou") + 0.5, 0.1)
    for n_, t0 in [("E4", Q("Mas ele chorou")), ("G4", Q("Mas ele chorou") + 0.8), ("B4", Q("se revelou")), ("A4", Q("se revelou") + 0.8)]: mus.piano(t0, n_, 0.16, 4)
    subida(fx, T_ABR + 1.4, 2.0, 0.4); fx.sub(T_ABR + 1.45, 1.0, 70, 26, 2.2); brilho(fx, T_ABR + 1.45, 0.3, 4.5)
    for t0, ac in [(T_ABR + 1.45, "C3 G3 C4 E4"), (T_ABR + 2.3, "G4"), (T_ABR + 3.0, "E4")]: mus.piano(t0, ac, 0.2, 4)
    arpejo(mus, T_VER, DUR - 1.0, "C4 E4 G4 C5 G4 E4", 0.5, 0.11, 3.0)
    trilha = finaliza(mus, fx, [(0, 0), (1.0, 0.45), (Q("Treze anos"), 0.55), (T_DIA, 0.8), (Q("Veio a fome"), 0.45), (T_ABR, 0.55), (T_ABR + 1.5, 0.9), (T_VER, 0.65), (DUR - 1.5, 0.65), (DUR, 0)])
elif ATO == 5:  # DEUS NÃO DESISTIU DE VOCÊ — piano inspirador
    DUR = FIM_FALA + CAUDA; mus = Faixa(DUR); fx = Faixa(DUR)
    T_FIM = FIM_FALA + 0.3
    prog = ["C1 G1 C2 E2 G2", "G0 D1 G1 B1 D2", "A0 E1 A1 C2 E2", "F0 C1 F1 A1 C2"]
    arps = ["C4 G4 E5 G4", "B3 G4 D5 G4", "A3 E4 C5 E4", "A3 F4 C5 F4"]
    t = 0.0; k = 0; passo = 2.4
    while t < DUR - 1:
        mus.pad(max(0, t - 0.15), t + passo, prog[k % 4], 0.5 if t < Q("Primeira") else 0.6, 0.8 if t else 2.0, 1.5, 2400)
        arpejo(mus, t + 0.05, t + passo - 0.05, arps[k % 4], passo / 8 if t > Q("Primeira") else passo / 4, 0.1, 1.8)
        t += passo; k += 1
    for tr in ["Primeira", "Segunda", "Terceira"]:
        fx.sub(Q(tr), 0.7, 65, 30, 1.3); brilho(fx, Q(tr), 0.22, 3); subida(fx, Q(tr), 1.4, 0.22)
    brilho(fx, Q("Sabemos que"), 0.16, 4)
    for t0 in np.arange(Q("Ele não desistiu"), T_FIM, 0.5): tambor(fx, t0, 0.15)
    subida(fx, T_FIM, 2.0, 0.35); fx.sub(T_FIM + 0.05, 0.85, 65, 28, 1.6); brilho(fx, T_FIM, 0.25, 3.5)
    trilha = finaliza(mus, fx, [(0, 0), (1.0, 0.45), (Q("Primeira"), 0.5), (Q("Sabemos que"), 0.45), (Q("Então"), 0.55), (T_FIM, 0.85), (DUR - 1.2, 0.85), (DUR, 0)])
elif ATO == 6:  # ORAÇÃO E CHAMADO — pad suave, piano lento
    DUR = FIM_FALA + CAUDA; mus = Faixa(DUR); fx = Faixa(DUR)
    T_FIN = Q("escreve nos")
    pl = ["D1 A1 D2 F#2 A2", "G0 D1 G1 B1 D2", "B0 F#1 B1 D2 F#2", "A0 E1 A1 C#2 E2"]
    t = 0.0; k = 0
    while t < DUR - 1:
        mus.pad(max(0, t - 0.3), t + 4.0, pl[k % 4], 0.5, 2.5 if t == 0 else 1.8, 2.5, 1800)
        for j, n_ in enumerate(["F#4 A4", "D4", "A3", "E4"][k % 4].split()):
            mus.piano(t + 0.6 + j * 1.6, n_, 0.12, 5)
        t += 4.0; k += 1
    brilho(fx, 0.5, 0.12, 6); fx.sub(Q("amém"), 0.4, 60, 34, 1.4); brilho(fx, Q("amém"), 0.18, 4)
    subida(fx, T_FIN + 2.2, 2.0, 0.22); fx.sub(T_FIN + 2.3, 0.6, 65, 30, 1.5); brilho(fx, T_FIN + 2.3, 0.22, 4)
    trilha = finaliza(mus, fx, [(0, 0), (2.0, 0.45), (Q("amém"), 0.5), (T_FIN, 0.6), (DUR - 2.5, 0.65), (DUR, 0)], 0.5)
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
