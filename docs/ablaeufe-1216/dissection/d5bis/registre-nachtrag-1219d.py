# Nachtrag 19.12 (d, réancrage final, tête de l'essai aa60adad16) au registre de lecture D2 (docs/ablaeufe-1216/dissection/registre-lecture.json).
# Un fichier du périmètre (tagesbericht, hors paie) est arrivé après la dernière lecture : zieleQuelle.js (RACCORD 19.12, 01c42051d0,
# porte des Ziele de « Heute zuerst », concept:v2_audit_10_4_1219). Lu en entier le 19.12 ; ce script ajoute ses tranches. Il REFUSE si
# le nombre de lignes réel diffère de celui lu (aucune entrée n'est écrite sans lecture) et ne touche aucune autre entrée.
import json, sys, pathlib
RACINE = pathlib.Path(__file__).resolve().parents[4]
REG = RACINE / "docs/ablaeufe-1216/dissection/registre-lecture.json"
NACHTRAG = {
  "src/modules/tagesbericht/zieleQuelle.js": (17, [
    [1, 7, "En-tête RACCORD 19.12 · porte des Ziele de « Heute zuerst » (E-1/E-2, concept:v2_audit_10_4_1219) : Tagesbericht ne nomme pas le module des Ziele (Brandmauer ⑨ de ziele-pglite) ; le module qui a le droit de lire les Ziele pose la porte à son chargement ; sans porte → null → « nicht gelesen », jamais un chiffre inventé ; module pur, aucun import."],
    [8, 17, "let QUELLE = null ; zieleQuellePorteSetzen(fn) pose la source si c'est une fonction, sinon la retire ; zieleQuelleLesen(drole) : porte posée → Promise de QUELLE(drole), sinon Promise.resolve(null) ; zieleQuelleGesetzt() pour les bancs. Aucune écriture, aucune lecture réseau ici."],
  ]),
}
def zeilen(p):
    t = (RACINE / p).read_text(encoding="utf-8")
    return len(t.split("\n")) - (1 if t.endswith("\n") else 0)
roh = REG.read_text(encoding="utf-8")
d = json.loads(roh)
if json.dumps(d, ensure_ascii=False, indent=1) + "\n" != roh and json.dumps(d, ensure_ascii=False, indent=1) != roh:
    sys.exit("format du registre inattendu : rien écrit")
F = d["fichiers"]
for pfad, (n, tranches) in NACHTRAG.items():
    if zeilen(pfad) != n: sys.exit(f"{pfad} : {zeilen(pfad)} lignes, lu {n} — relire avant d'inscrire")
    F[pfad] = {"lignes": n, "tranches": tranches}
d["fichiers"] = dict(sorted(F.items()))
REG.write_text(json.dumps(d, ensure_ascii=False, indent=1) + ("\n" if roh.endswith("\n") else ""), encoding="utf-8")
print("registre : +", len(NACHTRAG), "fichiers ;", len(F), "au total")
