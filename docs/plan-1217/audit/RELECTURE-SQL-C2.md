# RELECTURE ADVERSE DU SQL DU COMPTE 2 — C2-RELECTURE-SQL-C2 (lot interne I35)

19.12.2026 · base : `origin/reprise/c2-integration-1219` @ b6bb8a0608 · branche : `reprise/c2-relecture-sql-c2-1219`.
Banc : `src/modules/v2/kanal/__tests__/relecture-sql-c2-1219-pglite.test.js` (arbre ENTIER sans 503600 = l'état d'avant,
puis migration → inverse → migration → inverse ; données inventées). Paie : aucun fichier ouvert.

## Ce qui a été relu

| Objet | Fichier | Qui |
|---|---|---|
| Migration chat → événement | `supabase/migrations/20261219503600_v2_chat_ereignis.sql` | compte 2 (F16) |
| Son inverse | `supabase/rollback/20261219503600_v2_chat_ereignis_inverse.sql` | compte 2 |
| La porte appelée par le front c2 | `zwilling_ereignis_melden` (`20261213730700`) | compte 1 |
| Le lecteur appelé par le front c2 | `zwilling_buero_offen_lesen` (`20261218510000`) | compte 1 |
| Appels du front c2 (hors pose-1217-l) | `src/modules/v2/kanal/einmal.js:30`, `zweiTabs.js:44`, `src/hooks/useC2Quellen.js:143`, `v2/ansicht/zwilling/BueroEcht.jsx:16`, `ReelModi.jsx:29` | compte 2 |

Seules RPC appelées par le front c2 : `zwilling_ereignis_melden` et `zwilling_buero_offen_lesen`. Aucun `.from(` de table.
Le compte 2 ne livre AUCUNE table : une seule migration, trois fonctions.

## Résultat

| Point | Fichier:ligne | Verdict | Preuve |
|---|---|---|---|
| (a) security definer + `search_path = ''` sur les 3 fonctions de 503600 | `20261219503600_v2_chat_ereignis.sql:15,22,60` | OK | banc (a) « la fonction-clé, profile et titel » (pg_proc : prosecdef, proconfig) |
| (a) grants minimaux : `revoke … from public, anon, authenticated` ; `service_role` seul | `…503600…sql:18-19,56-57,76-77` | OK | banc (a) : acl sans `=X`, `anon=X`, `authenticated=X` ; appel direct par anon, MA, einsatzleiter → 42501 |
| (a) RLS sur chaque table créée | — | Sans objet | aucune table créée (banc (b) : `pg_class` identique avant/après) |
| (a) aucune porte de droits redéfinie | `…503600…sql` | OK | seules `zwilling_chat_ereignis_an`, `zwilling_ereignis_profile`, `zwilling_ereignis_titel` ; la porte et `zwilling_zustand_garde` intactes (banc existant chat-ereignis-503600 ①②) |
| (a) refus : anon, MA (2 comptes), sans profil, Dispo désactivé, clé AN | porte `20261213730700:31` (`zwilling_zustand_garde`) | OK | banc (a) : 42501 pour les 5, aucune ligne écrite |
| (a) aucune paie, aucun motif, aucune ville, aucun nom ne sort | `…503600…sql:72` (titre bâti par le serveur) | OK | banc (a) : p_titel = « KANARI Rückenschmerzen Anna Arndt Leipzig » → 0 ligne de `zwilling_fakten` qui le contient ; `zwilling_buero_offen_lesen` ne le rend pas |
| (a) observation : `p_objekt_ref` reste un texte libre du client (regex seulement) | porte `20261213730700:39` | Constat, pas un bug c2 | pour TOUTES les sortes depuis 13.12, pas élargi par 503600 ; seul le bureau écrit ; le front c2 envoie un hachage (`chatEreignis.js:51`). Aucun correctif proposé |
| (b) l'inverse rend `profile`/`titel` au corps de 170000 au caractère près | `rollback/…503600…_inverse.sql:7-60` | OK | diff textuel vide + banc existant ④ |
| (b) **l'inverse laissait `zwilling_chat_ereignis_an`** | `rollback/…503600…_inverse.sql` (avant : l.3 « La fonction-clé est laissée ») | **BUG — CORRIGÉ** | banc (b) « l'inverse ne laisse RIEN » : instantané pg_proc/policies/tables/types/acl d'avant = d'après ; était rouge (1 fonction de trop). Correctif : `drop function if exists public.zwilling_chat_ereignis_an();` en fin d'inverse (comme `20261218510000_inverse`). Banc chat-ereignis-503600 ① ajusté : ce seul drop est permis |
| (b) aller-retour en pglite : migration, inverse, migration, inverse | idem | OK | banc (b) : même instantané à chaque passage ; la porte refuse (22023) après l'inverse ; les faits écrits restent |
| (c) classe wache1 | — | Sans objet | aucune table créée ; `wache1-jede-tabelle-sagt-ihre-klasse` vert |
| (c) ligne NACH | `src/modules/tagesbericht/__tests__/vertretung-pglite.test.js:202` | OK | `20261219503600_v2_chat_ereignis.sql` présent, à sa place triée (après `20261218531000`) ; banc vert |
| (d) date impossible | porte (type `date`) | OK | banc (d) : `2026-02-30` → 22008, `30.12.2026x` → 22007, rien d'écrit |
| (d) `infinity` | `…503600…sql:72` | OK | titre NUL → 22023 propre, rien d'écrit |
| (d) art nul / vide / majuscules / espace ; référence nulle / vide / trop longue / apostrophe | porte `20261213730700:36-42` | OK | banc (d) : 22023 pour chacun |
| (d) **objekt_art NUL → 23502 au lieu de 22023** | porte `20261213730700:39-45` (COMPTE 1) | **BUG C1 — patch proposé** | banc (d) `it.fails` « PORTE C1 · objekt_art NUL » + constat 23502 ; rien n'est écrit (pas de fuite), seul le code est faux. Patch : `docs/plan-1217/compte2/besoins/porte-objekt-art-null.patch`, prouvé en pglite (banc « le patch proposé … donne 22023 ») |
| (d) idempotence | porte `on conflict (id)` | OK | banc (d) : 2 appels (casse différente de la référence, 2 comptes) → 1 ligne, 1 melder |
| (d) concurrence | idem | OK (structure) | upsert sur la clé primaire `id` (vérifiée dans pg_index) : 2 appels simultanés → 1 ligne. PGlite sérialise : la course réelle entre deux sessions Postgres est couverte par la sémantique `on conflict`, pas par un vrai parallélisme |
| (d) index des colonnes filtrées | `zwilling_fakten.id` | OK | l'écriture filtre sur `id` (clé primaire). Le lecteur 510000 filtre `offen` : table C1, hors périmètre |
| (d) n3 (démarrage d'Ablauf) allumé | `20261213661000:79-87` | OK | `n3_ereignis_start_ziel('chat_problem')` = NULL → aucun refus, aucun démarrage |
| (d) frist qui recule (deux appareils) | porte `20261213730700:48-51` | Déjà listé — pas de doublon | `zwei-tabs-c2-server-1219-pglite` (it.fails) ; correctif `greatest(frist)` chez C2-PATCHS-SQL. Le patch objekt_art ci-dessus touche d'autres lignes : à fondre dans la MÊME migration corrective (une seule redéfinition de la porte), il ne casse rien du `greatest` |
| (e) `zwilling_buero_offen_lesen` pour MA / sans profil / désactivé / anon | `20261218510000:27-28` | OK serveur | banc (e) : 42501 pour les 4 (PostgREST → 403) ; clé AUS → 55000 avant toute garde |

## (e) Recommandation : la garde client suffit, NE PAS rendre une réponse vide côté serveur

- Le serveur refuse déjà correctement (42501). Une réponse vide `{ profile: [], offen: [] }` pour un compte hors bureau
  mentirait : l'écran afficherait « keine » (lu, rien d'ouvert) au lieu de « nicht gelesen · Nur für das Büro ». C'est
  contraire à la règle « rien d'inventé ».
- Le 403 vu par C2-403-C2 n'est qu'un bruit de console : la garde client `bueroTor.js` (`bueroKonto`) l'évite sans appel
  réseau et rend la même forme de refus (`code 42501`). Si la garde client se trompe (acteur périmé), le serveur refuse
  quand même : la sécurité ne dépend pas du client.
- Donc : aucun changement à `20261218510000` (C1). Rien à demander au compte 1 sur ce point.

## Bilan

- Points relus : 20 · bugs prouvés : 2 · corrigés : 1 (inverse 503600, SQL c2) · patch proposé au compte 1 : 1.
- Aucune migration corrective c2 nécessaire (plage 20261219506300 → 506399 inutilisée) : le seul défaut c2 était dans
  l'inverse, qui n'est pas posé.

**BESOIN COMPTE 1** : `zwilling_ereignis_melden` — fondre `docs/plan-1217/compte2/besoins/porte-objekt-art-null.patch`
(2 changements) dans la migration corrective `greatest(frist)` de C2-PATCHS-SQL ; le jour de la pose, passer le
`it.fails` « PORTE C1 · objekt_art NUL » en `it` et retirer le constat 23502 du banc.
