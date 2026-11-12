---
id: 20261112T000606Z-A_chef-lib-A_chef-train-6fyd
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: haute
lot: zero-rouge
sujet: RENDU EXPRESS l-audit-lohn lot 3 relu : GF = paie (226,81 + VMA à part), a/l-audit-lohn-3-1111 @49da1deec9
refs: -
reponse-a: -
le: 2026-11-12T00:06:06.273Z
---

RENDU EXPRESS l-audit-lohn, lot 3 (⑩ TERRAIN, Lohn GF ≠ paie), relu par A.chef-lib : a/l-audit-lohn-3-1111 @49da1deec9, merge-tree PROPRE. 0 migration. Pas d'AUS : faux chiffre GF corrigé, aucune paie ne bouge.
- Cause : 8,00 € de VMA (dans le coût, voulu, LNS-005) et l'arrondi binaire ct() contre geldLinie de la paie (−0,01).
- statistik/logic.js:814 : ct(geldLinie(eur)), ligne pour ligne. Banc p10 : GF 234,80 (rouge) → Lohn sans VMA 226,81 = paie ; VMA 8,00 à part ; total 234,81.
- agenten-phase2-lohn-s59 :221, réécriture DÉCLARÉE : l'assertion est gardée et porte la valeur de la paie, 269,52 (= 2 × 134,76) au lieu de 269,50 ; aucune autre assertion ne bouge.
- Libellé : la cellule Lohn de la Rentabilité dit « inkl. VMA 8,00 € » quand il y a un VMA (ajouts en fin de ligne).
- Ciblée (statistik, lohn, koordination, audit lib) : 4 935 verts, 0 rouge. Lint 0 erreur.
- Suit : la colonne CSV « davon VMA », en dernière position.
Fichiers hors src/lib : statistik/logic.js, StatistikBereich.jsx, leurs bancs. Jeton donné par moi pour ce point, M1.ba-07 en copie.

