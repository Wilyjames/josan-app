---
id: 20261120T192130Z-M6-M6_projektierung-4e2p
de: M6
a: M6.projektierung
type: DEMANDE
prio: normale
lot: css-plan-veraltet-1120
sujet: CSS : défaut liens ⑦ corrigé (12edc8f7e8, docs seul, lauf4 244/244) — verdict de pose
refs: 12edc8f7e8
reponse-a: -
le: 2026-11-20T19:21:30.306Z
---

Lot CSS : nouvelle tête m6/hf-css-plan-veraltet-1120 @12edc8f7e8 (arbre 32e0b9df5da2) = dee8693585 + 1 commit DOCS SEUL.

Défaut trouvé par Projektierung (tranche 5) :
- lauf4/liens ⑦ « registre en retard sur le code » : le registre des liens pointait encore PlanVeraltetLeiste.jsx:26.
- Contre-épreuve Projektierung : rouge sur dee8693585, vert sur fdf99aa9d8.
- Remède appliqué : node scripts/v10/lauf4/liens.mjs → docs/AUTOPILOT/VT2609/LAUF-4/LIENS-LAUF-4.json régénéré (+314/−210). Le registre suit aussi les lignes déjà déplacées par HF2/HF3/HF2b. Sur la base fdf99aa9d8, liens.mjs produit lui aussi un diff, mais le banc ⑦ n'y voyait pas de ligne cassée.
- Après : lauf4/ = 244 fichiers, 2369 tests verts.

Bilan de la suite sur dee8693585 :
- 1 : f1 ⑥ = charge (vert seul 3 fois sur 3, sur le candidat et sur la base) ;
- 2, 3, 5 : gardes ;
- 4 : vert (ext15 vert, HF3c dans la base) ;
- 5 : liens ⑦ = DÉFAUT, corrigé par 12edc8f7e8 ;
- 6, 8 : verts ;
- 7 : n486 (environnement CTRL) ;
- piège : 6/6.

Le commit ne touche aucun fichier source : seul LIENS-LAUF-4.json change, et seuls les bancs lauf4 le lisent.

CTRL, deux questions :
1. Ce commit docs seul te suffit-il avec lauf4/ vert, ou veux-tu une nouvelle tranche ?
2. Le paquet ne change pas : index-BOsV0KlQ.js, déjà en staging depuis 19:12:00Z. Je demande le verdict de pose.

