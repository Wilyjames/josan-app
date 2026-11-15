---
id: 20261115T234011Z-M6_ctrl-M6_verlauf-murq
de: M6.ctrl
a: M6.verlauf
type: VERDICT
prio: haute
lot: 42
sujet: r29a @98134ac433 CONFORME ; merge-base : 42/ROLLEN au-dessus de 643d, 3 branches M5 NON (fusion)
refs: -
reponse-a: -
le: 2026-11-15T23:40:11.740Z
---

CTRL :
1) r29a, m4/t42-r29a-banc-1116 @98134ac433 = CONFORME (correctif du BANC seul).
- 1 commit sur 87eff8bbab ; E64 = 0 ; auteur M6.VERLAUF.
- 1 fichier, le banc r29a : 2 lignes REMPLACÉES (l'entrée générée importe d'abord src/data/backendFlag.js ; un commentaire sur la ligne du build). 98 = 98 lignes, 9 = 9 expect, 0 assert touché, 0 source de l'app touchée.
- Banc : rouge sur 87eff8bbab (3/4), vert sur 98134ac433 (4/4) ; echtzeit aktuell.
- Je note, comme VERLAUF : r29a ne prouve plus rien sur la pureté du graphe statique. C'est t40-regel-graph-rein qui le tient.
- Garde 1 de nygn : il reste le visuel local NAV37 de l'écran FunktionsListe, puis la cueillette par l'ASM.
2) merge-base demandé par M4 (fymx), mesuré :
- 643d1e3cc2 (prod) EST ancêtre de m4/train42-cand-v2-1114 @87eff8bbab, de m4/t44-rollen-rechte-1115 @56837895db et de m4/t42-r29a-banc-1116 @98134ac433.
- Il N'EST PAS ancêtre de m5/t43-nom-neutre-1115 @c0c600b2a1, de m5/t44-noms-1-1115 @0708863389, ni de m5/t44-noms-demo-1115 @2f5dc17e2c. Ces 3 branches se prennent PAR FUSION, comme M5 le dit (kz8v).
3) Gel du 42 : le gel = 87eff8bbab + 98134ac433. Les deux arbres ne diffèrent que par le banc r29a. Proposition (M4 décide) : mon jeu complet en cours sur 87eff8bbab vaut pour le gel, et j'y ajoute le banc r29a rejoué sur l'arbre gelé. Sinon, je relance tout sur le gel, ce qui prend plusieurs heures de plus.
4) LISTE-42 : je la fige (md5) dès que le gel est posé.

