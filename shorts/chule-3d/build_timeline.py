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
    queijo0=wt("hook", "queijo"), dentro=wt("hook", "dentro"), tenis0=wt("hook", "tênis"),
    duz=wt("glandulas", "duzentas"), gland=wt("glandulas", "glândulas"), copo=wt("glandulas", "copo"),
    cheiro=wt("suor", "cheiro"), fede=wt("suor", "fede"), come=wt("suor", "come"),
    fechado=wt("resort", "fechado"), quente=wt("resort", "quente"), umido=wt("resort", "úmido"), festa=wt("resort", "festa"),
    pele=wt("come", "pele"), iso=wt("come", "isovalérico"), qv=wt("come", "queijo"), metano=wt("come", "metanotiol"), enx=wt("come", "enxofre"),
    limb=wt("queijo", "limburger"), mosq=wt("queijo", "mosquito"), dois=wt("queijo", "dois"),
    chule=wt("porque", "chulé"),
    hiper=wt("suam", "hiperidrose"), estresse=wt("suam", "estresse"), adol=wt("suam", "adolescente"), horm=wt("suam", "hormônios"),
    mesmo=wt("tenis", "mesmo"), secar=wt("tenis", "secar"), colonia=wt("tenis", "colônia"), cresce=wt("tenis", "cresce"), meia=wt("tenis", "meia"), abafa=wt("tenis", "abafa"),
    fungo=wt("fungo", "fungo"), atleta=wt("fungo", "atleta"),
    lava=wt("dica", "lava"), seca=wt("dica", "seca"), dedos=wt("dica", "dedos"), troca=wt("dica", "troca"), reveza=wt("dica", "reveza"), talco=wt("dica", "talco"), anti=wt("dica", "antitranspirante"),
    voce=wt("cta", "você"), chule2=wt("cta", "chulé"), comenta=wt("cta", "comenta"),
)
SHOTS = [("hook", 0.0, 0), ("marca", S["marca"], 1), ("glandulas", S["glandulas"], 0), ("copo", W["copo"] - 0.6, 1), ("suor", S["suor"], 0),
         ("resort", S["resort"], 0), ("come", S["come"], 0), ("molec", W["iso"] - 0.4, 1), ("queijo", S["queijo"], 0), ("mosq", W["mosq"] - 0.4, 1),
         ("porque", S["porque"], 0), ("hiper", S["suam"], 0), ("estresse", W["estresse"] - 0.1, 1), ("horm", W["adol"] - 0.1, 1),
         ("tenis", S["tenis"], 0), ("meia", W["meia"] - 0.1, 1), ("fungo", S["fungo"], 0), ("dica", S["dica"], 0), ("cta", S["cta"], 1)]
lines = json.load(open(os.path.join(HERE, "narracao.json")))
out = dict(DUR=P["DUR"], NFRAMES=P["NFRAMES"], S=S, E=E, W=W, shots=[dict(id=a, t0=round(b, 3), flash=c) for a, b, c in SHOTS],
           words=P["words"], texts={l["id"]: l["text"] for l in lines},
           audio=[dict(file=os.path.relpath(l["file"], HERE), start=l["start"]) for l in P["lines"]],
           sfx=dict(booms=[S["marca"], W["enx"]], hits=[W["queijo0"], W["fede"], W["atleta"]], dings=[W["copo"], W["festa"], W["seca"], W["troca"], W["reveza"], W["talco"]],
                    gas=[W["dentro"], W["metano"], W["abafa"]], buzz=[W["mosq"] - 0.4, W["chule"] - 0.3], drip=[W["duz"], W["copo"] - 0.5, W["hiper"]],
                    chomp=[S["come"] + 0.3, W["pele"]], pop=[W["colonia"], W["cresce"], W["fungo"], W["fungo"] + 0.3],
                    wash=W["lava"] - 0.1, powder=W["talco"], party=S["resort"], heart=W["estresse"]))
os.makedirs(os.path.join(HERE, "out"), exist_ok=True)
json.dump(out, open(os.path.join(HERE, "out", "timeline.json"), "w"), ensure_ascii=False, indent=1)
print("timeline ok", P["DUR"], "s", len(SHOTS), "cortes")
