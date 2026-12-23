# C2-ROUGES-SUITE 23.12.2026 — le catalogue V2 (rassembler.mjs) lit D1 dans la copie figée D1.gestern-1222.json, que
# reancrer-alles-1223d.py ne suivait pas : ses renvois de lignes restaient en arrière (une ligne vide citée, ablaeufe-v2-1216 rouge).
#   ① LEER : renvois à une ligne vide, au-delà du fichier, ou à un fichier déplacé, relus un par un dans le code et corrigés partout ;
#   ② la copie figée reprend de D1.json les LIGNES, jamais les textes : seulement où le texte sans ses numéros est le même
#     (NEU_GELESEN : quatre gestes relus depuis dans D1, dont les listes de renvois ont changé ; leurs champs de renvois sont repris).
#   LAISSÉ tel quel : ZielBezugWahl.jsx:164 (écran de tagesbericht.zielbezugSetzen, vraie ligne : 60). Avec un écran valide, le geste
#     devient le Schritt 4 de d2_tagesbericht_tagesbericht_schreiben et décale 4 → 5, 5 → 6, 6 → 7, or ces numéros sont déjà posés en base
#     (jumeau_katalog_1216 et suite). À décider avec une migration, pas ici.
# Idempotent. Usage (racine du dépôt), après reancrer-alles : python3 -I docs/ablaeufe-1216/dissection/reancrer-gestern-1223f.py
#   puis d1-registre.mjs … (voir reancrer-alles) et node scripts/ablaeufe-1216/rassembler.mjs
import glob, json, re
D = "docs/ablaeufe-1216/dissection"
TB, UJ = "src/modules/tagesbericht/components/ZielBezugWahl.jsx", "src/modules/verwaltung/components/UrlaubJahreswechselKnopf.jsx"
LEER = {
 "src/lib/geld.js:626": "src/lib/geld.js:627", "src/modules/anschlaege/components/MsgsView.jsx:151": "src/modules/mitteilungen/MsgsView.jsx:151",
 "src/modules/autopilotPlanung/tauschAuto.js:21": "src/modules/autopilotPlanung/tauschAuto.js:23", "src/modules/autopilotPlanung/tauschAuto.js:27": "src/modules/autopilotPlanung/tauschAuto.js:32",
 "src/modules/bestaetigung/components/AblehnungKorrigieren.jsx:216": "src/modules/bestaetigung/components/AblehnungKorrigieren.jsx:34",
 "src/modules/bestaetigung/versionierung.js:396": "src/modules/bestaetigung/versionierung.js:115",
 "src/modules/dateien/components/BaustellenPostfach.jsx:1424": "src/modules/dateien/components/BaustellenPostfach.jsx:1425",
 "src/modules/dispoteam/komm/MaFaden.jsx:21": "src/modules/dispoteam/komm/MaFaden.jsx:22", "src/modules/koordination/components/GfKontrolle.jsx:21": "src/modules/koordination/components/GfKontrolle.jsx:22",
 "src/modules/ln/hooks.js:479": "src/modules/ln/hooks.js:477", "src/modules/ln/hooks.js:953": "src/modules/ln/hooks.js:952",
 "src/modules/ma-profil/ProfilMaquette.jsx:473": "src/modules/ma-profil/ProfilMaquette.jsx:474", "src/modules/maB3/MaterialMa.jsx:35": "src/modules/maB3/MaterialMa.jsx:36",
 "src/modules/maB3/TankNachtraeglich.jsx:217": "src/modules/maB3/TankNachtraeglich.jsx:100", "src/modules/planspiel1215/lesen/signale.js:257": "src/modules/planspiel1215/lesen/signale.js:264",
 "src/modules/projekte/lnVersand/LnVersandDaten.js:56": "src/modules/projekte/lnVersand/lnVersandDaten.js:68",
 "src/modules/projekte/qmFreigabe.js:174": "src/modules/projekte/qmFreigabe.js:176", "src/modules/projekte/qmFreigabe.js:211": "src/modules/projekte/qmFreigabe.js:213",
 "src/modules/tagesbericht/ablaufRepository.js:127": "src/modules/tagesbericht/ablaufRepository.js:130",
 f"{TB}:150": f"{TB}:46", f"{TB}:153": f"{TB}:49", f"{TB}:156": f"{TB}:52", f"{TB}:161": f"{TB}:57", f"{TB}:167": f"{TB}:63",
 "src/modules/verwaltung/autopilot/schalter.js:36": "src/modules/verwaltung/autopilot/schalter.js:10",
 f"{UJ}:97": f"{UJ}:68", f"{UJ}:99": f"{UJ}:50", f"{UJ}:117": f"{UJ}:68",
 "supabase/functions/ln-mail/index.ts:280": "supabase/functions/ln-mail/index.ts:284",
}
NEU_GELESEN = {"abwesenheit.urlaubAenderungAnnehmen", "ma-profil.passwortAendern", "maB3.tankNotfallEinreichen", "maDesign2.praesenzMelden"}
def leer(n):   # ne corrige que ce qui est encore vide ou hors du fichier : rejoué plus tard, il ne touche pas une ligne redevenue juste
    f, z = n.rsplit(":", 1)
    try: t = open(f).read().split("\n")
    except OSError: return True
    return int(z) > len(t) or not t[int(z) - 1].strip()
OFFEN = {k: v for k, v in LEER.items() if leer(k)}
RL = re.compile("(" + "|".join(re.escape(k) for k in OFFEN) + r")(?!\d)") if OFFEN else re.compile(r"(?!)")
ZIEL = [p for p in glob.glob(f"{D}/**/*.json", recursive=True) + glob.glob(f"{D}/**/*.md", recursive=True) if "/lohn/" not in p]
n1 = 0
for p in ZIEL:
    s = open(p).read(); t, k = RL.subn(lambda m: OFFEN[m.group(1)], s)
    if k: open(p, "w").write(t); n1 += k
R = re.compile(r"((?:[\w./()\[\]-]+)\.(?:jsx?|mjs|sql|ts|css)):(\d+)")
ohne = lambda s: R.sub(r"\1:#", s)
n2 = 0
def gleich(a, b, nah):
    global n2
    if isinstance(a, dict) and isinstance(b, dict):
        return {k: gleich(v, b[k], nah) if k in b else v for k, v in a.items()}
    if isinstance(a, list) and isinstance(b, list):
        if a and all(isinstance(x, dict) and x.get("id") for x in a):
            m = {x.get("id"): x for x in b if isinstance(x, dict)}
            return [gleich(x, m[x["id"]], x["id"] in NEU_GELESEN) if x["id"] in m else x for x in a]
        if len(a) == len(b): return [gleich(x, y, nah) for x, y in zip(a, b)]
        if nah and all(isinstance(x, str) for x in a + b): n2 += 1; return b
        return a
    if isinstance(a, str) and isinstance(b, str) and a != b and R.search(a) and (ohne(a) == ohne(b)): n2 += 1; return b
    return a
P = f"{D}/D1.gestern-1222.json"; roh = open(P).read(); A, B = json.loads(roh), json.load(open(f"{D}/D1.json"))
for ind in (None, 1, 2):
    for nl in ("\n", ""):
        if json.dumps(A, ensure_ascii=False, indent=ind) + nl == roh: form = (ind, nl)
C = {k: (v if k in ("fichiers",) else gleich(v, B[k], False) if k in B else v) for k, v in A.items()}
open(P, "w").write(json.dumps(C, ensure_ascii=False, indent=form[0]) + form[1])
print(n1, "renvois vides corrigés ;", n2, "textes de la copie figée recalés sur D1")
