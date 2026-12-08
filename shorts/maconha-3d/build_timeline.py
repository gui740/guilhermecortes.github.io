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
    thc0=wt("hook", "thc"), cerebro0=wt("hook", "cérebro"), fingindo=wt("hook", "fingindo"), fabrica=wt("hook", "fabrica"),
    anandamida=wt("anand", "anandamida"), felicidade=wt("anand", "felicidade"), sanscrito=wt("anand", "sânscrito"), thc1=wt("anand", "thc"), encaixa=wt("anand", "encaixa"), receptores=wt("anand", "receptores"),
    sai=wt("chave", "sai"), thc2=wt("chave", "thc"), horas=wt("chave", "horas"),
    dopamina=wt("dopa", "dopamina"), sensacao=wt("dopa", "sensação"),
    hipocampo=wt("memoria", "hipocampo"), memoria=wt("memoria", "memória"), esquece=wt("memoria", "esquece"), meio=wt("memoria", "meio"), frase=wt("memoria", "frase"),
    cerebelo=wt("cereb", "cerebelo"), equilibrio=wt("cereb", "equilíbrio"), dirigir=wt("cereb", "dirigir"), pessima=wt("cereb", "péssima"),
    cinco=wt("tempo", "cinco"), meia=wt("tempo", "meia"),
    larica=wt("larica", "larica"), ratos=wt("larica", "ratos"), olfato=wt("larica", "olfato"), avesso=wt("larica", "avesso"), neuronios=wt("larica", "neurônios"), cheio=wt("larica", "cheio"),
    amigdala=wt("amig", "amígdala"), ansiedade=wt("amig", "ansiedade"), paranoia=wt("amig", "paranoia"),
    serio=wt("jovem", "sério"), vinte=wt("jovem", "vinte"), anos=wt("jovem", "anos"), dezoito=wt("jovem", "dezoito"), dep1=wt("jovem", "dependência"),
    tres=wt("vicio", "três"), dep2=wt("vicio", "dependência"), maconha=wt("vicio", "maconha"), cinco2=wt("vicio", "cinco"), psicose=wt("vicio", "psicose"),
    sabia=wt("cta", "sabia"), propria=wt("cta", "própria"), maconha3=wt("cta", "maconha"), comenta=wt("cta", "comenta"),
)
SHOTS = [("hook", 0.0, 0), ("marca", S["marca"], 1), ("anand", S["anand"], 0), ("recep", W["thc1"] - 0.15, 1), ("chave", S["chave"], 0),
         ("dopa", S["dopa"], 0), ("memoria", S["memoria"], 0), ("cereb", S["cereb"], 0), ("carro", W["dirigir"] - 0.1, 1), ("tempo", S["tempo"], 0),
         ("larica", S["larica"], 0), ("placa", W["avesso"] - 0.35, 1), ("amig", S["amig"], 0), ("jovem", S["jovem"], 1), ("vicio", S["vicio"], 0), ("psicose", W["maconha"] - 0.12, 1), ("cta", S["cta"], 1)]
lines = json.load(open(os.path.join(HERE, "narracao.json")))
out = dict(DUR=P["DUR"], NFRAMES=P["NFRAMES"], S=S, E=E, W=W, shots=[dict(id=a, t0=round(b, 3), flash=c) for a, b, c in SHOTS],
           words=P["words"], texts={l["id"]: l["text"] for l in lines},
           audio=[dict(file=os.path.relpath(l["file"], HERE), start=l["start"]) for l in P["lines"]],
           sfx=dict(booms=[S["marca"], W["psicose"]], hits=[W["dirigir"], W["paranoia"], W["dezoito"], W["cinco2"]],
                    dings=[W["felicidade"], W["encaixa"], W["horas"], W["vinte"], W["comenta"]],
                    whooshIn=[W["thc0"], W["fingindo"]], chomp=[W["sai"]], pops=[W["dopamina"], W["dopamina"] + 0.25, W["dopamina"] + 0.5],
                    sparkle=[W["sensacao"], W["felicidade"] + 0.2], glitch=[W["esquece"], W["frase"]], horn=W["dirigir"] + 0.3, skid=W["pessima"],
                    tick=[S["tempo"], S["larica"]], sniff=[W["olfato"] - 0.2], flip=W["avesso"], heart=W["amigdala"],
                    hammer=[S["jovem"] + 0.3, S["jovem"] + 1.5, S["jovem"] + 2.7], tres=[W["tres"]], riser=W["maconha"] - 1.0))
os.makedirs(os.path.join(HERE, "out"), exist_ok=True)
json.dump(out, open(os.path.join(HERE, "out", "timeline.json"), "w"), ensure_ascii=False, indent=1)
print("timeline ok", P["DUR"], "s", len(SHOTS), "cortes")
