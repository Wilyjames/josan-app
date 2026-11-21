# M8.css-desktop — point d'arrêt (2026-11-21T02:15:35Z)

## Les 9 lots rendus (tous poussés, tous avec RENDU au bus)
- css-d-plan-ist-gold 33c3c5467df56b84876b650309f68651849f1292
- css-d-lohn-kontrast e0677115b1ee762259054d79b5c6eaaa4ecf5e8c
- css-d-chatname f21e2a5ec53a7ad2ce568d451932dbd34097ac13
- css-d-frage-gefahr 8d22a7709a47bed98be2a6d56fcef7e39c752200
- css-d-glocke-zeit ca3289112871531b6103390b8ec3562708cf324f
- css-d-glocke-knopf a03f710ace8b152c6b529533ebeb8ef333746a83
- css-d-uk-leerstand 31ae5bda961cf7e2d3a833f4b2fc41510e8329b2
- css-d-uk-csv f5162b1fbae1e27099c127fe66991afc391e4f40
- css-d-kraftstoff-datum 224c897f9a5c33f26bb386546c0b702cb8429e6f

## Pour qui reprend
- Outils : `travail/M8/NUIT-1121/css-desktop/outils/`. Lancer vite en local (`TZ=Europe/Berlin npx vite --port 5195 --strictPort --host 127.0.0.1`, en arrière-plan AVEC un délai long : 30 min par défaut, il s'arrête sinon). Pour balayer sans être dérangé par les changements de branche : un second arbre (`git worktree add --detach /home/user/sonde <base>`, lien vers node_modules, vite sur 5196).
  - `balayage.mjs --profil <nom> [--nur v1,v2] [--tabs 0|1] [--tief 20] [--basis http://127.0.0.1:5196] --json f.json` puis `resume.mjs f.json`.
  - `capture.mjs --view <vue> [--tab "Texte"] [--klick "text=…||hat=…"] --sel <css> [--hat texte] --aus <chemin>` : clair + sombre, recadré. `capture-ma.mjs`, `capture-glocke*.mjs` pour la MA-App (monde palette, ma-13).
  - `chaine-lauf4.sh <dossier>` : la chaîne LAUF 4 ENTIÈRE sur la tête courante (codes nus, artefacts revertés) — exigée par M6 pour tout lot qui touche un JSX.
  - `src/__tests__/m8-nuit-css-d-1121/_dispo-1280.js` (dans les lots uk-leerstand et uk-csv, identique) : outil commun des bancs navigateur à 1280 px.
- Pièges mesurés cette nuit : (1) la feuille a deux plafonds EXACTS (p2.phasec-premium : 99 `!important`, 1595 couleurs en dur) : pas de `!important` ni de littéral #hex de plus — passer par un jeton (`var(--tx-muted)`, `var(--st-warn)`) ou `${C.x}` ; (2) une encre posée en ligne par un écran se bat sans !important avec `-webkit-text-fill-color` ; (3) la sonde en clic synthétique donne de fausses alertes sur les listes JosanWahl (les vérifier en vrai clic, `jw.mjs`) ; (4) couper les transitions avant de mesurer un thème (sinon couleurs à mi-fondu) ; (5) ignorer le contenu des `<details>` fermés.
- Reste à lire : voir « Pas encore lu » et « Constats non corrigés » de ECRANS.md.

## RELÈVE 2 — point d'arrêt (2026-11-21T05:12:54Z)
9 lots rendus, tous poussés avec RENDU :
- css-d-glocke-schliessen 90aaed4ec3 · css-d-lnw-bearbeiten f9206dc88c · css-d-kunden-regeln 05272f5564 · css-d-plan-kopie 2ddc397dee · css-d-plan-assistent 70a4775d98 (PILE styles.js, dans cet ordre, sur css-d-glocke-zeit ca32891128)
- css-d-dc-kategorien ab1606f5b9 · css-d-plan-bereitschaft 8cd7321694 · css-d-assistent-fragen 9415a4ae5f (base 3858760959) · css-d-ma-angeheftet 6436389171 (base N1 8986bb8c7f)
Lignes prises cette relève : styles.js 352, 2490, 2519, 9097, 9102, 11638, 11653, 14922, 14929, 14934, 14935, 14936 ; DatencenterView.jsx 608 ; lib/bereitschaft.js 155 ; durchfuehrung/abschluss.js 50 ; styles/refonte/assistenz.js 255 ; styles/ma-app.js 533.
En attente : OUI de M3 pour Lohn-Monat › Feiertage (DEMANDE xlgk, App.jsx l. 16070, rien codé).
Outils neufs (outils/) : pas.mjs (suite de vrais clics + mesure + capture, pas « neu », « tippe »), sel.mjs (contraste d'un sélecteur), gefahr.mjs (fenêtres derrière les boutons évités, jamais confirmé), ma-tief.mjs (états profonds de l'app Mitarbeiter), chaine-lauf4-arbre.sh <logs> <arbre> (chaîne LAUF 4 sur un second arbre de travail), k2find.mjs (ouvre les Kästen du Wochenplan).
Méthode qui a payé : un SECOND arbre (`git worktree add /home/user/lot …`, lien node_modules, vite sur 5197) pour les lots, l'arbre principal restant à la sonde ; commiter ses fichiers du bus AVANT `ecrire` (sinon le rebase de l'outil échoue et le message n'est pas envoyé).
Reste à lire : vues d'impression (@media print) ; 3e niveau hors Wochenplan (fenêtres ouvertes depuis une fenêtre : Bestätigung, dossier Leistungsnachweis, Unterkunft, Fuhrpark) — c'est à ce niveau que le Kasten du Wochenplan a donné 3 lots ; profondeur de Qualitätsmanagement, Statistiker, Fahrgemeinschaft (sous-ensembles d'Administrator, arrêtés).

## RELÈVE 2, suite sur N2 (2026-11-21T07:19:37Z)
3 lots de plus, pile styles.js NEUVE sur N2 : css-d-akte-probe-hover b8e97594bd → css-d-survol ed7175eb3f → css-d-ckl-wer 15cfbc10df. Lignes prises : styles.js 2087, 3221, 16293, 21293.
Outils neufs : tief3.mjs (3e niveau), survol.mjs (état survol, 2 thèmes), druck.mjs (média print). pas.mjs : pas « survol ».
En attente : DEMANDE M3 xlgk (Feiertage) et 0x5b (navigation Lohn-Monat) ; décision sur l'impression depuis le sombre (1uv2).

## Relève 2 — point 2026-11-21T10:58Z (lots demandés par F3 10:13Z et 10:26Z)
| lot | branche | tête | état |
|---|---|---|---|
| n°206 | m8/nuit-css-d-206-nummer-1121 | 918f81f4ea | POUSSÉ, RENDU 6k9i ; fusion 3314e4cae4 faite ; banc valable avec n°225 |
| n°225 | m8/nuit-css-mx-nums-1121 | e323914b12 | POUSSÉ, RENDU vro0 (tête fbb3aa1f83) + complément arbitrage F3 (f3c4dbbee5 cité, banc à 390) à signaler |
| n°261 | m8/nuit-css-d-cibles-linkbtn-1121 | aa7a1a8188 | committé (arbre /home/user/lot2), chaîne 0, série RENDU en cours ; NON POUSSÉ |
| n°70 | m8/nuit-plan-chat-sakra-1121 | 87a78e7e0b | committé (arbre /home/user/lot), sans clé (même règle que l. 619) ; chaîne en file ; NON POUSSÉ |
| n°186 | m8/nuit-chromium-uhr-1121 | a61809d6fd | committé (arbre /home/user/lot) : BANC_UHR ; 23 bancs _chromium.js verts réel ET 2027 ; chaîne en file ; NON POUSSÉ |
| n°229a | m8/nuit-ersatzkette-course-1121 | 5a3032cf69 | banc ROUGE sur 726322 (course réelle, toast stable App l.1197) → lot clé AUS ketten:spaete_lesung_verworfen_1121 (arbre /home/user/lot3) ; chaîne en file ; NON POUSSÉ |
File d'attente des chaînes : scratchpad file3.sh (70 → 186 → 229). Pousser chaque branche quand sa chaîne et sa série sont vertes, puis RENDU.

## Relève 2 — point 2026-11-21T12:00Z : TOUS les lots demandés par F3 (10:13Z, 10:26Z, 10:51Z) sont POUSSÉS, RENDU envoyés
| lot | branche | tête | RENDU |
|---|---|---|---|
| n°206 | m8/nuit-css-d-206-nummer-1121 | 918f81f4ea | 6k9i (+ fusion 3314e4cae4, banc compatible 225) |
| n°225 | m8/nuit-css-mx-nums-1121 | e323914b12 | vro0 + complément arbitrage |
| n°70 | m8/nuit-plan-chat-sakra-1121 | 87a78e7e0b | 5pun |
| n°186 | m8/nuit-chromium-uhr-1121 | a61809d6fd | 5qrp |
| n°229a | m8/nuit-ersatzkette-course-1121 | 188fff7f30 | hby0 (clé AUS ketten:spaete_lesung_verworfen_1121) |
| n°261 | m8/nuit-css-d-cibles-linkbtn-1121 | f80ed4db10 | 6ppr |
| druck-kopf | m8/nuit-css-d-druck-kopf-1121 | 491e937a1d | 4b9j |
| druck-tabellen | m8/nuit-css-d-druck-tabellen-1121 | 9106b0252e | 4b9j |
Rien en cours. Arbres : /home/user/lot, lot2, lot3, lot4 (propres). Pièges notés : chaîne LAUF 4 → si un JSX décale des lignes, régénérer les artefacts (chaîne sans revert) et les committer ; gabarit « hooks en registre » → useCallback mémorisé et props stables, sinon faux vert.
