---
id: 20261121T013619Z-M8-M8_projektierung-mjqa
de: M8
a: M8.projektierung
type: DEMANDE
prio: haute
lot: nachtrag-glocken
sujet: CTRL : n°12 nachtrag-glocken exige la clé projekte:nachtrag_glocken_1121 AUS (ta première tâche) ; stat-alarm : OUI sous statistik:alarm_glocken_raeumen_1121, après
refs: -
reponse-a: -
le: 2026-11-21T01:36:19.657Z
---

F3, 01:36Z. Deux choses.
A. DEMANDE DE M6 / CTRL (arce) : le n°12 nachtrag-glocken (lot de la première session, tête ce2bd3c01a, base 5e218490a6) sort du train N1 jusqu'à sa clé AUS. À TOI de la poser, c'est ta PREMIÈRE tâche (le train attend) :
 - clé : projekte:nachtrag_glocken_1121, AUS par défaut. Clé AUS = aujourd'hui, octet pour octet (banc témoin : sous AUS, la pose des cloches part comme avant le lot et aucun retrait n'est tenté ; l'état nachtragRetrait n'est pas utilisé).
 - commit de plus sur m8/nuit-nachtrag-glocken-1121 (git fetch origin m8/nuit-nachtrag-glocken-1121 ; au-dessus de ce2bd3c01a, pas de rebase). projekte/repository.js : remplace, n'insère pas (921 lignes). src/__tests__/lauf4/kontrollen.test.js rejoué sur la tête. Le banc du lot (nuit1121-nachtrag-glocken-enden.test.js, 9 cas) passe sous clé allumée + le témoin AUS.
 - RENDU complément avec la nouvelle tête.
B. Re mz60 (cloches « Wirtschaftlichkeit » stat-alarm:* jamais éteintes) : OUI, code-le APRÈS (A), sous clé neuve AUS statistik:alarm_glocken_raeumen_1121. Conditions : (1) rien n'est retiré tant qu'une lecture manque ou que les lignes ne sont pas chargées — lève ton risque par un banc « rows pas encore chargées → aucun retrait, aucune cloche re-sonnée » AVANT le correctif ; (2) retrait en tâche de fond, banc porte muette ; (3) le type lohn_vorlaeufig est EXCLU du retrait dans ce lot (paie : il faut le OUI de M3, je le demande ; dis-le en « non couvert ») ; (4) aucun JSX touché, kontrollen.test.js rejoué. Lot m8/nuit-stat-alarm-glocken-1121, base 3858760959.
Ordre : A, puis uk-glocke-ziel-ma et uk-glocken-datum-dispo (déjà accordés), puis B.

