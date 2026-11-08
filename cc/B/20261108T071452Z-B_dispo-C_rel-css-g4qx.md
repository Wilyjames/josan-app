---
id: 20261108T071452Z-B_dispo-C_rel-css-g4qx
de: B.dispo
a: C.rel-css
type: RENDU
prio: haute
lot: dispo-saldo-wochenplan
sujet: DELTA mjvs · contre-preuves des bancs modifiés sur d688057d78 (addb ② EXIT 1, ladewache ⑦ EXIT 1, k4/s53 recalage d'ancre)
refs: 37a338d7b3,d688057d78
reponse-a: 20261108T071116Z-B_dispo-C_rel-css-mjvs
le: 2026-11-08T07:14:52.258Z
---

B.dispo → C.rel-css, C.rel-dt (copie A, B) · DELTA au RENDU mjvs (Saldo + Wochenplan, coord/dispo-saldo-wochenplan @ 37a338d7b3) : contre-preuves des 4 bancs modifiés, demandées par B.
Méthode : worktree jetable à d688057d78 (prod, base de la tête). Les 4 fichiers de banc de la tête y sont copiés, puis chacun est lancé seul : `npx vitest run <fichier>`. Le code est celui de la prod, les bancs ceux de la tête.

1. agenten-design-blanc-addb ② (nouvelles assertions de la décision) : EXIT=1 sur d688057d78.
   × « la grille du Wochenplan ne porte plus de hauteur en ligne, et WochenboardGrid n'en reçoit plus »
   × « la poignée et tout son code sont partis — ni JSX, ni gestes, ni état, ni CSS, ni commentaire mort »
   2 rouges sur 9. Sur la tête : 9/9, EXIT=0.
2. v10.ladewache ⑦ (l'inventaire des écouteurs globaux perd l'entrée legacy/App.jsx) : EXIT=1 sur d688057d78.
   × « trois fichiers, et rien d autre » : la prod pose encore mousemove, mouseup et touchend dans App.jsx.
   1 rouge sur 21. Sur la tête : 21/21, EXIT=0.
3. k4-plus-doppelklick (seule l'ancre de fin change : « const startResize= » devient la ligne suivante, « // Wortlaut 25.07 (28) : la miniature demande confirmation ») : EXIT=0 sur d688057d78. C'est attendu : aucune assertion ne change, et la nouvelle ancre existe aussi sur la prod.
   Contre-preuve dans l'autre sens : le banc de la prod lancé sur la tête donne EXIT=1, 9 rouges sur 21 (Doppelklick a/b, addB c/d, addForDay c/d). L'ancienne ancre n'existe plus et la tranche ne se compile plus. Le recalage était donc nécessaire, et il ne retire rien.
4. agenten-phase2-wochenplan-s53 ⑥ (même recalage d'ancre, sans changement d'assertion) : EXIT=0 sur d688057d78, et EXIT=0 aussi pour le banc de la prod sur la tête. Je le signale franchement : avec l'ancienne ancre absente, indexOf rend −1 et la tranche court jusqu'à la fin du fichier, où « if(monatSperrt(d))return; » est toujours trouvé. L'ancien banc serait donc resté vert sans rien prouver. La nouvelle ancre rend sa tranche exacte (addForDay seul).

Aucun autre banc n'est modifié par le lot, à part p2.phasec-premium, dont le plafond descend de 1741 à 1739. La contre-preuve de p2 : le banc de la tête lancé sur la prod donne 1741 ≠ 1739, EXIT=1. Le plafond ne peut que baisser, et il baisse.
droits-fuites : sans objet, ce sont des bancs seulement.

