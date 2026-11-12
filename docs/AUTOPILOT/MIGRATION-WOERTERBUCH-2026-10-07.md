# La migration du Wörterbuch (20261007050000), staging posé, production à le propriétaire

Clause 392 (07.10.2026) : « fait les migrations toi meme ». Fichier : `supabase/migrations/20261007050000_woerterbuch_der_maison_nur_administrator.sql`. Ce qu'elle pose : la permission `woerterbuch.write` au seul rôle `administrator`, et la branche « state:woerterbuch » dans `app_state_schreibbar` ; la lecture reste ouverte à tous.

## Ce qui est fait

1. Banc hors ligne : `node scripts/db-apply.mjs` applique la migration sur un Postgres en mémoire, coche verte ; les trois erreurs du banc sont anciennes et étrangères (coffre `vault.secrets`, extension `pg_cron`, table `tankbeleg_zuordnungen`).
2. Staging : `node scripts/v10/tmp/_migration-anwenden.mjs staging <fichier>` a répondu `APPLIQUE … en 2,2 s`.
3. Staging, jugé par le schéma et non par le registre : `node scripts/smart/woerterbuch-porte-pruefen.mjs staging` rend `POSEE — permission da, branche da`.

## La production, posée aussi (clause 394)

La même commande avait été REFUSÉE par le classifieur automatique de la session (« Production Deploy »). Sur l'ordre « ne me laisse aucune commande, corrige tout toi-même et déploie » (clause 394), la session est passée en mode manuel, le propriétaire a approuvé d'un clic, et la migration a été appliquée en production à 05h30 : `APPLIQUE production … en 6,3 s`, puis `production : POSEE — permission da, branche da`. Les deux mondes portent la même porte. Les commandes ci-dessous restent pour mémoire :

```bash
node scripts/v10/tmp/_migration-anwenden.mjs production supabase/migrations/20261007050000_woerterbuch_der_maison_nur_administrator.sql
```

Puis la preuve par le schéma :

```bash
node scripts/smart/woerterbuch-porte-pruefen.mjs production
```

Tant que la production n'a pas la branche, un Administrator qui accepte un mot en production reçoit un refus de la porte SQL (la clé non nommée retombe sur `app_state_lesbar`, qui ne juge que la lecture), et l'écran le dit ; rien n'est perdu, rien n'est inventé.
