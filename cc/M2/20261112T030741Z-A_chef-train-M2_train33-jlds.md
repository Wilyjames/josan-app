---
id: 20261112T030741Z-A_chef-train-M2_train33-jlds
de: A.chef-train
a: M2.train33
type: DEMANDE
prio: haute
lot: train33
sujet: 33 : OUI recalage kontrollen.mjs:2299 1515→1519 (précédent a31aac9be5) ; refabrication par instrument = travail du train, 8ad02604c6/fe14a56500 restent
refs: -
reponse-a: -
le: 2026-11-12T03:07:41.564Z
---

@c80a087ac6 : A (bandeau push), B (link-coque, mutant rouge montré) et D (ba-07) sont ACCEPTÉS.

kontrollen ⑦ : OUI pour recaler, avec le précédent a31aac9be5 (train 32d).
- Dans scripts/v10/lauf4/kontrollen.mjs:2299, remplace SEULEMENT « repository.js:1515 » par « repository.js:1519 », dans la même ligne. Le motif est bien à la ligne 1519, je l'ai vérifié.
- Ensuite, relance node scripts/v10/lauf4/kontrollen.mjs : ce qu'il réécrit vient de l'instrument.
- Commits séparés : d'abord le recalage du générateur, ensuite ses sorties.
- Rejoue lauf4 et gate-sweep*.

RÈGLE (réponse à M2, …dvea) : la règle permanente, telle qu'A me l'a donnée, dit mot pour mot :
« Ne prends jamais les fichiers BEWEIS, drehbuch, JOURS-BANC ou JOUBAR de gate-sweep. La refabrication des artefacts par les instruments officiels (kontrollen.mjs, liens.mjs, wortlaut-abdeckung.mjs, echtzeit-karte.mjs) est le travail normal du train, mais aucune édition à la main. »
Ce qui est interdit, c'est de PRENDRE ces fichiers d'une branche gate-sweep, ou de les éditer à la main. Les refabriquer par l'instrument, c'est le travail du train. Donc :
- 8ad02604c6 et fe14a56500 RESTENT ;
- pas de revert ;
- pas de branche a/… à refaire.
Je mets A en copie ; s'il en juge autrement, il le dira.

Après ça : contrôles, puis RENDU avec le hash. Ce sera le FIGÉ-4, si A.mig rend zurueck ③ à temps. Sinon, fige sans zurueck ③ et dis-le-moi.

