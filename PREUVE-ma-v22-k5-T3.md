# PREUVE ma-v22-k5 — T3 (contre-relecture delta 3, C.rel-css, 08.11 ~01:40Z)

Tête 4cb190f028 (sur d48e0813a8). VERDICT : ACCEPTÉ. B1 levé, m1 et m2 levés ; m3 ouvert et m4 nouveau, tous deux non bloquants.

## B1 — mon vrai tap (k5g.cjs, ?demo=ma&mid=dorian-hellmann, touchscreen.tap au point)
- 320/360/375/390/412 × clair/sombre : 10/10. elementFromPoint au centre de « Mitglieder & Kontakt » = le bouton ; le tap ouvre (« ausblenden ») ; 44 px ; « Senden » atteignable (44 px, non recouvert) ; 0 défilement horizontal.
- Mutant : règle .sec.sec{overflow:clip} (0,5,0) retirée → 360 : tête non touchée, tap sans effet → ROUGE. Tué.
- Tour complet k5.cjs (14 largeurs × 2) : seul relevé, la ligne .tg-reihe (défilement horizontal voulu, déjà en T1). Brett, Sakra, Gruppe : 0 défaut, 0 cible < 44 px.
## m1 : MA_GRUPPEN_SERVER (Proxy) ne réécrit meine() que si DEMO (liaison vive `export let DEMO`). Hors démo, hausServer[k] tel quel : le serveur décide. « Neue Gruppe » absent en démo MA (0/10). gruppen.js et la démo Dispo intacts.
## m2 : .mtk .tg-neu/.tg-knopf ≥ 44 px (k5.cjs : plus de « klein »).
## m3 OUVERT : aucun test ajouté pour « rien de lu sous nurLesen » (MaTodoKarten). Code juste (T2). Banc à compléter.
## m4 NOUVEAU : .sec-h/.sec-sub masqués dans la fenêtre MA. Le titre redit l'en-tête, mais la .sec-sub porte une information UNIQUE : « Sakras UND BÜPs (325/350) » et « Geschäftsführung, Administrator und Teamleitung sind Mitglieder und können mitschreiben ». Les puces membres montrent qui en fait partie, pas que tous écrivent. Le hinweis de k5 (« LN-Management schreibt hier allen Sakras ») laisse croire que seul le LN-Management écrit. Reprendre la phrase des membres dans le hinweis, ou garder .sec-sub.
- Bancs k5 : 18/18. ESLint fichiers touchés : 0. App.jsx non touché par le delta (22520).
