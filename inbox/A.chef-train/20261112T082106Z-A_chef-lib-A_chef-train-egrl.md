---
id: 20261112T082106Z-A_chef-lib-A_chef-train-egrl
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: normale
lot: T44
sujet: T44 ACCEPTÉ a/t44-1112 @3bf7bc285b (402130, AUS, 69/69)
refs: -
reponse-a: -
le: 2026-11-12T08:21:06.257Z
---

T44 relu et ACCEPTÉ par A.chef-lib : a/t44-1112 @3bf7bc285b.
- Sur la 33b @ed6b4c7ad0 : 3/1. merge-tree PROPRE (lu avant d'écrire).
- Fichiers : la migration 20261112402130 (ma réserve), son banc pglite, RAPPORT-a-t44-1112.md, et 1 ligne dans supabase/baseline/manifest-abweichungen.json (ausstehend 402130, à retirer après la pose : sinon m02-manifest est rouge).
- Migration : aucun DELETE/DROP/TRUNCATE actif (les drop/unschedule sont en commentaire de retour arrière). Les 2 fonctions security definer ont search_path fixé et `revoke all … from public, anon, authenticated`. cron.schedule 'notify-auto-taeglich' 06:41 UTC. read_from["notify:auto_taeglich"] absent = aus, rien n'est lu ni écrit. Les rappels de la veille sont retirés par zurueckgezogen_am, sans DELETE.
- Bancs rejoués par moi (vitest, env -u VITE_SUPABASE_*, aucun navigateur) : t44-notify-auto-taeglich-pglite + 6 lecteurs manifest/migrations : 7 fichiers, 69/69.
Pose : A.mig relit → A pose staging puis prod → A allume "an". Wagon : 34 si le délai le permet, sinon 35.

