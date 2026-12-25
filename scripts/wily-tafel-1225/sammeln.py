# S2 25.12.2026 — sammelt, was saetze-hoeren.mjs in der App erlebt hat : python3 sammeln.py <lauf.jsonl> … ; schreibt beweis.tsv (id, Profil, Satz, Stand, Text der Karte). Erfundene Welt.
# Stand : zurueck = Ja, Wirkung gelesen, Rückgängig gelesen ; ja = Ja und Wirkung gelesen ; sonst was Wily gesagt hat.
import json, sys, os, re
H = os.path.dirname(os.path.abspath(__file__)); P = os.path.join(H, "beweis.tsv"); D = {}
if os.path.exists(P):
    for l in open(P, encoding="utf-8"):
        p = l.rstrip("\n").split("\t")
        if len(p) == 5 and p[0] != "id": D[(p[0], p[1])] = p
ALLE = {g["id"] for g in json.load(open(os.path.join(H, "auftraege.json"), encoding="utf-8"))}
REGLER = {"0": "regler_frage", "1": "regler_frage", "2": "regler_frage", "6": "regler_stufe", "9": "regler_frage", "10": "regler_frage", "12": "regler_frage", "13": "regler_frage"}
def kennung(i):
    if re.fullmatch(r"regler\d+", i): return REGLER.get(i[6:], "regler_setzen")
    j = re.sub(r"\d$", "", i); return i if i in ALLE or j not in ALLE else j
RANG = {"zurueck": 4, "ja": 3, "antwort": 2, "karte": 1, "fehler": 0}
for f in sys.argv[1:]:
    for l in open(f, encoding="utf-8"):
        x = json.loads(l); s = x["satz"] if isinstance(x["satz"], str) else " / ".join(x["satz"]); ja, weg = x.get("nachJa") or "", x.get("nachWeg") or ""; t = (weg or ja or x.get("t") or "").split("☆", 1)[-1]
        gut = "usgeführt." in ja and "icht vollständig ausgeführt" not in ja and "Nicht ausgeführt" not in ja
        st = "fehler" if x.get("fehler") else "zurueck" if gut and weg and re.search(r"zurückgenommen|rückgängig gemacht|Zurückgenommen|wieder", weg) else "ja" if gut else "antwort" if not x.get("karte") else "karte"
        if ja: i = t.find("usgeführt."); t = t[max(i - 1, 0):]
        k = (kennung(x["id"]), x["drole"]); neu = [k[0], k[1], s, st, re.sub(r"\s+", " ", t).strip()[:300]]
        if k not in D or RANG[st] >= RANG.get(D[k][3], 0): D[k] = neu
with open(P, "w", encoding="utf-8") as o:
    o.write("id\tprofil\tsatz\tstand\ttext\n"); [o.write("\t".join(D[k]) + "\n") for k in sorted(D)]
c = {}; [c.__setitem__(v[3], c.get(v[3], 0) + 1) for v in D.values()]; print(len(D), c)
