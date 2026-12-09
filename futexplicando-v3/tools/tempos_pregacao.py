"""Sincroniza a legenda de um ato com uma narração (a guia ou a sua gravação).
Roda o Whisper (faster_whisper) na narração, alinha as palavras reconhecidas com o TEXTO do ato
(tolera palavras trocadas/omitidas) e grava TEMPOS no arquivo do ato.
Uso: python3 tools/tempos_pregacao.py src/pregacao/Ato1.tsx narracao.wav [modelo=medium]
A narração deve começar em FALA_INICIO do ato (é assim que ela entra na timeline do CapCut)."""
import difflib, re, subprocess, sys
arq, wav = sys.argv[1], sys.argv[2]
modelo = sys.argv[3] if len(sys.argv) > 3 else "medium"
src = open(arq, encoding="utf-8").read()
texto = re.search(r"export const TEXTO = `([^`]*)`", src).group(1)
toks = [w.replace("*", "") for w in texto.split()]
limpa = lambda w: re.sub(r"[^\wÀ-ú]", "", w).lower()
from faster_whisper import WhisperModel
m = WhisperModel(modelo, device="cpu", compute_type="int8")
import numpy as np
aud = np.frombuffer(subprocess.run(["ffmpeg", "-v", "quiet", "-i", wav, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], capture_output=True).stdout, np.int16).astype(np.float32) / 32768
segs, _ = m.transcribe(aud, language="pt", word_timestamps=True, initial_prompt=" ".join(toks[:60]))
ws = [(w.word.strip(), w.start, w.end) for s in segs for w in s.words]
# silêncios reais: uma palavra que o Whisper adiantou para dentro de uma pausa vai para o fim dela
r = subprocess.run(["ffmpeg", "-i", wav, "-af", "silencedetect=noise=-38dB:d=0.12", "-f", "null", "-"], capture_output=True, text=True).stderr
sil = list(zip(map(float, re.findall(r"silence_start: ([\d.]+)", r)), map(float, re.findall(r"silence_end: ([\d.]+)", r))))
def ajusta(t):
    for a, b in sil:
        if a - 0.02 <= t < b - 0.03: return b - 0.03
    return t
A = [limpa(w) for w in toks]; B = [limpa(w[0]) for w in ws]
tempos = [None] * len(toks)
for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, A, B, autojunk=False).get_opcodes():
    if op in ("equal", "replace"):
        for k in range(min(i2 - i1, j2 - j1)): tempos[i1 + k] = ajusta(ws[j1 + k][1])
# interpola o que ficou sem par
idx = [i for i, t in enumerate(tempos) if t is not None]
for i in range(len(tempos)):
    if tempos[i] is None:
        a = max([j for j in idx if j < i], default=None); b = min([j for j in idx if j > i], default=None)
        if a is None: tempos[i] = max(0, tempos[b] - 0.4 * (b - i))
        elif b is None: tempos[i] = tempos[a] + 0.4 * (i - a)
        else: tempos[i] = tempos[a] + (tempos[b] - tempos[a]) * (i - a) / (b - a)
# a 1ª palavra começa quando a voz começa (o Whisper às vezes a atrasa)
inicio_voz = sil[0][1] if sil and sil[0][0] < 0.05 else 0.0
tempos[0] = min(tempos[0], inicio_voz)
for i in range(1, len(tempos)): tempos[i] = max(tempos[i], tempos[i - 1] + 0.05)
novo = "export const TEMPOS: number[] = [" + ", ".join(f"{t:.2f}" for t in tempos) + "];"
src = re.sub(r"export const TEMPOS: number\[\] = \[[^\]]*\];", novo, src)
open(arq, "w", encoding="utf-8").write(src)
print(f"ok: {len(idx)}/{len(toks)} palavras casadas; fala termina em {ws[-1][2]:.2f}s")
