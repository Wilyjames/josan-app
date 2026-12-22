# C2-ROUGES-SUITE p12 (22.12.2026, prod h85 59a908adc3) — RÉANCRAGE D-LOHN, suite de reancrer-1221.py (même procédé).
# Lecture de la paie autorisée (COORD2 22.12 01:44Z). Depuis reancrer-1221 (woche.js à 1383 lignes), UN changement de woche.js :
# L9b c4ca161580 (21.12) — l'import de la ligne 2 et le bloc 83-134 (fpEsc, fpTeile, fpAltAnkern, fingerprint, normZeit, normOrt,
# normFeld, gleicherFingerprint ; vergleicheSchnappschuss … ) remplacé par 2 lignes de renvoi : déplacés MOT POUR MOT dans
# lib/schichtKern.js (puis, C2-ROUGES p10 a510ab5350, les 8 fonctions d'empreinte dans la feuille lib/schichtNorm.js), réexportés
# par woche.js sous les mêmes noms. git diff de 7c42b5186a à HEAD ; renvois « fichier:ligne » reportés (386→336, 596→546, 832→782,
# 931→881, relus : même texte) ; aucun renvoi ne tombait dans le bloc remplacé ; la tranche touchée reçoit le constat
# « Nachgelesen 22.12 ». Hors périmètre, cité : schichtKern.js:178 → schichtKern.js:289 (la porte e.wirk = NICHT_BESTAETIGT,
# même ligne mot pour mot, décalée par L9b et p10).
# Montants et noms : aucun. Aucune formule de paie n'est touchée (documentation seulement).
# Usage (racine du dépôt) : python3 -I docs/ablaeufe-1216/dissection/lohn/reancrer-1222.py
#   puis : node docs/ablaeufe-1216/dissection/lohn/zusammenfuehren.mjs (DL.json, DL.md, registre-lecture.json)
import json, re, subprocess, glob
H = "docs/ablaeufe-1216/dissection/lohn"
F = "src/lib/woche.js"
B = "7c42b5186a"
N = "Nachgelesen 22.12 (Diff seit {b}): "
BEFUND = ("L9b (c4ca161580, 21.12, décision du Chef) : import de la ligne 2 élargi ; le bloc 83-134 (empreinte et normalisation : "
  "fpEsc, fpTeile, fpAltAnkern, fingerprint, normZeit, normOrt, normFeld, gleicherFingerprint) déplacé MOT POUR MOT dans "
  "lib/schichtKern.js puis lib/schichtNorm.js (C2-ROUGES p10), réexporté ici sous les mêmes noms ; aucune formule, aucun montant, "
  "aucune écriture ne change.")
SONDER = {}   # aucun renvoi dans le bloc remplacé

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
KERN = {"src/lib/schichtKern.js:178": "src/lib/schichtKern.js:289"}   # relu à la main (L9b + p10 : même ligne, décalée)
RXK = re.compile("|".join(re.escape(k) + r"(?!\d)" for k in KERN))
def ersetzen(s): return RXK.sub(lambda mo: KERN[mo.group(0)], RX.sub(lambda mo: ziel(int(mo.group(1))), s))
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
            if trifft and "Nachgelesen 22.12" not in c: c = c + " · " + N.format(b=B) + BEFUND
            neu.append([na, nb, c])
        e["lignes"] = TOTAL; e["tranches"] = neu
    if j != alt:
        aus = dump(j, raw); open(p, "w").write(aus); geaendert.append(p)
print("geändert:", geaendert)
