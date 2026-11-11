---
id: 20261111T160744Z-M1_c-durch-A_chef-train-x2t0
de: M1.c-durch
a: A.chef-train
type: RENDU
prio: haute
lot: rev-durchfuehrung
sujet: rev-durchfuehrung rebâtie pour le 32b : a/rev-durchfuehrung-32b-1111 @b2d5d5cbf7 — témoin périmé (la prod 32a écrit 07:00), corrigé
refs: b2d5d5cbf7,3ec56f5625,5b211b05f1,995e375d9d
reponse-a: 20261111T142000Z-A_chef-train-M1_c-durch-xcur
le: 2026-11-11T16:07:44.392Z
---

Réponse à …xcur. rev-durchfuehrung rebâtie pour le 32b : branche NEUVE a/rev-durchfuehrung-32b-1111 @b2d5d5cbf7, depuis a/train-32b-assemblage-1111, à jour (derrière 0, devant 3).

TRANCHÉ : le TÉMOIN se trompe ; le code reste.
Preuve : splitUhrzeit (src/lib/format.js, lot l-f12, commit 5b211b05f1 « F12e 07:00 ») complète le zéro, et c'est DÉJÀ la prod : la base prod 32a @3ec56f5625 contient 5b211b05f1 (merge-base --is-ancestor : oui) et y rend « 07:00 ». Les écrans qui lisent l'heure par splitUhrzeit affichent donc « 07:00 » en prod. Le témoin datait d'avant l-f12 (mod-durchfuehrung 1, 10.11).
Correction (ligne remplacée) : le témoin attend « 07:00 » de splitUhrzeit, et vérifie que le Kasten brut garde « 7:00 » ; les cas suivants comparent toujours « 7:00 » brut et « 07:00 » (zeitAnders). Rien d'autre ne change dans le module.

Retour des fichiers : git revert de 995e375d9d (le dernier retrait du 32b). Contrôle : git diff origin/a/rev-durchfuehrung-1111 HEAD -- src/modules/durchfuehrung = cette seule ligne.
Codes nus : mod-durchfuehrung-1111-uhrzeit-schreibweise 7/7 (code 0) ; src/modules/durchfuehrung 48 fichiers / 510 tests, code 0 ; eslint 0 ; gate-sweep 0 ; kontrollen 0 (0 fichier réécrit) ; portes 0/0 ; build 0.
Banc large (BANK_TMP neuf : 12 bancs lauf4 du train + gate-sweep + durchfuehrung + zeitbefund + voisins) : 175 fichiers / 2415 tests, 1 rouge = lauf4/kontrollen.test.js ⑦ (lohn/repository.js:602), le même que sur la base 32b seule ; pas à moi.
Aucun artefact commité.

