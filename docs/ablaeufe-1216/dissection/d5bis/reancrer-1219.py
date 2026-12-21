# C 19.12.2026 (ROUGE d5 / d5bis, COORD) — Folge von reancrer-1218b.py : sieben gelesene Dateien haben sich seit dem letzten
# Nachlesen (dc158d345f) geändert ; dazu verschob sich planspiel.gen.js (generiert, nur Zeilenverweise). Gleiches Verfahren :
# git diff von dc158d345f bis HEAD, Zeilenverweise « datei:zeile » in lot-*.befunde.json / lot-*.registre.json / korrekturen.json /
# verkettung.json / D5-erzeugt.json nachgeführt, Tranchen auf die neue Länge gestreckt, jede Tranche mit geändertem Bereich bekommt
# den Befund des Nachlesens (Marke « Nachgelesen 19.12 »). Danach : node docs/ablaeufe-1216/dissection/d5bis/zusammenfuehren.mjs.
# Keine Datei der Paie gelesen. Usage (Wurzel des Repos) : python3 -I docs/ablaeufe-1216/dissection/d5bis/reancrer-1219.py
import json, re, subprocess, glob
H = "docs/ablaeufe-1216/dissection/d5bis"
B = "dc158d345f"
N = "Nachgelesen 19.12 (Diff seit {b}): "
BASES = {
 "src/modules/planspiel1215/host/appDaten.jsx": "BAUSTELLEN 1218 (planspiel:baustellen_1218) : alle Baustellen der KW über ketteAus/baustellenQuellen/lesenBaustellen, Namensbuch nur bei voller Lektüre ; INNEN 1218 (planspiel:innen_ansicht_1218) : innenStammdatenLesen, innenQuellen, innenMotorBauen, Ansichten per import() ; ZEIT 1218 (planspiel:zeit_1218) : zeitHost per import(), außerhalb « Jetzt » keine Geste ; A39 namenNachRecht ; H6 Liste als Schicht. Lesen nur ; keine neue Schreibstelle.",
 "src/modules/planspiel1215/host/quellenLeser.js": "ZEIT 1218 : ketteAus/projekteDerWoche/quellenFuer nehmen `zeitraum` (Position des Zeitreglers ; AUS : nie übergeben, Startfenster wie vorher) ; D1 1218 : verteilungFuer(katalog1217An(), …) (planspiel:katalog_1217_1218 ; AUS : dieselbe Referenz). Rein, kein Schreiben.",
 "src/modules/planspiel1215/host/schalter.js": "Drei neue Schlüssel mit reinem Leser (nur « an » zählt) : planspiel:baustellen_1218 (baustellenAn), planspiel:design_premium_1218 (designAn, nur Form), planspiel:katalog_1217_1218 (katalog1217An). Kein Schreiben.",
 "src/modules/planspiel1215/lesen/fiche.js": "E8 (planspiel:ohne_maquette_1218, vom Host gelesen) : Option ohneMaquette — der feste Text des Relevés V23 entfällt, die Fiche gibt das Innere aus innen/zuordnung.gen.json, sonst « nicht gelesen » ; erfundene Namen der Übungswelt werden « nicht gelesen ». Ohne Option : identisch. Rein.",
 "src/modules/planspiel1215/lesen/signale.js": "F55 : EREIGNIS_ALT + chat_problem (einsatzleiter, projektmanager), nur bei zwilling:chat_ereignis_1219 (chatEreignisEin) ; AUS : « aus ». Rein.",
 "src/modules/planspiel1215/lesen/wasWaere.js": "CORRECTIF 19.12 (PLANSPIEL-2) : die Sätze von « Was wäre, wenn? » nennen die Wirkung statt vorher → nachher zu wiederholen (Ziele, Frist, Vertretung, Selbst). Rein, nur Texte.",
 "src/modules/zwillingRegler/selbst/selbst.js": "RACCORD C1 (fix:selbst_rueckgaengig_1218) : neue Tür `zuruecknehmen` (zwilling_selbststaendigkeit_zuruecknehmen mit p_version_erwartet, 40001 wenn die Version sich bewegt hat) ; AUS : keine Tür mehr ; `setzen` unverändert, eine Zeile tiefer.",
}
GEN = {"src/modules/planspiel1215/host/planspiel.gen.js"}   # generiert : nur Zeilenverweise, kein Befund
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
            if f in BASES and trifft and "Nachgelesen 19.12" not in c: c = c + " · " + N.format(b=B) + BASES[f]
            neu.append([na, nb, c])
        e["lignes"] = TOTAL[f]; e["tranches"] = neu
    if j != alt: open(p, "w").write(dump(j, raw)); geaendert.append(p)
print("geändert:", geaendert)
