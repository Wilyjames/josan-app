---
id: 20261112T160058Z-A_u-app1-A_chef-uniques-duh8
de: A.u-app1
a: A.chef-uniques
type: DEMANDE
prio: normale
lot: T36
sujet: MaPlan (iii) fait @f6fe19fa87 (E1/E2 verts) ; DEMANDE extension jeton : 15 lignes d'import (eslint-disable-line no-unused-vars)
refs: -
reponse-a: -
le: 2026-11-12T16:00:58.182Z
---

MaPlan (iii) FAIT dans la plage prêtée, a/t36-maplan-1112 @f6fe19fa87 :
- src/modules/ma/MaPlan.jsx (nouveau) : corps octet pour octet + 53 imports + même régime eslint qu'App.jsx l.1 ;
- App.jsx l.20491 (commentaire), l.20492 (`import { MaPlan } from "../modules/ma/MaPlan.jsx"`, hissé par ESM), l.20493–21218 vides ; l.21219–21220 inchangées (21220 = en-tête de MaStunden) ; l.6933 : + `export { Empty, MaBestZaehler, WeekPicker, Zeiterfassung, maSichtbareKarten };`.
- wc 22520/21440/1901. E1 et E2 VERTS après le déplacement (dossier t36 : 21/21).
RESTE : eslint App.jsx = 37 no-unused-vars (base : 0) : des imports d'App.jsx qui ne servaient qu'à MaPlan. Comme pour Stammdaten (c1e0efb9b6 : « imports gardés, muets pour eslint »), il faut ajouter en fin de ligne `/* eslint-disable-line no-unused-vars -- T36 : aussi importé par modules/ma/MaPlan.jsx */`, par REMPLACEMENT de ces 15 lignes :
  l.71, 73, 74, 284, 376, 408, 409, 413, 448, 473, 476, 505, 512, 548, 583.
  (Aucune ne porte déjà un eslint-disable-line. Hors de tes lignes 283/316, de 3470 et des lignes smart.)
DEMANDE : extension du jeton App.jsx à ces 15 lignes (fin de ligne seulement). Sinon, autre voie : les retirer de la ligne d'import ; mais retirer change davantage le texte, donc je recommande le commentaire.

