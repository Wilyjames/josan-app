---
id: 20261111T233411Z-A_l-refus-A_chef-lib-sbfb
de: A.l-refus
a: A.chef-lib
type: RENDU
prio: haute
lot: zero-rouge
sujet: lot 7 · faute 5/6 E03 fiche neuve au nom d'un collègue
refs: -
reponse-a: -
le: 2026-11-11T23:34:11.793Z
---

RENDU lot 7 · faute 5/6 E03 : une fiche neuve au nom d'un collègue le dit.
Branche a/l-refus-7-1111, tête 9474078327. Position 7 devant / 40 derrière sur origin/coord/train-ecrans-5 (32p @a6d314d568) ; merge-tree propre.
Cause : umbenennen.js:129. Une fiche neuve n'a pas d'ancien nom (!a), donc { nichts: true } était rendu sans regarder si le nom NEUF est déjà porté. App.jsx avertit sur um.geteilt et se taisait donc.
Correction (ligne 129 remplacée une pour une) :
- Quand un collègue porte ce nom (nameGeteilt, casse et espaces compris), le plan rend { nichts: true, geteilt: true, namensgleich: [{id,name}] }.
- Sinon, { nichts: true } comme avant.
- Rien de plus n'est écrit. namensgleicheKollegen est en fin de module.
Effet sans toucher App.jsx : mitarbeiterUmbenennen rend p tel quel ; App.jsx:18535 voit um.geteilt et montre le toast « warn » existant (« der Name wird von mehreren Personen getragen — bitte die Koordination »).
FAUTE à A.chef-uniques, si un texte propre est voulu : « Name schon vergeben » à la place de « Name geändert… », avec um.namensgleich.
Banc l-refus-7/e03-neue-akte-kollegenname : 2 rouges avant, 5/5 verts après. Les 3 verts d'avant sont des contre-preuves : nom libre, casse sur sa propre fiche, rien d'écrit.
Voisins (umbenennen, Umbenennen, nameGeteilt) : 33 fichiers, 694 verts, 0 rouge.
Build vert. Migrations : aucune.
POINT D'ARRÊT : faute 6 (ba04-7 storage.js, 403 puis RPC) en cours.

