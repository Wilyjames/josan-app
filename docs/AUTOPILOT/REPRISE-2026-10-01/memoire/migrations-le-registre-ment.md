---
name: migrations-le-registre-ment
description: "supabase_migrations.schema_migrations ne dit PAS ce qui est appliqué — nos migrations passent par l'API sans s'y inscrire ; juger par l'EFFET"
metadata: 
  node_type: memory
  type: project
  originSessionId: ac1b5fb5-4b85-4cfd-b983-3a701b91bea9
  modified: 2026-09-12T13:14:31.264Z
---

`supabase_migrations.schema_migrations` **n'est pas une preuve**. L'outil de la maison, `scripts/v10/tmp/_migration-anwenden.mjs`, exécute le SQL par la porte d'API Supabase **sans rien inscrire dans ce registre**. Toute migration posée par lui y est invisible.

Mesuré le 12.09.2026 : la garde `scripts/v10/balayage/migrations-wache.mjs` annonçait « 2 migrations du dépôt JAMAIS appliquées » sur la PRODUCTION. L'une des deux (`20260911100000`, Prüfungsschein par fonction) y était en place, ses cinq fonctions répondaient. **Un faux rouge coûte aussi cher qu'un faux vert** : il pousse à reposer une migration déjà là, et il apprend à douter d'une garde qui aura raison le lendemain.

La garde juge désormais sur l'**effet** : elle lit ce que le fichier POSE (`create function`, `create table`, `enable row level security`, commentaires retirés d'abord) et le demande à la base. Trois états au lieu d'un : `AUSSERHALB_REGISTER` (posée hors registre, dette de registre, pas un manque), `NIE_GESETZT` (le vrai manque), `TEILWEISE` (le plus dangereux, il se nomme). Banc : `src/__tests__/v10.das-register-ist-kein-beweis.test.js`.

**Pourquoi :** sans cela, chaque migration posée par notre propre outil élargit un mensonge que la garde répète.

**Comment l'appliquer :** pour savoir si une migration est là, interroger le SCHÉMA (`pg_proc`, `pg_class.relrowsecurity`, `information_schema.columns`), jamais le registre. La cible de la garde est la base de `VITE_SUPABASE_URL` dans `.env`, c'est-à-dire la **production**. Voir [[un-200-ne-prouve-pas-une-page]] et [[sonde-efface-sa-propre-preuve]].
