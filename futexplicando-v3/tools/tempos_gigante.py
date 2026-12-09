"""Escreve TEMPOS (início de cada palavra) no topo de src/palavra/GiganteShort.tsx a partir do Whisper.
Uso: python3 tools/tempos_gigante.py <words.json> [narracao.wav]
Com o wav, uma palavra cujo início caiu dentro de um silêncio real é empurrada para o fim do silêncio
(o Whisper às vezes antecipa a palavra seguinte a uma pausa)."""
import json, re, sys
ARQ = "src/palavra/GiganteShort.tsx"
src = open(ARQ).read()
textos = re.findall(r'texto: "([^"]*)"', src)
toks = [w for t in textos for w in t.split()]
W = json.load(open(sys.argv[1]))
# junta tokens que o Whisper quebrou ("50" + "-20") e separa os que ele juntou não ocorre aqui
ws = []
for w in W:
    if ws and w["w"].startswith("-"): ws[-1]["e"] = w["e"]; continue
    ws.append(dict(w))
# Whisper escreve "para o" onde a fala diz "pro": junta
i = 0; out = []
while i < len(ws):
    if ws[i]["w"].lower() == "para" and i + 1 < len(ws) and ws[i + 1]["w"].lower() in ("o", "a"):
        out.append({"w": "pro", "s": ws[i]["s"], "e": ws[i + 1]["e"]}); i += 2; continue
    out.append(ws[i]); i += 1
if len(sys.argv) > 2:
    import subprocess
    r = subprocess.run(["ffmpeg", "-i", sys.argv[2], "-af", "silencedetect=noise=-38dB:d=0.12", "-f", "null", "-"], capture_output=True, text=True).stderr
    sil = list(zip([float(x) for x in re.findall(r"silence_start: ([\d.]+)", r)], [float(x) for x in re.findall(r"silence_end: ([\d.]+)", r)]))
    for w in out:
        for a, b in sil:
            if a - 0.02 <= w["s"] < b - 0.03: w["s"] = b - 0.03
if len(out) != len(toks):
    for a, b in zip(toks, out): print(a, b["w"], b["s"])
    sys.exit(f"contagem diferente: legenda {len(toks)} x whisper {len(out)}")
tempos = ", ".join(f"{w['s']:.2f}" for w in out)
src = re.sub(r"export const TEMPOS: number\[\] = \[[^\]]*\];", f"export const TEMPOS: number[] = [{tempos}];", src)
open(ARQ, "w").write(src)
print("ok", len(out), "palavras; fim da fala", out[-1]["e"])
