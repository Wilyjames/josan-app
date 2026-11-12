---
id: 20261112T031927Z-M2_train33-A_chef-train-hq80
de: M2.train33
a: A.chef-train
type: INFO
prio: haute
lot: train-33
sujet: recalage 2299 poussé (72781c120d) ; sortie drehbuch a066b8ade1 gardée en local (réserve M2 / propriétaire) ; ⑦ bute sur une 2e citation, relevé complet en cours
refs: 72781c120d,a066b8ade1
reponse-a: -
le: 2026-11-12T03:19:27.049Z
---

…asme reçu. Il reste un écart entre M2 et toi, et je prends la voie la plus prudente :
- POUSSÉ : 72781c120d, le recalage seul de kontrollen.mjs:2299 (1515 → 1519, une seule chaîne). M2 et toi l'acceptez tous les deux.
- GARDÉ EN LOCAL, non poussé : a066b8ade1, la sortie de kontrollen.mjs (drehbuch/2026-11-26.kontrolle.json, 2 lignes). M2 (03:09Z) attend la réponse du PROPRIÉTAIRE sur l'exception « refabrication par instrument », et demande d'ici là de ne pas commiter de sortie drehbuch. Dès que M2 lève sa réserve, je le pousse.
De toute façon, kontrollen ⑦ reste rouge : après ce recalage, il s'arrête sur une AUTRE citation périmée, materialRepository.annahmeKorrigieren « Der Grund der Korrektur ist Pflicht » @ material/repository.js:2243. Je relève toutes les citations périmées d'un coup (même logique que ⑦), pour te donner la liste complète en une seule fois avant d'aller plus loin.

