# C2-ROUGES-SUITE p6 (21.12.2026, prod ea05d52206) — RÉANCRAGE D-LOHN, même procédé que d5bis/reancrer-1220.py et reancrer-1219c.py.
# La garde de paie des tests est retirée (ordre du Chef, a008fbceed) : src/lib/woche.js et src/lib/schichtKern.js ont été relus.
# Depuis la lecture de D-LOHN (lot 01, 16.12 : woche.js à b29640e39f, 1482 lignes), UN fichier du périmètre a changé :
# src/lib/woche.js (L9 SCHICHT-KERN, 7c42b5186a, 21.12 : 1383 lignes). git diff de b29640e39f à HEAD ; renvois « fichier:ligne »
# reportés ; tranches reportées et étendues ; chaque tranche touchée reçoit le constat « Nachgelesen 21.12 (Diff seit b29640e39f): … ».
# Deux renvois tombent dans le bloc REMPLACÉ (corps de weekEinsaetze, ancien 835-931) et sont posés à la main, relus :
#   woche.js:835 (export function weekEinsaetze) → woche.js:832 (la même fonction exportée, qui délègue au noyau) ;
#   woche.js:928 (la porte : e.wirk = NICHT_BESTAETIGT) → schichtKern.js:178 (la même ligne, mot pour mot, dans weekEinsaetzeKern).
# Montants et noms : aucun. Aucune formule de paie n'est touchée (documentation seulement).
# Usage (racine du dépôt) : python3 -I docs/ablaeufe-1216/dissection/lohn/reancrer-1221.py
#   puis : node docs/ablaeufe-1216/dissection/lohn/zusammenfuehren.mjs (DL.json, DL.md, registre-lecture.json)
import json, re, subprocess, glob
H = "docs/ablaeufe-1216/dissection/lohn"
F = "src/lib/woche.js"
B = "b29640e39f"
N = "Nachgelesen 21.12 (Diff seit {b}): "
BEFUND = ("L9 SCHICHT-KERN (7c42b5186a, 21.12, autorisation du Chef ; « des extractions seulement, aucune formule ne change ») : "
  "import en tête de effektiveZelle, schnappschuss et weekEinsaetzeKern depuis ./schichtKern.js, effektiveZelle et schnappschuss réexportées "
  "(déplacées mot pour mot : même corps) ; le corps de weekEinsaetze vit dans schichtKern.js#weekEinsaetzeKern (relu ligne à ligne contre "
  "l'ancien 835-931 : identique, seule la tête change) ; ce qui vit dans la paie y entre par WOCHE_UMGEBUNG (gelé) : netMinutes et "
  "statusWirkung de lib/lohn.js, effektiveZelle, durchfuehrungStatus, istBestandGeschuetzt, torBestaetigt, TOR, DURCHFUEHRUNG_GELADEN, "
  "NICHT_DURCHGEFUEHRT, NICHT_BESTAETIGT, BESTAETIGUNG_PFLICHT_AB ; weekEinsaetze(week) = weekEinsaetzeKern(week, WOCHE_UMGEBUNG) : même liste, "
  "même net (pause du plan), même porte de confirmation (NICHT_BESTAETIGT, unbestaetigt), même Ausfall payé. Seul écart relu : TOR et "
  "DURCHFUEHRUNG_GELADEN sont lus une fois à l'entrée au lieu de chaque Schicht — rien ne les écrit pendant la boucle, même valeur. "
  "Aucune écriture, aucun montant changé.")
SONDER = {835: "src/lib/woche.js:832", 928: "src/lib/schichtKern.js:178"}   # relus à la main (bloc remplacé)

out = subprocess.run(["git", "diff", "-U0", B, "HEAD", "--", F], capture_output=True, text=True, check=True).stdout
HS = [tuple(int(x) if x else 1 for x in m) for m in re.findall(r"^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@", out, re.M)]
def mapper(ende=False):
    def m(n):
        d = 0
        for (a, la, b, lb) in HS:
            if la == 0:
                if n > a: d += lb
                continue
            if n >= a + la: d += lb - la; continue
            if n >= a:
                if la == lb: return n - a + b
                return (b + max(lb, 1) - 1) if ende else b
        return n + d
    return m
MAP, MAPE = mapper(), mapper(True)
TOTAL = sum(1 for _ in open(F))
RX = re.compile(re.escape(F) + r":(\d+)(?!\d)")
def ziel(n):
    if n in SONDER: return SONDER[n]
    a, la = next(((a, la) for (a, la, b, lb) in HS if la and a <= n < a + la and la != lb), (None, None))
    if a is not None: raise SystemExit(f"{F}:{n} tombe dans un bloc remplacé : à relire à la main (SONDER)")
    return f"{F}:{MAP(n)}"
def ersetzen(s): return RX.sub(lambda mo: ziel(int(mo.group(1))), s)
def dump(j, raw):
    for ind in (1, 2):
        for nl in ("\n", ""):
            if json.dumps(json.loads(raw), ensure_ascii=False, indent=ind) + nl == raw: return json.dumps(j, ensure_ascii=False, indent=ind) + nl
    raise SystemExit("format non reproductible")
geaendert = []
for p in sorted(glob.glob(f"{H}/lot-*.befunde.json")) + [f"{H}/korrekturen.json", f"{H}/verkettung.json", f"{H}/einstiege-andere.json"]:
    raw = open(p).read(); neu = ersetzen(raw); json.loads(neu)   # texte remplacé : le format reste
    if neu != raw: open(p, "w").write(neu); geaendert.append(p)
for p in sorted(glob.glob(f"{H}/lot-*.registre.json")):
    raw = open(p).read(); alt = json.loads(raw); j = json.loads(ersetzen(raw)); e = j.get("fichiers", {}).get(F)
    if e:
        tr = sorted(e["tranches"], key=lambda t: t[0]); neu = []
        for i, (a, b, c) in enumerate(tr):
            na = 1 if i == 0 else neu[-1][1] + 1
            nb = TOTAL if i == len(tr) - 1 else max(na, MAPE(b))
            trifft = any(h[2] <= nb and h[2] + max(h[3], 1) - 1 >= na for h in HS)
            if trifft and "Nachgelesen 21.12" not in c: c = c + " · " + N.format(b=B) + BEFUND
            neu.append([na, nb, c])
        e["lignes"] = TOTAL; e["tranches"] = neu
    if j != alt:
        aus = dump(j, raw); open(p, "w").write(aus); geaendert.append(p)
print("geändert:", geaendert)
