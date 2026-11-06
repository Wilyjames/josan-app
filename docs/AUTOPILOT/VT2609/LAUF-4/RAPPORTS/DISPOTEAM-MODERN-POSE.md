# Note de pose — lot dispoteam-modern (5 migrations)

Tête relue : `coord/dispoteam-modern` @ `d4ed6f18b` (relecture adverse cf745b585..d4ed6f18b, kit `coord/dispoteam-pose` @ 7e0a10ac6).
Pose **après le verdict**, **staging puis prod**, **avant le client** (le client se replie sans 140000, mais 150400 et le client vont ensemble : le client sans 150400 écrit la ligne, 150400 sans le client refuse l'ancien client).
Note de préparation : **non poussée** pendant la relecture (consigne coordination 06.11 ~20:25).

## 1. Ordre (un fichier = une transaction, `supabase db push` ou psql `-1`)
1. `20261106140000_dispoteam_erinnerung_sichtbar_ab.sql` — colonne `notifications.sichtbar_ab`, `ist_testkonto`, trigger `trg_10_sichtbar_ab`, minuterie push
2. `20261106140100_dispoteam_konten_aktiv.sql` — `dispo_team_konten()` (utilise 1)
3. `20261106150050_dispoteam_status_setzen.sql` — `dispo_status_setzen(...)`
4. `20261106150100_dispoteam_gruppe.sql` — Gruppe (4 tables, 7 fonctions), `dispo_anzeige_vorname`, présence (2 policies broadcast, `dispo_praesenz_kanal_darf` remplacée) ; corrigée sur place (MJ-A, MJ-B, m3, m5)
5. `20261106150400_dispoteam_dispomsgs_garde.sql` — garde de `state:dispomsgs` (trigger, 4 gestes, lesematrix) + m3 : `app_state_lese_urteil` enveloppée une fois (compte test ne lit pas)

## 2. Rejeu ×2 (pglite, 06.11, toutes les migrations antérieures + seed + droits Supabase + morceau Realtime)
```
140000 #1 = 0   140000 #2 = 0
140100 #1 = 0   140100 #2 = 0
150050 #1 = 0   150050 #2 = 0
150100 #1 = 0   150100 #2 = 0
150400 #1 = 0   150400 #2 = 0
```
Après la double pose, l'enveloppe de 150400 n'est présente qu'**une** fois (`150400 testkonto_zu_einmal = 1`).
À la pose réelle : jouer chaque fichier, puis **le rejouer une fois** (attendu : succès, aucun changement), puis les requêtes ci-dessous.

## 3. Contrôle — comptage seul (lecture, aucune donnée personnelle ; chaque requête rend une colonne `n`)
```json
{
 "140000 spalte_sichtbar_ab": "select count(*) as n from information_schema.columns where table_schema = 'public' and table_name = 'notifications' and column_name = 'sichtbar_ab'",
 "140000 funktionen": "select count(*) as n from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname in ('ist_testkonto', 'notifications_sichtbar_ab_aus_daten', 'notification_upsert_geplant', 'push_faellige_beanspruchen', 'push_uhr_ticken')",
 "140000 ausloeser": "select count(*) as n from pg_trigger where tgrelid = 'public.notifications'::regclass and tgname = 'trg_10_sichtbar_ab' and not tgisinternal",
 "140000 testkonten": "select count(*) as n from public.profiles where public.ist_testkonto(email)",
 "140000 geplant_offen": "select count(*) as n from public.notifications where sichtbar_ab is not null",
 "140100 funktion": "select count(*) as n from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'dispo_team_konten' and p.prosecdef",
 "140100 anon_darf": "select count(*) as n from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'dispo_team_konten' and has_function_privilege('anon', p.oid, 'execute')",
 "150050 funktion": "select count(*) as n from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'dispo_status_setzen' and p.prosecdef and not has_function_privilege('anon', p.oid, 'execute')",
 "150100 tabellen_rls": "select count(*) as n from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relname like 'dispo_gruppe_%' and c.relkind = 'r' and c.relrowsecurity",
 "150100 policies_tabellen": "select count(*) as n from pg_policies where schemaname = 'public' and tablename like 'dispo_gruppe_%'",
 "150100 tischrechte": "select count(*) as n from information_schema.role_table_grants where table_schema = 'public' and table_name like 'dispo_gruppe_%' and grantee in ('anon', 'authenticated')",
 "150100 funktionen_secdef": "select count(*) as n from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.prosecdef and (p.proname like 'dispo_gruppe_%' or p.proname in ('dispo_praesenz_broadcast_darf', 'dispo_praesenz_kanal_darf'))",
 "150100 vorname_funktion": "select count(*) as n from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'dispo_anzeige_vorname'",
 "150100 liste_blanche": "select count(*) as n from pg_proc where proname = 'dispo_gruppe_senden' and prosrc like '%''zitat'', ''audio''%'",
 "150100 praesenz_policies": "select count(*) as n from pg_policies where schemaname = 'realtime' and tablename = 'messages' and policyname like 'dispo_praesenz_broadcast_%'",
 "150100 testmitglieder": "select count(*) as n from public.profiles p where public.dispo_gruppe_mitglied(p.id) and public.ist_testkonto(p.email)",
 "150100 mitglieder": "select count(*) as n from public.profiles p where public.dispo_gruppe_mitglied(p.id)",
 "150100 zeilen": "select (select count(*) from public.dispo_gruppe_nachrichten) + (select count(*) from public.dispo_gruppe_vermerke) + (select count(*) from public.dispo_gruppe_reaktionen) as n",
 "150400 ausloeser": "select count(*) as n from pg_trigger where tgrelid = 'public.app_state'::regclass and tgname = 'trg_00_dispomsgs_garde' and not tgisinternal",
 "150400 gesten": "select count(*) as n from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.prosecdef and p.proname in ('dispo_nachricht_senden', 'dispo_nachricht_vermerken', 'dispo_nachricht_reagieren', 'dispo_nachricht_feld') and has_function_privilege('authenticated', p.oid, 'execute') and not has_function_privilege('anon', p.oid, 'execute')",
 "150400 lesematrix": "select count(*) as n from public.app_state_lesematrix where grundschluessel = 'state:dispomsgs' and permission = 'schreiben.nachrichten' and scharf",
 "150400 testkonto_zu": "select count(*) as n from pg_proc where proname = 'app_state_lese_urteil' and prosrc like '%_dispo_dispomsgs_testkonto_zu%'",
 "150400 testkonto_zu_einmal": "select (length(prosrc) - length(replace(prosrc, '_dispo_dispomsgs_testkonto_zu', ''))) / length('_dispo_dispomsgs_testkonto_zu') as n from pg_proc where proname = 'app_state_lese_urteil'",
 "150400 helfer_nicht_auth": "select count(*) as n from pg_proc where proname = '_dispo_dispomsgs_testkonto_zu' and not has_function_privilege('authenticated', oid, 'execute')",
 "150400 dispomsgs_zeile": "select count(*) as n from public.app_state where key = 'state:dispomsgs'"
}
```

| Requête | Attendu pglite (mesuré) | En PROD |
|---|---|---|
| 140000 spalte_sichtbar_ab | 1 | idem |
| 140000 funktionen | 5 | idem |
| 140000 ausloeser | 1 | idem |
| 140000 testkonten | 0 | 16 (comptes @josan-test.invalid, chiffre du kit) |
| 140000 geplant_offen | 0 | 0 juste après la pose |
| 140100 funktion | 1 | idem |
| 140100 anon_darf | 0 | idem |
| 150050 funktion | 1 | idem |
| 150100 tabellen_rls | 4 | idem |
| 150100 policies_tabellen | 0 | idem |
| 150100 tischrechte | 0 | idem |
| 150100 funktionen_secdef | 9 | idem |
| 150100 vorname_funktion | 1 | idem |
| 150100 liste_blanche | 1 | idem |
| 150100 praesenz_policies | 2 | idem |
| 150100 testmitglieder | 0 | idem |
| 150100 mitglieder | 0 | = Dispo actifs hors test (> 0) |
| 150100 zeilen | 0 | idem |
| 150400 ausloeser | 1 | idem |
| 150400 gesten | 4 | idem |
| 150400 lesematrix | 1 | idem |
| 150400 testkonto_zu | 1 | idem |
| 150400 testkonto_zu_einmal | 1 | idem |
| 150400 helfer_nicht_auth | 1 | idem |
| 150400 dispomsgs_zeile | 0 | 1 (la liste existe en prod) |

Tout écart à cette table **arrête la pose** (pas de client) ; retour arrière : kit `coord/dispoteam-pose` §« Retour arrière » pour 140000–150100, en-tête ROLLBACK de 150400 (y compris : rejouer le bloc `app_state_lese_urteil` de 20261031160500, puis `drop function _dispo_dispomsgs_testkonto_zu(text)`), dans l'ordre inverse.

## 4. Après la pose, avant le client
- staging : les 25 requêtes = la colonne « En PROD » (comptes de staging) ; un compte Dispo réel lit `state:dispomsgs`, un compte test non (bancs `dispoteam-dispomsgs-garde-pglite` ⑤ ⑥ ⑩ comme référence).
- prod : idem, puis le client du lot.
