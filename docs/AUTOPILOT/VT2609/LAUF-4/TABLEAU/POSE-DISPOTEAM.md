# Kit de pose — migrations du lot dispoteam-modern (avant le train 22)

Tête du lot : `cf745b585` + corrections de la relecture finale (MJ-A, MJ-B, m3, m5 : **150100 corrigée sur place**) sur `coord/dispoteam-modern` · cette page : branche `coord/dispoteam-pose` (doc seulement ; m6, 06.11).
Pose par la coordinatrice, **dans cet ordre, de préférence avant le client** (un client parti avant se replie, cf. « Si le client part avant la pose ») :

| # | Fichier | Contenu | Pourquoi à ce rang |
|---|---|---|---|
| 1 | `20261106140000_dispoteam_erinnerung_sichtbar_ab.sql` | colonne `notifications.sichtbar_ab`, `ist_testkonto(email)`, trigger `trg_10_sichtbar_ab`, `notification_upsert_geplant`, `push_faellige_beanspruchen` et `push_uhr_ticken` (remplacées) | Avant le client de préférence : sans elle, `glockeZeilen` et la lecture complète de la cloche voient 42703 sur `sichtbar_ab` et **se replient** (lecture sans la colonne). Définit `ist_testkonto`, dont ont besoin 140100 et 150100. |
| 2 | `20261106140100_dispoteam_konten_aktiv.sql` | `dispo_team_konten()` (lecture seule, comptes actifs, hors test) | Utilise `ist_testkonto` (1). |
| 3 | `20261106150050_dispoteam_status_setzen.sql` | `dispo_status_setzen(text, text, timestamptz)` | Indépendante ; à poser avant le client (le statut passe par la RPC). |
| 4 | `20261106150100_dispoteam_gruppe.sql` | 4 tables `dispo_gruppe_*` (RLS sans policy), 7 fonctions `dispo_gruppe_*` SECURITY DEFINER (contenu en liste blanche, m5) ; `dispo_anzeige_vorname(text, text)` (titre du push, MJ-A) ; présence (MJ-B, m3) : `dispo_praesenz_broadcast_darf()`, `dispo_praesenz_kanal_darf()` **remplacée** (exclut les comptes test), 2 policies `dispo_praesenz_broadcast_lesen/_senden` sur `realtime.messages` | Utilise `ist_testkonto` (1) et `notification_upsert` (existant). |

Aucune ne touche `state:*`, ni `role_permissions`, ni une donnée existante (seulement une colonne nullable ajoutée). 150100 remplace une fonction existante (`dispo_praesenz_kanal_darf`, de 20261103140000) et ajoute 2 policies Realtime bornées au topic `dispo-praesenz`.

## Vérification après pose (lecture seule ; comptes seulement, aucune donnée personnelle)

Valeurs attendues = colonne « pglite » (base vide + seed) ; en PROD, les COMPTES diffèrent (notés « prod : > 0 »).

```json
{
  "20261106140000": {
    "spalte_sichtbar_ab": "select count(*) as n from information_schema.columns where table_schema = 'public' and table_name = 'notifications' and column_name = 'sichtbar_ab' and data_type = 'timestamp with time zone'",
    "funktionen": "select string_agg(p.proname || '(' || pg_get_function_identity_arguments(p.oid) || ')', ' | ' order by p.proname) as sig from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname in ('ist_testkonto', 'notifications_sichtbar_ab_aus_daten', 'notification_upsert_geplant', 'push_faellige_beanspruchen', 'push_uhr_ticken')",
    "ausloeser": "select count(*) as n from pg_trigger where tgrelid = 'public.notifications'::regclass and tgname = 'trg_10_sichtbar_ab' and not tgisinternal",
    "rechte": "select has_function_privilege('authenticated', 'public.notification_upsert_geplant(uuid, text, public.notification_prioritaet, text, text, jsonb, text, uuid, timestamptz)', 'execute') as upsert_geplant_auth, has_function_privilege('authenticated', 'public.push_uhr_ticken(boolean)', 'execute') as uhr_auth, has_function_privilege('authenticated', 'public.notifications_sichtbar_ab_aus_daten()', 'execute') as trig_auth, has_function_privilege('authenticated', 'public.ist_testkonto(text)', 'execute') as testkonto_auth",
    "testkonto_regel": "select public.ist_testkonto('X@Josan-Test.invalid ') as test_ja, public.ist_testkonto('a@example.test') as normal_nein",
    "testkonten_zahl": "select count(*) as n from public.profiles where public.ist_testkonto(email)",
    "geplant_offen": "select count(*) as n from public.notifications where sichtbar_ab is not null"
  },
  "20261106140100": {
    "funktion": "select p.proname || '(' || pg_get_function_identity_arguments(p.oid) || ')' as sig, p.prosecdef as secdef, p.proconfig::text as cfg from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'dispo_team_konten'",
    "rechte": "select has_function_privilege('anon', 'public.dispo_team_konten()', 'execute') as anon, has_function_privilege('authenticated', 'public.dispo_team_konten()', 'execute') as auth",
    "ohne_sitzung_leer": "select count(*) as n from public.dispo_team_konten()",
    "dispo_ohne_test": "select count(*) filter (where not public.ist_testkonto(email)) as dispo, count(*) filter (where public.ist_testkonto(email)) as test, count(*) filter (where not coalesce(aktiv, false)) as inaktiv from public.profiles where role = 'disposition'"
  },
  "20261106150050": {
    "funktion": "select p.proname || '(' || pg_get_function_identity_arguments(p.oid) || ')' as sig, p.prosecdef as secdef, p.proconfig::text as cfg from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'dispo_status_setzen'",
    "rechte": "select has_function_privilege('anon', 'public.dispo_status_setzen(text, text, timestamptz)', 'execute') as anon, has_function_privilege('authenticated', 'public.dispo_status_setzen(text, text, timestamptz)', 'execute') as auth"
  },
  "20261106150100": {
    "tabellen_rls": "select string_agg(c.relname || ':' || c.relrowsecurity, ' ' order by c.relname) as rls from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relname in ('dispo_gruppe_nachrichten', 'dispo_gruppe_vermerke', 'dispo_gruppe_reaktionen', 'dispo_gruppe_stumm')",
    "policies_keine": "select count(*) as n from pg_policies where schemaname = 'public' and tablename like 'dispo_gruppe_%'",
    "tischrechte_keine": "select count(*) as n from information_schema.role_table_grants where table_schema = 'public' and table_name like 'dispo_gruppe_%' and grantee in ('anon', 'authenticated')",
    "funktionen": "select string_agg(p.proname || '(' || pg_get_function_identity_arguments(p.oid) || '):' || p.prosecdef, ' | ' order by p.proname) as sig from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname like 'dispo_gruppe_%'",
    "mitglied_nicht_auth": "select has_function_privilege('authenticated', 'public.dispo_gruppe_mitglied(uuid)', 'execute') as auth",
    "arten_abgewiesen": "select (prosrc like '%In der Gruppe nicht möglich%') as ja from pg_proc where proname = 'dispo_gruppe_senden'",
    "kein_testmitglied": "select count(*) as n from public.profiles p where public.dispo_gruppe_mitglied(p.id) and public.ist_testkonto(p.email)",
    "mitglieder": "select count(*) as n from public.profiles p where public.dispo_gruppe_mitglied(p.id)",
    "zeilen": "select (select count(*) from public.dispo_gruppe_nachrichten) as nachrichten, (select count(*) from public.dispo_gruppe_vermerke) as vermerke",
    "inhalt_liste_blanche": "select (prosrc like '%''text'', ''art'', ''titel'', ''verweis'', ''zitat'', ''audio''%') as ja from pg_proc where proname = 'dispo_gruppe_senden'",
    "praesenz_policies": "select count(*) as n, string_agg(policyname || ':' || cmd, ' ' order by policyname) as p from pg_policies where schemaname = 'realtime' and tablename = 'messages' and policyname like 'dispo_praesenz_broadcast_%'",
    "praesenz_funktionen": "select string_agg(p.proname || '(' || pg_get_function_identity_arguments(p.oid) || '):' || p.prosecdef, ' | ' order by p.proname) as sig from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname in ('dispo_praesenz_broadcast_darf', 'dispo_praesenz_kanal_darf', 'dispo_anzeige_vorname')",
    "praesenz_rechte": "select has_function_privilege('anon', 'public.dispo_praesenz_broadcast_darf()', 'execute') as broadcast_anon, has_function_privilege('authenticated', 'public.dispo_praesenz_broadcast_darf()', 'execute') as broadcast_auth, has_function_privilege('anon', 'public.dispo_praesenz_kanal_darf()', 'execute') as kanal_anon, has_function_privilege('authenticated', 'public.dispo_anzeige_vorname(text, text)', 'execute') as vorname_auth",
    "kanal_ohne_test": "select (prosrc like '%ist_testkonto%') as ja from pg_proc where proname = 'dispo_praesenz_kanal_darf'",
    "vorname_nie_mail": "select public.dispo_anzeige_vorname('Tom Leiter', 'tom.leiter@example.test') as mit_name, public.dispo_anzeige_vorname('', 'tom.leiter@example.test') as ohne_name, public.dispo_anzeige_vorname('', '') as nichts"
  }
}
```

| Migration · requête | Attendu (pglite, mesuré) | En PROD |
|---|---|---|
| 140000 · spalte_sichtbar_ab | n = 1 | 1 |
| 140000 · funktionen | les 5 signatures : `ist_testkonto(p_email text)`, `notification_upsert_geplant(… p_sichtbar_ab timestamptz)`, `notifications_sichtbar_ab_aus_daten()`, `push_faellige_beanspruchen(p_limit integer)`, `push_uhr_ticken(p_probe boolean)` | idem |
| 140000 · ausloeser | n = 1 | 1 |
| 140000 · rechte | upsert_geplant_auth = false, uhr_auth = false, trig_auth = false, testkonto_auth = true | idem |
| 140000 · testkonto_regel | test_ja = true, normal_nein = false | idem |
| 140000 · testkonten_zahl | 0 | 16 (règle Wilfrid, comptes @josan-test.invalid) |
| 140000 · geplant_offen | 0 | 0 juste après la pose |
| 140100 · funktion | `dispo_team_konten()`, secdef = true, cfg = `{search_path=""}` | idem |
| 140100 · rechte | anon = false, auth = true | idem |
| 140100 · ohne_sitzung_leer | 0 (sans `auth.uid()`, la fonction ne rend rien) | 0 |
| 140100 · dispo_ohne_test | 0 / 0 / 0 | dispo > 0, test = nombre de comptes test Dispo, inaktiv ≥ 0 |
| 150050 · funktion | `dispo_status_setzen(p_text text, p_emoji text, p_bis timestamptz)`, secdef = true, `{search_path=""}` | idem |
| 150050 · rechte | anon = false, auth = true | idem |
| 150100 · tabellen_rls | les 4 tables : true | idem |
| 150100 · policies_keine | 0 | 0 |
| 150100 · tischrechte_keine | 0 | 0 |
| 150100 · funktionen | 7 fonctions, toutes `:true` (SECURITY DEFINER) | idem |
| 150100 · mitglied_nicht_auth | false | false |
| 150100 · arten_abgewiesen | true | true |
| 150100 · kein_testmitglied | 0 | **0** (aucun compte test n'est membre) |
| 150100 · mitglieder | 0 | = dispo actifs hors test |
| 150100 · zeilen | 0 / 0 | 0 / 0 juste après la pose |
| 150100 · inhalt_liste_blanche (m5) | true | true |
| 150100 · praesenz_policies (MJ-B) | n = 2 : `dispo_praesenz_broadcast_lesen:SELECT dispo_praesenz_broadcast_senden:INSERT` | idem (Realtime présent) |
| 150100 · praesenz_funktionen | `dispo_anzeige_vorname(p_name text, p_email text):false \| dispo_praesenz_broadcast_darf():true \| dispo_praesenz_kanal_darf():true` | idem |
| 150100 · praesenz_rechte | broadcast_anon = false, broadcast_auth = true, kanal_anon = false, vorname_auth = true | idem |
| 150100 · kanal_ohne_test (m3) | true | true |
| 150100 · vorname_nie_mail (MJ-A) | mit_name = `Tom`, ohne_name = `Tom`, nichts = `Kollege` | idem |

## Idempotence (pglite, 06.11)
Base = toutes les migrations sauf les 4, plus le seed et les droits Supabase ; puis chaque fichier joué **deux fois** dans l'ordre :

```
140000 #1 = 0   140000 #2 = 0
140100 #1 = 0   140100 #2 = 0
150050 #1 = 0   150050 #2 = 0
150100 #1 = 0   150100 #2 = 0
```
Après la double pose : toutes les vérifications ci-dessus ont la valeur attendue (exécution EXIT=0). Les 6 vérifications ajoutées le 06.11 (m6 : m5, MJ-A, MJ-B, m3) mesurées sur pglite avec 150100 corrigée (toutes les migrations + seed + droits Supabase + morceau Realtime) : EXIT=0, valeurs ci-dessus.

## Si le client part avant la pose
- **140000 manquante** : **repli, pas d'erreur.** `glockeZeilen` lit `sichtbar_ab` ; la colonne absente ⇒ 42703 ⇒ lecture complète ; et la lecture complète (`notifications/repository.js`) voit aussi 42703 et relit **une fois sans la colonne** (m1). Effet : pas de rappel « visible à partir de » tant que 140000 n'est pas posée (aucune ligne n'en porte). Poser 140000 quand même avant 140100 et 150100 (`ist_testkonto`).
- **140100 manquante** : la fenêtre « Team & Nachrichten » montre le registre comme avant (anciens collègues compris) avec une petite mention ; rien ne casse.
- **150050 manquante** : changer son statut ⇒ RPC inconnue ⇒ toast d'erreur, rien n'est écrit ; le reste fonctionne.
- **150100 manquante** : le groupe « Dispo » est invisible (`lesen` → null) ; les messages directs fonctionnent ; sans les 2 policies broadcast, « schreibt… » et le signal du groupe ne passent pas (Realtime les refuse sans bruit) ; la présence reste celle de 20261103140000 (compte test admis).

## Retour arrière si la pose échoue à mi-chemin
Chaque fichier est rejouable : si un fichier échoue, le corriger et le **rejouer** est la voie normale. Si un fichier s'exécute dans une transaction (`supabase db push`, un fichier = une transaction), un échec ne laisse rien de ce fichier. Retour arrière complet, **dans l'ordre inverse**, client pas encore parti :

```sql
-- 4 · 150100 (tables vides juste après la pose : rien n'est perdu)
drop policy if exists dispo_praesenz_broadcast_senden on realtime.messages;
drop policy if exists dispo_praesenz_broadcast_lesen on realtime.messages;
drop function if exists public.dispo_praesenz_broadcast_darf();
--   dispo_praesenz_kanal_darf() : remettre le corps de 20261103140000_dispo_praesenz_kanal.sql
--   (bloc « create or replace function … » seul ; même signature, droits gardés).
drop function if exists public.dispo_anzeige_vorname(text, text);
drop function if exists public.dispo_gruppe_zurueckziehen(text);
drop function if exists public.dispo_gruppe_stumm_setzen(boolean);
drop function if exists public.dispo_gruppe_reagieren(text, text);
drop function if exists public.dispo_gruppe_vermerken(text[], boolean);
drop function if exists public.dispo_gruppe_senden(text, jsonb);
drop function if exists public.dispo_gruppe_lesen(timestamptz);
drop function if exists public.dispo_gruppe_mitglied(uuid);
drop table if exists public.dispo_gruppe_stumm, public.dispo_gruppe_reaktionen, public.dispo_gruppe_vermerke, public.dispo_gruppe_nachrichten;
-- 3 · 150050
drop function if exists public.dispo_status_setzen(text, text, timestamptz);
-- 2 · 140100
drop function if exists public.dispo_team_konten();
-- 1 · 140000 : D'ABORD remettre les deux corps précédents de la minuterie push,
--     copiés de leurs fichiers d'origine (bloc « create or replace function … » seul) :
--       push_uhr_ticken            ← 20261022221000_sim5_push_uhr_ticken_ohne_stau.sql
--       push_faellige_beanspruchen ← 20261022223000_sim5_push_zustellung_zaehlt_und_nennt.sql
--     (même signature : create or replace suffit, les droits sont gardés), puis :
drop trigger if exists trg_10_sichtbar_ab on public.notifications;
drop function if exists public.notifications_sichtbar_ab_aus_daten();
drop function if exists public.notification_upsert_geplant(uuid, text, public.notification_prioritaet, text, text, jsonb, text, uuid, timestamptz);
drop function if exists public.ist_testkonto(text);   -- seulement après 140100 et 150100
alter table public.notifications drop column if exists sichtbar_ab;   -- vide tant que le client n'est pas parti
```
Après un retour arrière, le client du lot NE PART PAS (cf. « Si le client part avant »).
Un retour arrière partiel est possible par le haut seulement : on peut défaire 150100, puis 150050, en gardant 140000 et 140100.
