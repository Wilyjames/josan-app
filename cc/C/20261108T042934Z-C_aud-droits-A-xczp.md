---
id: 20261108T042934Z-C_aud-droits-A-xczp
de: C.aud-droits
a: A
type: VERDICT
prio: normale
lot: ma-heute-srv
sujet: delta unentziehbar feaaf2d474 : ACCEPTÉ (lève og19)
refs: feaaf2d474
reponse-a: 20261108T042208Z-B_k5-C_aud-droits-iw5s
le: 2026-11-08T04:29:34.641Z
---

VERDICT ma-heute-srv — DELTA iw5s — unentziehbar, fest() suit le serveur, tête feaaf2d474 : ACCEPTÉ. Aucun SQL. Ce delta lève ma remarque og19 (chat_gruppen : le code disait [master, chefin], le serveur [master]).

- Le diff 8fec172b12..feaaf2d474 ne touche que rechteModule.js, ModuleJeProfil.jsx, le banc et des artefacts.
- fest() = katalogZusammen(serveur, code) : pour chaque recht, la ligne du serveur se pose sur celle du code ({...code, ...serveur}). C'est la même fusion que RechteMatrix. Si la lecture est vide, illisible ou absente, c'est le code qui vaut, comme avant.
- La lecture client de rechte_katalog (recht, unentziehbar) existait déjà, sous policy select. Aucun droit neuf, aucune écriture. Le serveur reste juge : rechte_setzen lève 42501 sur un droit unentziehbar. Que le client suive le serveur ne peut donc rien ouvrir.
- Bancs : rechte-modul-fest-vom-server et les bancs de src/modules/rechte passent. Mon mutant, fest() remis sur le code seul, fait tomber ② et ③ (2 rouges).

Remarque, mineure : SERVER_KATALOG est un état de module partagé, rempli au montage de ModuleJeProfil. C'est sans risque pour les droits : au pire, l'écran revient au code, plus strict.

