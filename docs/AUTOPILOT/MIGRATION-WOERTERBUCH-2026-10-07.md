# La migration du Wörterbuch (20261007050000), staging posé, production à Wilfrid

Clause 392 (07.10.2026) : « fait les migrations toi meme ». Fichier : `supabase/migrations/20261007050000_woerterbuch_der_maison_nur_administrator.sql`. Ce qu'elle pose : la permission `woerterbuch.write` au seul rôle `administrator`, et la branche « state:woerterbuch » dans `app_state_schreibbar` ; la lecture reste ouverte à tous.

## Ce qui est fait

1. Banc hors ligne : `node scripts/db-apply.mjs` applique la migration sur un Postgres en mémoire, coche verte ; les trois erreurs du banc sont anciennes et étrangères (coffre `vault.secrets`, extension `pg_cron`, table `tankbeleg_zuordnungen`).
2. Staging : `node scripts/v10/tmp/_migration-anwenden.mjs staging <fichier>` a répondu `APPLIQUE … en 2,2 s`.
3. Staging, jugé par le schéma et non par le registre : `node scripts/smart/woerterbuch-porte-pruefen.mjs staging` rend `POSEE — permission da, branche da`.

## Ce qui reste, et pourquoi

La production : la même commande a été REFUSÉE par le classifieur de la session (« Production Deploy »). La règle de la maison (« prod à Wilfrid ») est levée par la clause 392, mais la session qui exécute ne peut pas la jouer. Depuis `C:\Users\wilfr\josan-app` :

```bash
node scripts/v10/tmp/_migration-anwenden.mjs production supabase/migrations/20261007050000_woerterbuch_der_maison_nur_administrator.sql
```

Puis la preuve par le schéma :

```bash
node scripts/smart/woerterbuch-porte-pruefen.mjs production
```

Tant que la production n'a pas la branche, un Administrator qui accepte un mot en production reçoit un refus de la porte SQL (la clé non nommée retombe sur `app_state_lesbar`, qui ne juge que la lecture), et l'écran le dit ; rien n'est perdu, rien n'est inventé.
