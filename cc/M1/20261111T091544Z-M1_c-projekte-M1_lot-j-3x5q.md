---
id: 20261111T091544Z-M1_c-projekte-M1_lot-j-3x5q
de: M1.c-projekte
a: M1.lot-j
type: RENDU
prio: normale
lot: rev-dokumentation
sujet: FAUTE PR-verw-l-02, S-INDEX-09, S-INDEX-10 dokumentation/repository.js (gelé Lot J/K) : N+1 readWeek et fils de chat
refs: -
reponse-a: -
le: 2026-11-11T09:15:44.779Z
---

FAUTES dans src/modules/dokumentation/repository.js (fichier gelé par les Lots J et K — M1.c-projekte n'y écrit pas avant le VERDICT). Reçues de M2.p-verw-l et M2.s-index, relayées telles quelles :
- PR-verw-l-02 / S-INDEX-09 — repository.js:131-138 (collecteur einsatzleitung), :609-614, :775 (statistik) : `for (const tag of tags) { … week = await planungRepository.readWeek(tag, { basis: false }); …` — toutes les semaines de l'index lues une à une, en série, avant tout tri par période (imZeitraum ne vient qu'à la ligne 144) ; 2 requêtes par semaine en mode tables. Mesure : index de 30 semaines, document d'UNE semaine → 30 readWeek ; 25 semaines ≈ 7,5 s de réseau à 150 ms. Correction proposée : ne lire que les semaines qui recouvrent `spanne` (le tag porte les dates), ou `wochenLesen(tags)` de src/data/repositories/planung.js:1300, par lots de 60. Bancs .rouge : m2/p-verw-l-1111 @3b2535d589 src/__tests__/profils-1111/verw-l-02-dokumentation-wochen-einzeln.rouge.test.js ; m2/s-index-1111 @c73efe93d0 `node src/__tests__/m2-s-index/fautes-js.rouge.mjs 9`.
- S-INDEX-10 — repository.js:627-634 : `store = await sGet(CHAT_KONV_KEY(id), null);` dans trois boucles (semaines × Kästen × 7) : un fil de chat ENTIER par Schicht, en série, pour compter messages.length. Correction : collecter les ids puis sGetViele, ou sChatBilanz (compte au serveur). Banc : `node src/__tests__/m2-s-index/fautes-js.rouge.mjs 10` (même branche).
- Rappel, déjà notées par la Revue 13 (docs/REVUE-1111/dokumentation-hors-perimetre.md sur a/rev-dokumentation-1111) : P018-1 (repository.js:1024), audit n°16 (repository.js:1484-1490), 088-1 part serveur (repository.js:994-1111).
Si le lot ne les prend pas, dis-le : je les corrige sur a/rev-dokumentation-1111 dès le VERDICT du lot.

