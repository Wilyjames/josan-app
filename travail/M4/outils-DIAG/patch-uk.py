# Prépare/applique le remplacement tranché par DIAG sur la fiche
# urlaubKuerzungRepository.entscheiden : l'entrée ohne["MISSING REASON"] sort,
# un bloc "grund" entre juste après "recht". Format maison : UNE ligne par fiche.
import json, io, re, sys

GRUND = {
  "motif": "Grund ist Pflicht",
  "quelle": "src/modules/lohn/urlaubKuerzung.js:57",
  "eingabe": {"maId": "m01", "name": "Mitarbeiter 1", "jahr": 2026, "monat": "2026-12",
               "vorschlag": {"tage": 2, "kuerzung": 0.5}, "entscheidung": "anwenden", "tage": 0.5,
               "grund": "", "anspruch": 30, "drole": "lohn", "akteur": "Lohnbuchhaltung"},
  "constat": ("14.11.2026 · LA SOURCE CONTRE LE G0 DU REGISTRE, GESTE JOUÉ : grund vide, blancs seuls ou clé absente → "
              "refus « Grund ist Pflicht », magasin vide, aucune ligne urlaubkuerzung_entschieden ; témoin avec motif : écrit. "
              "Mutant sans la ligne 57 : la porte accepte et écrit, donc la ligne 57 est seule juge. Le registre dit « ohne G0 » "
              "parce que le Sweep lit le validateur APPELÉ dans le corps de la porte, et kuerzungFehler l'est par kuerzungEintragen "
              "(l.68), un cran plus loin ; la sœur zuruecknehmen, qui porte son refus à l.85, est jugée verte (l.53). "
              "Banc : src/modules/lohn/__tests__/b5-entscheidung/b5-grund-pflicht-an-der-tuer.test.js"),
}

def transforme(ligne):
    m = re.match(r'^(\s*"urlaubKuerzungRepository\.entscheiden":\s*)(\{.*\})(,?)\s*$', ligne.rstrip("\n"))
    if not m: raise SystemExit("ANCRE : la ligne n'a pas la forme attendue")
    d = json.loads(m.group(2))
    if "grund" in d: raise SystemExit("DEJA FAIT : la fiche porte déjà un bloc grund")
    if "MISSING REASON" not in (d.get("ohne") or {}): raise SystemExit("ANCRE : ohne n'a pas MISSING REASON")
    del d["ohne"]["MISSING REASON"]
    out = {}
    for k, v in d.items():
        out[k] = v
        if k == "recht": out["grund"] = GRUND
    if "grund" not in out: raise SystemExit("ANCRE : pas de clé recht pour poser grund après")
    return m.group(1) + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + m.group(3) + "\n"

if __name__ == "__main__":
    src = sys.argv[1]
    lignes = io.open(src, encoding="utf-8").readlines()
    cibles = [i for i, l in enumerate(lignes) if '"urlaubKuerzungRepository.entscheiden":' in l]
    if len(cibles) != 1: raise SystemExit(f"ANCRE : {len(cibles)} ligne(s) de la fiche entscheiden")
    lignes[cibles[0]] = transforme(lignes[cibles[0]])
    io.open(src, "w", encoding="utf-8").writelines(lignes)
    print("fiche entscheiden : ohne['MISSING REASON'] retiré, bloc grund posé après recht")
