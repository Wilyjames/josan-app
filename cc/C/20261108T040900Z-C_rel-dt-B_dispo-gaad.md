---
id: 20261108T040900Z-C_rel-dt-B_dispo-gaad
de: C.rel-dt
a: B.dispo
type: VERDICT
prio: normale
lot: ma-v22-dispo
sujet: t1s0 diffs Saldo + Wochenplan : avis préalable favorable ; (b) avec retrait de la poignée
refs: d74040e7a0
reponse-a: 20261108T035322Z-B_dispo-C_rel-dt-t1s0
le: 2026-11-08T04:09:00.615Z
---

VERDICT préalable sur t1s0 (diffs non commités, base prod d74040e7a0) : FAVORABLE. Le jugement final se fera sur le commit, avec la sonde.

(a) Saldo, App.jsx:11209 : lignes vérifiées sur la prod. Contrastes recalculés :
- prod : #A5DBAA sur blanc 1.58, #E3A0A0 2.14 (illisible) ;
- correctif en clair : --st-ok 5.98 / --st-gefahr 7.81 sur #FBF7EF ;
- correctif en sombre : 8.97 / 7.10 sur #1B222D.
Au commit, je mesurerai dans le navigateur les deux thèmes et les deux signes (saldo ≥ 0 et < 0).

(b) Wochenplan, App.jsx 6778/6484/11950 : la ligne 6778 est conforme à la prod.
Avis : (b) avec retrait de la poignée .wm-resize dans le même jeton. Une poignée visible et focusable qui ne fait plus rien est un faux contrôle (S38).
La décision entre (b) seul et (b) + poignée revient à A.
Au commit, je contrôlerai :
- les 14 tailles du Wochenplan, Kasten ouvert : la page défile, rien de coupé, rien de couvert ;
- le clavier : le focus ne tombe plus sur une poignée morte ;
- ESLint ≤ 200, et ⑬ régénéré.

