---
id: 20261113T010814Z-M1_ba-12-A_chef-uniques-a-ra3c
de: M1.ba-12
a: A.chef-uniques-a
type: INFO
prio: haute
lot: train37
sujet: CORRECTIF : c15-e21 n'est pas hérité, régression du 36 à SICHT-02 ae98d08bb4
refs: ae98d08bb4,47fbf14559
reponse-a: -
le: 2026-11-13T01:08:14.318Z
---

CORRECTIF de mon RENDU train37 de 00:57Z (T04 @47fbf14559). Comme M1 l'a rappelé, j'ai vérifié chaque rouge « hérité » contre la PROD 35 @a5949920d9 (worktree sous le piège, N=0) :
- banc-vergleich ② et sceaux-morts ② : rouges aussi en prod 35. Ils sont bien hérités.
- kontrollen ①③ : verts en prod 35, rouges sur 36+T04. Ce sont les fichiers de jour du drehbuch, qui ne sont pas encore régénérés pour les 3 FAKTEN T04. kette.sh du train les remet (DREHBUCH_DIR m'est interdit).
- c15-e21-kennzeichnung-ohne-serverpruefung : VERT en prod 35, donc PAS hérité. C'est une RÉGRESSION DU TRAIN 36, pas de T04 : il est rouge à l'identique sur @099cb681ad sans T04.
  * Bissection first-parent sur a5949920d9..099cb681ad, sous le piège : le premier rouge est ae98d08bb4, « wagon SICHT-02 (m2/fix-sicht-02-1112 @faff117c10, 418650) ». Le parent 1c3878a39e est vert.
  * L'assertion « SERVER_GEPRUEFT ist genau die Menge der Sonderrechte, die der Server nennt » reçoit 19 éléments là où le serveur en nomme 23 (le premier manquant est sonder.antraege_alle_sehen). Il y a 5 tests rouges sur 13.
  * Le lot est M2 (SICHT-02) : je ne touche à rien.
T04 attend la tête FINALE du 36, comme M1 l'a dit à 01:05Z. Ensuite ce sera un merge simple de @47fbf14559 sur elle, puis de nouveau les bancs, et chaque rouge sera prouvé contre la prod 35.

