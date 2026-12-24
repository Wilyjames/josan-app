# T18 — Sauvegardes automatiques, copie chiffrée, restauration

## 0. D'abord ici : que s'est-il passé ? (G1, 24.12.2026, migration 20261224005900)
| Cas | Quoi faire | Mesuré au banc (PostgreSQL 17, monde inventé de taille réelle : 635 tables, 346 000 lignes, 483 Mo) |
|---|---|---|
| **A. La base existe, ses données sont perdues ou abîmées** | `scripts/sicherung/notfall-innen.sql` dans l'éditeur SQL : trois lignes à remplir, une seule transaction | 7 s ; données, comptes, droits, réglages et ancien magasin égaux à la photo |
| **B. La base entière est perdue** | base neuve + migrations, puis le § 4 avec la copie extérieure, puis `scripts/sicherung/konten-zurueck.sql` | 23 s ; tout égal, sauf ce qui est nommé dessous |

**Ce qui ne revient pas, et pourquoi**
- A : le journal d'avant (`event_log`) n'est pas dans la photo de nuit, exprès (sa taille). Il n'est que dans la copie extérieure. La chaîne de contrôle du journal repart d'un maillon « reprise ».
- B : les comptes de connexion (`auth`) restent chez Supabase. `konten-zurueck.sql` les recrée avec le même id, sans mot de passe : chacun passe par « Passwort vergessen ». À essayer d'abord sur le staging (le format d'`auth` appartient à Supabase).
- B : les secrets de `vault` se remettent à la main ; les photos de nuit repartent de zéro.
- A et B : **les fichiers de Storage ne sont dans aucune copie.** Aujourd'hui chaque fichier existe aussi dans l'ancien magasin, donc rien ne se perd. Cela change le jour où `dateien:zeiger_1223` s'allume : pas avant que Storage ait sa propre copie.
- **Tant que le Worker n'est pas installé (`INSTALLATION-SIMPLE.md`), la copie extérieure n'existe pas : le cas B n'est pas couvert.**

**Qui est prévenu.** Chaque matin à 04:47 UTC, `sicherung_waechter()` regarde la photo de la nuit. Une Glocke par jour aux comptes qui portent `config.write` si : la photo manque ; une table, l'ancien magasin ou les réglages n'y sont pas (trop gros ou erreur) ; une table remplie n'a pas de classe ; la copie extérieure, une fois installée, a plus de deux jours.
À la main : `select public.sicherung_waechter();`

**Comparer sans rien écrire** : `select * from public.wiederherstellung_abgleich('<photo>') where fehlt + anders + nur_heute > 0;`

Migration : `supabase/migrations/20261113432690_t18_sicherung_taeglich_und_aussen.sql`
Scripts : `scripts/sicherung/` (krypto, exportieren, wiederherstellen, aufbewahrung)
Banc : `src/__tests__/t18/t18-sicherung-pglite.test.js` (aller-retour prouvé sur PGlite)

## 1. La photo quotidienne dans la base
- cron `sicherung-taeglich`, `17 1 * * *` (01:17 UTC = 02:17 Berlin en hiver, 03:17 en été) → `select public.sicherung_taeglich()`.
- une ligne `sicherungen` (art `taeglich`, source_key `taeglich|AAAA-MM-JJ`) + `sicherung_tabellen_schreiben`.
- rejouer le même jour ne double rien.
- Contrôle : `select jobname, schedule, command from cron.job where jobname = 'sicherung-taeglich';`
  et `select status, start_time from cron.job_run_details d join cron.job j using (jobid) where j.jobname = 'sicherung-taeglich' order by start_time desc limit 3;`

## 2. Rétention (à valider par le propriétaire)
30 dernières quotidiennes + la première de chacun des 12 derniers mois (mois courant compris).
Les autres photos `taeglich` reçoivent `archiviert_am` : **aucune ligne n'est supprimée**.
Décision du propriétaire (13:07Z) : une photo archivée est ensuite **vidée** (`zeilen = []`, `anzahl = 0`, `geleert_am`), mais seulement après la preuve que la copie du même jour est sur R2 (`sicherung_r2_bestaetigen`, somme SHA-256 de l'objet relu sur R2 par le workflow, puis `sicherung_archiv_leeren`). Sans preuve, rien ne sort. Les photos manuelles et les filets ne sont jamais touchés.
Les photos manuelles et les filets (admin_reset, werksreset, …) ne sont jamais touchés.
Même règle pour les fichiers hors de la base : `node scripts/sicherung/aufbewahrung.mjs AAAA-MM-JJ < liste`
dit quels fichiers déplacer sous `archiv/` (jamais effacer).
Point ouvert : archiver ne libère pas de place en base (chaque photo copie les tables betrieb/gemischt).
Si la taille gêne, la décision (vider `zeilen` des photos archivées dont la copie extérieure est vérifiée) revient au propriétaire.

## 3. Copie chiffrée hors de Supabase
Secrets de l'ENVIRONNEMENT qui exporte (jamais dans le dépôt, jamais dans un message) :
- `SICHERUNG_DB_URL` : chaîne de connexion Postgres (rôle postgres ou service) ;
- `SICHERUNG_SCHLUESSEL` : 32 octets aléatoires en base64 (`openssl rand -base64 32`),
  **une copie hors ligne chez le propriétaire** (sans elle, aucune restauration possible) ;
- les identifiants de la destination (voir la proposition envoyée à A.chef-lib).

Export (quotidien, 02:17 Berlin, workflow GitHub) :
```sh
umask 077
psql "$SICHERUNG_DB_URL" -X -At -c "select public.sicherung_export_buendel()" \
  | node scripts/sicherung/exportieren.mjs --aus "josan-sicherung-$(date -u +%F).jsc"
# → une ligne JSON : datei, sha256, schema, tabellen, zeilen. Téléverser le .jsc + cette ligne.
```
Chiffrement : AES-256-GCM (authentifié), gzip avant ; un octet touché ou une mauvaise clé → refus.

## 4. Restauration
```sh
umask 077; T=$(mktemp -d)
node scripts/sicherung/wiederherstellen.mjs --datei josan-sicherung-AAAA-MM-JJ.jsc --pruefen
# copie du Worker (v3) : --manifest X.manifest.json --datei X.<lauf>.daten --privat CLE.jwk --sql … ; écrite en flux, sans limite de taille
node scripts/sicherung/wiederherstellen.mjs --datei josan-sicherung-AAAA-MM-JJ.jsc --sql "${T:?}/restore.sql"
psql "$ZIEL_DB_URL" -X -v ON_ERROR_STOP=1 -f "${T:?}/restore.sql"
shred -u "${T:?}/restore.sql"; rmdir "${T:?}"
```
- UNE transaction ; `session_replication_role = replica` pendant le remplacement ;
- chaque table exportée est REMPLACÉE par `pg_temp.t18_einspielen`, créée DANS la transaction sur la base cible seulement
  et retirée avant le commit (la migration ne porte aucune fonction qui vide une table) ; séquences recalées ;
- à la fin, compte + empreinte md5 de chaque table relus et comparés au paquet ; un écart → tout est annulé.
- La cible doit porter la même chaîne de migrations (le paquet nomme son `schema`).
- Hors paquet : `sicherungen`, `sicherung_tabellen` (photos internes) et le schéma `auth`
  (comptes de connexion : sauvegarde de la plateforme ; à recréer si la base est neuve).

## 5. Test sur le staging (joué par A)
Prérequis : migration 20261113432690 posée sur le staging ; `SICHERUNG_SCHLUESSEL` de test dans l'environnement ;
`STAGING_DB_URL` dans l'environnement (jamais dans un message).
```sh
umask 077; T=$(mktemp -d); cd /home/user/josan-app
psql "$STAGING_DB_URL" -X -At -c "select public.sicherung_taeglich()"                       # (a) photo du jour
psql "$STAGING_DB_URL" -X -At -c "select t, public.sicherung_tabelle_fingerabdruck(t) from public.sicherung_export_tabellen() t" > "${T:?}/avant.txt"
time (psql "$STAGING_DB_URL" -X -At -c "select public.sicherung_export_buendel()" | node scripts/sicherung/exportieren.mjs --aus "${T:?}/s.jsc")   # (b)
node scripts/sicherung/wiederherstellen.mjs --datei "${T:?}/s.jsc" --sql "${T:?}/restore.sql"
time psql "$STAGING_DB_URL" -X -v ON_ERROR_STOP=1 -f "${T:?}/restore.sql"                    # (c) NOTICE « Abdruecke gleich »
psql "$STAGING_DB_URL" -X -At -c "select t, public.sicherung_tabelle_fingerabdruck(t) from public.sicherung_export_tabellen() t" > "${T:?}/apres.txt"
diff "${T:?}/avant.txt" "${T:?}/apres.txt" && echo IDENTIQUE                                   # (d)
shred -u "${T:?}/restore.sql"; ls -l "${T:?}/s.jsc"
```
À mesurer et rendre : (a) la ligne rendue (tables, lignes) ; (b) durée d'export, taille du `.jsc`, tables/lignes ;
(c) durée de restauration et la NOTICE ; (d) `IDENTIQUE` ; plus `select pg_size_pretty(pg_total_relation_size('public.sicherung_tabellen'))`
avant/après (a), pour chiffrer la croissance par photo.
Si `set local session_replication_role` est refusé au rôle utilisé : le dire (il faut le rôle postgres de la connexion directe).

## 6. L'ancien magasin, les comptes et les réglages (SRV3-GRUND, 23.12.2026, migration 20261223650000)
Avant cette migration, la photo de nuit ne prenait que les tables de saisie. `app_state` (LN, Projekte, Lohn, Stammdaten,
Nachrichten) n'y était pas, les comptes, droits et réglages non plus. Essayé pour de vrai : après une restauration, ces clés restaient perdues.
Après la pose, la nuit les prend aussi. Le rendu de `sicherung_taeglich()` porte `kv` et `einstellungen`.

Tout se fait en SQL, rôle `service_role` ou `postgres`. **D'abord les tables (§ 1 à 4), ensuite le magasin.**
```sql
-- ce qui diffère entre la photo et aujourd'hui ; n'écrit rien, ne montre aucune valeur
select * from public.wiederherstellung_kv('<photo>') where stand <> 'gleich';
-- remettre les clés nommées ; leur état du moment est gardé d'abord dans une photo « vor_wiederherstellung »
select * from public.wiederherstellung_kv('<photo>', array['state:ln'], false);
-- comptes, droits, réglages : lire et comparer ; wiederherstellung_abgleich(photo, tables, false) les remet (§ 0)
select * from jsonb_populate_recordset(null::public.role_permissions, public.sicherung_einstellung_lesen('<photo>', 'role_permissions'));
```
- Toutes les gardes d'`app_state` restent actives : un mois clos refuse aussi la restauration.
- Une clé de paie se remet seulement avec le oui du propriétaire.
- Pas pris : `backup:*` (des photos de photos), `event_log` (le journal), `auth` (mots de passe, chez Supabase), les fichiers de Storage.
- **Ces photos vivent dans la même base. Si la base entière est perdue, elles le sont aussi** : il faut la copie extérieure du § 3.
