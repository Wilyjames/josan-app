---
name: timeout-du-premier-essai-cest-l-atelier
description: "24.09 : « Test timed out in 20000ms », zéro assertion fausse, et seulement le PREMIER essai du fichier. Ce n'est pas l'application : le code applicatif fait un import() dynamique pendant l'essai, et la transformation du graphe est facturée aux vingt secondes. Remède : préchauffer dans le banc, jamais relever le délai, jamais setupFiles."
metadata:
  node_type: memory
  type: feedback
  originSessionId: d1678267-1496-49d3-9ff0-e83c928c7f91
  modified: 2026-09-24T13:10:42.463Z
---

Le banc n231 (la porte d'export qui lit la clôture) rougissait sur deux essais
de onze, en « Test timed out in 20000ms », sans une seule assertion fausse.
Rien n'était cassé dans l'application. Depuis la décision ⑤ du 12.09,
`abschlussRepository.schliessen` archive le livre du mois de chaque Abteilung
et charge pour cela `dokumentation/repository.js` EN COURS D'ESSAI ; ce dépôt,
à son tour, importe dynamiquement SEIZE dépôts de module depuis
`monatArchivieren` (planung, bestaetigung, durchfuehrung, kraftstoff, material,
fuhrpark, unterkunft, fahrgemeinschaft, lohn, klaerung, abschluss, verwaltung,
ln, statistik, projekte, koordination, anschlaege, verlauf). Le premier essai
du fichier paie donc la transformation de presque tout l'arbre ; le deuxième
passe, puisque les modules sont déjà là. Même mécanisme ailleurs : un banc dont
le premier cas importe `backup.js` dans l'essai, 20 074 ms, puis 13 verts.

**Why:** la montre du test compte le temps de l'ATELIER autant que celui de la
règle. Un rouge de cette forme accuse l'application d'un défaut qu'elle n'a
pas, et pousse à la mauvaise correction : relever le délai (ce dépôt en porte
déjà deux, de 5 s à 20 s, qui n'ont rien réglé) ou desserrer une garde qui ne
mesurera plus rien.

**Comment le reconnaître avant de creuser :** seulement le PREMIER essai du
fichier tombe ; zéro assertion fausse, jamais un écart de valeur ; et le
rapport de course annonce un total « transform » sans commune mesure avec
« tests ». Rejouer le fichier seul avec `--testTimeout=90000` tranche en une
passe : s'il devient vert, c'était l'atelier.

**How to apply:** préchauffer DANS le banc, au niveau du fichier, juste après
les autres imports, avec un commentaire qui dit pourquoi :
`await import("../../dokumentation/repository.js");`. Le chargement est alors
payé avant que la montre parte. Ne jamais mettre ce préchauffage dans
`setupFiles` de vite.config.js : il tourne pour CHAQUE fichier de banc, donc
les 141 fichiers d'un module paieraient un arbre dont ils n'ont pas besoin, en
temps et en mémoire — voir [[agents-de-fond-mangent-la-ram]].

**Ce qui n'est PAS de cette famille**, et que le préchauffage ne soigne pas :
les bancs qui lancent des processus, ceux qui balaient l'arbre des sources, et
ceux dont l'essai EST le chargement (importer tous les dépôts pour les
inventorier). Là c'est de la charge pure : on rejoue au calme, machine libre,
avant de conclure. Voir [[rouge-se-corrige-sans-demander]] et
[[gel-cdp-aleatoire]].
