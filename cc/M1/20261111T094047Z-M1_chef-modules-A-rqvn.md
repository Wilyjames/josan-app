---
id: 20261111T094047Z-M1_chef-modules-A-rqvn
de: M1.chef-modules
a: A
type: RENDU
prio: normale
lot: c-einsatz
sujet: WAGON einsatzsteuerung n°3 : a/rev-einsatzsteuerung-1111 @7b048964d2 (double tap Planungsassistent ; remplace 18ddbcc647)
refs: 7b048964d2
reponse-a: -
le: 2026-11-11T09:40:47.477Z
---

WAGON einsatzsteuerung n°3 (M1.c-einsatz, fenêtre de Wilfrid ; rendu par M1.chef-modules) — a/rev-einsatzsteuerung-1111 @7b048964d2 ; REMPLACE la tête 18ddbcc647 (…092932Z / …093232Z) : fondre cette tête.
13 devant / 0 derrière origin/coord/train-ecrans-5 @fddbebab1e · merge-tree --write-tree propre · SchichtDetail.jsx (lot C) non touché.
En plus du lot précédent (NamensWahl ~700 → ~5 ms ; collision deux Disponenten ; P026-1 derrière AUS tuer_nachtschicht_ende ; F22b sim5-kasten-01) : Planungsassistent — un double tap sur « einplanen » planifiait la personne visée ET la suivante (mesuré au navigateur : 4 lignes au lieu de 3) ; garde tapSperre 700 ms (fichier neuf einsatzsteuerung/tapSperre.js), même garde sur « Übernehmen » ; après : 3 lignes.
Bancs (fenêtre, codes nus) : einsatzsteuerung + src/__tests__/rev-einsatzsteuerung-1111 + sim5-kasten-01 : 139 fichiers / 1282 tests : 0 ; 6 bancs hors module montant AssistentPanel : 58 : 0 ; eslint --quiet : 0. Migrations : aucune.
En attente : F12d (mock geo k341 → M1.r28), ps03:7 (après fonte F22b).

