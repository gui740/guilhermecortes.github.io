"""Baixa pinturas do Wikimedia Commons (miniatura de até 2000 px, com pausa por causa do limite de taxa)
e registra no manifesto. Uso: python3 tools/commons_pregacao.py"""
import json, os, time, urllib.request, urllib.parse
UA = {"User-Agent": "PalavraVideo/1.0 (video project)"}
OBRAS = [  # nome, url original, largura, curid, título, autor, licença, foco
 ("a2_tissot_sonho", "https://upload.wikimedia.org/wikipedia/commons/d/dd/Tissot_Joseph_Reveals_His_Dream_to_His_Brethren.jpg", 3000, 8862801, "Joseph Reveals His Dream to His Brethren (c. 1896–1902)", "James Tissot", "domínio público", [0.5, 0.4]),
 ("a2_jaco", "https://upload.wikimedia.org/wikipedia/commons/7/79/Yusuf_%28Joseph%29_with_his_father_Ya%27qub_%28Jacob%29_and_eleven_brothers%2C_Qajar%2C_Iran%2C_circa_1830-1850.jpg", 2880, 114157469, "José com o pai Jacó e os onze irmãos (Irã, c. 1830–1850)", "anônimo (pintura qajar)", "domínio público", [0.5, 0.42]),
 ("a2_velazquez", "https://upload.wikimedia.org/wikipedia/commons/c/c9/Diego_Vel%C3%A1zquez_065.jpg", 3147, 266344, "A túnica de José (1630)", "Diego Velázquez", "domínio público", [0.45, 0.5]),
 ("a2_colyn", "https://upload.wikimedia.org/wikipedia/commons/7/77/David_Colyn_-_Joseph_Thrown_into_a_Pit_-_Walters_372434.jpg", 1800, 18803929, "Joseph Thrown into a Pit", "David Colyn", "domínio público", [0.5, 0.6]),
 ("a3_reni", "https://upload.wikimedia.org/wikipedia/commons/8/8b/Guido_Reni_%28Italian_-_Joseph_and_Potiphar%27s_Wife_-_Google_Art_Project.jpg", 4300, 22178581, "José e a mulher de Potifar (c. 1630)", "Guido Reni", "domínio público", [0.3, 0.4]),
 ("a3_ivanov", "https://upload.wikimedia.org/wikipedia/commons/3/31/Alexandr_Ivanov_025.jpg", 1741, 9086855, "José interpretando os sonhos na prisão (1827)", "Alexandr Ivanov", "domínio público", [0.5, 0.5]),
 ("a3_zanchi", "https://upload.wikimedia.org/wikipedia/commons/2/27/Antonio_Zanchi_-_J%C3%B3zef_w_wi%C4%99zieniu_t%C5%82umacz%C4%85cy_sny.jpg", 2100, 77874702, "José na prisão interpreta os sonhos", "Antonio Zanchi", "domínio público", [0.5, 0.45]),
 ("a4_tissot_egito", "https://upload.wikimedia.org/wikipedia/commons/c/c4/James_Jacques_Joseph_Tissot_-_Joseph_Dwelleth_in_Egypt_-_Google_Art_Project.jpg", 3493, 22493008, "Joseph Dwelleth in Egypt", "James Tissot", "domínio público", [0.5, 0.5]),
 ("a4_poussin", "https://upload.wikimedia.org/wikipedia/commons/0/0b/Poussin_-_Joseph_Interprets_Pharaoh%27s_Dream%2C_KMSsp691.jpg", 1599, 120640704, "José interpreta o sonho do faraó", "Nicolas Poussin (atribuído)", "domínio público", [0.5, 0.5]),
 ("a4_cornelius_farao", "https://upload.wikimedia.org/wikipedia/commons/6/60/Peter_von_Cornelius_-_Joseph_Interpreting_Pharaoh%27s_Dream_-_WGA05271.jpg", 1201, 15542588, "José interpreta o sonho do faraó (1816–17)", "Peter von Cornelius", "domínio público", [0.5, 0.5]),
 ("a4_almatadema", "https://upload.wikimedia.org/wikipedia/commons/7/7e/Joseph_Overseer_of_Pharaoh%27s_Graneries_1874.jpg", 1251, 47232029, "Joseph, Overseer of Pharaoh's Granaries (1874)", "Lawrence Alma-Tadema", "domínio público", [0.35, 0.4]),
 ("a4_meynier", "https://upload.wikimedia.org/wikipedia/commons/5/55/Joseph_Recognized_by_his_Brothers_MET_DP810313.jpg", 3170, 60848873, "José reconhecido pelos irmãos (estudo)", "Charles Meynier", "CC0 (The Met)", [0.5, 0.5]),
 ("a4_bouchet", "https://upload.wikimedia.org/wikipedia/commons/5/5a/BOUCHET_-_Joseph_reconnu_par_ses_freres%2C_1789.jpg", 2000, 156646267, "Joseph reconnu par ses frères (1789)", "Louis-André-Gabriel Bouchet", "domínio público", [0.6, 0.5]),
 ("a4_cornelius_revela", "https://upload.wikimedia.org/wikipedia/commons/e/ee/Peter_von_Cornelius_-_Joseph_gibt_sich_seinen_Br%C3%BCdern_zu_erkennen_-_Google_Art_Project.jpg", 3543, 13318729, "José se revela aos irmãos (1816–17)", "Peter von Cornelius", "domínio público", [0.5, 0.45]),
 ("a4_cornelius_abraco", "https://upload.wikimedia.org/wikipedia/commons/a/a1/Peter_von_Cornelius_005.jpg", 2024, 149453, "José se revela aos irmãos (detalhe)", "Peter von Cornelius", "domínio público", [0.5, 0.4]),
]
B = "public/pregacao"
M = json.load(open(f"{B}/imagens.json", encoding="utf-8"))
for nome, url, w, curid, tit, autor, lic, foco in OBRAS:
    if not url or "placeholder" in url: continue
    out = f"{B}/img/{nome}.jpg"
    if not os.path.exists(out):
        parte = url.split("/wikipedia/commons/")[1]; arq = parte.split("/")[-1]
        tentativas = ([url] if w <= 1920 else []) + [f"https://upload.wikimedia.org/wikipedia/commons/thumb/{parte}/{lw}px-{arq}" for lw in (1920, 1280, 960) if lw < w]
        for k, alvo in enumerate(tentativas * 3):
            try:
                dados = urllib.request.urlopen(urllib.request.Request(alvo, headers=UA), timeout=90).read(); open(out, "wb").write(dados); print("ok", nome, alvo[-40:], flush=True); break
            except urllib.error.HTTPError as e:
                print("http", e.code, nome, flush=True); time.sleep(4 + 3 * k)
        time.sleep(3)
    M[nome] = {"arquivo": f"img/{nome}.jpg", "foco": foco, "fonte": "Wikimedia Commons", "titulo": tit, "autor": autor,
               "link": f"https://commons.wikimedia.org/w/index.php?curid={curid}", "licenca": lic}
json.dump(M, open(f"{B}/imagens.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
