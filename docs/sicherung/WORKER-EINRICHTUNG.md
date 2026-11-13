# T18 (C) — Ce que le propriétaire règle lui-même (Worker de sauvegarde)

Décision du propriétaire (12.11.2026, 14:08Z) : **un Worker Cloudflare planifié, séparé de l'app**, liaison R2 native,
rôle Postgres minimal `sicherung_robot`, chiffrement hybride par **clé publique**, clé privée **hors ligne** chez le
propriétaire. Le workflow GitHub est abandonné. `main` n'est pas touché.

Ici : les **noms** seulement. Aucune valeur (mot de passe, clé, identifiant de compte) ne va dans un fichier, un
commit ou un message. **Rien n'est déployé** tant que le propriétaire n'a pas dit OUI au geste de déploiement.

## 0. Avant tout (lecture seule, A) — préalables de l'étude
1. Taille de l'export en prod : MESURÉE par M2 (14:44Z) : **193 Mo** de tables exportées (app_state 70,8 Mo). Le paquet
   entier (borne 24 Mo) ne passe pas : le Worker fait donc l'export **PAR TABLE ET PAR TRANCHES** (v3, migration
   T18 432710, `workers/sicherung/src/tabellen.js`). Contrôle en lecture seule, la plus grosse ligne par table :
   `select t->>'tabelle', (t->>'groesste')::bigint from jsonb_array_elements(public.sicherung_export_plan()->'tabellen') t order by 2 desc limit 5;`
   Une ligne seule au-delà de **24 Mo** arrête la nuit AVANT tout envoi (« Zeile > Grenze … nichts gesendet »).
2. Le plan Workers du compte : gzip + chiffrement de ~200 Mo demandent plus que les 30 s de CPU par défaut ;
   `wrangler.toml` demande `[limits] cpu_ms = 300000` (5 min), ce qui exige le plan payant (Workers Paid).
3. R2 et l'app sur **le même compte** Cloudflare (sinon pas de liaison native).

4. Limites connues (avis chef-serveur-2, 15:14Z ; alarmes au journal du Worker, la nuit est prouvée quand même) :
   - Le md5 du plan construit le texte ENTIER d'une table dans le serveur (limite : 1 Go par valeur). Alarme
     `T18_TABELLE_GROSS` au-delà de 256 Mo. Au-delà de quelques centaines de Mo, il faudra un md5 PAR TRANCHE : c'est
     un changement de format, décision de M2.
   - Le plan est UNE requête sur toute la base, sous le statement_timeout de 5 min. Alarme `T18_PLAN_LANG` dès 3 min.
     En cas de dépassement, la nuit échoue proprement : rien n'est envoyé, aucune preuve (banc ⑬).
   - La transaction REPEATABLE READ reste ouverte pendant tout l'envoi R2, et retient donc le VACUUM sur toute la base
     pendant ce temps. C'est acceptable la nuit. Alarme `T18_TX_LANG` au-delà de 10 min (`tx_ms` au manifeste).

## 1. La paire de clés (le propriétaire, chez lui, une fois)
- `node scripts/sicherung/schluesselpaar.mjs --privat <fichier HORS du dépôt>.jwk`
- La **clé privée** va dans ce fichier (droits 600). L'outil refuse un chemin dans le dépôt et refuse d'écraser.
  Il faut en garder **une copie hors ligne** : sans elle, aucune restauration n'est possible.
- L'outil imprime la **clé publique** (une ligne JSON). C'est la seule clé que le Worker reçoit.

## 2. Le compartiment R2
- Nom : `josan-sicherung`, **juridiction UE**, sur le même compte que l'app. La liaison porte `jurisdiction = "eu"`
  (sans elle, le compartiment UE est introuvable).
- Verrou (Bucket lock rules) et cycle de vie (Object lifecycle rules) : 30 jours pour `taeglich/`, 12 mois pour
  `monatlich/`. Ce sont les mêmes règles que dans `docs/sicherung/R2-EINRICHTUNG.md` § 1.
- **Aucun jeton S3** : le Worker écrit par la liaison `SICHERUNG` (wrangler.toml).

## 3. Le rôle Postgres `sicherung_robot`
- Il est créé par la migration T18 (C) (numéro donné par A.mig), **sans mot de passe**.
- Le propriétaire lui pose un mot de passe dans sa propre session SQL : `alter role sicherung_robot password …`.
  Ce mot de passe ne va nulle part ailleurs que dans Hyperdrive (§ 4).
- Droits : `execute` sur `sicherung_taeglich`, `sicherung_export_buendel`, `sicherung_nacht_abschluss` (432700),
  `sicherung_export_plan`, `sicherung_export_scheibe` (432710, lecture seule), et rien d'autre.
  Aucune table. Au plus 2 connexions. Requête bornée à 5 min, transaction inactive coupée après 20 min (432710).

## 4. La liaison Postgres (Hyperdrive)
- `wrangler hyperdrive create josan-sicherung-db --caching-disabled` avec la connexion de l'utilisateur `sicherung_robot`.
  **Cache ARRÊTÉ, obligatoirement** : sinon une ancienne photo pourrait être resservie depuis le cache. Le Worker
  refuse de toute façon un export qui date de plus de 15 minutes.
- L'**identifiant** que rend la commande remplace `HYPERDRIVE_ID_A_REMPLACER` dans `workers/sicherung/wrangler.toml`.
  Ce n'est pas un secret. Tant qu'il n'est pas remplacé, le déploiement échoue : c'est voulu.

## 5. La clé publique dans le Worker
- `wrangler secret put SICHERUNG_OEFFENTLICH --config workers/sicherung/wrangler.toml`, puis coller la ligne du § 1.
- Le Worker **refuse** une clé privée à cet endroit (il ne fait alors rien).

## 6. L'heure (cron)
- Déjà réglée dans `wrangler.toml` : deux réveils, `17 0 * * *` et `17 1 * * *` (Cloudflare compte en UTC).
  `src/uhr.js` n'en laisse travailler qu'UN : **02:17 à Berlin, été comme hiver** (le dernier dimanche de mars,
  où 02:17 n'existe pas : 03:17). L'autre réveil écrit une ligne `T18_UHR` au journal et s'arrête. Rien à faire.
- Le pg_cron de 432690 reste à 01:17 UTC (03:17 l'été) : il ne fait que la photo du jour, idempotente, que le
  Worker demande aussi lui-même avant d'exporter.

## 7. Le déploiement — geste À PART, avec sa question au propriétaire
- Dans `workers/sicherung/` : `npm install`, puis `npx wrangler deploy`. L'app (`wrangler.jsonc` à la racine) n'est pas touchée.
- Le Worker n'a **aucune adresse** (pas de route, `workers_dev = false`). Il ne se réveille que par son cron.

## 8. Contrôler (lecture seule)
- Le journal du Worker (Cloudflare, Observability) : une ligne JSON par nuit, avec des nombres et des noms d'objets.
- En base : `select source_key, r2_geprueft_am, geleert_am from public.sicherungen where art::text = 'taeglich' order by source_key desc limit 5;`
- Une copie v3 = DEUX objets : `taeglich/josan-sicherung-AAAA-MM-JJ.manifest.json` (en clair, SANS donnée : noms de
  tables, tailles, SHA-256 de chaque segment, clé AES enveloppée) et l'objet de données qu'il nomme (`….<lauf>.daten`).
  Un objet `.daten` SANS manifeste est le reste d'une nuit interrompue : il ne compte pas (le cycle de vie l'emporte).
- Une restauration d'essai, chez le propriétaire : télécharger les DEUX objets, puis
  `node scripts/sicherung/wiederherstellen.mjs --manifest <x>.manifest.json --datei <x>.daten --pruefen --privat <fichier>.jwk`.
  (Une ancienne copie v2 `.jsc` se lit toujours avec `--datei <objet>.jsc --pruefen --privat …`.)

## 9. Éteindre
- Dans Cloudflare : retirer le déclencheur cron du Worker `josan-sicherung`, ou supprimer le Worker. Les copies R2 restent, sous leur verrou.
- En base : `revoke execute … from sicherung_robot`, et `alter role sicherung_robot nologin`.
