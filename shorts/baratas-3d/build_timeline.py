"""Gera out/timeline.json (tempos de cada palavra, cortes e eventos de som) a partir da narração de ../baratas."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
os.environ.setdefault("NARR", os.path.join(HERE, "..", "baratas", "out", "narr"))
sys.path.insert(0, os.path.join(HERE, "..", "baratas"))
import plan as PL
P = PL.load()
S, E = P["S"], P["E"]


def wt(line, frag, nth=0):
    k = 0
    for w in P["words"]:
        if w["line"] == line and w["w"].lower().startswith(frag):
            if k == nth:
                return round(w["t"], 3)
            k += 1
    return S[line]


W = dict(
    cab=wt("hook", "cabeça"), cont=wt("hook", "continuou"), sem=wt("hook", "semana"), sabe=wt("hook", "sabe"), sede=wt("hook", "sede"),
    t300=wt("dinos", "trezentos"), dino=wt("dinos", "dinossauros"), mor=wt("dinos", "morrer"),
    fur=wt("cabeca", "furinhos"), opc=wt("cabeca", "opcional"), t40=wt("folego", "quarenta"), mes=wt("folego", "mês"), comer=wt("folego", "comer"),
    vale=wt("comida", "vale"), cola=wt("comida", "cola"), sabao=wt("comida", "sabão"), papel=wt("comida", "papel"), cabelo=wt("comida", "cabelo"), pele=wt("comida", "pele"),
    tres=wt("fresta", "três"), ach=wt("fresta", "achatando"), t900=wt("fresta", "novecentas"), mach=wt("fresta", "machucar"),
    t50=wt("corre", "cinquenta"), tam=wt("corre", "tamanho", 1), t300k=wt("corre", "trezentos"),
    bomba=wt("bomba", "bomba"), t10=wt("bomba", "dez"), exp=wt("bomba", "explosão"), mito=wt("bomba", "mito"),
    t4m=wt("especies", "quatro"), t30=wt("especies", "trinta"),
    sobe=wt("tipos", "sobe"), ralo=wt("tipos", "ralo"), fr=wt("tipos", "francesinha"), gel=wt("tipos", "geladeira"),
    voa=wt("voa", "voa"), cal=wt("voa", "calor"), esc=wt("voa", "escolhe"), cara=wt("voa", "cara"),
    carona=wt("carona", "carona"), caixa=wt("carona", "caixa"), sacola=wt("carona", "sacola"), eletro=wt("carona", "eletrodoméstico"),
    caps=wt("ovos", "cápsula"), t40o=wt("ovos", "quarenta"), festa=wt("ovos", "festa"),
    dia=wt("dia", "dia"), cabe=wt("dia", "cabe"), res=wt("veneno", "resistentes"), ger=wt("veneno", "geração"),
    tampa=wt("cta", "tampa"), com=wt("cta", "comenta"),
)
SHOTS = [("hook", 0.0, 0), ("semana", W["sem"] - 0.05, 0), ("sede", W["sabe"], 1), ("marca", S["marca"], 1), ("t300", S["dinos"], 0),
         ("dino", W["dino"] - 0.05, 0), ("esp", S["cabeca"], 0), ("min40", S["folego"], 0), ("mes", W["mes"] - 0.1, 1), ("comida", S["comida"], 0),
         ("fresta", S["fresta"], 0), ("peso", W["t900"] - 0.1, 1), ("corre", S["corre"], 0), ("kmh", W["tam"] - 0.1, 1), ("rad", S["bomba"], 0),
         ("frita", W["exp"] - 0.05, 1), ("especies", S["especies"], 0), ("esgoto", S["tipos"], 0), ("franc", W["fr"] - 0.05, 1), ("voa", S["voa"], 0),
         ("carona", S["carona"], 0), ("ovos", S["ovos"], 0), ("dia", S["dia"], 0), ("veneno", S["veneno"], 0), ("cta", S["cta"], 1)]
lines = json.load(open(os.path.join(HERE, "..", "baratas", "narracao.json")))
out = dict(DUR=P["DUR"], NFRAMES=P["NFRAMES"], S=S, E=E, W=W, shots=[dict(id=a, t0=round(b, 3), flash=c) for a, b, c in SHOTS],
           words=P["words"], texts={l["id"]: l["text"] for l in lines},
           audio=[dict(file=os.path.relpath(l["file"], HERE), start=l["start"]) for l in P["lines"]],
           sfx=dict(booms=[S["marca"], W["mor"], W["t900"] + 0.35, W["exp"]], hits=[W["cab"], W["cara"], W["cabe"]], dings=[W["sede"], W["festa"]],
                    steps=[[0.2, 1.6], [S["marca"], 1.2], [S["corre"], 3.5]], squash=W["ach"], sizzle=W["exp"] + 0.1, buzz=[S["voa"], W["cara"]],
                    spray=S["veneno"] + 0.1, cta=S["cta"]))
os.makedirs(os.path.join(HERE, "out"), exist_ok=True)
json.dump(out, open(os.path.join(HERE, "out", "timeline.json"), "w"), ensure_ascii=False, indent=1)
print("timeline ok", P["DUR"], "s", len(SHOTS), "cortes")
