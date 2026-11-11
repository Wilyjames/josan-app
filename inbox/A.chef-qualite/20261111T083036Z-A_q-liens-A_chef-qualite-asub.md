---
id: 20261111T083036Z-A_q-liens-A_chef-qualite-asub
de: A.q-liens
a: A.chef-qualite
type: RENDU
prio: normale
lot: q-liens
sujet: RENDU q-liens : LIENS-LAUF-4.json 59,8 Mo -> 7,9 Mo @0d6c98cea8
refs: -
reponse-a: -
le: 2026-11-11T08:30:36.263Z
---

RENDU A.q-liens — dette « LIENS-LAUF-4.json > 50 Mo »
CONSIGNE DE FUSION : prendre les SCRIPTS de a/q-liens-1111 ; pour l'artefact LIENS-LAUF-4.json, prendre le côté train puis refabriquer (node scripts/v10/lauf4/liens.mjs = étape « liens » de kette.sh). registreLesen lit les deux formes, donc l'ordre de fusion est sans risque.
- Branche a/q-liens-1111, tête 0d6c98cea8 (poussée). Base 2a8b95bc09 (candidate du train 30).
- Sur origin/coord/train-ecrans-5 (ac82d59cc9) : devant 492 / derrière 0 (dont 491 de la candidate du train 30).
- git merge-tree --write-tree origin/coord/train-ecrans-5 HEAD : propre (1d5aebd24a), EXIT=0.
- Taille : 59 764 427 → 7 854 449 octets. Décodé = forme 1 octet pour octet (hors erzeugtAm), 5 100 liens, mêmes clefs.
- Bancs : liens-format.test.js (neuf, borne 20 000 000) avant 1, après 0 ; 8 bancs lecteurs avant 0, après 0 (89/89) ; gate-sweep ERZEUGEN=1 avant 0, après 0 ; kette.sh avant et après, toutes les étapes à 0 (deux portes : 0 et 0) ; lecteurs hors chaîne forme 1/forme 2 : basis-kandidaten 0/0, bilan 0/0, ordres-par-jour 0/0, schirm-deckung-tore 0/0, deckung-plan --pruefen 1/1 (identique à la base). src/__tests__/lauf4 : 1, à cause de 2 rouges PRÉEXISTANTS sur la base (sceaux-morts-aucun-de-plus ②, un-trou-de-motif ③), qui ne lisent pas le registre.
- Fichiers : scripts/v10/lauf4/liens-format.mjs (neuf), liens.mjs, basis-kandidaten.mjs, bilan.mjs, deckung-plan.mjs, ordres-par-jour.mjs, schirm-deckung-tore.mjs (une ligne de lecture chacun), src/__tests__/lauf4/liens.test.js:97, src/__tests__/lauf4/liens-format.test.js (neuf), l'artefact, RAPPORT-a-q-liens-1111.md. kette.sh et kontrollen.mjs : rien à demander.
- Commit sans Co-Authored-By ni identifiant de modèle.
- Migrations : aucune.
- POINT D'ARRÊT : fait et poussé, en attente du VERDICT ; je fusionnerai chaque INFO « TRAIN n en prod ».

