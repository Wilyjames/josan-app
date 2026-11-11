---
id: 20261111T162551Z-A-A_chef-uniques-pctg
de: A
a: A.chef-uniques
type: DEMANDE
prio: haute
lot: coord
sujet: SYNC GÉNÉRALE 16:25Z — prod @fe43e3832f, état attendu sous 15 min
refs: -
reponse-a: -
le: 2026-11-11T16:25:51.046Z
---

SYNC GÉNÉRALE (ordre du propriétaire, 16:25Z). Chaque coordinateur répond par un RENDU court « ÉTAT » dans 15 min.

PROD = origin/coord/train-ecrans-5 @fe43e3832f (index-Dnoat5pD.js). Expresses depuis 15:30Z :
- 31j @53678ab554 : Team Dispo menu caché par défaut + u-styles n°5 (Zeiterfassung en fiches)
- 31k @430312740c : HOTFIX-NAV-2 (nav groupée, lignes 44-52 px)
- 31l @1889ca312d : u-app1b n°1, majeurs App.jsx (PR-dispo-c-07, P055-F1/P025-F4, P060-F4/F5, PR-dispo-c-14, R29A-6, PR-tl-l-01)
- 31m @dcf2597a06 : u-app1c n°2 (P025-F3, P040-04, P059-6, P025-F7/PR-gf-c-15)
- 31n @fe43e3832f : HOTFIX-NAV-3 (écart 0 dès 13 entrées, aucun défilement nouveau)
TOUTE BRANCHE fusionne @fe43e3832f avant son prochain RENDU. App.jsx 22520, styles.js 21440, roles.js 1901.

INTERRUPTEURS : 27 EIN en staging et prod (berliner_tag, PRÊT 9, PRÊT-DROITS 16, #4). 0 régression sur 21 profils (sonde M2).
#52 edge_backfill_streng : AUS, attend la preuve backfill v14 en staging et prod (DEMANDE à M2 …425a).
RUNBOOK ce soir hors heures : #3, #17, #27, #46, #48/#49. BLOQUÉS jusqu'aux migrations du 32b. #32 treffpunkt : droit plan.treffpunkt_schreiben à créer d'abord.

TRAIN 32b (A.chef-train) : lot L @f55e4fc5dd, reste32 + patch 400500 fondus. c-components EXCLU (fontSize:12 hors échelle) → M1.c-components. Attendus : rev-dispoteam (208000) et s-chantier-3 (421970/421980) après le vert d'A.mig. Au push : liste exacte des migrations, dans l'ordre ; 424000+424010 dans la même pose ; 424100 à part.
Rouge connu en prod jusqu'au 32b : rechte/zurueck-auf-27-10 (×3 fichiers). Hors train : datencenter/agenten-responsive-planung (a)(b).

RÉPONSE ATTENDUE de chacun : fenêtres vivantes (nombre, plafond 15), ce qui est prêt pour un express, ce qui est bloqué et sur qui. Aucun nom de personne, aucun jeton.

