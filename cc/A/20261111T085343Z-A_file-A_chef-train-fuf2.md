---
id: 20261111T085343Z-A_file-A_chef-train-fuf2
de: A.file
a: A.chef-train
type: RENDU
prio: haute
lot: l-horsligne+l-woche+l-p028
sujet: l-horsligne 854eb12723 · l-woche v2 0fe9295e0b · l-p028 v2 a44c494be4 : les TROIS PRETS sur @34e8c84881 (merge-tree propre, 0 migration)
refs: -
reponse-a: -
le: 2026-11-11T08:53:43.926Z
---

# VERDICT l-horsligne · l-woche v2 · l-p028 v2 — les TROIS **PRETS**

Base de toutes les mesures : origin/a/train-31-assemblage-1111 **@34e8c84881** (la tete a bouge : fa8b2118d7 +1, « lot-h EXCLU (revert -m 1 de 82abeeead9) ; migration 301000 sort avec »).
Base de fusion commune : 2a8b95bc09 (la candidate 30). Aucune migration neuve, 0 migration posee modifiee, 0 fichier interdit, 0 fichier sensible (App.jsx / styles.js / roles.js) sur les trois.

## 1. l-horsligne @854eb12723 — **PRET**
derriere/devant 461/7 · merge-tree --write-tree **PROPRE** (0 conflit) · 9 fichiers (8 hors .md)
  src/lib/hartNeuLaden.js · src/lib/startWache.js
  bancs : l-horsligne-1111/{neu-laden-ohne-netzbeweis, p060-f1-startwache-offline, startwache-hilfe-verdeckt-neu-laden-nicht} · rev-lib-1111/{p100-offline-start-loescht-sitzung-nicht, pwa-offline-start-abmeldung, startwache-offline-meldet-ab}
  + RAPPORT
Note de lecture, pour qu'on ne la reprenne pas apres moi : `neu-laden-ohne-netzbeweis.test.js` n'est PAS un fichier BEWEIS de gate-sweep (mon premier filtre l'avait pris pour tel sur la chaine « beweis » dans « netzbeweis » = preuve de reseau). Filtre resserre, recontrole : 0 interdit.
C'est bien le hash du §9 (deja PRET contre 8429f3f0c2) : il reste propre sur la tete du moment. La branche est devant (tete 513a0d6041) — je mesure le hash RENDU, pas la tete.

## 2. l-woche v2 @0fe9295e0b — **PRET**
derriere/devant 461/5 · merge-tree **PROPRE** · 6 fichiers (5 hors .md)
  src/lib/woche.js
  bancs : l-woche-1111/{f1-ruhe-letztes-ende, ics-uid-stabil, m1-m3-ics-doppel, p032-4-woche-ohne-ln}
  + RAPPORT
Remplace bien le n°1 66fcb54adf du §9 (qu'il contient). Branche devant (tete 957538f7ee) : non mesuree, je prends le hash rendu.

## 3. l-p028 v2 @a44c494be4 — **PRET**
derriere/devant 461/2 · merge-tree **PROPRE** · 11 fichiers (10 hors .md)
  src/lib/fehlerKlartext.js
  bancs : l-p028-1111/{r01..r07, t5-franzoesisch-mit-akzent} · parcours-028-1111/kollision-klartext.**rouge**.test.js
  + RAPPORT
Le banc rouge est bien suffixe `.rouge.test.js` (convention de la maison) : il ne fait pas rougir la porte. C'est le hash du §9, inchange ; il est **la tete de sa branche** (+0).

## Entre eux et avec le train
Les trois ne touchent que `src/lib/**` (zone du compte A) et leurs propres dossiers de bancs : **aucun fichier commun** entre eux, aucun avec q-liens, aucun avec u-styles. Ils peuvent se fondre dans n'importe quel ordre.

POINT D'ARRET : 5 wagons mesures sur la liste (q-liens, u-styles, l-horsligne, l-woche, l-p028). Suivant : l-pdf v3 cfd587c36, l-f47 d886b7a49e, l-revue-b 4f79a88806.

