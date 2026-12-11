"""Imagens do Short "Se alguém te mandou esse vídeo...": baixa do Pexels (CDN, por ID) ou reaproveita
as da pregação, recorta em 9:16 (1350x2400) no ponto de foco e grava public/compartilhe/imagens.json.
Uso (dentro de futexplicando-v3): python3 tools/imagens_compartilhe.py"""
import json, os, shutil, urllib.request
from PIL import Image
B = "public/compartilhe"
# nome, id Pexels, título, foco [x, y] (fração da foto)
FOTOS = [
 ("c2_casal", 19158787, "Silhouette of Couple Sitting and Looking at Sunset", [0.57, 0.5]),
 ("c2_casal2", 3980728, "Silhouette of Couple Sitting on Seashore during Sunset", [0.62, 0.5]),
 ("c2_maos", 20183377, "Couple Holding Hands at Sunset", [0.5, 0.45]),
 ("c2_mae", 20131369, "Silhouette of Woman with Child in Field", [0.45, 0.5]),
 ("c2_mae2", 4570634, "Silhouette of a Mother and Child", [0.5, 0.5]),
 ("c3_chuva", 29134967, "Dark Rainy Window with Raindrops Silhouette", [0.5, 0.5]),
 ("c3_janela", 9549116, "Man Sitting by the Window", [0.5, 0.5]),
 ("c3_estrada", 3654867, "Photo of an Empty Road during Dawn", [0.5, 0.5]),
 ("c3_sozinho", 6756360, "Silhouette of a Person Sitting Alone in a Dark Room", [0.5, 0.5]),
 ("c4_sol", 1198507, "Sunrise over a Field", [0.74, 0.5]),
 ("c4_campo", 30580374, "Golden Wheat Field at Sunset", [0.5, 0.5]),
 ("c4_maos", 6343599, "Crop couple touching hands of each other", [0.52, 0.5]),
 ("c4_nuvens", 2410769, "Man Standing Near Sea of Clouds", [0.5, 0.5]),
 ("c4_adorando", 13899663, "Silhouette of a Man Worshiping", [0.45, 0.5]),
 # --- "Não tenha medo" (m*) ---
 ("m2_rosto", 10090774, "A Sad Man Covering his Face with his Hands", [0.62, 0.5]),
 ("m2_hospital", 6129493, "People Holding their Hands", [0.55, 0.55]),
 ("m2_corredor", 5203594, "A Corridor of a Hospital", [0.5, 0.5]),
 ("m2_rua", 19295553, "Man Walking on a Street at Night", [0.5, 0.5]),
 ("m3_biblia", 34923397, "Open Bible on Desk Illuminated by Lamp Light", [0.55, 0.55]),
 ("m3_biblia2", 8275631, "Person Holding an Open Bible in the Dark", [0.5, 0.5]),
 ("m4_ceu_escuro", 28746732, "Dramatic Sun Rays Behind Dark Clouds", [0.5, 0.5]),
 ("m4_ceu_luz", 31788102, "Dramatic Sunset Through Dark Storm Clouds", [0.5, 0.5]),
 ("m4_raios", 31788105, "Dramatic Sky with Sun Rays Breaking Through Clouds", [0.5, 0.5]),
 ("m5_mao_luz", 32113366, "Silhouette of a Hand Reaching for Sunlight Through Window", [0.5, 0.45]),
 # --- "3 sinais de que Deus está te preparando" (s*) ---
 ("s1_campo", 34503692, "Shepherd Overseeing Flock in Open Field", [0.42, 0.5]),
 ("s1_duna", 12739112, "Bedouin Walking in Desert", [0.5, 0.5]),
 ("s2_porta", 6342772, "Padlock and Chain on an Old Wooden Gate", [0.5, 0.5]),
 ("s2_estrada", 33770621, "Scenic View of Rural Road at Sunrise", [0.5, 0.5]),
 ("s3_tenda", 4405241, "White Tent on Brown Sand during Night Time", [0.5, 0.5]),
 ("s4_caverna", 14701967, "Person at the Exit of a Dark Cave", [0.5, 0.5]),
 ("s4_caverna2", 6053102, "Person Standing at a Cave Opening", [0.5, 0.5]),
 ("s4_monte", 11588968, "Man on a Mountain at Sunrise", [0.4, 0.5]),
 ("s4_bracos", 18015265, "Man Standing with Arms Stretched on Mountain Peak", [0.5, 0.5]),
]
PREG = json.load(open("public/pregacao/imagens.json", encoding="utf-8"))
porid = {v["link"].rstrip("/").rsplit("-", 1)[-1]: k for k, v in PREG.items() if v.get("fonte") == "Pexels"}
W, H = 1350, 2400
M = {}
for nome, i, tit, foco in FOTOS:
    raw = f"{B}/img/{nome}.jpg"
    if not os.path.exists(raw):
        if str(i) in porid: shutil.copy(f"public/pregacao/{PREG[porid[str(i)]]['arquivo']}", raw)
        else:
            u = f"https://images.pexels.com/photos/{i}/pexels-photo-{i}.jpeg?auto=compress&cs=tinysrgb&w=2400"
            open(raw, "wb").write(urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"}), timeout=60).read())
    im = Image.open(raw).convert("RGB"); r = W / H
    cw, ch = (int(im.height * r), im.height) if im.width / im.height > r else (im.width, int(im.width / r))
    x0 = int(min(max(foco[0] * im.width - cw / 2, 0), im.width - cw)); y0 = int(min(max(foco[1] * im.height - ch / 2, 0), im.height - ch))
    im.crop((x0, y0, x0 + cw, y0 + ch)).resize((W, H), Image.LANCZOS).save(f"{B}/proc/{nome}.jpg", quality=88)
    M[nome] = {"arquivo": f"proc/{nome}.jpg", "titulo": tit, "fonte": "Pexels", "link": f"https://www.pexels.com/photo/{i}/", "licenca": "Licença Pexels (uso livre, sem atribuição obrigatória)"}
json.dump(M, open(f"{B}/imagens.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(len(M), "imagens")
