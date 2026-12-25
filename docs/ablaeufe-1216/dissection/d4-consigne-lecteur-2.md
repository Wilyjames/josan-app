# DISSECTION-4bis — complément de la consigne d'un lecteur de lot (16.12, ordres de la Chefin n° 2 à 5)

Ce texte COMPLÈTE `d4-consigne-lecteur.md`, qui reste valable en entier : lecture ligne par ligne,
tranches avec constat réel, gestes, techniques, nonEcritures, outils `d4-teil-add.mjs` et `d4-teil-pruefen.mjs`.
Le contrôle `d4-teil-pruefen.mjs` vérifie aussi les champs ci-dessous.

## But de la Chefin
« Interconnecter tous les Abläufe de telle sorte que tous les Abläufe marchent tout seuls. »
Le but final est un jumeau AUTONOME. Le jumeau détecte un ÉVÉNEMENT, et le signal lance l'Ablauf qui y correspond.
Ensuite, il se COMPORTE selon le niveau d'autonomie réglé (1 à 5). Tout doit être réglable, et chaque réglage doit agir pour de vrai.
Hors de la paie, tout doit pouvoir tourner seul.

## Les niveaux, tels que le code les porte (à citer, ne pas réinventer)
- Les 5 niveaux sont `STUFEN` (`src/modules/zwillingRegler/etape7/stand.js:112`) : 1 Informieren, 2 Vorschlagen,
  3 Nach Ja ausführen, 4 Selbst in Grenzen, 5 Lernt selbst (« Noch nicht verfügbar »).
- Lecteur client par domaine : `autopilotStufe(domaine)` et `autopilotDarf(domaine, noetig)` (`src/lib/autopilot/autopilot.js:55-66`).
  La règle (`AUTOPILOT_REGEL`, l.37) : ≤ 2 propose, 3 prépare et attend un Ja, ≥ 4 agit seul.
  Il y a 8 domaines (l.12) : netz, plan, terrain, ln, geld, res, verw, komm. La paie n'a pas de domaine.
  Les valeurs viennent du serveur `autopilot_stufen_lesen` (`supabase/migrations/20261214120400_autopilot_lecteur.sql:28`).
  Le réglage par domaine passe par `zwilling_selbststaendigkeit_setzen` (`supabase/migrations/20261214120200_autopilot_autonomie.sql:286`).
- Réglage par ligne du catalogue jumeau : `zwilling_autonomie_setzen` (même migration, l.139 ; Chefin seule).
  Le plafond est `zwilling_autonomie_grenze` (l.107) : lohn 1, ancres de paie 2, geld 3 hors clé, sinon 4, et 5 avec seuil stufe5.
- Échelle du Netz : 0 à 3 par geste, `netz_motor_stufe` / `netz_steuerung_anwenden`
  (`supabase/migrations/20261201003100_netz_steuerung.sql`) ; un pas a aussi `netz_schritt_steuerung_*` (`20261204201000_…`).
- Exemple de code qui lit vraiment un niveau dans ton périmètre : `src/modules/verwaltung/autopilot/dokumentAnfordernAuto.js`.

## Ce que chaque Ablauf porte EN PLUS (champs du fragment, en plus de id/titre_de/schritte/weiter/weiter_extern)
```json
{ "ereignis": { "art": "db|frist|signal|eingabe", "quoi": "table.colonne insert/update | échéance/cron | Ablauf/signal amont | entrée de l'app (écran)", "ou": "src/…:l ou supabase/…sql:l" },
  "erkennung": { "heute": "fichier:ligne (fonction, trigger, cron, abonnement realtime) ou null", "brancher": "ce qu'il faut brancher pour que le jumeau le détecte seul (si heute null ou partiel)" },
  "signal_aus": [{ "art": "glocke|push|verlauf|chat|kv|rpc|event", "typ": "clé/type", "ou": "fichier:ligne", "soll": false }],
  "endSignal": "ce qui marque la fin de l'Ablauf dans le code (écriture/état), avec fichier:ligne, ou null",
  "domaene": "netz|plan|terrain|ln|geld|res|verw|komm|lohn",
  "regler": { "wo": ["fichier:ligne des réglages qui portent sur cet Ablauf : autopilotDarf, zwilling_autonomie_*, netz_motor_stufe, clé de schalter…"], "granularite": "ablauf|schritt|domaene|aucun" },
  "kette": "comment l'Ablauf suivant (weiter) démarre-t-il en niveau : hérite | propre (domaine X) | un seul curseur pour la chaîne | rien ne le démarre",
  "schutz": [{ "ou": "fichier:ligne", "plafond": "ex. paie 0 / garde-fou 1", "quoi": "…" }],
  "trous": ["Ablauf sans suite / suite déclenchée par rien / Regler ohne Wirkung… + le branchement proposé"],
  "alt": ["id de l'ancien catalogue (docs/ablaeufe-1216/katalog-v2-1216.json) si TU vois que ton code le porte — sinon rien, le coordinateur tranche"] }
```
Chaque Ablauf doit avoir au moins un élément dans `weiter`, `weiter_extern` ou un `endSignal` qui déclenche une suite.
Sinon, c'est un TROU : écris-le dans `trous` avec le branchement proposé.

## Ce que chaque PAS (`schritte[]`) porte EN PLUS
```json
{ "auto": "automatisch | automatisierbar | Entscheidung (Paie) | Lohn — à disséquer après décision de la Chefin",
  "auto_beleg": "automatisch : la fonction/cron/trigger qui le fait seul (fichier:ligne)",
  "regel": { "akteur": "autopilot|Regler|cron", "daten": "données lues (fichier:ligne)", "schwelle": "seuil/condition", "sichtbar": "signal laissé à l'humain", "zurueck": "comment revenir en arrière (fichier:ligne ou « fehlt »)" },
  "stufen": { "1": "ce que fait le jumeau au niveau 1 (signal)", "2": "option proposée", "3": "exécution après Ja", "4": "exécution seule, dans quelles bornes, avec quel délai d'opposition", "5": "apprentissage (quoi, à partir de quelles données)" },
  "ausfuehrung": { "1": "fichier:ligne du chemin qui l'EXÉCUTE vraiment aujourd'hui, ou « Regler ohne Wirkung »", "2": "…", "3": "…", "4": "…", "5": "…" } }
```
- « automatisch » : le code le fait déjà seul. Cite la fonction ou le cron.
- « automatisierbar » : écris TOUJOURS la `regel` (acteur, données citées, seuil, ce qui reste visible, retour en arrière).
  Il n'y a plus de pas « Entscheidung » nu : chaque décision humaine reçoit une règle automatique et passe en « automatisierbar ».
  Lexoffice est traité comme le reste : « automatisierbar », avec sa règle.
- Seule exception : la paie. Elle n'est pas lue. Si un pas débouche sur la paie, note seulement l'événement et le point d'entrée
  tel qu'il est appelé depuis du code non-paie, puis marque-le « Lohn — à disséquer après décision de la Chefin ».
- « Regler ohne Wirkung » : aucun chemin ne fait ce niveau aujourd'hui. Cela couvre trois cas :
  - un réglage existe mais rien ne le lit ;
  - il est lu mais ne change rien ;
  - il est réglé à l'écran mais ignoré côté serveur.
  Mets-le aussi dans `regler_ohne_wirkung` à la racine du fragment :
  `[{ "ablauf": "D4.…", "schritt": n, "stufe": k, "fall": "nicht gelesen|gelesen ohne Wirkung|serverseitig ignoriert", "brancher": "…" }]`.
- Cherche réellement le lecteur de niveau (`git grep -n "autopilotDarf\|autopilotStufe\|zwilling_autonomie_stufe\|netz_motor_stufe" -- src supabase`)
  avant d'écrire un chemin. Ne cite jamais un chemin que tu n'as pas lu.

## Racine du fragment, en plus
`regler_ohne_wirkung: [...]` ; `schutz: [...]` (les plafonds vus dans ton lot, avec leur ligne).
