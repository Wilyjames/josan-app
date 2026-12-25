# D-LOHN — consigne commune des lecteurs de lot (dissection de la paie)

Périmètre : la PAIE (src/modules/lohn/**, src/lib/lohn*, lohnsaetze*, woche.js, vertretungQuelle.js,
AbwesenheitenView.jsx, lohnPruefung.js, et les migrations SQL de paie).

Objectif de la Chefin : un jumeau AUTONOME. Il détecte un ÉVÉNEMENT, le signal lance l'Ablauf, le jumeau se
COMPORTE selon le niveau d'autonomie réglé. Tout réglable, et un réglage doit AGIR pour de vrai. Abläufe enchaînés.

## Lecture
- Lire CHAQUE fichier de `lohn/lot-NN.liste` de la ligne 1 à la dernière (Read par tranches offset/limit,
  ou `sed -n`). Jamais par grep seul. Seulement le CODE (pas les commentaires comme preuve d'un comportement).
- EXCEPTION ACCORDÉE PAR LA CHEFIN pour cette mission seulement : on LIT la paie ligne par ligne (« même la paie doit
  être reliée, si un jour je veux que la paie fonctionne à l'autonomie la plus élevée »). INTERDIT absolu : modifier
  une ligne de calcul de paie ou de code applicatif. Écrire seulement `lohn/lot-NN.*`.
- `lohn_einstiege` devient ici `einstiege` : pour chaque entrée de `docs/ablaeufe-1216/dissection/lohn/einstiege-andere.json`
  (D2, D4, D5bis) qui touche un fichier ou une fonction de TON lot, dis quel Ablauf de paie la reçoit :
  `{ "quelle": "D4|D2/…|D5bis", "eintrag": "<texte court ou beleg>", "ablauf": "DL.<id>", "beleg": "f:l" }`.
- Les modèles `monatsabschluss_lohn` et `vorschuss` (src/lib/zwilling/katalogModelle-1204.gen.json) : si ton lot
  porte leur code, juge-les dans `katalog_alt` (ersetzt | identisch | veraltet) avec la preuve `fichier:ligne`.
- Registre : `lohn/lot-NN.registre.json` = `{ "fichiers": { "<chemin>": { "lignes": N, "tranches": [[debut, fin, "Befund"], ...] } } }`.
  N = `wc -l` corrigé (nombre de lignes, dernière ligne sans \n comptée). Tranches contiguës 1..N, ≤ 150 lignes,
  chaque Befund en allemand, ≥ 12 caractères, précis : ce que fait le code, ce qu'il écrit, le profil, l'événement,
  le niveau, les bugs. Jamais « ok », « rien », « idem ».
- Vérifier : `node scripts/lecture/registre-pruefen.mjs docs/ablaeufe-1216/dissection/lohn/lot-NN.registre.json $(cat docs/ablaeufe-1216/dissection/lohn/lot-NN.liste)` → « LECTURE INTÉGRALE PROUVÉE ».

## Les 5 niveaux (code : STUFEN, src/modules/zwillingRegler/etape7/stand.js:112)
1 Informieren · 2 Vorschlagen · 3 Nach Ja ausführen · 4 Selbst in Grenzen · 5 Lernt selbst.
Lieux de réglage connus : Regler (zwillingRegler), RPC autopilot_stufen_lesen (src/lib/autopilot/autopilot.js),
netzSteuerung 0–3 (src/modules/planspiel1215/gesten/netzSteuerung.js, tagesbericht NetzSteuerung.jsx),
RPC zwilling_autonomie_setzen, katalog.js (niveau par défaut, `schutz` plafonne à 1).

## Befunde : `lohn/lot-NN.befunde.json` (textes en allemand, preuves `fichier:ligne`)
```json
{
  "lot": 1,
  "ablaeufe": [{
    "id": "DL.<modul>.<nomCamel>",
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
    "weiter": ["DL.… ou D5.… (démarré par le code)"],
    "weiter_soll": [{ "nach": "DL.…, D5.… ou texte", "anschluss_de": "branchement proposé" }],
    "verkettung_stufe": { "art": "geerbt|eigen|ein_regler|keine", "beleg": "f:l ou null" },
    "katalog_alt": ["ids des 53 Abläufe modèles (src/lib/zwilling/katalogModelle-1204.gen.json) que cet Ablauf porte"]
  }],
  "regler_ohne_wirkung": [{ "id": "…", "art": "nie_gelesen|gelesen_ohne_wirkung|server_ignoriert", "regler": "…", "beleg": "f:l", "anschluss_de": "…" }],
  "schutz": [{ "id": "…", "art": "lohn_0|garde_1|…", "deckel": 0, "beleg": "f:l", "text_de": "…", "als_regler_de": "comment en faire un réglage (défaut = aujourd'hui)" }],
  "einstiege": [{ "quelle": "D4|D2/…|D5bis", "eintrag": "…", "ablauf": "DL.…", "beleg": "f:l" }],
  "katalog_alt": [{ "id": "<id modèle>", "urteil": "ersetzt|identisch|veraltet", "durch": "D5.… ou null", "beleg": "f:l" }],
  "schreibgesten": [{ "id": "<modul>.<geste>", "beleg": "f:l", "schreibt": "…", "profil": "…", "rechtZeile": "f:l" }],
  "zweifel": ["…"]
}
```
La Schutz de paie d'aujourd'hui (plafond 0 ou 1) : relève CHAQUE ligne qui la pose et décris, pour chaque niveau 1–5, ce que le jumeau ferait réellement et où il faudrait le brancher (sans rien coder). Un niveau qu'aucun code n'exécute : `ausfuehrung["n"] = null` et `stufen["n"]` commence par « Regler ohne Wirkung: ».
Profil = celui que le DROIT du code admet (roles.js, SCHREIB_BEREICHE, darfSchreiben, migrations/policies),
jamais une personne. `system` pour un cron / une fonction serveur sans personne.
Aucun nom réel, aucun secret, ne jamais afficher l'environnement. Ne rien modifier hors de `lohn/lot-NN.*`.
Pas de git add / commit : la session principale commite.
