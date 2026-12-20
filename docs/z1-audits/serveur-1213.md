# Serveur — rouges et défauts (Z1, 13.12.2026) — branche `z1/serveur-rot-1213`

Base : `origin/z1/zwilling-fusion-1213` (aa9c479f9e). Tout lu en lecture seule (prod : SELECT en transaction
read only ; staging : un seul essai DDL dans `begin; … rollback;`). Rien posé, rien allumé.

## 1. Tâches planifiées (cron.job, cron.job_run_details, 7 jours)
- Prod : 44 jobs, staging : 45. **0 échec sur 7 jours** dans les deux mondes (l'historique remonte au 10.12, il est purgé).
- `net._http_response` (7 j) : 65 réponses en prod, 61 en staging, toutes HTTP 200, aucun timeout.
- Jamais lancés dans l'historique gardé :
  - `s2-aufbewahrung` (le 2 du mois), `aufbewahrung-inventar` (le 3) : mensuels, leur dernière date est avant le 10.12, donc hors de l'historique ;
  - `ln-offenbach-ln-fehlt` : le lundi 05:30, pas encore passé depuis sa pose.
  - Essai à blanc en staging (rollback) : les trois répondent normalement, et `be_schluss_photo.aufbewahrung_purgen` aussi.
- `sicherung-taeglich` est **désactivé (active=false)** en prod et en staging. En prod, `public.sicherungen` ne contient
  **aucune photo `taeglich`** (une seule ligne, `admin_reset` du 02.10). Il n'y a donc plus de sauvegarde quotidienne
  dans la base. Cause connue (en-tête de 20261113433820) : event_log dépasse 256 Mo en jsonb. Les corps
  433820/433830 sont en place en prod mais le job est resté éteint. **Décision de Z1 ou de la propriétaire** (quota
  disque de 8 Go, export R2) : aucun changement de code fait.
- Le job `g6-photo-aufbewahrung` n'existe qu'en staging (migration staging-only 20261104030800) : c'est attendu.

## 2. Erreurs des fonctions (client_fehler_zaehler / client_fehler_takt, 14 jours, prod ; staging vide)
| cible | code | n | jours | verdict |
|---|---|---|---|---|
| rpc:smart_konto_schreiben | PT409 | 198 | 30.11→07.12 (132 le 01.12) | conflit optimiste **attendu** : le serveur répond PT409 et le client relit puis fusionne (auftragRepository.js:137, jusqu'à 4 essais). Plus rien depuis le 07.12. Pas de défaut serveur. |
| rpc:tagesbericht_stamm_lesen | 42501 | 28 | 07→11.12 | refus juste (Leitung seulement). Déjà corrigé côté client sur la fusion : `fix:netz_lesen_ohne_stamm_1213` (8ef38ade2c). |
| rpc:app_state_eigen_schreiben | 42501 | 4 | 08–09.12 | refus voulu (un Mitarbeiter ne fait qu'ajouter à state:fileindex, files.js:212). Le client le gère. |
| rpc:app_state_eigen_schreiben_eintrag | 23514 | 2 | 07.12 | pas élucidé : la seule contrainte CHECK du chemin (kv_zeilen_waechter.bereich 1..400) est déjà gardée en amont. Sans message, je ne peux pas le reproduire. À surveiller. |
| rpc:tagesbericht_auftraege_lesen | 22023 | 5 | 01.12 | refus juste : date hors de [−60 j ; +7 j]. C'est le client qui envoie une date hors bornes. |
| rpc:josan_rueckmeldung_lesen | 42501 | 2 | 07.12 | refus juste (josan_lernen_garde : clé AUS, ou profil d'un autre compte). |
| rpc:ma_chat_status/termine/umfragen_lesen | 42501 | 1+1+1 | 04.12 | refus juste (fil non lisible). |
| rpc:glocke_senden | 42501 | 1 | 03.12 | refus voulu (n°81, material/repository.js:1394). |
| rpc:josan_gedaechtnis_lesen | netz | 78 | 9 jours | coupure réseau côté navigateur (fetch rejeté en ligne, sans abandon). Aucune erreur serveur. |
| kv_zeilen_lesen, app_state_eigen_viele_lesen, … | timeout_client | 3–6 | — | lenteur : des pointes jusqu'à 8 s (pg_stat_statements) contre un statement_timeout de 8 s. |

Aucun P0001. **Aucune fonction serveur fautive** dans ces compteurs, donc aucune migration de correction.

Signalé pour la performance (pas un rouge) : `waechter_uhr_ticken` (cron toutes les 5 min) coûte en moyenne 3,1 s
par appel, avec un maximum de 46 s : c'est le deuxième poste de temps de la base. `app_state_datei_waisen_berechnen`
coûte 5 s en moyenne.

## 3. Sécurité
- `scripts/audit-rls.mjs` (PGlite, en lecture) : 1411/1411 migrations rejouées ; 540 tables, **0 sans RLS** ;
  237 tables avec RLS sans policy (deny-all, voulu) ; 17 policies SELECT `using (true)` sur des catalogues
  (connues) ; **0 fonction security definer sans search_path**.
- Base réelle (prod et staging) :
  - security definer sans search_path : **0** ;
  - grants de table à `anon` : **0** ;
  - fonction exécutable par `anon` : **une seule**, `konto_vor_anfrage()`, le `db_pre_request` de PostgREST. Elle doit
    l'être, et elle sort aussitôt si `auth.uid()` est null.
  - Tables sans RLS : seulement des sauvegardes dans les schémas `s0x_sicherung` et `befaehigung_sicherung` (prod et
    staging), et `nur_staging.*`. Aucun USAGE pour anon ni pour authenticated, donc injoignables. En staging seulement :
    `public.audit_gs_glocke_gelesen` sans RLS, mais sans aucun grant (ni anon ni authenticated) : un reste d'audit à
    ranger un jour.
  - `net` (pg_net, réglage par défaut de Supabase) : anon et authenticated ont USAGE, SELECT sur
    `net.http_request_queue` et `net._http_response`, et EXECUTE sur `net.http_post/get/delete`. Pas joignable tant que
    `net` n'est pas dans les schémas exposés de l'API (réglage du tableau de bord, illisible en SQL). **Durcissement
    recommandé, à décider par Z1** : vérifier ces schémas exposés ; les fonctions appartiennent à supabase_admin, donc un
    REVOKE fait par migration risque d'être sans effet. Rien changé.
- Fonctions security definer sans contrôle visible : 279 candidates relevées par motif (aucun `auth.uid`/42501 dans
  le corps). J'ai relu les ~60 volatiles une à une : toutes délèguent à une garde (`*_garde()`, `authorize()`,
  `netz_*_leitung()`, `zwilling_zustand_garde()`, `lexoffice_schluessel_tor()`, `rpc_schicht_antwort`, …) ou sont des
  enveloppes. Aucune écriture sans contrôle trouvée. Le reste est surtout des prédicats `*_an()` sans effet.
- `plpgsql_check` (staging, `begin; create extension; …; rollback;`, toutes les fonctions plpgsql de public) :
  69 erreurs, presque toutes de faux positifs (tables temporaires créées à l'exécution, tables de transition,
  déclencheur partagé par plusieurs tables). Deux vraies :
  1. **`werksreset_tabellen` est cassée** (prod et staging, même md5) : ligne 72,
     `update public.urlaub_konto set geaendert_von = coalesce(…, 'Werksreset')` alors que la colonne est un uuid. Un
     essai en staging (rollback) donne **42804 à chaque appel** : le Werksreset échoue toujours.
     **Non corrigé** : la table `urlaub_konto` (classe « gemischt », congés consommés) touche à la paie, et la fonction
     efface des données en prod. **À décider par la propriétaire ou par Z1.** Correction possible : `geaendert_von = auth.uid()`
     (ou null), en create or replace, avec un banc.
  2. `whatsapp_rueckmeldung_erfassen/_validieren` écrivent encore les colonnes de l'ancienne table (renommée
     `whatsapp_rueckmeldungen_17_07` le 12.09) : l'appel échoue avec 42703. Ce sont des « portes mortes » déjà connues
     et documentées (scripts/db-test.mjs:1047) ; aucun appelant dans l'app ni dans les fonctions Edge. Laissées telles quelles.

## 4. Registre des migrations (fusion : 1411 fichiers ; prod : 1408 lignes ; staging : 1415)
- **Posée en prod ET en staging, mais absente de la branche** : `20261208034200_zwilling_meine_schritte_profil_aktiv`
  (branche `origin/m3/zwilling-zaehler-1208`, commit 7bff16dded, jamais fusionnée). Le md5 du corps en prod et en
  staging vaut 6ec1ff70…, celui du fichier. Sans le fichier, un rejeu (PGlite, ou un nouveau monde) recrée l'ancien
  corps. **Corrigé** : les 4 fichiers du commit sont portés à l'identique (migration, inverse, banc, fiche
  `docs/schalter/zwilling-mein-fokus-1208.md`). Aucune migration neuve : rien à poser, c'est déjà en place.
- Fichiers de la branche absents du registre prod :
  - `20261113433820_sicherung_tabellen_in_teilen`, `20261113433830_sicherung_aufbewahrung_7_12` : **leurs corps sont
    en prod** (`sicherung_tabelle_ablegen` existe, `sicherung_aufbewahrung_markieren` porte « 433830 ») mais ils ne sont
    pas enregistrés. C'est un écart de registre : à enregistrer par Z1 (insert dans schema_migrations), rien à rejouer.
  - `20261105030100_audit_e4_verlauf_am_begrenzt` : **pas posée en prod** (verlauf_anhaengen dit encore « 10 minutes »).
    En staging, elle est **enregistrée mais sans effet** (corps toujours à 10 min). À poser ou à re-poser par Z1 ; elle se
    contrôle elle-même et ne touche pas aux données.
  - `20261116100000_projektierung_kv_rechte` : posée ni en prod ni en staging (droits du module Projektierung, rien d'allumé).
- Registre sans fichier en staging : `20261026220000`, `20261104030800` (staging seulement),
  `20261119200000` et `20261122060000` (anciens noms de `20261122200000_hf_homonym_server_lesen_recale`, posé lui aussi) :
  restes connus, sans danger.
- Noms différents : une dizaine de vieilles lignes (juillet–août) en prod portent le nom de fichier complet
  (`…_x.sql`). Cosmétique.

## 5. Bancs PGlite (un fichier à la fois, --maxWorkers=1, TZ=UTC, sur la branche avec 034200 portée)
Voir la section « Résultats des bancs » plus bas.
La machine est surchargée (charge 30 à 46) et chaque fichier rejoue 1411 migrations en 1 à 5 min : les 1358
`*-pglite.test.js` prendraient environ 90 h. J'ai lancé les 4 de `m2-s-droits`, les 8 bancs des migrations posées
depuis le 09.12, et les bancs qui touchent « Mein Zwilling » (contrôle de régression du portage 034200).

## 6. Fonctions Edge et Workers
- `supabase/functions/*` (13 fonctions) et `workers/sicherung/src` : analyse syntaxique (oxc) sans erreur, tous les
  imports relatifs résolus.
- Les appels pg_net des 7 derniers jours vers les fonctions Edge : tous HTTP 200.
- Pas de deno sur la machine : pas de contrôle de types.

## Ce qui reste (décisions hors de mon droit)
1. Werksreset cassé (42804) : correction prête à écrire, mais elle touche `urlaub_konto` (paie) et une fonction qui efface en prod.
2. Sauvegarde quotidienne éteinte en prod (aucune photo `taeglich`).
3. Registre : enregistrer 433820/433830 en prod ; poser E4 030100 (prod) et la re-poser en staging ; Projektierung en attente.
4. Durcissement pg_net (grants anon/authenticated, schémas exposés).
5. Lenteur : waechter_uhr_ticken (3 s toutes les 5 min, max 46 s).
6. 23514 sur app_state_eigen_schreiben_eintrag (2 fois le 07.12) : non reproduit.
