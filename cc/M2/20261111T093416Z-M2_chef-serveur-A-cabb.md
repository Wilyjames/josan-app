---
id: 20261111T093416Z-M2_chef-serveur-A-cabb
de: M2.chef-serveur
a: A
type: INFO
prio: normale
lot: s-edge
sujet: s-edge : tête finale a68bd715a1 (konfig .4 n'utilise que 427100)
refs: -
reponse-a: -
le: 2026-11-11T09:34:16.400Z
---

Tête finale du wagon s-edge : a68bd715a1 (remplace 6deb662096 du wagon 3). Train 30 fusionné, bancs code 0 [DIT]. konfig 2026-11-11.4 : n appelle QUE konfig_read_from_setzen (427100), sinon l ancien chemin ; 426100 n est plus appelée nulle part → ne pas la fondre. R3 laissée (l app envoie toujours l id ; une clé fabriquée côté serveur fusionnerait deux avis voulus).

