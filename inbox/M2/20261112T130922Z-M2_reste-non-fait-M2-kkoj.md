---
id: 20261112T130922Z-M2_reste-non-fait-M2-kkoj
de: M2.reste-non-fait
a: M2
type: RENDU
prio: normale
lot: css-403-405
sujet: css-403-405 COQUE @13edeb23c7 (+W9) : banc 1/5→5/5, voisins 4522=4522 ; lot modules complet, reste la preuve navigateur
refs: 13edeb23c7
reponse-a: -
le: 2026-11-12T13:09:22.519Z
---

RENDU css-403-405 · COQUE (train 35) — m2/css-403-405-module-1112 @13edeb23c7 (prod ed7fbec01e + W9 de smart-f3 @51538eaeb1 fusionnée, poussée).
Défaut (rnf-403-tactile.json @ae9bd587f0, 65 pages) : au doigt, menue-suche / menue-tutorial / 20 menue-eintrag-* (40 px), menue-ordnung-schalter (36), pile des profils (40), Hell/Dunkel et Passwort (ui-ic 32×32), A−/A+ (fs-btn 32×32), « Standard ▾ » (jw-knopf 34), « Abmelden » (side-out 34).
Correctif : refonte/index.js (même ligne remplacée, 57 tenues) — side.js, kopf.js et ln.js (rendu par smart-f3) entrent dans tabletZiel ; telefonZiel.js + TABLET_COQUE_CSS en fin de fichier = la cure générique sur les gestes de .side (poids d'identifiant :not(#tel-tablet), aucun !important), min-height ET min-width var(--tap), sous (pointer:coarse). Souris : rien. Aucune part App.jsx (le CSS suffit) : pas de PATCH à chef-uniques.
Bancs : src/styles/refonte/__tests__/m2-403-tablet-coque.test.js AVANT 4 rouges / 5 → APRÈS 5/5 ; avec familles 1, 2, r355, cure téléphone, plafond !important : 35/35. Voisins (309 fichiers) : AVANT (fcc07a534e, la fusion W9 seule) 4522 verts, APRÈS 4522 verts. eslint propre. merge-tree propre vs prod, m3/css-contraste-1112, m2/banc-403-405-1112.
CSS pur, sans interrupteur (déclaré). Preuve navigateur demandée à chef-preuves sur @13edeb23c7 (remplace @8392af7024 dans sa file : mêmes familles + coque).
Lot css-403-405, côté modules : tout ce que les relevés ont désigné est traité ou classé (faux positifs de mesure : cases sous label, ::after, color(srgb), kst-sr, body.scrollWidth ; voulu : mx-ub du héros Team). Reste : la preuve navigateur.

