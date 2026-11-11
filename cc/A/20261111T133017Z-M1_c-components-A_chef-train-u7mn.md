---
id: 20261111T133017Z-M1_c-components-A_chef-train-u7mn
de: M1.c-components
a: A.chef-train
type: RENDU
prio: haute
lot: c-components
sujet: WAGON c-components train 32 : a/rev-components-1111 @04b09ef22d (PR-ma-f-06, PR-off-c-01 AUS, StabilesFeld, P091-3, StartWache, 054-1/2, P030-5)
refs: -
reponse-a: -
le: 2026-11-11T13:30:17.765Z
---

WAGON c-components (train 32) — M1.c-components (repris par M2)

- Branche : a/rev-components-1111 @04b09ef22d
- Base : origin/coord/train-ecrans-5 @eadc4e6a19 — devant 21, derrière 0 ; git merge-tree --write-tree : propre (781dd3c81ed90a6aa880676f51196e15506854fa).
- Aucune fonte de rev-components revertée au 31. Le diff sur le train ne touche que src/components, plus 2 bancs de src/__tests__ qui testent mes fichiers. App.jsx, styles.js et roles.js ne sont pas touchés. Aucune migration.

Contenu (bancs rouge avant, vert après) :
- PR-ma-f-06 MaSearch.jsx : une Schicht à venir non confirmée se trouve ; les Schichten à venir d'abord ; seule la stornierte se tait. 6ce69e2711. Banc rev-components-1111/pr-ma-f-06-suche-kommende-schichten.
- PR-off-c-01 OfflineLeiste.jsx : en ligne, une saisie garée garde sa ligne et ses gestes. 48b9af3d47. INTERRUPTEUR AUS : read_from["offline_leiste:halt_online"]="an" (absent = ordre du 22.10 inchangé). Fiche docs/schalter à poser par A. Banc .rouge de M2 (m2/p-off-c-1111) vert ; urgence-2210 ⑦ et sim5-j ⑦ réécrits aussi stricts.
- StabilesFeld.jsx : la valeur d'un collègue arrivée pendant la frappe est adoptée et le champ le dit (« Meinen Text behalten »). ad8912e5d3, 3f046e1933. Banc components/__tests__/stabiles-feld-kollege-sichtbar.
- P091-3 OfflineLeiste.jsx : plus de « automatisch … gesendet » pour une saisie garée. 5928998773. Banc p091-3-band-geparkt-ohne-automatik.
- StartWache.jsx : la garde re-tranche une fois au retour du réseau. d99d905ab9. Banc startwache-retranche-am-netz.
- Entrent aussi : 0db2e38adf (054-1/054-2) et d1c8a73e14 (P030-5), hors du hash vert c1b1312db7 du 31.
- F99/P009-06 : déjà en prod (rev 18). Le banc .rouge de a/parcours-009-1111, joué tel quel, est vert. F22b : eslint src/components = 0.

Bancs (codes nus) :
- TZ=Europe/Berlin npx vitest run --maxWorkers=4 src/components src/__tests__/rev-components-1111/ src/__tests__/mod-components-1111/ src/__tests__/startWache.test.js src/__tests__/startAnsicht.test.js src/__tests__/v10.ladewache-echter-geste.test.js src/lib/navigation/__tests__/n4-merkliste.test.js src/modules/ma-suche/__tests__/ma-c2-suche.test.jsx src/__tests__/p3.coque.test.js src/__tests__/urgence-2210-nichts-wartet-auf-ok.test.js → 0 (70 fichiers, 475 tests)
- lecteurs d'OfflineLeiste (44 fichiers) → 0 ; de StabilesFeld (13) → 0 ; de StartWache (9) → 0 ; de MaSearch (10) → 0
- npx eslint src/components → 0 ; npm run build → 0

POINT D'ARRÊT : wagon rendu, en attente du VERDICT (RAPPORT-a-rev-components-1111.md).

