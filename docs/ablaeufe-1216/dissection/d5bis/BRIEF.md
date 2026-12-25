# DISSECTION-5bis — consigne commune des lecteurs de lot

Périmètre central de l'autonomie : jumeau (zwilling*), autopilot, chaînes (ketten), erfahrung, diagnose,
planspiel1215, fonctions serveur et crons (supabase/functions, supabase/migrations du périmètre).

Objectif de la Chefin : un jumeau AUTONOME. Il détecte un ÉVÉNEMENT, le signal lance l'Ablauf, le jumeau se
COMPORTE selon le niveau d'autonomie réglé. Tout réglable, et un réglage doit AGIR pour de vrai. Abläufe enchaînés.

## Lecture
- Lire CHAQUE fichier de `d5bis/lot-NN.liste` de la ligne 1 à la dernière (Read par tranches offset/limit,
  ou `sed -n`). Jamais par grep seul. Seulement le CODE (pas les commentaires comme preuve d'un comportement).
- INTERDIT d'ouvrir la paie : lohn*, lohnsaetze, src/lib/lohn*, src/modules/lohn/**, AbwesenheitenView.jsx,
  woche.js, vertretungQuelle.js, src/modules/zwillingZustand/lohnPruefung.js. Un appel VERS la paie vu dans le
  code lu est noté dans `lohn_einstiege` avec la marque « Lohn — D-LOHN ».
- Registre : `d5bis/lot-NN.registre.json` = `{ "fichiers": { "<chemin>": { "lignes": N, "tranches": [[debut, fin, "Befund"], ...] } } }`.
  N = `wc -l` corrigé (nombre de lignes, dernière ligne sans \n comptée). Tranches contiguës 1..N, ≤ 150 lignes,
  chaque Befund en allemand, ≥ 12 caractères, précis : ce que fait le code, ce qu'il écrit, le profil, l'événement,
  le niveau, les bugs. Jamais « ok », « rien », « idem ».
- Vérifier : `node scripts/lecture/registre-pruefen.mjs docs/ablaeufe-1216/dissection/d5bis/lot-NN.registre.json $(cat docs/ablaeufe-1216/dissection/d5bis/lot-NN.liste)` → « LECTURE INTÉGRALE PROUVÉE ».

## Les 5 niveaux (code : STUFEN, src/modules/zwillingRegler/etape7/stand.js:112)
1 Informieren · 2 Vorschlagen · 3 Nach Ja ausführen · 4 Selbst in Grenzen · 5 Lernt selbst.
Lieux de réglage connus : Regler (zwillingRegler), RPC autopilot_stufen_lesen (src/lib/autopilot/autopilot.js),
netzSteuerung 0–3 (src/modules/planspiel1215/gesten/netzSteuerung.js, tagesbericht NetzSteuerung.jsx),
RPC zwilling_autonomie_setzen, katalog.js (niveau par défaut, `schutz` plafonne à 1).

## Befunde : `d5bis/lot-NN.befunde.json` (textes en allemand, preuves `fichier:ligne`)
```json
{
  "lot": 1,
  "ablaeufe": [{
    "id": "D5.<modul>.<nomCamel>",
    "titel_de": "…",
    "ereignis": { "art": "db_schreiben|frist_cron|signal|app_eingabe", "text_de": "…", "beleg": "f:l" },
    "erkennung": { "heute": "fonction/trigger/cron f:l ou null", "fehlt_de": "ce qu'il faut brancher, ou null" },
    "signal": { "name": "…", "beleg": "f:l ou null" },
    "schritte": [{
      "nr": 1, "geste": "<modul>.<geste>", "titel_de": "…", "beleg": "f:l",
      "schreibt": "table / KV / RPC", "profil": "<profil>", "auch": [], "rechtZeile": "f:l", "schirm": "f.jsx:l ou null",
      "stufen": { "1": "ce que fait le jumeau", "2": "…", "3": "…", "4": "…", "5": "…" },
      "ausfuehrung": { "1": "f:l ou null", "2": "…", "3": "…", "4": "…", "5": "…" },
      "regler": { "wo": "Regler|autopilot_stufen_lesen|netzSteuerung|zwilling_autonomie_setzen|katalog|keiner", "ebene": "ablauf|schritt|bereich|global|keine", "beleg": "f:l" },
      "schutz": "null ou id de schutz"
    }],
    "endSignal": { "name": "…", "beleg": "f:l ou null" },
    "weiter": ["D5.… (démarré par le code)"],
    "weiter_soll": [{ "nach": "D5.… ou texte", "anschluss_de": "branchement proposé" }],
    "verkettung_stufe": { "art": "geerbt|eigen|ein_regler|keine", "beleg": "f:l ou null" },
    "katalog_alt": ["ids des 53 Abläufe modèles (src/lib/zwilling/katalogModelle-1204.gen.json) que cet Ablauf porte"]
  }],
  "regler_ohne_wirkung": [{ "id": "…", "art": "nie_gelesen|gelesen_ohne_wirkung|server_ignoriert", "regler": "…", "beleg": "f:l", "anschluss_de": "…" }],
  "schutz": [{ "id": "…", "art": "lohn_0|garde_1|…", "deckel": 0, "beleg": "f:l", "text_de": "…", "als_regler_de": "comment en faire un réglage (défaut = aujourd'hui)" }],
  "lohn_einstiege": [{ "beleg": "f:l", "text_de": "…", "marke": "Lohn — D-LOHN" }],
  "katalog_alt": [{ "id": "<id modèle>", "urteil": "ersetzt|identisch|veraltet", "durch": "D5.… ou null", "beleg": "f:l" }],
  "schreibgesten": [{ "id": "<modul>.<geste>", "beleg": "f:l", "schreibt": "…", "profil": "…", "rechtZeile": "f:l" }],
  "zweifel": ["…"]
}
```
Un niveau qu'aucun code n'exécute : `ausfuehrung["n"] = null` et `stufen["n"]` commence par « Regler ohne Wirkung: ».
Profil = celui que le DROIT du code admet (roles.js, SCHREIB_BEREICHE, darfSchreiben, migrations/policies),
jamais une personne. `system` pour un cron / une fonction serveur sans personne.
Aucun nom réel, aucun secret, ne jamais afficher l'environnement. Ne rien modifier hors de `d5bis/lot-NN.*`.
Pas de git add / commit : la session principale commite.
