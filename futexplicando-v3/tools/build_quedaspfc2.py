"""Gera historias/quedaspfc2.json (documentário longo, 16:9) a partir de videos/quedaspfc2/textos.json + roteiro visual abaixo."""
import json
T = json.load(open("videos/quedaspfc2/textos.json"))
C2 = json.load(open("public/quedaspfc/f2/creditos.json"))
C1 = {"sp05a": "Foto: AP / saopaulofc.net", "sp05b": "Foto: AP / saopaulofc.net", "sp05c": "Foto: AP / saopaulofc.net", "ceni05b": "Foto: AP / saopaulofc.net",
      "br2008a": "Foto: saopaulofc.net", "juvenal": "Foto: Tom Dib / Lancepress!", "aidar": "Foto: Eduardo Viana / Lancepress!", "tecnicos15": "Foto: Maurício Rummens / Fotoarena / Lancepress!",
      "pau21": "Foto: saopaulofc.net", "cdb23b": "Foto: Fernando Roberto / Lance!", "super24a": "Foto: saopaulofc.net", "casares1": "Foto: Reprodução / SPFC TV", "casares2": "Foto: Divulgação / SPFC",
      "protesto1": "Foto: Rafaela Cardoso / Lance!", "protesto2": "Foto: Peter Leone / Ofotográfico / Folhapress", "protesto3": "Foto: Reprodução", "caos": "Foto: Rubens Chiri / saopaulofc.net",
      "eleicao": "Foto: Divulgação / Conmebol", "estadio": "Foto: saopaulofc.net", "morumbi": "Foto: saopaulofc.net"}
RECORTES = {"tele", "muricy", "juvenal14", "bauza", "aguirre", "diniz", "leco", "crespo", "dorival", "ceni05b", "juvenal", "tecnicos15", "casares2", "protesto2", "caos"}
def F(n, kb=(1.04, 1.14), foco=None, brilho=None, rx=None, ralt=None, pan=None, sem_recorte=False):
    pasta = "f2" if n in C2 else "fotos"
    c = {"tipo": "foto", "src": f"quedaspfc/{pasta}/{n}.jpg", "kb": list(kb), "credito": C2.get(n) or C1.get(n)}
    if n in RECORTES and not sem_recorte and rx is not None:
        c["recorte"] = f"quedaspfc/{pasta}/{n}-recorte.png"; c["rx"] = rx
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
SP = "sao-paulo.png"

V = {
"gancho": [P(None, F("sp05b", foco="50% 30%"), plac("LIV", "SAO", 0, 1, "liverpool.svg", SP, "FINAL · MUNDIAL", "2005")),
           P("Três", F("br2008a", kb=(1.0, 1.12), foco="50% 25%"), car("TRI BRASILEIRO", "seguidos.")),
           P("Era", F("ceni05b", rx="64%"), num("SOBERANO", "Soberano.", antes="O APELIDO", tam=200))],
"hoje": [P(None, BG("morumbi", 0.4, (1.1, 1.2)), num(em="bilhão", conta=1, prefixo="R$ ", sufixo=" BILHÃO", rotulo="EM DÍVIDAS")),
         P("viveu", F("casares2", rx="38%"), car("1º IMPEACHMENT", "impeachment", x=1380, y=330)),
         P("atrasou", F("protesto1"), car("SALÁRIOS ATRASADOS", "salários", y=300, rot=4)),
         P("olhando", F("torcida26", brilho=0.55), car("ZONA DE REBAIXAMENTO", "rebaixamento", y=320)),
         P("Neste", F("aerea", kb=(1.0, 1.15)), num("ANO A ANO", "ano", tam=170)),
         P("glória,", BG("estadio", 0.3), cap("FUTEXPLICANDO APRESENTA", "A QUEDA DO SOBERANO"))],
"tele": [P(None, F("poster92", brilho=0.45), cap("CAPÍTULO 1", "A ORIGEM DO SOBERANO")),
         P("No", F("poster93", kb=(1.0, 1.1), foco="50% 35%")),
         P("técnico", F("tele", rx="66%"), num("TELÊ SANTANA", "Telê", antes="O TÉCNICO", tam=150)),
         P("capitão", F("rai_tele", foco="50% 30%"), car("RAÍ, O CAPITÃO", "Raí.", x=560, y=700)),
         P("jogava", F("tele_taca", foco="50% 35%"), car("GANHAVA TUDO", "tudo.", x=640, y=300))],
"lib92": [P(None, F("rai_tele", brilho=0.35, foco="50% 30%"), num("1992", "1992,", rotulo="1ª LIBERTADORES", tam=220)),
          P("Newell's", F("placar92", kb=(1.02, 1.1)), plac("SAO", "NEW", 1, 0, SP, "newells-old-boys.png", "FINAL · LIBERTADORES", "PÊNALTIS", em=0.2)),
          P("Meses", F("poster92", foco="50% 30%"), num("2 × 1", "dois", rotulo="SÃO PAULO × BARCELONA · TÓQUIO", tam=220)),
          P("campeão", F("rai_tele", foco="50% 25%", kb=(1.1, 1.2)), car("CAMPEÃO DO MUNDO", "mundo", y=280))],
"mun93": [P(None, F("poster93", foco="50% 30%"), num("1993", "1993,", rotulo="A DOSE SE REPETE", tam=220)),
          P("Bicampeão", F("tele_taca", foco="50% 30%", kb=(1.1, 1.2)), car("BI DA LIBERTADORES", "Libertadores", x=1300, y=280)),
          P("Milan,", F("poster93", kb=(1.12, 1.22), foco="50% 60%", brilho=0.55), num("3 × 2", "três", rotulo="SÃO PAULO × MILAN", tam=230)),
          P("virava", F("aerea", kb=(1.05, 1.15)), car("REFERÊNCIA MUNDIAL", "mundo", y=300))],
"estrutura": [P(None, F("aerea", kb=(1.15, 1.02)), car("ESTÁDIO PRÓPRIO", "Morumbi,", y=280)),
              P("centro", BG("estadio", 0.45), num("CT BARRA FUNDA", "Barra", tam=150)),
              P("Reffis,", F("reffis"), car("REFFIS", "Reffis,", x=600, y=260)),
              P("Cotia,", F("cotia"), car("BASE DE COTIA", "Cotia,", x=1300, y=260)),
              P("visto", F("aerea", brilho=0.45, kb=(1.1, 1.0)), num("O MAIS ORGANIZADO", "organizado", tam=150, rotulo="DO BRASIL"))],
"lib05": [P(None, F("poster05", brilho=0.45), cap("CAPÍTULO 2", "O AUGE")),
          P("Paulo", F("ceni05b", rx="34%", ralt=90), num("ROGÉRIO CENI", "Ceni", antes="NO GOL", tam=150)),
          P("final", F("amoroso05"), plac("CAP", "SAO", 1, 1, "athletico-pr.png", SP, "FINAL · IDA · PORTO ALEGRE", "2005", em=0.3)),
          P("goleia", F("festa05", foco="50% 30%"), plac("SAO", "CAP", 4, 0, SP, "athletico-pr.png", "FINAL · VOLTA · MORUMBI", "14/07/2005", em="quatro")),
          P("tricampeonato", F("poster05", kb=(1.0, 1.1)), car("TRI DA LIBERTADORES", "tricampeonato", y=280))],
"mun05": [P(None, F("mundial05p", brilho=0.45), num("JAPÃO", "Japão,", rotulo="MUNDIAL DE CLUBES DA FIFA", tam=220)),
          P("semifinal,", F("sp05c", foco="50% 30%"), num("3 × 2", "três", rotulo="SÃO PAULO × AL-ITTIHAD", tam=200)),
          P("pênalti", F("ceni05b", rx="62%"), car("GOL DO GOLEIRO", "Ceni.", x=560, y=300)),
          P("final,", F("sp05a", foco="50% 30%", brilho=0.5), num("LIVERPOOL", "Liverpool,", antes="NA FINAL", rotulo="CAMPEÃO EUROPEU", tam=190))],
"final05": [P(None, F("sp05b", foco="50% 30%"), plac("SAO", "LIV", 1, 0, SP, "liverpool.svg", "FINAL · YOKOHAMA", "27' 1ºT", em="gol")),
            P("Depois,", F("ceni05b", rx="60%", ralt=94), car("CENI × LIVERPOOL", "Liverpool.", x=560, y=280)),
            P("vence", F("mundial05p", kb=(1.0, 1.1)), car("TRI MUNDIAL", "mundial.", y=280)),
            P("Ceni", F("sp05a", foco="50% 30%"), num("MELHOR JOGADOR", "melhor", rotulo="DO MUNDIAL", tam=150))],
"tri": [P(None, F("br2006"), num("2006", "2006,", rotulo="CAMPEÃO BRASILEIRO", tam=220)),
        P("Muricy", F("muricy", rx="64%"), num("MURICY", "Muricy", antes="O TÉCNICO", tam=170)),
        P("2007,", F("festa07"), num("2007", "2007,", rotulo="MELHOR DEFESA", tam=220)),
        P("2008,", F("festa08"), num("2008", "2008,", rotulo="DECIDIDO NA ÚLTIMA RODADA", tam=220)),
        P("decidido", F("br2008a", kb=(1.0, 1.1), foco="50% 20%", brilho=0.4), anos(["2006", "2007", "2008"], "seguido,", ritmo=0.5))],
"hexa": [P(None, F("hexa", kb=(1.0, 1.1)), num("HEXA", "hexacampeão", antes="O PRIMEIRO", tam=230)),
         P("único", F("br2008a", foco="50% 20%", brilho=0.45), num("ÚNICO TRI", "único", rotulo="SEGUIDO NOS PONTOS CORRIDOS", tam=190)),
         P("apelido", F("ceni05b", rx="64%"), num("SOBERANO", "Soberano.", tam=210))],
"juvenal": [P(None, F("juvenal05", brilho=0.45), cap("CAPÍTULO 3", "O PODER")),
            P("Juvenal", F("juvenal14", rx="62%"), num("JUVENAL JUVÊNCIO", "Juvêncio.", tam=130, antes="PRESIDENTE")),
            P("Presidente", F("juvenal05", foco="50% 30%"), num("2006", "2006,", antes="PRESIDENTE DESDE", tam=200)),
            P("dirigente", F("juvenal", rx="40%"), car("O MAIS PODEROSO", "poderoso", x=1420, y=700))],
"estatuto": [P(None, BG("estadio", 0.3), num("ESTATUTO", "estatuto", rotulo="ALTERADO", tam=200)),
             P("terceiro", F("juvenal", rx="38%"), car("3º MANDATO", "mandato.", x=1350, y=300)),
             P("Justiça,", F("juvenal14", rx="64%", sem_recorte=False), car("NA JUSTIÇA", "Justiça,", x=600, y=300)),
             P("clube", F("aerea", brilho=0.5), car("RACHA INTERNO", "rachar", y=300))],
"muricy09": [P(None, F("muricy", rx="36%"), num("2009", "2009,", tam=200)),
             P("eliminação", F("muricy", kb=(1.12, 1.2), foco="50% 30%", brilho=0.45), plac("SAO", "CRU", 0, 2, SP, "cruzeiro.png", "LIBERTADORES 2009", "QUARTAS", em="Cruzeiro,")),
             P("demitido.", F("muricy", rx="62%"), car("DEMITIDO", "demitido.", x=600, y=300)),
             P("começava", F("tecnicos15", rx="60%"), car("TROCA DE TREINADORES", "treinadores", x=640, y=300))],
"base": [P(None, F("cotia"), car("REVELANDO TALENTOS", "talentos.", y=280)),
         P("Hernanes,", F("hernanes", foco="50% 30%"), lista([("HERNANES", "Hernanes,"), ("CASEMIRO", "Casemiro"), ("LUCAS MOURA", "Lucas")])),
         P("2012,", F("lucas12", foco="50% 30%"), num("PSG", "Paris", antes="LUCAS VENDIDO AO", tam=220)),
         P("dinheiro", BG("estadio", 0.35), car("O AUGE NÃO VOLTA", "auge.", y=320))],
"sula12": [P(None, F("poster12", brilho=0.5), num("2012", "2012,", rotulo="COPA SUL-AMERICANA", tam=220)),
           P("estranha.", F("tigre12b"), car("FINAL ESTRANHA", "estranha.", y=280)),
           P("Tigre", BG("estadio", 0.35), num("2 × 0", "Tigre", rotulo="O TIGRE NÃO VOLTOU PARA O 2º TEMPO", tam=200)),
           P("São", F("tigre12", foco="50% 30%"), car("CAMPEÃO", "campeão.", y=260)),
           P("Ninguém", F("tigre12", kb=(1.12, 1.2), brilho=0.4), num("ÚLTIMO", "último", rotulo="TÍTULO INTERNACIONAL ATÉ HOJE", tam=220))],
"t2013": [P(None, BG("estadio", 0.3), cap("CAPÍTULO 4", "AS RACHADURAS")),
          P("São", BG("estadio", 0.38), num("12", "doze", rotulo="JOGOS SEGUIDOS SEM VENCER", tam=280)),
          P("entrou", F("protesto1", brilho=0.5), car("ZONA DE REBAIXAMENTO", "rebaixamento.", y=300)),
          P("Muricy", F("muricy", rx="64%"), car("MURICY VOLTA", "voltou", x=600, y=300)),
          P("Pela", F("torcida24", brilho=0.5), car("MEDO DE CAIR", "cair.", y=300))],
"t2014": [P(None, F("aerea", brilho=0.55), num("2014", "2014,", rotulo="UM RESPIRO", tam=220)),
          P("Kaká", F("muricy", rx="64%"), num("VICE", "vice-campeão", rotulo="BRASILEIRO 2014", tam=220)),
          P("Parecia", BG("estadio", 0.3), car("NÃO ERA", "Não", y=300, tam=150))],
"aidar": [P(None, F("aidar"), num("CARLOS MIGUEL AIDAR", "Aidar", antes="2014", tam=120)),
          P("eleito", F("juvenal", rx="38%"), car("APOIO DE JUVENAL", "Juvenal.", x=1420, y=700)),
          P("aliança", F("aidar", kb=(1.12, 1.2), brilho=0.45), car("ROMPIMENTO", "romperam,", y=300)),
          P("clube", BG("estadio", 0.3), car("CAMPO DE BATALHA", "batalha.", y=320))],
"renuncia": [P(None, F("aidar", brilho=0.5), car("RENÚNCIA", "renunciou,", y=280, tam=140)),
             P("denúncias", F("aidar", kb=(1.1, 1.18), brilho=0.4), car("DENÚNCIAS DE CORRUPÇÃO", "corrupção", y=340, rot=3)),
             P("vice,", F("leco", rx="62%"), num("LECO", "Leco,", antes="ASSUME O VICE", tam=200))],
"ceni": [P(None, BG("estadio", 0.35), num("A DESPEDIDA", "despedida", tam=170)),
         P("Rogério", F("ceni05b", rx="62%"), num("MAIOR ÍDOLO", "ídolo", tam=160)),
         P("pendurou", BG("morumbi", 0.4), {"tipo": "foto", "src": "quedaspfc/fotos/morumbi.jpg", "recorte": "quedaspfc/fotos/rogerio-ceni-recorte.png", "kb": [1.04, 1.1], "rx": "64%"}, car("FIM DE UMA ERA", "luvas", x=520, y=300)),
         P("mil", BG("estadio", 0.3), num("1.237", "duzentos", rotulo="JOGOS", tam=240)),
         P("cento", BG("estadio", 0.3), num(em="cento", conta=131, rotulo="GOLS DE UM GOLEIRO", tam=260)),
         P("Sem", F("ceni05b", kb=(1.1, 1.18), brilho=0.4), car("SEM O SÍMBOLO", "símbolo.", y=300))],
"leco": [P(None, F("leco", rx="62%"), cap("CAPÍTULO 5", "O JEJUM")),
         P("vieram", F("leco", rx="36%"), car("INSTABILIDADE", "instabilidade.", x=1350, y=300)),
         P("2016,", F("bauza", rx="64%"), num("BAUZA", "Bauza", antes="2016", tam=190)),
         P("eliminação", F("bauza", kb=(1.12, 1.2), brilho=0.4), plac("SAO", "NAC", 0, 2, SP, "atletico-nacional.png", "LIBERTADORES 2016", "SEMIFINAL", em="Nacional"))],
"t2017": [P(None, F("ceni05b", rx="62%"), num("CENI TÉCNICO", "técnico,", antes="2017", tam=160)),
          P("demitido", F("ceni05b", kb=(1.12, 1.2), brilho=0.4), car("DEMITIDO", "demitido", y=300, tam=150)),
          P("Dorival", F("dorival", rx="64%"), num("DORIVAL", "Dorival", tam=190)),
          P("lutando", F("protesto1", brilho=0.5), car("LUTA CONTRA A QUEDA", "rebaixamento", y=300))],
"t2018": [P(None, F("aguirre", rx="64%"), num("AGUIRRE", "Aguirre,", antes="2018", tam=190)),
          P("chegou", BG("estadio", 0.4), num("1º", "liderar", rotulo="LÍDER DO BRASILEIRÃO", tam=280)),
          P("segundo", F("torcida24", brilho=0.45), car("O TIME DESABA", "desabou,", y=300)),
          P("Aguirre", F("aguirre", rx="36%"), car("DEMITIDO", "demitido", x=1350, y=300, tam=150))],
"t2020": [P(None, F("diniz", rx="64%"), num("DINIZ", "Diniz", antes="2020", tam=190)),
          P("abriu", BG("estadio", 0.4), num("LÍDER", "liderança.", rotulo="COM VANTAGEM", tam=220)),
          P("reta", F("diniz", kb=(1.12, 1.2), brilho=0.4), car("SEQUÊNCIA DE DERROTAS", "derrotas.", y=300)),
          P("título", F("diniz", rx="36%"), car("DEMITIDO", "demitido,", x=1350, y=300, tam=150)),
          P("terminou", BG("estadio", 0.35), num("4º", "quarto.", rotulo="BRASILEIRÃO 2020", tam=280))],
"tecnicos": [P(None, F("tecnicos15", rx="62%"), car("CARROSSEL DE TÉCNICOS", "técnico", x=600, y=300)),
             P("Cada", BG("estadio", 0.3), lista([("TELÊ → MURICY", "Cada"), ("BAUZA · CENI · DORIVAL", "solução"), ("AGUIRRE · DINIZ · CRESPO", "culpado.")], y=200))],
"rivais": [P(None, BG("estadio", 0.35), num("ENQUANTO ISSO...", "rivais", tam=150)),
           P("Palmeiras", BG("estadio", 0.3), {"tipo": "numero", "valor": "PALMEIRAS", "rotulo": "LIBERTADORES E BRASILEIRÕES", "tam": 190, "em": "Palmeiras"}),
           P("Flamengo", BG("estadio", 0.3), num("FLAMENGO", "Flamengo", rotulo="POTÊNCIA FINANCEIRA", tam=190)),
           P("São", F("torcida24", brilho=0.45), car("FICOU PARA TRÁS", "trás.", y=300))],
"contas": [P(None, BG("estadio", 0.3), num("AS CONTAS", "contas", tam=200)),
           P("Ano", BG("estadio", 0.3), lista([("GASTA MAIS DO QUE ARRECADA", "gastava"), ("EMPRÉSTIMOS", "empréstimos"), ("RECEITAS ANTECIPADAS", "antecipava")], y=200)),
           P("dívida,", BG("morumbi", 0.35), num("DÍVIDA ↑", "dívida,", rotulo="CRESCENDO SEM PARAR", tam=220))],
"casares": [P(None, F("casares2", rx="62%"), num("JULIO CASARES", "Casares", antes="2020", tam=150)),
            P("promessa", F("casares1"), car("A PROMESSA", "promessa", x=1300, y=300))],
"pau21": [P(None, F("pau21", brilho=0.45), cap("CAPÍTULO 6", "O RESPIRO")),
          P("2021,", F("crespo", rx="64%"), num("CRESPO", "Crespo,", antes="MAIO DE 2021", tam=190)),
          P("venceu", F("pau21b", foco="50% 30%"), plac("SAO", "PAL", 2, 0, SP, "palmeiras.png", "FINAL · PAULISTÃO", "2021", em="Palmeiras")),
          P("encerrou", F("pau21"), car("FIM DO JEJUM", "títulos.", x=600, y=280))],
"sula22": [P(None, BG("estadio", 0.35), num("2022", "2022,", rotulo="FINAL DA SUL-AMERICANA", tam=220)),
           P("perdeu", BG("estadio", 0.3), plac("IDV", "SAO", 2, 0, "independiente-del-valle.png", SP, "FINAL · SUL-AMERICANA", "CÓRDOBA", em="Independiente")),
           P("título", F("torcida24", brilho=0.4), car("FICOU PARA DEPOIS", "depois.", y=300))],
"cdb23": [P(None, F("cdb23d", brilho=0.5), num("2023", "2023,", rotulo="A NOITE MAIS FELIZ EM ANOS", tam=220)),
          P("Dorival", F("dorival", rx="62%"), num("DORIVAL", "Dorival", antes="DE VOLTA", tam=190)),
          P("Venceu", F("cdb23c", foco="50% 40%"), plac("FLA", "SAO", 0, 1, "flamengo.png", SP, "FINAL · IDA · MARACANÃ", "2023", em="Venceu")),
          P("empatou", F("cdb23b"), plac("SAO", "FLA", 1, 1, SP, "flamengo.png", "FINAL · VOLTA · MORUMBI", "24/09/2023", em="empatou")),
          P("primeiro", F("cdb23b", kb=(1.1, 1.2)), car("1ª COPA DO BRASIL", "Copa", y=280))],
"super24": [P(None, F("super24b"), plac("PAL", "SAO", 0, 0, "palmeiras.png", SP, "SUPERCOPA · PÊNALTIS 2 × 4", "2024", em="Supercopa")),
            P("Palmeiras,", F("super24a"), car("SUPERCOPA 2024", "pênaltis.", y=280)),
            P("estádio", F("torcida24", brilho=0.55), num("MORUMBIS", "MorumBIS,", antes="NOVO NOME", tam=200)),
            P("torcida", F("torcida26b"), car("VOLTA A ACREDITAR", "acreditar.", y=300))],
"ilusao": [P(None, F("super24a", kb=(1.12, 1.2), brilho=0.4), car("O PROBLEMA", "problema.", y=300)),
           P("Para", BG("estadio", 0.3), num("GASTOS", "gastando", rotulo="ACIMA DO QUE PODIA", tam=200)),
           P("conta", BG("morumbi", 0.3), car("A CONTA CHEGA", "chegando.", y=320))],
"bilhao": [P(None, BG("morumbi", 0.35), cap("CAPÍTULO 7", "O COLAPSO")),
           P("dívida", BG("estadio", 0.35), num(em="bilhão", conta=1, prefixo="+R$ ", sufixo=" BILHÃO", rotulo="DE DÍVIDA")),
           P("Salários", F("protesto1", brilho=0.5), car("SALÁRIOS ATRASADOS", "atrasar.", y=300))],
"impeachment": [P(None, F("casares2", rx="38%"), car("IMPEACHMENT", "impeachment", x=1350, y=300, tam=130)),
                P("cento", BG("estadio", 0.35), num(em="cento", conta=188, rotulo="VOTOS NO CONSELHO", tam=260)),
                P("primeiro", F("casares1"), car("O PRIMEIRO DA HISTÓRIA", "primeiro", x=1250, y=300)),
                P("Dias", BG("estadio", 0.35), car("RENUNCIOU", "renuncia,", y=360, tam=170))],
"massis": [P(None, BG("estadio", 0.35), num("HARRY MASSIS", "Massis.", antes="PRESIDENTE INTERINO", tam=150)),
           P("primeira", BG("morumbi", 0.3), car("SEM DINHEIRO", "dinheiro.", y=300, tam=150)),
           P("crise", F("protesto2", rx="62%"), car("CRISE NO CAMPO", "campo.", x=600, y=300))],
"campo26": [P(None, BG("estadio", 0.38), num("10", "dez", rotulo="JOGOS SEGUIDOS SEM VENCER", tam=280)),
            P("torcida,", F("torcida26"), car("PROTESTO", "protestar.", y=300, tam=140)),
            P("agora", F("protesto3"), car("FORA!", "protestar.", x=1400, y=260))],
"faixa": [P(None, F("torcida26b", brilho=0.5), num("16 MIL", "dezesseis", rotulo="TORCEDORES NO MORUMBIS", tam=220)),
          P("faixa", BG("estadio", 0.35), faixa("ATÉ QUANDO FICAREMOS JOGANDO PARA NÃO CAIR?", "faixa", fonte="FAIXA DA TORCIDA NO MORUMBIS, NOV/2026"))],
"tabela": [P(None, F("protesto2", rx="62%"), num("11º", "décimo", rotulo="BRASILEIRÃO 2026", tam=260)),
           P("quarenta", BG("estadio", 0.35), num(em="quarenta", conta=49, rotulo="PONTOS", tam=260)),
           P("completou", F("protesto2", rx="38%"), num("18", "dezoito", rotulo="ANOS SEM BRASILEIRÃO", tam=280)),
           P("clube", F("br2008a", kb=(1.1, 1.2), brilho=0.35), car("DO HEXA AO JEJUM", "hexacampeão", y=300))],
"eleicao": [P(None, F("eleicao", brilho=0.5), cap("CAPÍTULO 8", "E AGORA?")),
            P("São", F("eleicao"), car("ELEIÇÃO · 10/12", "presidente.", y=280)),
            P("Marcelo", BG("estadio", 0.35), num("CANDIDATO ÚNICO", "único.", antes="MARCELO PORTUGAL GOUVÊA", tam=150)),
            P("herdar", BG("morumbi", 0.3), lista([("DÍVIDA BILIONÁRIA", "dívida"), ("TORCIDA CANSADA", "cansada")], y=220))],
"licao": [P(None, F("aerea", kb=(1.0, 1.12)), car("NENHUM GIGANTE ESTÁ LIVRE", "queda.", y=300)),
          P("clube", F("sp05c", brilho=0.4), lista([("ESTÁDIO", "estádio,"), ("ESTRUTURA", "estrutura,"), ("BASE", "base"), ("TÍTULOS", "títulos")], y=200)),
          P("perdeu", F("protesto1", brilho=0.4), lista([("BRIGAS POLÍTICAS", "políticas,"), ("TROCAS DE TÉCNICO", "técnico"), ("CONTAS QUE NÃO FECHAVAM", "fechavam.")], y=200)),
          P("grandeza", F("torcida26"), car("A GRANDEZA NÃO SOME", "some.", y=300)),
          P("Morumbi", F("torcida24"))],
"pergunta": [P(None, F("caos", rx="58%"), num("O SOBERANO VAI VOLTAR?", "voltar?", tam=130))],
"cta": [P(None, BG("estadio", 0.3), {"tipo": "fim", "em": 0.2})],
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
cenas = []
for cid, txt in T:
    cenas.append({"id": cid, "texto": txt, "planos": V[cid]})
H = {"id": "quedaspfc2", "titulo": "A QUEDA DO SOBERANO", "formato": "16:9",
     "chaves": ["Soberano", "bilhão", "impeachment", "cair", "Mundial", "mundo", "Liverpool", "Barcelona", "Milan", "Libertadores", "tricampeão", "tri", "Ceni", "Rogério", "Telê", "Raí",
                "Sul-Americana", "rebaixamento", "corrupção", "renunciou", "renuncia", "jejum", "dívida", "Copa", "Supercopa", "conta", "dinheiro", "salários", "Brasileirão", "Justiça",
                "Muricy", "Juvenal", "hexacampeão", "demitido", "Diniz", "Aguirre", "Bauza", "Dorival", "Crespo", "Casares", "Flamengo", "Palmeiras", "voltar", "queda"],
     "musica": {"auge": "biblioteca/musica/epic-blockbuster-2.mp3", "queda": "biblioteca/musica/tension.mp3", "fim": "biblioteca/musica/dark-ambient.mp3"},
     "atos": [[0, "queda", 0.0], [2, "auge", 20.0], [11, "queda", 0.0], [29, "auge", 60.0], [34, "queda", 90.0], [40, "fim", 20.0]],
     "cenas": cenas}
json.dump(H, open("historias/quedaspfc2.json", "w"), ensure_ascii=False, indent=1)
print("cenas", len(cenas), "planos", sum(len(c["planos"]) for c in cenas))
