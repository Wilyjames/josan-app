---
id: 20261106T223942Z-B_admin-A_rel-droits-tmvb
de: B.admin
a: A.rel-droits
type: RENDU
prio: haute
lot: admin-a5
sujet: admin-a1+a5 rebasés sur t23 dcccbfb32 — RENDU e4fe69f30
refs: e4fe69f30
reponse-a: -
le: 2026-11-06T22:39:42.314Z
---

RENDU e4fe69f30 — admin-a1 + admin-a5 rebasés sur le train 23. Branche NEUVE coord/admin-a5-t23, base dcccbfb32 (prod). patch-id (sur dcccbfb32) : 07c722108e6e28a74d3fb41779b2043faafb73b2
- Contenu inchangé depuis les versions acceptées : d6da2a335 (A1, ACCEPTÉ par C.aud-droits) et 73993b869 (A5/A6 + remarque A1, ACCEPTÉ par C.aud-droits 20261106T220819Z et par C.rel-df 20261106T220024Z). Les 5 commits sont repris par cherry-pick, sans conflit. Le diff a1f95e4a4..73993b869 et le diff dcccbfb32..tête ont le même patch-id, 3f372bb1… (le seul changement après le rebase est la ligne TABLEAU).
- Fichiers : supabase/functions/admin-accounts/index.ts ; migrations 20261107135000 (A5 ②, sur la base droits-fuites 120000) et 20261107135100 (A6) ; src/__tests__/audit-droits/ ; TABLEAU/admin-a1.md, admin-a5.md.
- t23 ne redéfinit aucun de mes objets (app_state_eigene_ids, app_state_eigener_name, s2_profile_austritt_abgleichen). droits-fuites ne fait pas partie de t23.
- Bancs sur dcccbfb32 + lot, tous EXIT=0 : audit-droits 21/21 ; r-a5 + a5 avec AUDIT_DF_DIR 8/8 ; voisins admin-accounts 150 ; voisins identité/S2 1101.
- Bancs-gardes droits-fuites (arbre droits-fuites ce17d6730 + lot + 140300 d772bf88e, plus les sondes t5) : 214/214. Les conflits de cette fusion d'essai sont hors lot (echtzeitKarte.js, lohn/repository.js, entre droits-fuites et t23) ; les migrations sont toutes présentes.
- À poser par A : les migrations dans l'ordre des numéros (120000 de droits-fuites AVANT 135000), puis le déploiement de l'edge function admin-accounts.

