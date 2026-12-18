# PLANSPIEL-3 · 18.12.2026 — lot SPRACHE 1218 (C, sur ordre de la coordination) : les textes FRANÇAIS visibles du relevé
# figé src/modules/planspiel1215/lesen/fiche.gen.json (venus de la maquette V23) passent en allemand.
# Étape d'après scripts/planspiel-1215/fiche-auszug.cjs : à rejouer après chaque régénération du relevé. Idempotent.
# Remplacement de PHRASES exactes (jamais un mot isolé : « listen.json#rattachement » est une ancre de fichier, elle reste).
# Le JSON est réécrit dans sa forme compacte d'origine (même octets hors phrases remplacées).
# Usage : python3 -I scripts/planspiel-1218/fiche-sprache.py
import json, os, sys

WURZEL = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
DATEI = os.path.join(WURZEL, "src/modules/planspiel1215/lesen/fiche.gen.json")
PHRASEN = [
    ("recalcul après envoi du plan", "Neuberechnung nach dem Planversand"),
    ("analyse lancée par l'autopilote", "Analyse vom Autopiloten gestartet"),
    ("rattache chaque ordre à sa ligne du catalogue et à son niveau", "verknüpft jeden Auftrag mit seiner Katalogzeile und seiner Stufe"),
    ("une seule main : niveau de la ligne", "eine einzige Hand: Stufe der Zeile"),
    ("(comparée", "(verglichen"),
    ("dans le rang :", "im Rang:"),
    ("(éteinte : décision RH de la proprié", "(aus: Personalentscheidung der Inhaberin"),
    ("(éteinte)", "(aus)"),
    ("„Ce qui existe déjà“", "„Was es schon gibt“"),
]
roh = open(DATEI, encoding="utf-8").read()
d = json.loads(roh)
if json.dumps(d, ensure_ascii=False, separators=(",", ":")) != roh.rstrip("\n"):
    sys.exit("fiche.gen.json n'est plus dans sa forme compacte : rien écrit")
zaehl = {a: 0 for a, _ in PHRASEN}
def neu(v):
    if isinstance(v, str):
        for a, b in PHRASEN:
            if a in v: zaehl[a] += v.count(a); v = v.replace(a, b)
        return v
    if isinstance(v, list): return [neu(x) for x in v]
    if isinstance(v, dict): return {k: neu(x) for k, x in v.items()}
    return v
d = neu(d)
open(DATEI, "w", encoding="utf-8").write(json.dumps(d, ensure_ascii=False, separators=(",", ":")) + ("\n" if roh.endswith("\n") else ""))
print({a[:30]: n for a, n in zaehl.items()})
