# Reconstruire la base depuis le dépôt (M01/M04/M02 — audit Welle 2, 26.10.2026)

## Le constat

Rejouer `supabase/migrations` dans l'ordre des noms ne reconstruisait pas la base :
`node scripts/db-apply.mjs` sortait **6 erreurs**.

| Fichier | Cause |
|---|---|
| `20260912160000_ln_und_rechnungen_prozesstabellen` | complète `tankbeleg_zuordnungen`, que `20260912180000` pose. Même commit ; la production les a reçues Kraftstoff d'abord. |
| `20261016150000_bugs947_konto_loeschen_setzt_autor_frei` | en cascade de la précédente (`ln_anfrage_mahnungen`). |
| `20260925090000_push_kette_zustellung` | `vault.secrets` : fourni par la plateforme, pas par Postgres. |
| `20260925090100_push_kette_die_uhr` | extension `pg_cron` : fournie par la plateforme. |
| `20261022221000_sim5_push_uhr_ticken_ohne_stau` | en cascade (`push_uhr`). |
| `20261008120000_w477_register_luegt_nicht_mehr` | `supabase_migrations.schema_migrations` : le registre de la plateforme. |

Règle maintenue : **une migration appliquée n'est jamais renommée**. On ne corrige pas
les noms, on écrit l'ordre réel et le décor une fois.

## La procédure officielle

Une seule source : [`scripts/lib/migrations-bootstrap.mjs`](../scripts/lib/migrations-bootstrap.mjs).

1. `SUPABASE_DEKOR` — doublures de `vault`, `cron`, `net`, `supabase_migrations`, `pgcrypto`
   (uniquement hors plateforme : sur un vrai projet Supabase ces objets existent).
2. `SUPABASE_STANDARDRECHTE` — rôles `anon`/`authenticated`/`service_role` et les
   **privilèges par défaut d'un projet Supabase neuf** (`grant all … to anon, authenticated,
   service_role`). Sans eux un banc ne voit pas les droits qu'un objet reçoit à sa naissance
   sur la plateforme (la faille D03 y était invisible).
3. `migrationsReihenfolge()` — l'ordre des noms, sauf les paires de `VORHER` (ordre réel).
4. `ohneSupabaseExtension()` — retire `create extension pg_cron/pg_net` du texte joué.

Utilisée par `scripts/db-test.mjs`, `scripts/db-apply.mjs`, `scripts/db-manifest.mjs` et
`src/__tests__/bugs947/l15/_pglite-dekor.js`.

**Projet Supabase neuf** : jouer les fichiers dans l'ordre de `migrationsReihenfolge()`
(pas d'étape 1/2 : la plateforme les porte), puis `seed.sql`. Activer avant les extensions
`pg_cron` et `pg_net` dans le tableau de bord.

## La preuve : le manifeste

[`scripts/db-manifest.mjs`](../scripts/db-manifest.mjs) tire d'une base, par une seule
requête de catalogue, son manifeste : tables, colonnes, RLS, policies (expressions), vues,
index, triggers, contraintes, enums, GRANTs par rôle, et pour chaque fonction de `public`
sa signature, `SECURITY DEFINER`, `search_path`, `EXECUTE` par rôle, l'empreinte du corps.

```
npm run test:db:rekonstruktion                       # PGlite (dépôt) vs supabase/baseline/manifest-produktion.json
node scripts/db-manifest.mjs vergleich --live        # PGlite vs Production lue à l'instant (lecture seule)
node scripts/db-manifest.mjs produktion --schreiben  # re-pose la référence (après une migration posée en Production)
node scripts/db-manifest.mjs staging-abgleich       # Staging lu contre la référence Production : tout écart = Staging à réaligner
node scripts/v10/balayage/migrations-wache.mjs --rekonstruktion [--live]
```

Test vitest : `src/__tests__/w2/m02-manifest-rekonstruktion-pglite.test.js`.

Mesuré le 26.10 : 7 440 lignes de manifeste ; la reconstruction diffère de la Production sur
**11 lignes acceptées et nommées** dans
[`supabase/baseline/manifest-abweichungen.json`](../supabase/baseline/manifest-abweichungen.json)
(`profiles` d'avant la
première migration, baseline dev plus stricte) plus les écarts **ausstehend** des
migrations du dépôt pas encore posées en Production (ils rougissent d'eux-mêmes dès que la
version entre au registre de la référence sans que l'écart disparaisse).

La table `profiles` existait avant la première migration : `20261026200100` rattrape sur une
base neuve ce qui la protège (RLS, policies `self read` et `auth_admin_liest_profile`,
`profiles_email_key`) — no-op là où tout existe.

## Après chaque migration posée en Production (puis répliquée sur Staging)

1. `node scripts/db-manifest.mjs produktion --schreiben` puis `staging-abgleich` → 0 écart
2. retirer la version de `ausstehend` dans `manifest-abweichungen.json`
3. `npm run test:db:rekonstruktion` → 0 écart.
