# Nachtrag 19.12 au registre de lecture D2 (docs/ablaeufe-1216/dissection/registre-lecture.json).
# Deux fichiers du périmètre (tagesbericht, hors paie) sont arrivés après la dernière lecture :
# mzGeteilt1218.js (perf:mz_schnell_1218) et v2BueroRelais.js (A52 (b), concept:v2_buero_listen_1219).
# Lus en entier le 19.12 ; ce script ajoute leurs tranches. Il REFUSE si le nombre de lignes réel
# diffère de celui lu (aucune entrée n'est écrite sans lecture) et ne touche aucune autre entrée.
import json, sys, pathlib
RACINE = pathlib.Path(__file__).resolve().parents[4]
REG = RACINE / "docs/ablaeufe-1216/dissection/registre-lecture.json"
NACHTRAG = {
  "src/modules/tagesbericht/mzGeteilt1218.js": (36, [
    [1, 10, "En-tête VITESSE 4 · V2-MZ, clé perf:mz_schnell_1218 : la lecture tagesbericht_mein_zwilling_lesen partait 2-3 fois (MeinZwilling.jsx, v2/ansicht/mz/host.jsx, planspiel1215/host/quellen.js) ; AN = appel en vol partagé, copie par appelant, rien gardé après la réponse, personne connectée dans la clé ; AUS = appel d'hier. Nachgelesen 19.12."],
    [11, 20, "Imports schalterAn (lib/schalterKarte.js) et verlaufAkteur (lib/akteurKarte.js) ; MZ_SCHNELL_SCHALTER exporté ; mzSchnellAn try/catch → false (AUS à l'octet) ; Map imFlug personne→promesse ; kopie = structuredClone si objet (sinon la valeur) ; wer = JSON de verlaufAkteur ou « ? ». Aucune écriture serveur, aucune paie."],
    [21, 36, "mzGeteilt(rufen, an) : AUS → rufen() tel quel ; AN → une promesse par personne, retirée de imFlug dès réponse ou erreur (weg compare la référence), chaque appelant reçoit p.then(kopie) ; _mzGeteiltLeeren pour les bancs. L'erreur se propage à tous les appelants en vol (pas de cache d'échec)."],
  ]),
  "src/modules/tagesbericht/v2BueroRelais.js": (20, [
    [1, 9, "En-tête RELAIS V2 (A52 (b), AUDIT-11 n°25) hôte hors V2 : Vertretungsplan et Fristen-Woche déjà lus par l'app sont déposés tels quels dans anschluss/appStand.js appStandTeilMelden ; clé concept:v2_buero_listen_1219, AUS/absente/illisible → rien chargé ni déposé ; une réponse { fehler } jamais déposée ; même référence rendue. Import schalterAn. Nachgelesen 19.12."],
    [10, 20, "SCHALTER = concept:v2_buero_listen_1219 (égal à V2_BUERO_LISTEN, banc) ; an() try/catch → false ; v2BueroRelais(feld)(antwort) : si AN et objet sans fehler, import dynamique de ../v2/anschluss/appStand.js puis appStandTeilMelden({[feld]: antwort}), échec avalé ; rend toujours antwort. Lecture seule, aucune paie."],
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
