"""Gera historias/palmeiras2.json (documentário longo, 16:9) a partir de videos/palmeiras2/textos.json + roteiro visual abaixo."""
import json
T = json.load(open("videos/palmeiras2/textos.json"))
C2 = json.load(open("public/palmeiras2/f/creditos.json"))
C1 = {}
RECORTES = {"prass15","jesus","abel","deyverson","leila","estevao_che","sosa_gol","carlos","felipao18","breno_gol","dudu_recopa","nobre","kleina","nobre16","felipao12","cuca","galiotte","leila22","estevao25","endrick_cm","abel_paok","jesus15"}
def F(n, kb=(1.04, 1.14), foco=None, brilho=None, rx=None, ralt=None, pan=None, sem_recorte=False):
    c = {"tipo": "foto", "src": f"palmeiras2/f/{n}.jpg", "kb": list(kb), "credito": C2.get(n) or C1.get(n)}
    if n in RECORTES and not sem_recorte and rx is not None:
        c["recorte"] = f"palmeiras2/f/{n}-recorte.png"; c["rx"] = rx
        if ralt: c["ralt"] = ralt
    if foco: c["foco"] = foco
    if brilho is not None: c["brilho"] = brilho
    if pan: c["pan"] = pan
    return c
def BG(n="estadio", b=0.35, kb=(1.12, 1.04)):
    c = F(n, kb=kb, brilho=b); c.pop("credito", None); return c
cap = lambda num, tit: {"tipo": "capitulo", "numero": num, "titulo": tit}
def num(valor=None, em=None, rotulo=None, antes=None, tam=None, conta=None, prefixo=None, sufixo=None, cor=None):
    c = {"tipo": "numero", "em": em}
    for k, v in dict(valor=valor, rotulo=rotulo, antes=antes, tam=tam, conta=conta, prefixo=prefixo, sufixo=sufixo, cor=cor).items():
        if v is not None: c[k] = v
    return c
def car(texto, em, x=960, y=300, rot=-4, tam=None):
    c = {"tipo": "carimbo", "texto": texto, "x": x, "y": y, "rot": rot, "em": em}
    if tam: c["tam"] = tam
    return c
def plac(a, b, ga, gb, escA, escB, rotulo, tempo, em=0.3):
    return {"tipo": "placar", "a": a, "b": b, "ga": ga, "gb": gb, "escA": escA, "escB": escB, "rotulo": rotulo, "tempo": tempo, "em": em}
anos = lambda a, em, y=330, ritmo=0.9: {"tipo": "anos", "anos": a, "y": y, "em": em, "ritmo": ritmo}
lista = lambda itens, y=170: {"tipo": "lista", "itens": [{"texto": t, "em": e} for t, e in itens], "y": y}
faixa = lambda texto, em, fonte=None, y=330: {k: v for k, v in {"tipo": "faixa", "texto": texto, "fonte": fonte, "y": y, "em": em}.items() if v is not None}
P = lambda de, *camadas: ({"de": de} if de else {}) | {"camadas": list(camadas)}
PAL = "palmeiras.png"

FLA, SAN, GRE, EST, CFC = "flamengo.png", "santos.png", "gremio.png", "estudiantes.png", "coritiba.png"
V = {
"gancho": [P(None, BG("valdivia12", 0.3), num("18/11/2012", 0.4, rotulo="VOLTA REDONDA", tam=200)),
           P("gol", BG("estadio18", 0.3), plac("FLA", "PAL", 1, 1, FLA, PAL, "BRASILEIRÃO 2012", "44' 2ºT", em="minuto,")),
           P("Série", BG("serieb13", 0.3), num("SÉRIE B", "Série", antes="REBAIXADO", rotulo="PELA 2ª VEZ EM 10 ANOS", tam=230)),
           P("clube", BG("palestra2010", 0.3), lista([("QUEBRADO", "quebrado,"), ("SEM ESTÁDIO", "estádio"), ("SEM RUMO", "rumo.")], y=200))],
"hoje": [P(None, F("estud_festa", foco="50% 40%"), num("28/11/2026", 0.4, rotulo="MONTEVIDÉU", tam=200)),
         P("levanta", F("campeao26", kb=(1.1, 1.2)), car("TETRACAMPEÃO DA AMÉRICA", "quarta", y=300)),
         P("iguala", BG("lib21_trofeu", 0.35), num("4 × 4", "iguala", rotulo="PALMEIRAS × FLAMENGO EM LIBERTADORES", tam=220)),
         P("Neste", F("aerea", kb=(1.0, 1.15), brilho=0.6), num("ANO A ANO", "ano,", tam=170)),
         P("máquina", F("br23_taca", brilho=0.6), car("MÁQUINA DE TÍTULOS", "máquina", y=300)),
         P("história", BG("trofeus", 0.3), cap("PALMEIRAS · 2012–2026", "A RECONSTRUÇÃO"))],
"copa12": [P(None, BG("taca12", 0.4), cap("CAPÍTULO 1", "O FUNDO DO POÇO")),
           P("julho", F("valdivia12", brilho=0.45), plac("CFC", "PAL", 1, 1, CFC, PAL, "FINAL · COPA DO BRASIL · CURITIBA", "JULHO DE 2012", em="Coritiba.")),
           P("Parecia", F("felipao12", rx="64%"), car("CAMPEÃO DA COPA DO BRASIL", "fase.", y=300)),
           P("escondia", BG("palestra2010", 0.35, kb=(1.0, 1.1)), lista([("TIME CURTO", "curto,"), ("ELENCO ENVELHECIDO", "envelhecido"), ("SEM DINHEIRO", "dinheiro.")], y=200))],
"brasileiro12": [P(None, F("felipao12", brilho=0.4, kb=(1.25, 1.1)), car("DESPENCOU", "despencou.", y=320, tam=150)),
                 P("Felipão", F("kleina", rx="64%"), num("FELIPÃO SAI", "Felipão", antes="SETEMBRO DE 2012", rotulo="GILSON KLEINA ASSUME", tam=170)),
                 P("zona", BG("pacaembu14", 0.3), car("ZONA DE REBAIXAMENTO", "rebaixamento,", y=320))],
"volta": [P(None, BG("noite", 0.3), num("VOLTA REDONDA", "Volta", antes="18/11/2012", tam=170)),
          P("Palmeiras", BG("pacaembu13", 0.3), plac("FLA", "PAL", 0, 1, FLA, PAL, "BRASILEIRÃO 2012 · VOLTA REDONDA", "VINÍCIUS", em="Vinícius,")),
          P("Mas,", BG("pacaembu13", 0.22, kb=(1.0, 1.1)), plac("FLA", "PAL", 1, 1, FLA, PAL, "BRASILEIRÃO 2012 · VOLTA REDONDA", "44' 2ºT", em="empatou.")),
          P("Naquela", BG("estadio", 0.22), plac("POR", "GRE", 2, 2, "portuguesa.png", GRE, "NA MESMA NOITE · CANINDÉ", "FIM", em="Portuguesa")),
          P("rebaixamento", BG("estadio", 0.2, kb=(1.0, 1.12)), car("REBAIXADO", "confirmado.", y=330, tam=170))],
"poco": [P(None, BG("palestra", 0.4), car("TERRA ARRASADA", "arrasada.", y=300)),
         P("Palestra", F("palestra2010", brilho=0.7, kb=(1.15, 1.25)), car("O VELHO PALESTRA VAI ABAIXO", "demolido", y=760)),
         P("time", BG("pacaembu14", 0.35, kb=(1.0, 1.1)), lista([("LONGE DE CASA", "casa,"), ("DÍVIDA CRESCENDO", "dívida"), ("GUERRA POLÍTICA", "política")], y=200))],
"nobre": [P(None, BG("nobre_col", 0.4), cap("CAPÍTULO 2", "A ARRUMAÇÃO")),
          P("Paulo", F("nobre16", rx="64%"), car("PAULO NOBRE · PRESIDENTE", "Nobre,", x=560, y=820)),
          P("crédito", F("nobre_col", brilho=0.5, kb=(1.0, 1.12)), car("SEM CRÉDITO NA PRAÇA", "crédito", y=300)),
          P("emprestou", F("nobre16", kb=(1.0, 1.08), foco="50% 15%", brilho=0.4), num("DO PRÓPRIO BOLSO", "bolso", antes="EMPRESTOU MILHÕES", tam=150))],
"regras": [P(None, F("nobre16", brilho=0.35, sem_recorte=True), lista([("CORTE DE GASTOS", "gastos,"), ("DÍVIDAS RENEGOCIADAS", "renegociou"), ("CLUBE COMO EMPRESA", "empresa.")], y=200)),
           P("Nada", F("kleina", brilho=0.4, sem_recorte=True), car("SEM LOUCURAS", "impulso.", y=320)),
           P("Era", F("nobre", rx="64%"), car("IMPOPULAR, MAS NECESSÁRIA", "necessária.", y=300))],
"serieb": [P(None, F("serieb13", brilho=0.45), num("2013", 0.8, rotulo="CAMPEÃO DA SÉRIE B", tam=230)),
           P("voltou", F("pacaembu13", brilho=0.55, kb=(1.12, 1.2)), car("DE VOLTA À ELITE", "elite", y=300)),
           P("Libertadores", BG("valdivia14", 0.3), num("TIJUANA", "Tijuana,", antes="LIBERTADORES NA SÉRIE B", rotulo="ELIMINADO NAS OITAVAS", tam=190))],
"centenario": [P(None, F("palestra", brilho=0.5, kb=(1.0, 1.1)), num("100 ANOS", "centenário,", antes="2014", tam=220)),
               P("time", F("valdivia14", brilho=0.5, kb=(1.1, 1.2)), car("NOVO SUSTO", "técnico", y=300)),
               P("escapou", F("cap14", brilho=0.45), num("ÚLTIMA RODADA", "última", antes="ESCAPOU NA", tam=170)),
               P("festa", F("br16_vs", brilho=0.45), car("QUASE CAIU DE NOVO", "tragédia", y=320))],
"arena": [P(None, BG("inaug14", 0.4), car("A PEÇA QUE MUDOU TUDO", "tudo.", y=300)),
          P("inaugurado", F("sport14", kb=(1.0, 1.12)), num("ALLIANZ PARQUE", "Allianz", antes="NOVEMBRO DE 2014", tam=170)),
          P("arena", F("inaug14", kb=(1.12, 1.0)), car("CASA CHEIA", "lotar", y=760))],
"avanti": [P(None, F("torcida"), car("SÓCIO-TORCEDOR", "explodiu.", y=300)),
           P("Palmeiras", F("estadio18", brilho=0.45), lista([("UMA DAS MAIORES BASES DE SÓCIOS", "sócios"), ("BILHETERIA ACIMA DA MÉDIA", "bilheteria")], y=220)),
           P("Pela", F("noite", brilho=0.45, kb=(1.0, 1.12)), num("R$", "dinheiro", rotulo="O DINHEIRO COMEÇA A ENTRAR", tam=260))],
"crefisa": [P(None, BG("lamacchia", 0.4), num("2015", 0.5, rotulo="O PATROCÍNIO DA NOVA ERA", tam=230)),
            P("Crefisa,", F("leila", rx="66%"), num("CREFISA", "Crefisa,", antes="LEILA PEREIRA", tam=200)),
            P("contrato", F("lamacchia", brilho=0.55, kb=(1.0, 1.12)), car("UM DOS MAIORES DO PAÍS", "maiores", y=300)),
            P("mercado", F("dudu", brilho=0.6), car("DE VOLTA AO MERCADO", "mercado", y=760))],
"cdb15": [P(None, BG("prass_cm", 0.4), cap("CAPÍTULO 3", "OS PRIMEIROS TÍTULOS")),
          P("Perdeu", F("prass_cm", brilho=0.4, kb=(1.0, 1.12)), plac("SAN", "PAL", 1, 0, SAN, PAL, "FINAL · IDA · VILA BELMIRO", "COPA DO BRASIL 2015", em="ida")),
          P("venceu", F("dudu_gol15", brilho=0.45), plac("PAL", "SAN", 2, 1, PAL, SAN, "FINAL · VOLTA · ALLIANZ PARQUE", "PÊNALTIS 4 × 3", em="volta")),
          P("goleiro", F("prass15", rx="64%"), num("FERNANDO PRASS", "Prass", antes="O ÚLTIMO PÊNALTI", tam=150)),
          P("título", F("prass15", kb=(1.1, 1.2)), car("CAMPEÃO DA COPA DO BRASIL", "título", y=760))],
"br16": [P(None, F("cuca", rx="64%"), num("2016", 0.5, rotulo="CUCA NO COMANDO", tam=230)),
         P("Gabriel", F("jesus15", foco="50% 8%", kb=(1.0, 1.06), brilho=0.55), lista([("GABRIEL JESUS", "Jesus,"), ("DUDU", "Dudu"), ("MOISÉS", "Moisés,")], y=200)),
         P("campeão.", F("br16_time"), car("CAMPEÃO BRASILEIRO", "campeão.", y=760)),
         P("primeiro", BG("br16_fogos", 0.45), num("22", "primeiro", rotulo="ANOS SEM BRASILEIRÃO", tam=280))],
"jesus": [P(None, F("jesus", rx="64%"), num("MAN. CITY", "City.", antes="GABRIEL JESUS VENDIDO AO", tam=190)),
          P("revelar,", BG("jesus_gre", 0.45), lista([("REVELAR", "revelar,"), ("VALORIZAR", "valorizar"), ("VENDER", "vender")], y=200)),
          P("dinheiro", F("cuca_gre", brilho=0.55), car("FORTE MESMO SEM A ESTRELA", "estrela.", y=760))],
"galiotte": [P(None, F("galiotte", rx="64%"), num("GALIOTTE", "Galiotte", antes="NOVO PRESIDENTE", tam=200)),
             P("Felipão", F("felipao18", rx="64%"), num("FELIPÃO", "Felipão", antes="A VOLTA DE", tam=190)),
             P("Brasileirão,", F("titulo18"), car("CAMPEÃO BRASILEIRO 2018", "Brasileirão,", y=760)),
             P("invicta", BG("willian16", 0.4), car("INVICTO NO 2º TURNO", "invicta", y=300))],
"academia": [P(None, F("academia"), car("ACADEMIA DE FUTEBOL", "Academia", y=760)),
             P("estrutura", BG("academia", 0.45, kb=(1.0, 1.15)), num("DE PONTA", "modernas", antes="ESTRUTURA", rotulo="UMA DAS MAIS MODERNAS DA AMÉRICA DO SUL", tam=200)),
             P("Ali", F("endrick", brilho=0.5), car("A PRÓXIMA GERAÇÃO", "geração.", y=300))],
"seca": [P(None, BG("torcida", 0.3, kb=(1.0, 1.1)), car("FALTAVA UMA COISA", "coisa.", y=320)),
         P("Palmeiras", F("time99", brilho=0.55), num("1999", "1999,", rotulo="A ÚNICA LIBERTADORES", tam=230)),
         P("eliminações", F("marcos99", brilho=0.4), car("PIADA DOS RIVAIS", "piada", y=300))],
"abel": [P(None, F("abel2", brilho=0.45), cap("CAPÍTULO 4", "A ERA ABEL")),
         P("Ele", F("abel_paok", rx="40%"), num("PAOK", "PAOK,", antes="VINDO DO", rotulo="GRÉCIA", tam=240)),
         P("Abel", F("abel", rx="64%"), num("ABEL FERREIRA", "Ferreira.", antes="NOVEMBRO DE 2020", tam=150)),
         P("Ninguém", F("abel2", kb=(1.05, 1.15), brilho=0.55), car("A CONTRATAÇÃO MAIS IMPORTANTE", "importante", y=300))],
"lib20": [P(None, F("breno_cab", brilho=0.5), num("MARACANÃ", "Maracanã,", antes="30/01/2021 · FINAL", tam=200)),
          P("Jogo", F("breno_cab", kb=(1.15, 1.25)), car("SEM GOLS", "gols.", y=300)),
          P("Breno", F("breno_gol", rx="64%"), num("BRENO LOPES", "Lopes", antes="NOS ACRÉSCIMOS", tam=160)),
          P("gol", F("breno_taca2", brilho=0.5), plac("PAL", "SAN", 1, 0, PAL, SAN, "FINAL · LIBERTADORES 2020", "99' · BRENO LOPES", em="título.")),
          P("Palmeiras", F("felipe_melo21", foco="50% 30%"), car("BICAMPEÃO DA AMÉRICA", "bicampeão", y=760))],
"cdb20": [P(None, BG("gomez_luan", 0.4), plac("PAL", "GRE", 2, 0, PAL, GRE, "FINAL · COPA DO BRASIL 2020", "AGREGADO 3 × 0", em="Grêmio")),
          P("levantou", F("abel_abraco", brilho=0.55), car("CAMPEÃO DA COPA DO BRASIL", "Copa", y=300)),
          P("poucos", BG("breno_taca", 0.45), num("2", "títulos", rotulo="TÍTULOS GIGANTES EM POUCOS MESES", tam=280))],
"lib21": [P(None, F("lib21_festa", brilho=0.45), num("MONTEVIDÉU", "Montevidéu,", antes="27/11/2021 · FINAL", rotulo="ESTÁDIO CENTENÁRIO", tam=200)),
          P("Raphael", F("veiga22", brilho=0.5), plac("PAL", "FLA", 1, 0, PAL, FLA, "FINAL · LIBERTADORES 2021", "RAPHAEL VEIGA", em="Veiga")),
          P("Gabigol", F("gabigol21", brilho=0.45, foco="50% 6%", kb=(1.0, 1.06)), plac("PAL", "FLA", 1, 1, PAL, FLA, "FINAL · LIBERTADORES 2021", "PRORROGAÇÃO", em="empatou,")),
          P("Aí,", F("deyverson", rx="64%"), num("DEYVERSON", "Deyverson", antes="NA PRORROGAÇÃO", tam=180)),
          P("gol", F("lib21_taca", brilho=0.6), plac("PAL", "FLA", 2, 1, PAL, FLA, "FINAL · LIBERTADORES 2021", "TRICAMPEÃO", em="gol"))],
"leila": [P(None, F("leila22", rx="66%"), num("LEILA PEREIRA", "Leila", antes="PRESIDENTE · DEZ/2021", tam=150)),
          P("patrocinadora", F("leila2", brilho=0.6), car("DA CREFISA À PRESIDÊNCIA", "clube.", y=760)),
          P("contas", BG("leila22", 0.4, kb=(1.0, 1.1)), lista([("CONTAS EM DIA", "dia,"), ("ELENCO FORTE", "forte"), ("SEM LOUCURAS", "loucura")], y=200))],
"t2022": [P(None, F("recopa", foco="50% 30%"), num("2022", 0.5, rotulo="RECOPA SUL-AMERICANA", tam=230)),
          P("Paulistão", F("mosaico22", brilho=0.55), plac("PAL", "SAO", 4, 0, PAL, "sao-paulo.png", "FINAL · PAULISTÃO 2022", "VOLTA", em="goleada")),
          P("Brasileirão", F("br22_festa"), car("CAMPEÃO BRASILEIRO", "Brasileirão", y=760)),
          P("máquina", F("paulista22", brilho=0.5), car("A MÁQUINA ESTÁ MONTADA", "montada.", y=300))],
"t2023": [P(None, BG("supercopa23", 0.4), num("2023", 0.5, rotulo="O TÍTULO MAIS IMPROVÁVEL", tam=230)),
          P("Botafogo", BG("br23", 0.3), car("BOTAFOGO DISPARA", "vantagem", y=320)),
          P("passou", F("lomba23", foco="50% 30%"), car("VIRADA HISTÓRICA", "rival", y=760)),
          P("bicampeão", F("br23_taca", kb=(1.12, 1.2)), car("BICAMPEÃO BRASILEIRO", "bicampeão", y=760))],
"base": [P(None, BG("endrick_desp", 0.45), car("A BASE DÁ FRUTOS", "frutos", y=300)),
         P("Endrick", F("endrick_cm", rx="64%"), car("ENDRICK: REAL MADRID", "Madrid.", y=760)),
         P("Estêvão,", F("estevao_porto"), car("ESTÊVÃO: CHELSEA", "Chelsea.", y=760)),
         P("Vendas", F("estevao25", rx="64%"), num("CENTENAS DE MILHÕES", "centenas", rotulo="EM VENDAS DA BASE", tam=150))],
"modelo": [P(None, F("dudu_cm", brilho=0.4, foco="50% 8%", kb=(1.0, 1.06)), num("O SEGREDO", "segredo", tam=200)),
           P("Receitas", BG("torcida", 0.3, kb=(1.15, 1.05)), lista([("ESTÁDIO E SÓCIOS", "sócios,"), ("PATROCÍNIO ROBUSTO", "robusto,"), ("TÉCNICO ESTÁVEL", "estável"), ("BASE QUE FABRICA CRAQUES", "craques.")], y=160)),
           P("Enquanto", F("dudu_recopa", brilho=0.5), car("CRESCER SEM QUEBRAR", "quebrar.", y=300))],
"mundial": [P(None, F("cwc25_time", brilho=0.45), cap("CAPÍTULO 5", "A DOR")),
            P("Mundial", F("cwc_time", brilho=0.6), num("QUARTAS", "quartas", antes="MUNDIAL DE CLUBES 2025", rotulo="ELIMINADO PELO CHELSEA", tam=200)),
            P("Estêvão,", F("estevao_che", rx="64%"), num("1 × 2", "futuro", antes="ESTÊVÃO MARCA", rotulo="PALMEIRAS × CHELSEA", tam=200))],
"lima": [P(None, BG("lima25", 0.3, kb=(1.2, 1.05)), car("A DOR MAIOR", "maior.", y=320)),
         P("Na", F("lima25", brilho=0.35), plac("PAL", "FLA", 0, 1, PAL, FLA, "FINAL · LIBERTADORES 2025 · LIMA", "29/11/2025", em="perdeu")),
         P("Com", F("gabigol21", brilho=0.3, foco="50% 6%", kb=(1.0, 1.06)), num("4", "quarta", antes="FLAMENGO", rotulo="O ÚNICO TETRA BRASILEIRO", tam=280))],
"resposta": [P(None, F("mundial21", brilho=0.45), car("FIM DO CICLO?", "fim.", y=300)),
             P("Mas", F("mundial21b", foco="60% 30%"), num("MANTEVE ABEL", "técnico,", tam=170)),
             P("projeto", BG("abel_felipao", 0.4), car("ATRÁS DA RESPOSTA", "resposta.", y=300))],
"nubank": [P(None, F("nubank_fachada", brilho=0.4), cap("CAPÍTULO 6", "O TETRA")),
           P("Allianz", F("nubank_fachada", kb=(1.12, 1.0)), num("NUBANK PARQUE", "Nubank", antes="NOVO NOME DA ARENA", tam=170)),
           P("votação", F("aerea", brilho=0.5), num("~500 MIL", "meio", rotulo="VOTOS NA ESCOLHA DO NOME", tam=220)),
           P("Mas,", F("estadio", brilho=0.45, kb=(1.0, 1.12)), car("A META: LIBERTADORES", "Libertadores.", y=300))],
"caminho": [P(None, F("arias", brilho=0.55), car("DE VOLTA À FINAL", "chegar.", y=760)),
            P("quarta", BG("lib21_trofeu", 0.35, kb=(1.0, 1.12)), anos(["2020", "2021", "2025", "2026"], "quarta", ritmo=0.4)),
            P("adversário", BG("estadio18", 0.35, kb=(1.0, 1.1)), num("ESTUDIANTES", "Estudiantes,", antes="O ADVERSÁRIO", rotulo="ARGENTINA", tam=190))],
"1968": [P(None, BG("palestra", 0.4, kb=(1.2, 1.1)), num("1968", "1968,", rotulo="PALMEIRAS × ESTUDIANTES", tam=230)),
         P("título", F("palestra", brilho=0.4, kb=(1.25, 1.35)), car("TÍTULO ARGENTINO", "argentinos,", y=300)),
         P("Quase", BG("lib21", 0.4), car("A REVANCHE", "reencontro", y=320))],
"final26": [P(None, BG("estadio", 0.3), num("28/11/2026", 0.4, rotulo="FINAL · MONTEVIDÉU", tam=200)),
            P("Estádio", F("lib21_festa", brilho=0.5, kb=(1.12, 1.2)), car("O MESMO PALCO DE 2021", "palco", y=300)),
            P("primeiro", BG("carlos", 0.35), plac("PAL", "EST", 0, 0, PAL, EST, "FINAL · LIBERTADORES 2026", "INTERVALO", em="gols."))],
"gol": [P(None, F("arias", brilho=0.45, kb=(1.15, 1.25)), num("51'", 0.4, rotulo="2º TEMPO", tam=280)),
        P("Ramón", F("sosa_gol", rx="64%"), num("RAMÓN SOSA", "Sosa", antes="DE PRIMEIRA", tam=170)),
        P("Palmeiras", F("sosa_gol", kb=(1.1, 1.2), brilho=0.6), plac("PAL", "EST", 1, 0, PAL, EST, "FINAL · LIBERTADORES 2026", "51' · SOSA", em=0.2))],
"pressao": [P(None, BG("noite", 0.3, kb=(1.15, 1.0)), car("SOFRIMENTO", "sofrimento.", y=320, tam=150)),
            P("goleiro", F("carlos", rx="64%"), num("CARLOS MIGUEL", "Miguel", antes="DEFESAS DECISIVAS", tam=160)),
            P("segurou", BG("estud_festa", 0.3, kb=(1.0, 1.1)), num("+8", "acréscimo.", rotulo="MINUTOS DE ACRÉSCIMO", tam=300))],
"tetra": [P(None, F("campeao26", foco="50% 30%"), car("TETRACAMPEÃO!", "tetracampeão", y=760, tam=150)),
          P("Igualava", BG("taca_lib20", 0.35, kb=(1.0, 1.1)), anos(["1999", "2020", "2021", "2026"], "Igualava", ritmo=0.45)),
          P("Abel", F("abel", rx="64%"), num("3", "terceira", antes="ABEL FERREIRA", rotulo="LIBERTADORES PELO PALMEIRAS", tam=280))],
"numeros": [P(None, F("trofeus", brilho=0.4), cap("CAPÍTULO 7", "A LIÇÃO")),
            P("Desde", BG("supercopa23", 0.3, kb=(1.0, 1.1)), lista([("3 LIBERTADORES", "Libertadores,"), ("4 BRASILEIRÕES", "Brasileirões"), ("2 COPAS DO BRASIL", "Copas"), ("RECOPA · SUPERCOPA · PAULISTAS", "Recopa,")], y=160))],
"contraste": [P(None, BG("palestra2010", 0.3, kb=(1.2, 1.1)), num("2012", 0.4, rotulo="SEM ESTÁDIO · SEM DINHEIRO · SÉRIE B", tam=230)),
              P("arena", F("nubank_fachada", brilho=0.5, kb=(1.0, 1.15)), num("2026", "arena", rotulo="ARENA · CONTAS · BASE · ABEL", tam=230)),
              P("Coisa", F("abel_abraco", brilho=0.5, kb=(1.12, 1.22)), car("RARÍSSIMO NO BRASIL", "raríssima", y=300))],
"licao": [P(None, F("aerea", brilho=0.55, kb=(1.0, 1.1)), car("SIMPLES DE FALAR", "simples", y=300)),
          P("Não", BG("paulista22_taca", 0.35), car("NÃO TEVE MILAGRE", "milagre.", y=320, tam=140)),
          P("Teve", F("sport14", brilho=0.4, kb=(1.15, 1.05)), lista([("ESTÁDIO QUE GERA DINHEIRO", "estádio"), ("GESTÃO RESPONSÁVEL", "gestão"), ("PACIÊNCIA", "paciência")], y=200))],
"fim": [P(None, BG("serieb13", 0.3, kb=(1.15, 1.05)), num("2012", "Love", rotulo="VOLTA REDONDA", tam=230)),
        P("chute", F("sosa_gol", brilho=0.55, kb=(1.25, 1.35)), num("2026", "Sosa", rotulo="MONTEVIDÉU", tam=230)),
        P("foram", F("campeao26", brilho=0.5, kb=(1.0, 1.1)), num("14 ANOS", 0.3, rotulo="DO REBAIXAMENTO AO TETRA", tam=230)),
        P("transformar", F("trofeus", kb=(1.0, 1.15)), car("A MAIOR POTÊNCIA DO PAÍS", "potência", y=300))],
"pergunta": [P(None, F("estud_festa", brilho=0.4, kb=(1.15, 1.25)), num("ATÉ ONDE VAI ESSE PALMEIRAS?", "Palmeiras?", tam=120))],
"cta": [P(None, BG("noite", 0.3), {"tipo": "fim", "em": 0.2})],
}
# texto grande nunca sobre o rosto: com recorte, o número vai para o lado oposto e cabe em meia tela
for planos in V.values():
    for p in planos:
        fr = next((l for l in p["camadas"] if l.get("recorte")), None)
        if not fr: continue
        dir_ = float(fr["rx"].rstrip("%")) >= 50
        fr["rx"] = "72%" if dir_ else "28%"
        for l in p["camadas"]:
            if l["tipo"] == "numero":
                l["lado"] = "esq" if dir_ else "dir"
                txt = l.get("valor") or f"{l.get('prefixo','')}{l.get('conta','')}{l.get('sufixo','')}"
                l["tam"] = int(min(l.get("tam", 230), 820 / (0.46 * max(1, len(txt)))))
            if l["tipo"] == "carimbo":
                l["x"] = 500 if dir_ else 1420
                l["y"] = max(l.get("y", 300), 640)
                l["tam"] = int(min(l.get("tam", 96), 860 / (0.5 * len(l["texto"]))))
cenas = []
for cid, txt in T:
    cenas.append({"id": cid, "texto": txt, "planos": V[cid]})
H = {"id": "palmeiras2", "titulo": "A RECONSTRUÇÃO DO PALMEIRAS", "formato": "16:9", "cor": "#22C55E",
     "chaves": ["Palmeiras", "Libertadores", "Série", "rebaixamento", "Abel", "Ferreira", "tetracampeão", "tetracampeonato", "tricampeonato", "Montevidéu", "Flamengo", "Estudiantes",
                "Allianz", "Nubank", "Nobre", "Leila", "Crefisa", "Prass", "Jesus", "Breno", "Deyverson", "Sosa", "Brasileirão", "Copa", "Maracanã", "Santos", "Endrick", "Estêvão",
                "Chelsea", "quebrado", "dívida", "reconstrução", "Felipão", "campeão", "bicampeão", "título", "Centenário", "Carlos", "1968", "Volta"],
     "musica": {"auge": "biblioteca/musica/epic-blockbuster-2.mp3", "queda": "biblioteca/musica/tension.mp3", "fim": "biblioteca/musica/dark-ambient.mp3"},
     "atos": [[0, "fim", 20.0], [1, "auge", 20.0], [2, "fim", 40.0], [6, "queda", 0.0], [13, "auge", 60.0], [28, "fim", 60.0], [31, "queda", 40.0], [35, "auge", 90.0]],
     "cenas": cenas}
json.dump(H, open("historias/palmeiras2.json", "w"), ensure_ascii=False, indent=1)
print("cenas", len(cenas), "planos", sum(len(c["planos"]) for c in cenas))
