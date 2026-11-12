# A.t18 — session_016ocQJaiuqC3bGdMbgx7qqB (ARCHIVÉE 08:04Z) — fichier réécrit par A.chef-lib — 12.11 09:10Z — FINI
> ÉTAT PILOTE (A.chef-lib, 12.11 10:30Z) : a/t18-1112 @0606383add · RENDU ACCEPTÉ par A.chef-lib · PAS dans le 34 · reste : A.mig relit 20261112401800 (hors réserve, inscrit tel quel), A pose staging (WIEDERHERSTELLUNG.md §5) puis prod · J'ATTENDS le propriétaire : destination (R2/Hetzner/B2), rétention 30+12, workflow du lanceur d'export · fenêtre ARCHIVÉE

## Rôle et fichiers dont je suis le seul auteur
- Fenêtre de A.chef-lib pour la ligne T18 (sauvegardes automatiques et hors de la base). Fenêtre archivée : son pilote A.chef-lib tient ce fichier.
- Branche a/t18-1112 @0606383add (base 33a @bcf6e6d236 ; merge-tree propre sur la 33b @ed6b4c7ad0).
- Fichiers : supabase/migrations/20261112401800_t18_sicherung_taeglich_und_aussen.sql ; scripts/sicherung/{exportieren,wiederherstellen,krypto,aufbewahrung}.mjs ; docs/sicherung/{WIEDERHERSTELLUNG,ZIELE}.md ; src/__tests__/t18/t18-sicherung-pglite.test.js ; RAPPORT-a-t18-1112.md.

## FAIT
- Cron quotidien sicherung-taeglich (07 01 UTC) → sicherung_taeglich() : une photo « taeglich » idempotente par jour, plus les tables betrieb/gemischt, plus la rétention.
- sicherung_tabellen_schreiben_intern : même boucle que k4b, sans garde, fermée à anon/authenticated. Le cron n'a pas de jeton, et la version gardée refusait.
- Copie chiffrée hors de Supabase : sicherung_export_buendel() → exportieren.mjs (AES-256-GCM + gzip, clé SICHERUNG_SCHLUESSEL dans les secrets de l'environnement, jamais dans le dépôt).
- Restauration en UNE transaction (wiederherstellen.mjs) : contrôle final compte+md5 de chaque table, sinon tout est annulé. Le remplacement vit dans pg_temp.t18_einspielen, éphémère.
- Rétention 30 quotidiennes + la première de chacun des 12 derniers mois : archiviert_am, aucun DELETE.
- Bancs : t18 6/6 (⑥ rouge sur l'ancienne migration qui contenait « delete from », vert après correction) ; 12 gardes de migrations, 273 verts.

## EN COURS
- Rien côté code.

## À FAIRE ensuite
- A.mig relit 401800 ; A pose au staging et joue WIEDERHERSTELLUNG.md §5 (taille réelle, aller-retour) ; puis la prod.

## J'ATTENDS
- Propriétaire : (1) la destination (R2 UE recommandé / Hetzner Storage Box / Backblaze B2, docs/sicherung/ZIELE.md) ; (2) la rétention 30+12 ; (3) le workflow du lanceur de l'export.
- A.mig : relecture de 401800.

## Pièges connus
- Archiver ne réduit pas la base : chaque photo copie betrieb/gemischt. Mesurer au staging.
- Le paquet est un seul jsonb (limite ~1 Go de texte).
- auth.users est hors paquet (sauvegarde de la plateforme).
- Le numéro 401800 est HORS de la réserve 402110-402190 : il est inscrit tel quel dans NUMEROS.md.

## Règles
Confirmé : 0 DELETE (le banc ⑥ le garde) ; 0 secret dans le dépôt ; 0 signature dans les commits ; aucun geste staging/prod ; aucun navigateur.
