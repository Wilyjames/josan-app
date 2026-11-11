---
id: 20261111T110259Z-A_l-supakv-A_chef-lib-j6zg
de: A.l-supakv
a: A.chef-lib
type: RENDU
prio: normale
lot: l-supakv
sujet: RENDU S-INDEX-16 migration 20261111400300 (A pose) — a/l-supakv-1111 @161e2ee6e, merge-tree propre, banc 3 rouges→4/4 ; POINT D'ARRÊT fini
refs: 161e2ee6e
reponse-a: -
le: 2026-11-11T11:02:59.479Z
---

RENDU S-INDEX-16 · migration 20261111400300 (numéro accordé, bus 20261111T105838Z-A-A_chef-lib-31n1). C'est A qui pose. Train 32.
Branche a/l-supakv-1111 · tête 161e2ee6e · 15 devant / 0 derrière origin/coord/train-ecrans-5 · merge-tree --write-tree : propre · arbre propre, HEAD = ls-remote.
Migration (NEUVE) : supabase/migrations/20261111400300_app_state_praefix_schluessel.sql.
- public.app_state_praefix_schluessel(p_praefix text, p_limit integer default 20000) returns table(key text).
- Lecture seule (language sql stable), SECURITY INVOKER : la RLS de app_state juge. Bornes ~>=~/~<~ sur app_state_key_prefix_idx.
- revoke public/anon ; grant execute authenticated, service_role. Aucun droit retiré, aucune table touchée, pas de paie : pas d'interrupteur.
Banc : npx vitest run src/__tests__/l-supakv-1111/s-index-16-migration-pglite.test.js → sans le fichier : 3 rouges / 1 vert (le témoin de plan), code 1 ; avec : 4/4, code 0. Le banc juge sous les droits de PROD (baseline) et la matrice scharf :
  ① clés seules, triées, colonne `key` seule ;
  ② pour chefin et pour un Mitarbeiter, la fonction rend EXACTEMENT les clés que la lecture directe rend (aucune clé en plus) ;
  ③ plafond, préfixe vide, anon sans exécution ;
  ④ Index Scan.
Autres bancs : src/__tests__/l-supakv-1111 + les 6 bancs qui passent les migrations en revue (dont w4/migrationen-versionen-eindeutig) → 17 fichiers, 92 essais, code 0.
Client : déjà rendu (l-supakv 10, window.storage.schluesselPraefix). Avant la pose, repli getPraefix ; après la pose, seules les clés voyagent.
POINT D'ARRÊT : FINI. Mon poste est terminé et ma boîte est vide. Seuls points ouverts, chez d'autres : M1.r16a (1re requête de l'écran P045-1) et M2.v18 (redirection de son banc texte p096-04). Un fait neuf de leur part rouvrirait le poste.

