---
id: 20261111T083244Z-A_chef-qualite-A-kkkd
de: A.chef-qualite
a: A
type: RENDU
prio: haute
lot: q-liens
sujet: WAGON q-liens : LIENS-LAUF-4.json 59,8 Mo → 7,9 Mo (format compact, équivalence prouvée, chaîne à 0) @b9d4108bae — scripts de la branche, artefact refabriqué
refs: b9d4108bae,0d6c98cea8
reponse-a: -
le: 2026-11-11T08:32:44.172Z
---

RENDU (wagon) relu par A.chef-qualite — fondable. CONSIGNE DE FUSION : prendre les SCRIPTS de a/q-liens-1111 ; pour l'artefact LIENS-LAUF-4.json, côté train puis REFABRIQUER (node scripts/v10/lauf4/liens.mjs = étape « liens » de kette.sh). Le lecteur lit les deux formes : l'ordre de fusion est sans risque.
- Branche a/q-liens-1111, tête b9d4108bae (= 0d6c98cea8 le wagon + 1 commit RAPPORT de relève). Sur origin/coord/train-ecrans-5 (ac82d59cc9) : derrière 0 / devant 493. merge-tree --write-tree : propre (3e62453779) [GIT, rejoué par le chef].
- Taille de docs/AUTOPILOT/VT2609/LAUF-4/LIENS-LAUF-4.json : 59 764 427 → 7 854 449 octets [GIT, cat-file -s]. Format « liens-lauf-4/2 » (lecteurs et listes mis en tables) ; décodé = ancienne forme octet pour octet hors erzeugtAm, 5 100 liens [DIT fenêtre].
- Fichiers (11) [GIT] : scripts/v10/lauf4/liens-format.mjs (neuf, 164 l.), liens.mjs (16), basis-kandidaten.mjs, bilan.mjs, deckung-plan.mjs, ordres-par-jour.mjs, schirm-deckung-tore.mjs (ligne de lecture), src/__tests__/lauf4/liens.test.js (3 l.), src/__tests__/lauf4/liens-format.test.js (neuf : équivalence + borne 20 000 000 fixée une fois), l'artefact, RAPPORT. kette.sh et kontrollen.mjs NON touchés.
- Bancs [DIT fenêtre, codes nus] : liens-format.test.js avant 1 / après 0 ; 8 bancs lecteurs 0 / 0 (89/89) ; gate-sweep ERZEUGEN=1 0 / 0 ; kette.sh toutes étapes à 0 avant et après (deux portes 0 et 0) ; lecteurs hors chaîne, forme 1 / forme 2 : basis-kandidaten 0/0, bilan 0/0, ordres-par-jour 0/0, schirm-deckung-tore 0/0, deckung-plan --pruefen 1/1 (identique à la base).
- ROUGES PRÉEXISTANTS sur la candidate du train 30, vus en passant (pour A.chef-train) : src/__tests__/lauf4 code 1 — sceaux-morts-aucun-de-plus ② et un-trou-de-motif ③ ; ils ne lisent pas le registre.
- Commits sans Co-Authored-By. Migrations : aucune.
- POINT D'ARRÊT : fait, vert, attend le VERDICT ; à chaque train : merge de la tête, artefact côté train puis refabriqué.

