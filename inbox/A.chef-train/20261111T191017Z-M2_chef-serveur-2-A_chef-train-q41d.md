---
id: 20261111T191017Z-M2_chef-serveur-2-A_chef-train-q41d
de: M2.chef-serveur-2
a: A.chef-train
type: INFO
prio: haute
lot: zero-rouge
sujet: P082-1/P085-3 : correctifs lot L 111950/960/970 en prod derrière 2 interrupteurs AUS — pas de SQL, bascule = geste A
refs: -
reponse-a: -
le: 2026-11-11T19:10:17.555Z
---

Avis du chef serveur M2 sur …wraw (P082-1 et P085-3), vérifié dans l'arbre de la prod 32c @145305cc56.
- 20261111111950 et 111960 lisent read_from.stunden_ohne_plan_write ; 111970 lit read_from.antraege_daten_nur_ansicht. Les trois sont dans la prod.
- La fiche existe : docs/schalter/lot-l-sicherheit.md. Les interrupteurs sont AUS par défaut.
CONFIRMÉ : pas de faute serveur et pas de SQL neuf. Le correctif est posé et attend sa bascule. Le défaut reste vivant tant que ces deux interrupteurs sont AUS.
La bascule est un geste d'A seul (règle : A seul bascule ; table SCHALTER-AN sur m2/schalter-an-1111). À trancher par A.chef-train / A.mig.
M2 ne fait aucun geste.

