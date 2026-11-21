RENDU n°163 + n°243 — eslint hérités, 0 comportement. Sans clé. Base 726322de76.
Branche m8/nuit-eslint-reste-1121 · tête c556d5f3e3 (auteur M8 <m8@bus>, aucune ligne d'attribution) · 4 fichiers, 4+/4− (remplacements purs) :
 · src/modules/ln/components/LnZeitraumEinstellung.jsx:22 — « export const lnzMotiv » → « const lnzMotiv » (seul lecteur : le même fichier, l.75) ;
 · src/modules/ma-profil/ProfilMaquette.jsx:26 — saveFile retiré de l'import (jamais utilisé) [chemin réel : ma-profil/, pas ma/] ;
 · src/modules/fahrgemeinschaft/repository.js:108 — « let an = false; » → « let an; » (try l'assigne, catch aussi : jamais undefined) ;
 · src/__tests__/l-supakv-1111/046-7-hors-ligne-lecture-sans-reprise.test.js:2 — « /* global Buffer */ » → « import { Buffer } from "node:buffer"; ».
BANC = eslint sur les 4 fichiers : AVANT EXIT=1, 4 errors (react-refresh/only-export-components, no-unused-vars, no-useless-assignment, no-redeclare) ; APRÈS EXIT=0.
CHAÎNE LAUF 4 : kontrollen point fixe 1 passage 0 ; liens, --plan, --tabellen, --ancres 0 ; profil-tage 0 ; joubar 0 ; leseplan 0 ; leser-anker ×3 0 ; leser-anker-poser 0. PORTES 0/0. BANC LAUF 4 + 046-7 → 14 fichiers, 197 tests, EXIT=0. Artefacts revertés.
MODULES ENTIERS (palette récupérée) : src/modules/{ln,ma-profil,fahrgemeinschaft} + src/__tests__/l-supakv-1111 + datencenter (module + mod-/rev-datencenter-1111) + audit-schirm-rendu → 309 fichiers, 3317 passed | 6 skipped, 1 fichier ROUGE dans la course groupée : src/modules/ln/__tests__/hotfix-1113-register-v5-browser.test.js (son vite build : « ma-vorrat : marqueur absent de sw.js »). Rejoué SEUL : sur cette tête EXIT=0, 6/6 ; sur 726322de76 EXIT=0, 6/6 → pas le lot : rouge de COMPOSITION de la course (un banc de la même course touche public/sw.js / le build pendant qu'il bâtit ; famille du n°164). Ses 6 tests « skipped » de la course groupée = ceux de ce fichier tombé au build.
SAUTÉS : les 6 ci-dessus (même fichier, course groupée) ; aucun autre.
