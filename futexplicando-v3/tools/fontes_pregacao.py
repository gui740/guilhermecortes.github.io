"""Gera videos/pregacao_jose/FONTES_ATO<n>.md com a origem de cada imagem usada no ato.
Uso: python3 tools/fontes_pregacao.py <n>"""
import json, re, sys
n = sys.argv[1]
src = open(f"src/pregacao/Ato{n}.tsx", encoding="utf-8").read()
usadas = []
for m in re.finditer(r'img: "([^"]+)"', src):
    if m.group(1) not in usadas: usadas.append(m.group(1))
usadas += [m.group(1) for m in re.finditer(r'img="([^"]+)"', src) if m.group(1) not in usadas]
M = json.load(open("public/pregacao/imagens.json", encoding="utf-8"))
L = [f"# Fontes das imagens — Ato {n}", "", "| # | Imagem | Autor | Fonte / licença | Link |", "|---|---|---|---|---|"]
for i, k in enumerate(usadas, 1):
    d = M[k]
    L.append(f"| {i} | {d['titulo']} (`{k}`) | {d.get('autor') or '—'} | {d['fonte']} · {d['licenca']} | {d['link']} |")
L += ["", "Licença Pexels: uso gratuito, inclusive comercial, sem atribuição obrigatória (https://www.pexels.com/license/).",
      "Obras marcadas CC BY-SA: crédito ao fotógrafo indicado na descrição do vídeo.",
      "Cenas em código (vela, feixes, silhuetas, títulos) e trilha/efeitos: criados para este vídeo."]
open(f"videos/pregacao_jose/FONTES_ATO{n}.md", "w", encoding="utf-8").write("\n".join(L) + "\n")
print("\n".join(L))
