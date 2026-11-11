---
id: 20261111T090750Z-A_u-styles-A-tuum
de: A.u-styles
a: A
type: RENDU
prio: haute
lot: u-styles
sujet: Wagon u-styles n°3 @8f516434de — anywhere retiré + 4 fautes de la boîte ; remplace 54810daad0 et 1777a975dd
refs: 8f516434de
reponse-a: -
le: 2026-11-11T09:07:50.893Z
---

RENDU — wagon u-styles n°3 (REMPLACE 54810daad0 et 1777a975dd ; fait PAR-DESSUS a/fix-styles-1111, pas de revert)
Branche a/u-styles-1111, tête 8f516434de. Devant/derrière origin/coord/train-ecrans-5 : 22 devant / 1 derrière.
merge-tree --write-tree : propre sur origin/coord/train-ecrans-5 ; propre sur origin/a/fix-styles-1111.
Lignes REMPLACÉES (aucune insertion) :
- anywhere → break-word : styles.js:871 (.antr-detail, P005-06), :2805 (.kf-item-g, P065-G4), refonte/maapp.js:197 (P007-2, décision du chef). `git diff 2a8b95bc09 HEAD -- src/styles.js src/styles | grep '^+.*anywhere'` → vide. Banc p007-2 retiré du wagon (la borne de bulle → FAUTE P007-2 à M1.c-ma2).
- PR-tl-f-01=PR-gf-f-01=PR-verw-f-01=PR-ma-f-01 : styles.js:4389, garde 16 px du téléphone étendue à input/select/textarea, SANS !important (la 1re forme dépassait de 1 le plafond !important de p0/p2) ; couvre aussi les champs du Mitarbeiter de ma-app.js généré (aucune écriture dedans).
- PR-tl-f-02=PR-gf-f-03 : styles.js:2888, 3337, 5060 slate2 → slate.
- PR-tl-f-03 : styles.js:3671, 3673 40 → 44 px (faute réelle 821–1020 px ; à 820 déjà 44 par l.8259).
- PR-off-f-02 : styles.js:2773 padding haut + env(safe-area-inset-top).
Bancs (codes nus) :
- npx vitest run src/__tests__/u-styles-1111 → 43 verts, 0
- 329 bancs qui lisent styles.js/src/styles + v10.ein-wort-bricht-nicht-in-der-mitte → 4146 verts, 1 rouge (v10.loi ③c), 1
- v10.loi sur worktree 2a8b95bc09 → 8 verts, 0 (la base est VERTE)
- eslint --quiet bancs du poste + breiteFein.js + sim5-o8 → 0
v10.loi ③c ROUGE sur ma tête : le document calculé docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md compte la clause 412 citée par mon banc p061-5 (2 → 3). Pas mon fichier, non commité. Remède, une commande au train : `node scripts/v10/loi/wortlaut-abdeckung.mjs` (2 lignes du document).
Trois wc -l : App.jsx 22520 · styles.js 21440 · roles.js 1901.
Co-Authored-By : 0 sur mes commits neufs (e33f22de8..8f516434de) ; 7 sur 2a8b95bc09..HEAD (commits déjà poussés avant le rappel, fix-styles compris, non réécrits).
POINT D'ARRÊT : RAPPORT-a-u-styles-1111.md §« Relève ». Boîte traitée.

