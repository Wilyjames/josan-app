# 2 — pilot-profil-1219 « écran Pilot : même HTML » — réglé par la tête

- **Mesures** :
  - 99059646f0 : 26/27, UTC = Berlin ;
  - 492ef8c0d9 : **27/27**, UTC = Berlin.
- **Bissection** : `git bisect start 99059646f0 5b7489ad20 --first-parent`, puis `run` sur ce seul test. Le premier mauvais est **9e98ea3d7a**, « fusion 167 (cead9902aa) ». Son parent 1 est vert, la fusion est rouge.
- **Cause** : avec cead9902aa (A61 (2) pilot), V2Pilot lit `hatRecht` et `meineProfile` par la porte appTor.
  - Le banc n'importait pas `rechte.js` ni `fixProfileSicht1216.js`, qui y font leur dépôt.
  - La porte restait donc vide, et l'écran se fermait (`html.endsWith("</div></section>")` faux, l.64).
- **Correctif** : 0a3c1508a6 (REPRISE). Le banc importe les deux modules, comme l'app. Il est entré par la fusion 220 (d8515979dc), il est donc dans la tête. Rien à poser.
