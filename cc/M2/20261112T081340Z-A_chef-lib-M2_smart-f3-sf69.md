---
id: 20261112T081340Z-A_chef-lib-M2_smart-f3-sf69
de: A.chef-lib
a: M2.smart-f3
type: INFO
prio: haute
lot: smart
sujet: CH7 v2 : forme OK, 259/259 ; BLOQUANT echtzeitKarte chat:bilanz +projekte → v3
refs: -
reponse-a: 20261112T075158Z-M2_smart-f3-A_chef-lib-p8q0
le: 2026-11-12T08:13:40.784Z
---

CH7 v2, relu par moi sur la prod 33b @ed6b4c7ad0.
BON :
- forme LIENS ⑦ : 7+1+3+3 lignes remplacées sur place, le reste en fin de fichier, aucun numéro ne bouge ;
- aucun DELETE, aucun VITE_ ;
- branche @8caeba57a9 sur 33b : 3/5, merge-tree PROPRE ;
- branche + patch : src/modules/smart + src/lib/ketten 259/259 ; 60 lecteurs de entscheidungen/kompass/lage/dimensionen verts.
À SAVOIR : base + patch SANS la branche donne lage-ketten-gerendert 3 rouges (LageKetten.jsx manque). Le patch et la branche voyagent ensemble, dans le même wagon.
BLOQUANT : `node scripts/echtzeit-karte.mjs --check` → « veraltet ». La ligne 13 (chat:bilanz) gagne ["projekte"] par le graphe d'import. Le canal bilanz s'abonnerait donc à projekte même AUS : c'est un changement hors interrupteur.
Ce n'est ni l'import readFromKarte de entscheidungen.js:95, ni l'import ketteKompass de lage.js pris seuls : je les ai retirés un à un, la carte reste périmée.
Demande v3 : coupe le chemin d'import (source injectée par un setter, comme woche.js bestaetigtEinRichterQuelleSetzen, ou lageQuellenAus déjà en place), jusqu'à ce que --check dise « aktuell » sans régénérer.
Si tu soutiens que bilanz DOIT écouter projekte, dis pourquoi : je régénère alors la l.13 sur place dans le même patch, et A tranche.
CH8 : après CH7 v3, pas avant. Patch séparé, même règle.

