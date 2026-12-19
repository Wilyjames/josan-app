# C 19.12.2026 (fin des vagues, B 868bb73079) — Folge von reancrer-1219.py / 1219b / einzustand-a53-3-1219.py : seit #154 (93edc60ba5)
# haben sich 12 gelesene Dateien geändert (fix:rollen_recht_1219, perf:planspiel_vorladen_1219, Planspiel A5, #149 lookbehind, Z1 FARBE-R,
# AUDIT-SELBST D5, A23, A61). EinZustand.jsx ist seit c0b0b26225 unverändert (bereits nachgelesen). Gleiches Verfahren : git diff von
# 93edc60ba5 bis HEAD, Verweise « datei:zeile » nachgeführt, Tranchen gestreckt, jede getroffene Tranche bekommt den Befund (« Nachgelesen 19.12c »).
# Danach : node docs/ablaeufe-1216/dissection/d5bis/zusammenfuehren.mjs. Keine Datei der Paie gelesen.
# Usage (Wurzel des Repos) : python3 -I docs/ablaeufe-1216/dissection/d5bis/reancrer-1219c.py
import json, re, subprocess, glob
H = "docs/ablaeufe-1216/dissection/d5bis"
B = "93edc60ba5"
N = "Nachgelesen 19.12c (Diff seit {b}): "
BASES = {
 "src/modules/planspiel1215/host/appDaten.jsx": "fix:rollen_recht_1219 : autopilot_stufen_lesen et le miroir seulement si rechtOderListe1219(\"sonder.vollzugriff\", profil, PLANSPIEL_LEITUNG) (AUS : PLANSPIEL_LEITUNG.includes) ; PLANSPIEL A5 (planspiel:spiegel_1217, AUS : rien posé) : imports spiegel.js + zustandStand, app.bruecken (getter) et app.spiegelZeilen en lecture seule, Leitung seulement, aucune lecture neuve. Lesen nur.",
 "src/modules/planspiel1215/host/quellen.js": "fix:rollen_recht_1219 : LESER autonomie/modelle et rechteAus.netzLeitung par rechtOderListe1219(\"sonder.vollzugriff\", …) ; VITESSE 4 · 2 (perf:planspiel_vorladen_1219, AUS : jamais appelée) : quellenVorziehen part au clic, la première lecture par défaut (même profil, même jour, < VORGEZOGEN_MS 30 s) reprend la promesse, une fois ; _vorgezogenVergessen pour les bancs. Mêmes lectures, aucune écriture.",
 "src/modules/planspiel1215/host/quellenLeser.js": "fix:rollen_recht_1219 : import rechtOderListe1219, l'ansicht cockpit lit !rechtOderListe1219(\"sonder.vollzugriff\", profil, PLANSPIEL_LEITUNG) (AUS : !PLANSPIEL_LEITUNG.includes). Rein.",
 "src/modules/planspiel1215/host/spaet.js": "VITESSE 4 : réexporte quellenVorziehen de quellen.js (perf:planspiel_vorladen_1219 ; AUS : jamais appelée). Rien d'autre.",
 "src/modules/planspiel1215/lesen/hilfe/ficheSaeubern.js": "#149 (1) lookbehind-gen : un motif chaîne commençant par « (?<vor> » passe par vorErsatz (lib/vorErsatz.js) au lieu de new RegExp ; sinon inchangé (RegExp, repli lookbehindErsatz). Pur.",
 "src/modules/zwillingRegler/conceptReste/TitulareZiele.jsx": "Z1 FARBE-R (zwilling:farbe_premium_1213 via farbeAn, AUS : le nom tel que le serveur l'écrit) : ohneNamen (« Ohne Namen » ou vide) → « Konto ohne Namen » + data-zp-ohne-name. Ansicht nur.",
 "src/modules/zwillingRegler/etape7/ReglerSeite.jsx": "AUDIT-SELBST D5 (fix:ziele_soll_1219, AUS : à l'octet) : le Soll de la liste par listeSoll1219 / listeSollText1219 (serveur, sinon « nicht gelesen » au lieu de 90 « abgeleitet ») et la tuile sans Soll par kachelOhneSoll1219 (au lieu de « – »). Ansicht nur.",
 "src/modules/zwillingRegler/reglerPremium/SzenarienPremium.jsx": "Z1 FARBE-R : import farbeAn ; data-zp-ab sur le scénario choisi seulement si farbeAn() (AUS : rien). Ansicht nur.",
 "src/modules/zwillingRegler/reglerPremium/UebersichtVerlaufPremium.jsx": "Z1 FARBE-R : farbeAn() lu une fois ; AN : « Vertretung: » + nom ou « Keine Vertretung » (zr-mit/zr-ohne-vertretung) ; AUS : le span d'hier. Ansicht nur.",
 "src/modules/zwillingRegler/reglerPremium/ZielePremium.jsx": "Z1 FARBE-R : ReglerHuelle pose data-zp-farbe et la feuille ZP_FARBE_TOKENS + REGLER_FARBE_CSS (farbeStil.js) seulement si farbeAn() ; AUS : ni attribut ni feuille. Ansicht nur.",
 "src/modules/zwillingRegler/selbst/selbst.js": "A23 : commentaires seuls — vorschauSatz : N, M, K, X comptés par le serveur (zwilling_selbst_vorschau, count(*) zwilling_katalog ; netz_automatik_heute), plus de nombres d'exemple 661/104/765. Code inchangé.",
 "src/modules/zwillingRegler/stand.js": "A61 (DOSSIER) : schalterAn importé de lib/schalterKarte.js (lecteur pur de la même carte read_from) au lieu de data/backendFlag.js. Même lecture.",
}
GEN = set()
ALLE = list(BASES) + sorted(GEN)
def hunks(f):
    out = subprocess.run(["git", "diff", "-U0", B, "HEAD", "--", f], capture_output=True, text=True).stdout
    return [tuple(int(x) if x else 1 for x in m) for m in re.findall(r"^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@", out, re.M)]
def mapper(hs):
    def m(n):
        d = 0
        for (a, la, b, lb) in hs:
            if la == 0:
                if n > a: d += lb
                continue
            if n >= a + la: d += lb - la; continue
            if n >= a: return (n - a + b) if la == lb else b   # ligne remplacée : le début du bloc nouveau
        return n + d
    return m
H_, MAP, TOTAL = {}, {}, {}
for f in ALLE:
    H_[f] = hunks(f); MAP[f] = mapper(H_[f]); TOTAL[f] = sum(1 for _ in open(f))
POSEE = open("supabase/migrations/20261217120200_vernetzung_schutz_regler.sql").read()   # Verweise einer gesetzten Migration bleiben (COORD 18.12)
def ziel(f, n): return n if f"'{f}:{n}'" in POSEE else MAP[f](n)
RX = re.compile("(" + "|".join(re.escape(f) for f in sorted(ALLE, key=len, reverse=True)) + r"):(\d+)")
def walk(x):
    if isinstance(x, str): return RX.sub(lambda mo: f"{mo.group(1)}:{ziel(mo.group(1), int(mo.group(2)))}", x)
    if isinstance(x, list): return [walk(v) for v in x]
    if isinstance(x, dict): return {k: walk(v) for k, v in x.items()}
    return x
def dump(j, raw):
    for ind in (1, 2):
        for nl in ("\n", ""):
            if json.dumps(json.loads(raw), ensure_ascii=False, indent=ind) + nl == raw: return json.dumps(j, ensure_ascii=False, indent=ind) + nl
    raise SystemExit("Format nicht reproduzierbar")
geaendert = []
for p in sorted(glob.glob(f"{H}/lot-*.befunde.json")) + [f"{H}/korrekturen.json", f"{H}/verkettung.json", f"{H}/D5-erzeugt.json"]:
    raw = open(p).read()
    neu = RX.sub(lambda mo: f"{mo.group(1)}:{ziel(mo.group(1), int(mo.group(2)))}", raw)   # Text ersetzen : das Format bleibt
    json.loads(neu)
    if neu != raw: open(p, "w").write(neu); geaendert.append(p)
for p in sorted(glob.glob(f"{H}/lot-*.registre.json")):
    raw = open(p).read(); alt = json.loads(raw)
    j = walk(alt); F = j["fichiers"]
    for f in [f for f in F if f in ALLE]:
        e = F[f]; hs = H_[f]; m = MAP[f]; tr = e["tranches"]; neu = []
        for i, (a, b, c) in enumerate(tr):
            na = 1 if i == 0 else neu[-1][1] + 1
            nb = TOTAL[f] if i == len(tr) - 1 else max(na, m(b))
            trifft = any(h[2] <= nb and h[2] + max(h[3], 1) - 1 >= na for h in hs)
            if f in BASES and trifft and "Nachgelesen 19.12c" not in c: c = c + " · " + N.format(b=B) + BASES[f]
            neu.append([na, nb, c])
        e["lignes"] = TOTAL[f]; e["tranches"] = neu
    if j != alt: open(p, "w").write(dump(j, raw)); geaendert.append(p)
print("geändert:", geaendert)
