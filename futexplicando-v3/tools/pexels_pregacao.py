"""Baixa fotos do Pexels (CDN, por ID) e registra no manifesto public/pregacao/imagens.json.
Uso: python3 tools/pexels_pregacao.py   (lista FOTOS abaixo: nome, id, título, slug, foco, parallax)"""
import json, os, urllib.request
from concurrent.futures import ThreadPoolExecutor
FOTOS = [
 # ATO 2
 ("a2_tenda", 10473956, "Men in Tent on Desert", "men-in-tent-on-desert", [0.5, 0.5], False),
 ("a2_tenda_noite", 4405241, "White Tent on Brown Sand during Night Time", "white-tent-on-brown-sand-during-night-time", [0.5, 0.68], False),
 ("a2_tendas", 18717294, "Tents and Rock", "tents-and-rock", [0.5, 0.72], False),
 ("a2_pai", 20734840, "Portrait of Embracing Father and Son", "portrait-of-embracing-father-and-son", [0.5, 0.45], False),
 ("a2_tecido", 2928381, "Close-Up Photo of Assorted Textiles", "close-up-photo-of-assorted-textiles", [0.5, 0.5], False),
 ("a2_tecido2", 28390199, "Pattern of a Colorful Carpet", "pattern-of-a-colorful-carpet", [0.5, 0.5], False),
 ("a2_campo", 34503692, "Shepherd Overseeing Flock in Open Field", "shepherd-overseeing-flock-in-open-field", [0.5, 0.55], True),
 ("a2_duna", 12739112, "Bedouin Walking in Desert", "bedouin-walking-in-desert", [0.5, 0.55], False),
 ("a2_poco", 10553511, "Bucket Lowered on Rope into Well", "bucket-lowered-on-rope-into-well", [0.5, 0.5], False),
 ("a2_poco2", 1661306, "Well Outside House", "well-outside-house", [0.45, 0.6], False),
 ("a2_caravana", 29107898, "Sunset Camel Caravan in Merzouga Desert", "sunset-camel-caravan-in-merzouga-desert", [0.35, 0.6], False),
 ("a2_camelos", 28902520, "Camel Caravan Crossing Desert at Sunset", "camel-caravan-crossing-desert-at-sunset", [0.5, 0.5], False),
 ("a2_caravana2", 12378901, "A Man Pulling Camels in the Desert", "a-man-pulling-camels-in-the-desert", [0.5, 0.65], False),
 ("a2_moedas", 15954089, "Ancient Denar Coins", "ancient-denar-coins", [0.5, 0.5], False),
 ("a2_amarrado", 10981111, "Person's Hands Tied in a Rope", "person-s-hands-tied-in-a-rope", [0.5, 0.5], False),
 # ATO 3
 ("a3_colunas", 631339, "Ancient Egyptian Ruins", "ancient-egyptian-ruins", [0.5, 0.5], False),
 ("a3_colunas2", 18934711, "Ornamented Columns in Karnak Temple in Egypt", "ornamented-columns-in-karnak-temple-in-egypt", [0.5, 0.5], False),
 ("a3_galeria", 18934594, "Columns in Ancient Temple in Egypt", "columns-in-ancient-temple-in-egypt", [0.5, 0.6], False),
 ("a3_palacio", 18934607, "Illuminated Luxor Temple in Egypt", "illuminated-luxor-temple-in-egypt", [0.5, 0.6], False),
 ("a3_porta", 6342772, "Padlock and Chain on an Old Wooden Gate", "padlock-and-chain-on-an-old-wooden-gate", [0.5, 0.5], False),
 ("a3_correntes", 114108, "Brown Chains", "brown-chains", [0.5, 0.5], False),
 ("a3_corrente", 147635, "Black Chain", "black-chain", [0.5, 0.45], False),
 ("a3_corrente2", 17615319, "Close-up of a Thick Chain Lying on the Floor", "close-up-of-a-thick-chain-lying-on-the-floor", [0.5, 0.5], False),
 ("a3_cela", 38253321, "Sunlight Through Prison Cell Window Bars", "sunlight-through-prison-cell-window-bars", [0.5, 0.5], False),
 ("a3_cela2", 36223950, "Barred Window of a Historic Prison Cell", "barred-window-of-a-historic-prison-cell", [0.5, 0.4], False),
 # ATO 4
 ("a4_farao", 35549800, "Golden Mask of Pharaoh Tutankhamun on Display", "golden-mask-of-pharaoh-tutankhamun-on-display", [0.5, 0.38], False),
 ("a4_colunas", 5427504, "Low Angle View of Columns in the Great Hypostyle Hall in Egypt", "low-angle-view-of-columns-in-the-great-hypostyle-hall-in-egypt", [0.5, 0.5], False),
 ("a4_trigo", 1600139, "Close-Up Photo of Wheat", "close-up-photo-of-wheat", [0.5, 0.5], False),
 ("a4_trigo2", 30580374, "Golden Wheat Field at Sunset", "golden-wheat-field-at-sunset", [0.5, 0.5], False),
 ("a4_seca", 14924252, "Cracks on Water Starved Soil", "cracks-on-water-starved-soil", [0.5, 0.55], False),
 ("a4_seca2", 4068167, "Cracked Dry Land", "cracked-dry-land", [0.5, 0.5], False),
 ("a4_anel", 15967464, "Golden Jewelry on Black Background", "golden-jewelry-on-black-background", [0.55, 0.5], False),
 # ATO 5
 ("a5_estrada", 33770621, "Scenic View of Rural Road at Sunrise", "scenic-view-of-rural-road-at-sunrise", [0.5, 0.5], False),
 ("a5_estrada2", 27973055, "A Long Empty Road with Mountains in the Distance", "a-long-empty-road-with-mountains-in-the-distance", [0.5, 0.5], False),
 ("a5_estrada3", 3654867, "Photo of an Empty Road during Dawn", "photo-of-an-empty-road-during-dawn", [0.5, 0.55], False),
 ("a5_janela", 6598909, "A Back View of a Woman Standing Near the Window while Opening Curtains", "a-back-view-of-a-woman-standing-near-the-window-while-opening-curtains", [0.5, 0.5], False),
 ("a5_mao_janela", 4062826, "Persons Hand Near Window", "persons-hand-near-window", [0.5, 0.5], False),
 ("a5_familia", 9220876, "A Couple Having Dinner with their Kids", "a-couple-having-dinner-with-their-kids", [0.5, 0.5], False),
 ("a5_familia2", 5778898, "Family Having a Christmas Dinner Together", "family-having-a-christmas-dinner-together", [0.5, 0.5], False),
 ("a5_monte", 18015265, "Man Standing with Arms Stretched on Mountains Peak", "man-standing-with-arms-stretched-on-mountains-peak", [0.5, 0.6], False),
 ("a5_vale", 746386, "Silhouette of Person Standing in Front of Mountains during Golden Hour", "silhouette-photography-of-person-standing-on-green-grass-in-front-of-mountains-during-golden-hour-746386", [0.6, 0.5], False),
 ("a5_sol", 2410769, "Man Standing Near Sea of Clouds", "man-standing-near-sea-of-clouds", [0.5, 0.45], False),
 ("a5_cortina", 6944019, "A Man Peeking Through the Curtain", "a-man-peeking-through-the-curtain", [0.5, 0.45], False),
 # ATO 6
 ("a6_quarto", 18820283, "Sunlight Streaming into a Dark Room through a Lone Window", "sunlight-streaming-into-a-dark-room-through-a-lone-window", [0.5, 0.5], False),
 ("a6_mao_luz", 32113366, "Silhouette of a Hand Reaching for Sunlight Through Window", "silhouette-of-a-hand-reaching-for-sunlight-through-window", [0.5, 0.42], False),
 ("a6_adorando", 13899663, "Silhouette of a Man Worshiping", "silhouette-of-a-man-worshiping", [0.45, 0.5], False),
 ("a6_mao_janela", 16398476, "Person Stretching Hand in Window to Sun", "person-stretching-hand-in-window-to-sun", [0.5, 0.5], False),
 ("a6_igreja", 9614109, "Dark Cathedral Interior and Light from the Windows", "dark-cathedral-interior-and-light-from-the-windows", [0.5, 0.5], False),
 ("a6_rosacea", 7520345, "Sunrays Through a Window", "sunrays-through-a-window", [0.45, 0.5], False),
 ("a6_igreja2", 10610246, "Light through Windows in Darkness in Orthodox Church", "light-through-windows-in-darkness-in-orthodox-church", [0.5, 0.5], False),
 ("a6_horizonte", 4618595, "A Silhouette of a Man on a Mountain Peak during the Golden Hour", "a-silhouette-of-a-man-on-a-mountain-peak-during-the-golden-hour", [0.4, 0.5], False),
]
B = "public/pregacao"
M = json.load(open(f"{B}/imagens.json", encoding="utf-8"))
def baixa(f):
    nome, i = f[0], f[1]; out = f"{B}/img/{nome}.jpg"
    if not os.path.exists(out):
        u = f"https://images.pexels.com/photos/{i}/pexels-photo-{i}.jpeg?auto=compress&cs=tinysrgb&w=2600"
        open(out, "wb").write(urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"}), timeout=60).read())
    return nome
with ThreadPoolExecutor(8) as ex: print(list(ex.map(baixa, FOTOS)))
for nome, i, tit, slug, foco, par in FOTOS:
    e = {"arquivo": f"img/{nome}.jpg", "foco": foco, "fonte": "Pexels", "titulo": tit, "autor": M.get(nome, {}).get("autor", ""),
         "link": f"https://www.pexels.com/photo/{slug}-{i}/" if not slug.endswith(str(i)) else f"https://www.pexels.com/photo/{slug}/", "licenca": "Licença Pexels"}
    if par: e["parallax"] = True
    M[nome] = e
json.dump(M, open(f"{B}/imagens.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
