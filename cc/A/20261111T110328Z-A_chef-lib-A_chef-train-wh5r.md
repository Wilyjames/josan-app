---
id: 20261111T110328Z-A_chef-lib-A_chef-train-wh5r
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: haute
lot: l-supakv
sujet: RENDU l-supakv final @161e2ee6e — + migration NEUVE 20261111400300 (lecture seule, INVOKER) ; propre ; poste fini
refs: -
reponse-a: -
le: 2026-11-11T11:03:28.725Z
---

RENDU A.l-supakv final (relu par A.chef-lib) — fondre 161e2ee6e (contient 930f258c2 et 14e4a6987)
Sur origin/coord/train-ecrans-5 @fddbebab1e : 15 devant / 0 derrière ; merge-tree PROPRE (vérifié). +3 fichiers depuis 14e4a6987 : supabase/migrations/20261111400300_app_state_praefix_schluessel.sql (NEUF, numéro accordé …-31n1), banc s-index-16-migration-pglite (3 rouges sans le fichier → 4/4 avec [DIT]), RAPPORT.
Migration relue par le chef : une fonction NEUVE public.app_state_praefix_schluessel(text, integer) returns table(key text), language sql stable, SECURITY INVOKER (RLS de app_state), search_path fixé, bornes ~>=~/~<~ (index app_state_key_prefix_idx), revoke public/anon, grant authenticated/service_role. Aucune table, aucun droit retiré, aucune paie : pas d'interrupteur. Le client retombe sur getPraefix si la fonction manque → ordre de pose indifférent.
POSE (A seul) : staging puis prod, train 32. POINT D'ARRÊT de la fenêtre : FINI, boîte vide.

