# ROUGES 6/6, 23.12.2026 (h98, 4494228e4d4) — RÉANCRAGE D1, base 425c6f4b61d : même procédé que d1-reancrer-1223i.py, qui passe avant. Chaque diff et le fichier
# neuf ont été lus en entier le 23.12. Aucun fichier de paie ouvert. Usage (racine du dépôt), UNE fois : python3 -I docs/ablaeufe-1216/dissection/d1-reancrer-1223j.py
#   puis : node …/d1-registre.mjs ; node …/d1-nachlesen.mjs (0 manque) ; node scripts/ablaeufe-1216/rassembler.mjs
import json, re, subprocess, glob, os
H = "docs/ablaeufe-1216/dissection"
N = "Nachgelesen 23.12 (Diff seit {b}): "
M = "src/modules/"
B = "425c6f4b61d"
BASES = {
 "src/legacy/App.jsx": (B, "« kann nicht » reçu dans les messages : la case, sa couleur et la question « Bestätigte Schicht ändern? » en tiennent compte (absagePruefer) ; la Lage reçoit les Absagen et ouvre le Leistungsnachweis de la bonne Schicht (lnZielVon) ; « ohne LN » nomme ses jours ; l'écran vide dit « nicht gelesen » quand il manque des semaines. Aucune écriture neuve."),
 M + "abwesenheit/wirkung.js": (B, "le conducteur malade ou en congé : ses passagers l'apprennent par fahrerAbwesendFolge, avec le `sage` du même geste ; clé éteinte : null, comme avant."),
 M + "dispoteam/komm/KommVollbild.jsx": (B, "l'essai des onglets visibles en plein écran (kommReiter1223) est retiré. Aucune écriture."),
 M + "durchfuehrung/lageZuerst.js": (B, "les heures doublées avec Krank ne comptent que les Schichten confirmées ; singulier et pluriel accordés. Pur."),
 M + "einsatzsteuerung/components/NichtGesendetMarke.jsx": (B, "une Absage reçue passe avant « nicht gesendet » (KannNichtMarke). Affichage seul."),
 M + "ma-design/MaHeute.jsx": (B, "la carte « Morgen » se place sous la Schicht ; sans elle, la page d'hier. Affichage seul."),
 M + "ma-design/MaHeuteTor.jsx": (B, "« Geändert » reste au-dessus de Heute, la carte du soir passe sous la Schicht (josan:zwilling_eins_1223). Affichage seul."),
 M + "maDesign2/plan/Plan.jsx": (B, "le conducteur absent est dit à côté de son nom (FahrerImPlan). Affichage seul."),
 M + "maHeute/components/SchichtFahrgemeinschaft.jsx": (B, "la date de la Fahrgemeinschaft s'écrit à l'allemande dans les phrases (tagDe). Texte seul."),
}
SCHON_HEAD = set()
ALLE = list(BASES)

def hunks(f):
    out = subprocess.run(["git", "diff", "-U0", BASES[f][0], "HEAD", "--", f], capture_output=True, text=True, check=True).stdout
    return [tuple(int(x) if x else 1 for x in m) for m in re.findall(r"^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@", out, re.M)]
def mapper(hs, ende=False):
    def m(n):
        d = 0
        for (a, la, b, lb) in hs:
            if la == 0:
                if n > a: d += lb
                continue
            if n >= a + la: d += lb - la; continue
            if n >= a:
                if la == lb: return n - a + b
                return (b + max(lb, 1) - 1) if ende else b   # ligne remplacée : début du bloc nouveau (fin de tranche : sa fin)
        return n + d
    return m
H_, MAP, MAPE, TOTAL = {}, {}, {}, {}
for f in ALLE:
    H_[f] = hunks(f); MAP[f] = mapper(H_[f]); MAPE[f] = mapper(H_[f], True); TOTAL[f] = sum(1 for _ in open(f))

def rx(fs): return re.compile("(" + "|".join(re.escape(f) for f in sorted(fs, key=len, reverse=True)) + r"):(\d+)")
RX_ALLE, RX_OHNE = rx(ALLE), rx([f for f in ALLE if f not in SCHON_HEAD])
def ersetzen(s, R): return R.sub(lambda mo: f"{mo.group(1)}:{MAP[mo.group(1)](int(mo.group(2)))}", s)
def dump(j, raw, text=None):
    for ind in (1, 2):
        for nl in ("\n", ""):
            if json.dumps(json.loads(raw), ensure_ascii=False, indent=ind) + nl == raw: return json.dumps(j, ensure_ascii=False, indent=ind) + nl
    # registre mis en page à la main (d1-lecture/bestdurch1.json : une entrée « "<f>": { "lignes": N, "tranches": [ » puis une
    # tranche par ligne) : seuls les blocs des fichiers touchés sont réécrits dans la même mise en page, le reste du texte reste.
    t = text
    for f, e in j.get("fichiers", {}).items():
        if f not in BASES: continue
        mo = re.search(r'^(\s*)' + re.escape(json.dumps(f)) + r': \{ "lignes": \d+, "tranches": \[\n(.*?)\n(\s*)\]\}', t, re.M | re.S)
        if not mo:   # l'entrée tient sur une ligne (mab3.json) : seule cette ligne est réécrite
            mo = re.search(r'^(\s*)' + re.escape(json.dumps(f)) + r': \{ "lignes": \d+, "tranches": \[(.*)\] ?\}(,?)$', t, re.M)
            if mo:
                t = t[:mo.start()] + f'{mo.group(1)}{json.dumps(f)}: {{ "lignes": {e["lignes"]}, "tranches": {json.dumps(e["tranches"], ensure_ascii=False)} }}{mo.group(3)}' + t[mo.end():]; continue
        if not mo:   # dispoteam2.json : « "<f>": {"lignes": N, "tranches": [[…]]} » sur une ligne
            mo = re.search(r'^(\s*)' + re.escape(json.dumps(f)) + r': \{"lignes": \d+, "tranches": \[.*\]\}(,?)$', t, re.M)
            if mo:
                t = t[:mo.start()] + f'{mo.group(1)}{json.dumps(f)}: {json.dumps({"lignes": e["lignes"], "tranches": e["tranches"]}, ensure_ascii=False)}{mo.group(2)}' + t[mo.end():]; continue
        if not mo: raise SystemExit(f"format non reproductible : {f}")
        ein = mo.group(1) + " "
        zeilen = ",\n".join(f"{ein}[{a}, {b}, {json.dumps(c, ensure_ascii=False)}]" for a, b, c in e["tranches"])
        t = t[:mo.start()] + f'{mo.group(1)}{json.dumps(f)}: {{ "lignes": {e["lignes"]}, "tranches": [\n{zeilen}\n{mo.group(3)}]}}' + t[mo.end():]
    if json.loads(t) != j: raise SystemExit("mise en page à la main : le texte réécrit ne redonne pas le registre")
    return t

geaendert = []
# 1) renvois « fichier:ligne » des sorties de D1 (texte remplacé : le format reste)
for p in [f"{H}/D1.json", f"{H}/D1.md"] + sorted(glob.glob(f"{H}/d1-teile/*.json")):
    raw = open(p).read(); neu = ersetzen(raw, RX_OHNE)
    if p.endswith(".json"): json.loads(neu)
    if neu != raw: open(p, "w").write(neu); geaendert.append(p)
# 2) registres de lecture : renvois reportés, tranches reportées / étendues, constat sur chaque tranche touchée
for p in sorted(glob.glob(f"{H}/d1-lecture/*.json")) + sorted(glob.glob(f"{H}/d1-nachlesen-1218-*.json")):
    raw = open(p).read(); alt = json.loads(raw)
    j = json.loads(ersetzen(raw, RX_ALLE)); F = j.get("fichiers", {})
    for f in [f for f in F if f in BASES]:
        e = F[f]; hs = H_[f]; tr = sorted(e["tranches"], key=lambda t: t[0]); neu = []
        for i, (a, b, c) in enumerate(tr):
            na = 1 if i == 0 else neu[-1][1] + 1
            nb = TOTAL[f] if i == len(tr) - 1 else max(na, MAPE[f](b))
            trifft = any(h[2] <= nb and h[2] + max(h[3], 1) - 1 >= na for h in hs)
            if trifft: c = c + " · " + N.format(b=BASES[f][0]) + BASES[f][1]
            neu.append([na, nb, c])
        e["lignes"] = TOTAL[f]; e["tranches"] = neu
    if j != alt:
        aus = dump(j, raw, ersetzen(raw, RX_ALLE)); open(p, "w").write(aus); geaendert.append(p)

print("geändert:", geaendert)

# fichiers neufs, lus en entier
NEU = {
 M + "bestaetigung/components/KannNichtMarke1223.jsx": "planung:absage_im_plan_1223 (AUS : rien) : la case du Wochenplan dit « kann nicht » avec l'heure du message, l'icône seule sur la carte ; le motif n'y est pas montré. Affichage seul, aucune écriture.",
}
for f, c in NEU.items():
    p = f"{H}/d1-lecture/nachlesen1221.json"; raw = open(p).read(); j = json.loads(raw); n = sum(1 for _ in open(f))
    j["fichiers"][f] = {"lignes": n, "tranches": [[1, n, "Neu, gelesen 23.12 : " + c]]}; open(p, "w").write(dump(j, raw))
