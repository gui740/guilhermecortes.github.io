"""Gera out/timeline.json (palavras, cortes, eventos de som) a partir da narração em out/narr."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
os.environ.setdefault("NARR", os.path.join(HERE, "out", "narr"))
sys.path.insert(0, HERE)
import plan as PL
P = PL.load()
S, E = P["S"], P["E"]


def wt(line, frag, nth=0):
    k = 0
    for w in P["words"]:
        if w["line"] == line and w["w"].lower().strip(".,?!:…").startswith(frag):
            if k == nth:
                return round(w["t"], 3)
            k += 1
    raise SystemExit(f"palavra não achada: {line}/{frag}")


W = dict(
    bafo=wt("hook", "bafo"), lit=wt("hook", "literalmente"), ovo0=wt("hook", "ovo"), saindo=wt("hook", "saindo"),
    bilh=wt("boca", "bilhões"), t700=wt("boca", "setecentas"),
    faxi=wt("dia", "faxineira"), lava=wt("dia", "lava"), afoga=wt("dia", "afoga"), anti=wt("dia", "antibacteriano"),
    dorme=wt("noite", "dorme"), desl=wt("noite", "desliga"),
    seca=wt("festa", "seca"), festa=wt("festa", "festa"),
    fundo=wt("lingua", "fundo"), pel=wt("lingua", "pelinhos"), carp=wt("lingua", "carpete"),
    resto=wt("comem", "resto"), celula=wt("comem", "célula"), propria=wt("comem", "própria"),
    gera=wt("gas", "gera"), enx=wt("gas", "enxofre"),
    sulf=wt("ovo", "sulfeto"), ovop=wt("ovo", "ovo"), pum=wt("ovo", "pum"),
    metil=wt("repolho", "metilmercaptana"), repo=wt("repolho", "repolho"), parente=wt("repolho", "parente"), cozinha=wt("repolho", "cozinha"),
    aberta=wt("ronco", "aberta"), ronca=wt("ronco", "ronca"), seca2=wt("ronco", "seca"), turbo=wt("ronco", "turbinado"),
    sente=wt("nariz", "sente"), acost=wt("nariz", "acostuma"), quem=wt("nariz", "quem"), lado=wt("nariz", "lado"),
    escova=wt("solucao", "escova"), agua=wt("solucao", "água"), cafe=wt("solucao", "café"), mast=wt("solucao", "mastigar"),
    disf=wt("enxag", "disfarça"), horas=wt("enxag", "horas"),
    marca2=wt("cta", "marca"), dragao=wt("cta", "dragão"),
)
SHOTS = [("hook", 0.0, 0), ("egg", W["ovo0"] - 0.1, 1), ("marca", S["marca"], 1), ("boca", S["boca"], 0), ("dia", S["dia"], 0),
         ("noite", S["noite"], 0), ("festa", S["festa"], 1), ("lingua", S["lingua"], 0), ("comem", S["comem"], 0), ("gas", S["gas"], 0),
         ("ovo", S["ovo"], 1), ("repolho", S["repolho"], 0), ("botijao", W["parente"] - 0.05, 1), ("ronco", S["ronco"], 0),
         ("nariz", S["nariz"], 0), ("lado", W["quem"] - 0.05, 1), ("solucao", S["solucao"], 0), ("enxag", S["enxag"], 0), ("cta", S["cta"], 1)]
lines = json.load(open(os.path.join(HERE, "narracao.json")))
out = dict(DUR=P["DUR"], NFRAMES=P["NFRAMES"], S=S, E=E, W=W, shots=[dict(id=a, t0=round(b, 3), flash=c) for a, b, c in SHOTS],
           words=P["words"], texts={l["id"]: l["text"] for l in lines},
           audio=[dict(file=os.path.relpath(l["file"], HERE), start=l["start"]) for l in P["lines"]],
           sfx=dict(booms=[S["marca"], W["enx"], W["turbo"]], hits=[W["pum"], W["lado"] + 0.3, W["dragao"]], dings=[W["anti"], W["festa"], W["mast"]],
                    gas=[W["saindo"], W["gera"] + 0.3, W["ovop"], W["repo"], W["dragao"] - 0.1], snore=[S["noite"] + 0.3, S["ronco"], S["ronco"] + 2.2],
                    wave=W["lava"] - 0.3, drip=S["noite"] + 0.2, brush=W["escova"], gulp=W["agua"], crunch=W["cafe"] + 0.4,
                    sparkle=W["disf"], chomp=[W["resto"], W["celula"], W["propria"]], party=S["festa"]))
os.makedirs(os.path.join(HERE, "out"), exist_ok=True)
json.dump(out, open(os.path.join(HERE, "out", "timeline.json"), "w"), ensure_ascii=False, indent=1)
print("timeline ok", P["DUR"], "s", len(SHOTS), "cortes")
