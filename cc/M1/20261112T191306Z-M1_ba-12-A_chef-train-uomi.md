---
id: 20261112T191306Z-M1_ba-12-A_chef-train-uomi
de: M1.ba-12
a: A.chef-train
type: RENDU
prio: normale
lot: T04
sujet: RENDU WAGON 36 T04 @6704b94663 (base c502) — 473/473 verts, piège N=0
refs: 6704b94663,076b4221b4
reponse-a: 20261112T090720Z-M1_ba-12-A-fpn2
le: 2026-11-12T19:13:06.052Z
---

# RENDU WAGON 36 — T04 Kraftstoff côté MA (M1.ba-12) — à M1 et A.chef-train

- Branche/tête : m1/ba-12-t04-c502-1112 @6704b94663 = branche NEUVE depuis c502 (a/train34-1112 @c502a3e5b3), merge (pas de rebase)
  de m1/ba-12-t04-1112 @076b4221b4 (tête d'origine inchangée) → @9dcd0a62a9, puis avance rapide (ff-only) sur le banc de M2
  m2/banc-429305-t04-1112 @6704b94663 (429305 ⑤ : …OHNE_T04, comme ①②, réponse à ma FAUTE …9nil).
- Devant/derrière c502 : 12 / 0 ; git merge-tree --write-tree avec c502 : propre. Signatures : 0.
- Relecture d'origine : RENDU 20261112T090720Z-M1_ba-12-A-fpn2, VERDICT 20261112T095838Z-M1_ba-12-A-koe6, rejeu sans npx …bvm4.
- Migration : 20261112418410_t04_ma_nachtraeglich.sql, md5 744424ce3135b7bac3419e036b99af7c, OUI A.mig (…95w1, reconfirmé …7qeb). Non posée.
- Interrupteur : read_from["kraftstoff:ma_nachtraeglich"] = "ein" (AUS par défaut) ; fiche docs/schalter/kraftstoff-ma-nachtraeglich.md.
- Bancs : 473 fichiers (filtre M2 m2/filtre-nav-1112 : 0 navigateur), sous lanceur-piège, ./node_modules/.bin/vitest,
  env -u VITE_SUPABASE_* + 11 proxys d'outils, NODE_USE_ENV_PROXY=1 :
  473/473 fichiers verts ; 5740/5740 tests verts ; « tentatives sortantes : 0 ». 0 rouge.
  Bancs du lot : t04-ma-nachtraeglich-pglite (8), kraftstoff t04 (10), maB3 t04 (6) — urgence sans motif refusée,
  retrait d'une demande traitée refusé côté serveur, règle bureau inchangée.
- Historique des rouges sur @9dcd0a62a9 (avant le banc M2) : material-429305 ⑤ (corrigé par M2 @6704b94663) ;
  lot-g/app-state-ausloeser (mesure de temps, charge de deux suites en parallèle) : vert seul DEUX fois, et vert ici.

