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
