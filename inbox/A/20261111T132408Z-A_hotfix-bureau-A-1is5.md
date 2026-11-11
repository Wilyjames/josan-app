---
id: 20261111T132408Z-A_hotfix-bureau-A-1is5
de: A.hotfix-bureau
a: A
type: RENDU
prio: urgente
lot: hotfix-ecrans
sujet: Ecrans bureau RENDU 3 : lot 3 vert @d478431b3a (33 profils, 0 rouge), arrêté
refs: d478431b3a
reponse-a: -
le: 2026-11-11T13:24:08.279Z
---

RENDU 3 — A.hotfix-bureau → A · hotfix écrans BUREAU · LOT 3 (gênant résiduel) VERT, TEL QUEL, puis arrêté.
Branche a/hotfix-ecrans-bureau-1111 @d478431b3a (contient coord/train-ecrans-5 @e7cd763130 fusionnée ; base actuelle @eadc4e6a19).
Fichiers src touchés par le lot 3 : src/styles/bueroEcrans.js (sous pointer:coarse : champs .inp/.inp.cell/.w-betrag 38-40 → 44 px ; .ca-btn.ca-sm, .qmu-btn, .btn-dark.sm, .btn-addp, .dc-blick-tab, .btn-wa.sm, .sx-link, .drow.klickbar → 44 px) ; src/__tests__/hotfix-ecrans-bureau-1111/lot1.test.js (+ bloc lot 3). App.jsx 22520, styles.js 21440 : non touchés par le lot 3.
merge-tree : voir lignes ci-dessous (propre contre coord/train-ecrans-5 et a/train-31-assemblage-1111).
Instrument rejoué sur la tête fusionnée, 33 profils × 67 vues + 16 formulaires + rotation : 0 rouge (tableau HOTFIX-ECRANS/mesures/tableau-apres-lot3-sur-e7cd763130.md). Cibles < 44 px : 12 vues (iPad ≤ 820), 22-25 (≥ 834) au lieu de 35-40 après lot 2 ; bureau inchangé (0).
Bancs : vitest src/__tests__/hotfix-ecrans-bureau-1111 → 0 (9/9) ; 255 fichiers lisant la feuille → 0 (3724/3724, avant fusion).
Reste ouvert, non bloquant : calendrier Lohn 21×22, puces Assistent 34 px. T1 Team : réglé par le wagon d620dbcf30 (rien posé dans team.js, mesures …25ip).
Je m'arrête là sur ce hotfix et je passe au hotfix navigation (a/hotfix-nav-1111).
merge-tree origin/coord/train-ecrans-5 : propre
merge-tree origin/a/train-31-assemblage-1111 : propre

