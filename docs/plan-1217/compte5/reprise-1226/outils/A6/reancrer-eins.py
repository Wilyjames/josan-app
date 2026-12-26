# C2-ROUGES-SUITE 23.12.2026 (h97) — RÉANCRAGE de D1, D2 et D5 en une fois, après une réunion : les lignes citées suivent leur code.
# Une ligne dans un bloc réécrit est cherchée dans le bloc neuf par son TEXTE (exact, puis le plus proche) ; sinon le début du bloc.
# Le constat ajouté le dit : le contenu des changements n'est PAS relu ici. Les fichiers neufs et les écritures neuves restent rouges : ils se
# lisent et s'inscrivent à la main. La paie (lohn/) seulement avec LOHN : ses renvois de lignes, rien d'autre. Usage (racine du dépôt), UNE fois par base :
#   python3 -I docs/ablaeufe-1216/dissection/reancrer-alles-1223d.py <base> [D3D4|LOHN|D5]
#   puis : d1-registre.mjs, d1-nachlesen.mjs, d2-zusammenfuehren.mjs, d2-md.mjs, d5bis/zusammenfuehren.mjs
import json, re, subprocess, sys, glob, os, difflib
BASE = sys.argv[1]; D = "docs/ablaeufe-1216/dissection"
SATZ = f"Lignes réancrées le 23.12 (diff depuis {BASE}) ; le contenu du changement n'est pas relu ici."
LOHN = re.compile(r"(^|/)lohn[^/]*$|lohnsaetze|src/lib/lohn|src/modules/lohn/|AbwesenheitenView|vertretungQuelle|lohnPruefung")
def git(*a): return subprocess.run(["git", *a], capture_output=True, text=True, check=True).stdout
CIBLES = sorted(glob.glob(f"{D}/d2-lots/*.json")) + [f"{D}/d2-korrekturen.json", f"{D}/d2-stufen-referenz.json", f"{D}/D1.json", f"{D}/D1.md"] \
  + sorted(glob.glob(f"{D}/d1-teile/*.json")) + sorted(glob.glob(f"{D}/d1-lecture/*.json")) + sorted(glob.glob(f"{D}/d1-nachlesen-1218-*.json")) \
  + sorted(glob.glob(f"{D}/d5bis/lot-*.json")) + [f"{D}/d5bis/korrekturen.json", f"{D}/d5bis/verkettung.json", f"{D}/d5bis/D5-erzeugt.json"]
if len(sys.argv) > 2 and sys.argv[2] == "D3D4":   # second passage du même jour : D3 et D4 seulement
    CIBLES = [f"{D}/D3.json", f"{D}/D3.md", f"{D}/D4.json", f"{D}/D4.md"] + sorted(glob.glob(f"{D}/d3/*.json")) + sorted(glob.glob(f"{D}/d4-teile/*.json"))
if len(sys.argv) > 2 and sys.argv[2] == "LOHN":   # les renvois de la dissection paie (lignes seulement, aucune formule, aucune donnée)
    LOHN = re.compile(r"(?!)")
    CIBLES = sorted(glob.glob(f"{D}/lohn/lot-*.json")) + [f"{D}/lohn/{x}.json" for x in ("korrekturen", "verkettung", "einstiege-andere")]
if len(sys.argv) > 2 and sys.argv[2] == "D5":   # le relevé D5 seul (D1 et D2 déjà suivis par leurs propres scripts)
    CIBLES = sorted(glob.glob(f"{D}/d5bis/lot-*.json")) + [f"{D}/d5bis/korrekturen.json", f"{D}/d5bis/verkettung.json", f"{D}/d5bis/D5-erzeugt.json"]
CIBLES = ["docs/ablaeufe-1216/dissection/d3/teil-unterkunft.json",]
ALLES = "".join(open(p).read() for p in CIBLES)
F = [f for f in git("diff", "--name-only", "--diff-filter=M", BASE, "HEAD", "--", "src", "supabase", "scripts").split() if f in ALLES and not LOHN.search(f)]
H, NEU, ALT = {}, {}, {}
for f in F:
    H[f] = [tuple(int(x) if x else 1 for x in m) for m in re.findall(r"^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@", git("diff", "-U0", BASE, "HEAD", "--", f), re.M)]
    NEU[f] = open(f).read().split("\n"); ALT[f] = git("show", f"{BASE}:{f}").split("\n")
def total(f): return len(NEU[f]) - (1 if NEU[f][-1] == "" else 0)
def karte(f, n, ende=False):
    d = 0
    for a, la, b, lb in H[f]:
        if la == 0:
            if n > a: d += lb
            continue
        if n >= a + la: d += lb - la; continue
        if n >= a:
            if ende: return b + max(lb, 1) - 1
            if la == lb: return n - a + b
            alt = ALT[f][n - 1].strip(); block = [NEU[f][k - 1].strip() for k in range(b, b + lb)]
            if alt in block: return b + block.index(alt)
            r = [difflib.SequenceMatcher(None, alt, x).ratio() for x in block]
            return b + r.index(max(r)) if r and max(r) > 0.5 else max(b, 1)
        break
    return n + d
POSEE = open("supabase/migrations/20261217120200_vernetzung_schutz_regler.sql").read()   # renvois d'une migration posée : ils restent
RX = re.compile("(" + "|".join(re.escape(f) for f in sorted(F, key=len, reverse=True)) + r"):(\d+)")
def neu_text(s): return RX.sub(lambda m: m.group(0) if f"'{m.group(0)}'" in POSEE else f"{m.group(1)}:{karte(m.group(1), int(m.group(2)))}", s)
def tranche_text(f, e):
    tr = sorted(e["tranches"], key=lambda t: t[0]); neu = []
    for i, (a, b, c) in enumerate(tr):
        na = 1 if i == 0 else neu[-1][1] + 1
        nb = total(f) if i == len(tr) - 1 else max(na, karte(f, b, True))
        if any(h[2] <= nb and h[2] + max(h[3], 1) - 1 >= na for h in H[f]) and SATZ not in c: c += " · " + SATZ
        while nb - na + 1 > 300: neu.append([na, na + 299, c]); na += 300
        neu.append([na, nb, c])
    return neu
geaendert = []
for p in CIBLES:
    raw = open(p).read(); t = neu_text(raw)
    if p.endswith(".json"):
        j = json.loads(t); fs = j.get("fichiers") if isinstance(j, dict) else None
        treffer = [f for f in (fs or {}) if f in H]
        for f in treffer:
            e = fs[f]; e["tranches"] = tranche_text(f, e); e["lignes"] = total(f)
        if treffer:
            aus = None
            for ind in (None, 1, 2):
                for nl in ("\n", ""):
                    if json.dumps(json.loads(raw), ensure_ascii=False, indent=ind) + nl == raw: aus = json.dumps(j, ensure_ascii=False, indent=ind) + nl
            if aus is None:   # mis en page à la main : seules les entrées touchées sont réécrites, sur une ligne
                dec = json.JSONDecoder(); aus = t
                for f in treffer:
                    k = re.search(r"^\s*" + re.escape(json.dumps(f)) + r"\s*:\s*", aus, re.M); _, fin = dec.raw_decode(aus, k.end())
                    aus = aus[:k.end()] + json.dumps(fs[f], ensure_ascii=False) + aus[fin:]
                assert json.loads(aus) == j, p
            t = aus
    if t != raw: open(p, "w").write(t); geaendert.append(p)
print(len(F), "fichiers réancrés ;", len(geaendert), "relevés réécrits")
