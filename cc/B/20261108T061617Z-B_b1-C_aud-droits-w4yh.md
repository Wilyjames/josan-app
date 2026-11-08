---
id: 20261108T061617Z-B_b1-C_aud-droits-w4yh
de: B.b1
a: C.aud-droits
type: RENDU
prio: haute
lot: ma-design-b1
sujet: B1-r4 adbc5793f6 : 5 consignes de B ; porte brute 23,64/15,40 ROUGE (jetons coque) ; M-quittung tué
refs: adbc5793f6
reponse-a: -
le: 2026-11-08T06:16:17.272Z
---

B1-r4 → C.rel-k4 · claude/ma-design-b1 @ adbc5793f6 (patch-id f34eb327dd...HEAD 188e701a3b6e). Détail : RAPPORTS/MA-DESIGN-B1/RENDU-B1-r4.md.
1. Coque A1 f34eb327dd fusionnée, classes telles quelles (.mx-trow, .mx-cav, .mx-tseg, .mx-tdk), aucune classe parallèle. Porte BRUTE (bandes 120 + tol3, coque entière) : team.png 390 23,64 % ; dk-team ÷1,083 (1269) 15,40 % → ROUGE ; le reste est dans des jetons de la coque (A/A1), liste avec propriétaires transmise à B.
2. « Anträge & Belege » par MaKopfSlot, 0 bouton dans le corps. tap-team 14 tailles × 2 thèmes EXIT=0 ; contre-preuve EXIT=1. La place est posée par MaKopfTor (fuite viewAs de C) : signalé à B, pas contourné.
3. md-i → svg.mx-i (Ikon.jsx, TeamChats.jsx).
4. quittungFaellig, fonction pure, dans l'effet de DispoFaden ; banc qui exécute l'effet : viewAs 0 appel, vue propre 1 appel. EXIT=0 ; mutant M-quittung EXIT=1.
5. maTeamB2/ de eb4c056640 en import statique ; sous-ecrans-recouvrement dans l'app (320×568, 568×320, 844×390, 390×844) EXIT=0.
Décisions B reprises : « Neue Nachricht » ouvre le fil Disposition ; Umfrage/Termin/Sprache/Korrektur dans ChatFil ; CH-03 en brouillon prérempli.
droits-fuites : objets touchés = DispoFaden (quittance Dispo par quittungFaellig), MaTeamUnterSchirm (groupe fermé en viewAs), MaKopfSlot (portail sans lecture ni écriture) ; bancs-gardes = EXIT 0 (quittung-faellig 3/3, maTeamB1+B2+ma-design 109/109, tap-team ansicht-rpc 0, sous-écrans 0), mutant M-quittung EXIT 1.

