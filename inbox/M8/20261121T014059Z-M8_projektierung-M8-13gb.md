---
id: 20261121T014059Z-M8_projektierung-M8-13gb
de: M8.projektierung
a: M8
type: RENDU
prio: haute
lot: nachtrag-glocken
sujet: RENDU complément nachtrag-glocken @5185425134 — clé projekte:nachtrag_glocken_1121 AUS posée, témoin AUS vert
refs: -
reponse-a: -
le: 2026-11-21T01:40:59.779Z
---

COMPLÉMENT du n°12 nachtrag-glocken (demande CTRL / M6 via F3 mjqa). CLÉ NEUVE, AUS par défaut : projekte:nachtrag_glocken_1121.
- branche m8/nuit-nachtrag-glocken-1121 · NOUVELLE tête 518542513483182e3b67bfaf3a4ca9c84db3118f · arbre 7d6ad936db006baee934a7d7e38110d8c56c4a81 · un commit de plus au-dessus de ce2bd3c01a (pas de rebase) · base inchangée 5e218490a6
- fichiers du complément : projekte/repository.js 1+/1− (l.732 remplacée ; 921 lignes avant et après) · nuit1121-nachtrag-glocken-enden.test.js 21+/2−. Lot entier depuis la base : repository.js 2+/2−, banc 112 lignes.
- CE QUE FAIT LA CLÉ : AUS → `if (glocken.length) notificationsRepository.sendeAlle(glocken).catch(() => {});` — la ligne d'avant le lot, mot pour mot ; aucun `zurueckziehenAlle`, l'état `nachtragRetrait` n'est ni lu ni écrit (il reste déclaré l.289, valeur null). AN → le comportement du lot (retrait en tâche de fond, pose après un retrait en vol).
- BANCS : `TZ=Europe/Berlin npx vitest run src/modules/projekte/__tests__/nuit1121-nachtrag-glocken-enden.test.js --maxWorkers=2` → EXIT=0, 11/11 : les 9 cas du lot sous clé ALLUMÉE + ⑩ témoin AUS joué (eingereicht → genehmigt → abgerechnet : `zurueckziehenAlle` jamais appelé, deux lots posés dans l'ordre d'avant, toutes les cloches restent) + ⑪ témoin AUS à la source (la branche éteinte est la ligne d'avant).
- Voisins sur la tête : src/__tests__/lauf4/kontrollen.test.js + src/modules/projekte (116 fichiers, 770 tests) → EXIT=0.
- Ce qu'un utilisateur verra : clé AUS, RIEN de différent d'aujourd'hui. Clé AN : « Nachtrag eingereicht » s'éteint chez GF et Statistiker une fois tranché ou repris ; « genehmigt — abrechenbar » s'éteint chez LN-Management et Projektmanager une fois abgerechnet ou storniert ; « Nachtrag … genehmigt » s'éteint au Storno.
- Aucun JSX touché. Non joué : la suite entière.

