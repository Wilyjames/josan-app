# Tagesbericht · RUNBOOK DE POSE (migrations 20261125200000 → 20261125320000)

**Mis à jour 08:03Z** : D4 → m3/tb-d4-uebergabe-r1b @c4935c3b9b (320000 54c673115e4d / 78b1afbe92f8 ; garde A+3, corps d'A+3, purge 13 tables : bloquant R1 LEVÉ ; ne jamais intégrer m3/tb-d4-uebergabe-r1 @3f3826cd83) · F2 → ersatz/tb-f2-vorschlag-r1 @b0069216fc (280000 9e0b099abc50, inverse inchangé ff16299d920f) · verdicts 2eti, t7dc, 78vy, gmc8, hegm reportés en conditions d'allumage · stubs G1/G2 ajoutés aux croisements · intégration chez M8.tb2 (claude/pensive-fermat-3zt4wa @2b088865ae).

Tenu par M3-1 (demande gamk). Première version : 25.11.2026, 07:47Z. Tête de référence : claude/nice-brown-3bubyx @ **e7448b1dd1** (inchangée, ls-remote 08:03Z) ; intégration chez **M8.tb2** sur claude/pensive-fermat-3zt4wa @ **2b088865ae** (srux) ; suite complète pas encore jouée verte.
Tous les md5 (12) sont RECALCULÉS par M3 avec `git show <sha>:<chemin> | md5sum` (D1 : fichiers du bus). Une valeur « À CONFIRMER » se vérifie à l'intégration, sur la tête qui sera posée. Aucun nom, aucun secret, aucun uuid. M8 seul pose ; staging, sonde, puis prod.

## Prérequis
- Posées AVANT 200000 (encore « ausstehend » dans le manifeste de e7448b1dd1 : état réel en staging et prod À CONFIRMER par M8) : 20261124220000 import, 20261124230000 erinnerung, 20261125000000 thema_garde, 20261125100000 datenschutz, 20261125110000 aufbewahrung, 20261125120000 kein_40001. 230000 G3 est sur la tête mais se pose à son rang (fiche 230000).
- 20261125330000 A+2b (Art. 13 Angaben, TB.2) : patchs `travail/TB.2/a2b-patches/` (3, base e7448b1dd1, 0 conflit) ; migration 8f7a59f9c153, inverse 95b54b171eb2 ; k97p M3 OUI SOUS RÉSERVE (k682). **Condition d'allumage de `tagesbericht:datenschutz` (ajoutée 08:2xZ) :** aucune garde technique n'empêche l'allumage avec des mentions incomplètes → AVANT l'UPDATE « an », sonde en lecture seule : la fonction de lecture des Angaben d'A+2b doit rendre `vollstaendig = true` (nom exact de la fonction à reprendre dans 330000) ; sinon NE PAS allumer. À acter aussi : l'Administrator peut écrire les mentions (leitung) ; la mention G2 (décision 6) attend le mécanisme de version du texte (TB.2).
- F3/F4 (290000) : client seul, AUCUNE migration (vérifié sur ersatz/tb-f3f4-josan-diktat-r2 @a08a2d5186). Clé tagesbericht:josan : NON avant correction du filtre paie au mot entier (gmc8 : Resturlaub, Krankheitstage, Krankenstand, Krankenschein passent).
- Un fichier dont la garde refuse s'arrête sans rien poser (P0001) : ne jamais contourner, poser d'abord le prérequis.

## Ordre de pose
| # | Lot | Fichier | md5 migration | md5 inverse | Source (branche @sha) |
|---|---|---|---|---|---|
| 200000 | D1 | `20261125200000_tagesbericht_vertretung.sql` | 9cb200f70358 | 38786ce5bdff | bus D1-cddb48b1ff |
| 210000 | C | `20261125210000_tagesbericht_vorrat.sql` | 36264b48729f | 22f1665e88e1 | m3/tb-c-vorrat-r3 @f2eb263fe2 |
| 220000 | B | `20261125220000_tagesbericht_dialog.sql` | 13c71ade897f | cc96c6e12b08 | claude/pensive-fermat-3zt4wa @2b088865ae |
| 230000 | G3 | `20261125230000_tagesbericht_lernen.sql` | 847d9847a668 | 90da460c2233 | claude/nice-brown-3bubyx @e7448b1dd1 |
| 240000 | E | `20261125240000_tagesbericht_ziele.sql` | 30f836685707 | bc4b0abc3e83 | claude/pensive-fermat-3zt4wa @2b088865ae |
| 260000 | G1 | `20261125260000_tagesbericht_auftrag.sql` | a4f121f720f9 | 9ee522feed9d | ersatz/tb-g1-auftrag-r1 @9decd87738 |
| 270000 | G2 | `20261125270000_tagesbericht_ablauf.sql` | 95bcf108c7d0 | 1df99dab9cd2 | ersatz/tb-g2-ablauf-r1 @95b3df5915 |
| 280000 | F2 | `20261125280000_tagesbericht_vorschlag.sql` | 9e0b099abc50 | ff16299d920f | ersatz/tb-f2-vorschlag-r1 @b0069216fc |
| 300000 | E4 | `20261125300000_tagesbericht_zielgespraech.sql` | c84245982f93 | bc4eee0206ee | ersatz/tb-e4-zielgespraech-r1 @dc850d28f4 |
| 310000 | A+3 | `20261125310000_tagesbericht_dsgvo_etapes.sql` | b9758599b121 | af12f1e066c3 | claude/pensive-fermat-3zt4wa @2b088865ae |
| 320000 | D4 | `20261125320000_tagesbericht_uebergabe.sql` | 54c673115e4d | 78b1afbe92f8 | m3/tb-d4-uebergabe-r1b @c4935c3b9b |

Règle de dépendance : **200000 → 210000** (garde) ; **200000, 220000, 240000 → 310000** (garde) ; **200000 et 310000 → 320000** (garde : traeger_am de D1 et tagesbericht_stufen_schwaerzen / _version d'A+3 ; corps d'A+3) ; 220000 → 240000, 280000, 300000 (themen_am, fonctions de B) ; 240000 → 300000.

## Points de croisement : fonctions redéfinies par plusieurs lots
| Fonction | Corps successifs (ordre de pose) | De quel corps chaque lot doit repartir |
|---|---|---|
| `tagesbericht_stamm_schreiben(jsonb)` | 20261124210000 → 20261125000000 (garde T-7 bis) → **200000 D1** (rang, geteilt, trace D0) → **210000 C** (branche « signal ») | D1 repart de 20261125000000 (vérifié : T-7 bis présent) ; C repart de D1 mot pour mot, seule la branche « signal » diffère (banc ⑧). Inverse C → corps D1 ; inverse D1 → corps 20261125000000. |
| `tagesbericht_lesen(uuid,date,date)` | 20261124210000 → **200000 D1** | D1 repart de 20261124210000 ; aucun autre lot ne la redéfinit. |
| `tagesbericht_stamm_lesen()` | 20261124210000 → **200000 D1** | idem. |
| `tagesbericht_themen_am(uuid,date)` | 20261124210000 → **220000 B** | B repart de 20261124210000 (même sens) ; E, F2 l'appellent seulement. |
| `tagesbericht_auskunft(int)` | 20261125100000 → **310000 A+3** (sections B/E/D) → **320000 D4** (uebergaben) | A+3 repart de 20261125100000 ; D4 r1b repart du corps EXACT d'A+3 (garde A+3 dans la migration) — bloquant ymjr R1 LEVÉ. Inverse D4 → corps A+3 à l'octet. |
| `tagesbericht_aufbewahrung_purgen(date,boolean)` | 20261125110000 → **310000 A+3** (12 tables) → **320000 D4** (13 tables : + uebergaben, notes effacées avant les fenêtres) | D4 r1b repart d'A+3 (LEVÉ) ; liste fermée finale (13 tables) à acter par M8 (R3). |
| `tagesbericht_auftrag_traeger(uuid,date)` (G1 260000) · `tagesbericht_ablauf_traeger(text,date)` (G2 270000) | stubs serveur PROPRES à G1 et G2 | n'écrasent pas `tagesbericht_traeger_am` de D1 (autres noms), mais leur forme diffère de D1 : M8.tb2 décide à l'intégration s'ils sont remplacés par un appel à `traeger_am` (t7dc, 78vy). |
| `tagesbericht_tag_schreiben`, `tagesbericht_text_schwaerzen` | 20261124210000 / 100000 → 20261125120000 (PT409) | aucun lot 200000+ ne les redéfinit. |

## 200000 · D1 · Vertretung (D0 + D1)
- **(a) Dépendances** : Les migrations du module jusqu'à 20261125120000 posées (cf. Prérequis). Aucune garde. Doit précéder 210000, 310000 et 320000 (leurs gardes refusent sans elle).
- **(b) Fichiers** : `supabase/migrations/20261125200000_tagesbericht_vertretung.sql` **9cb200f70358** · `supabase/rollback/20261125200000_tagesbericht_vertretung_inverse.sql` **38786ce5bdff** — source : fichiers du bus travail/M8.ctrl/tagesbericht-etapes/D1-cddb48b1ff/ (commit cddb48b1ff non poussé ; intégration D en cours chez TB.2, handoff d-int/) — À CONFIRMER à l'intégration : sha et md5 sur la tête intégrée.
- **(c) Objets** : 64 écarts mesurés par M3 (vergleich, D1 copiée le temps de la mesure) : tables tagesbericht_fenster, tagesbericht_absagen ; colonnes tagesbericht_zuordnungen.rang, .korrekturen, tagesbericht_funktionen.geteilt ; 10 fonctions neuves ; corps remplacés tagesbericht_lesen, tagesbericht_stamm_lesen, tagesbericht_stamm_schreiben. Ligne ausstehend 20261125200000 À CONFIRMER (absente de la tête ; réserve 31qw).
- **(d) Sonde en lecture seule** (staging puis prod, après la pose) :
```sql
begin transaction read only;
-- 1. fonctions présentes : attendu « da = true » partout
select f, to_regprocedure(f) is not null as da from unnest(array[
    'public.tagesbericht_abwesend_am(uuid,date)',
    'public.tagesbericht_fenster_json(uuid)',
    'public.tagesbericht_fenster_schreiben(jsonb,int)',
    'public.tagesbericht_kann_nicht(text,date,boolean)',
    'public.tagesbericht_lesen(uuid,date,date)',
    'public.tagesbericht_stamm_lesen()',
    'public.tagesbericht_stamm_schreiben(jsonb)',
    'public.tagesbericht_traeger_am(text,date)',
    'public.tagesbericht_vertretung_an()',
    'public.tagesbericht_vertretung_konto()',
    'public.tagesbericht_vertretung_lesen(date,date)',
    'public.tagesbericht_vertretungsplan(date,date)',
    'public.tagesbericht_zu_vertreten(uuid,date,date)']) f;
-- 2. EXECUTE refusé à anon : attendu 0 ligne
select f from unnest(array[
    'public.tagesbericht_abwesend_am(uuid,date)',
    'public.tagesbericht_fenster_json(uuid)',
    'public.tagesbericht_fenster_schreiben(jsonb,int)',
    'public.tagesbericht_kann_nicht(text,date,boolean)',
    'public.tagesbericht_lesen(uuid,date,date)',
    'public.tagesbericht_stamm_lesen()',
    'public.tagesbericht_stamm_schreiben(jsonb)',
    'public.tagesbericht_traeger_am(text,date)',
    'public.tagesbericht_vertretung_an()',
    'public.tagesbericht_vertretung_konto()',
    'public.tagesbericht_vertretung_lesen(date,date)',
    'public.tagesbericht_vertretungsplan(date,date)',
    'public.tagesbericht_zu_vertreten(uuid,date,date)']) f
 where to_regprocedure(f) is not null and has_function_privilege('anon', to_regprocedure(f), 'execute');
-- 3. tables neuves : RLS on, 0 policy, aucun droit anon/authenticated : attendu rls = t, pol = 0, anon = f, auth = f
select c.relname, c.relrowsecurity as rls, (select count(*) from pg_policy p where p.polrelid = c.oid) as pol,
       has_table_privilege('anon', c.oid, 'select') as anon, has_table_privilege('authenticated', c.oid, 'select') as auth
  from pg_class c where c.oid in (select to_regclass(x) from unnest(array['public.tagesbericht_fenster', 'public.tagesbericht_absagen']) x);
-- 4. aucun 40001 dans le module : attendu 0 ligne
select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public' and p.proname like 'tagesbericht%' and p.prosrc like '%40001%';
-- 5. la clé reste absente (null) : attendu null
select (select c.value ->> 'tagesbericht:vertretung' from public.app_config c where c.key = 'read_from') as cle;
rollback;
```
- **(e) Clé** : `tagesbericht:vertretung` — absente à la pose (ETAT-CIBLE null). Allumage : APRÈS 310000 A+3 posée (réserve 31qw : fenster/absagen dans l'Auskunft et la purge) ; VERDICT visuel D3 (TB.2) ; réserves 31qw levées (ohne ×3, ETAT-CIBLE null, ausstehend 200000, VERTRAG §D sur la tête).
- **(f) Retour** : d'abord la clé, `update public.app_config set value = value || '{"tagesbericht:vertretung":"aus"}'::jsonb where key = 'read_from';` — puis, seulement si nécessaire, `supabase/rollback/20261125200000_tagesbericht_vertretung_inverse.sql` (jamais joué d'office ; les tables et données restent). Jamais de DELETE.

## 210000 · C · Wochenvorrat
- **(a) Dépendances** : 200000 (garde ⓪ : to_regprocedure('public.tagesbericht_traeger_am(text,date)') sinon P0001, rien posé). Lit aussi tagesbericht_vertretung_an() de D1.
- **(b) Fichiers** : `supabase/migrations/20261125210000_tagesbericht_vorrat.sql` **36264b48729f** · `supabase/rollback/20261125210000_tagesbericht_vorrat_inverse.sql` **22f1665e88e1** — source : m3/tb-c-vorrat-r3 @f2eb263fe2.
- **(c) Objets** (manifest-abweichungen › ausstehend 20261125210000 de la branche, 15 ids : funktion 7, koerper 8) : tables — ; fonctions neuves 7 ; corps remplacés tagesbericht_stamm_schreiben.
- **(d) Sonde en lecture seule** (staging puis prod, après la pose) :
```sql
begin transaction read only;
-- 1. fonctions présentes : attendu « da = true » partout
select f, to_regprocedure(f) is not null as da from unnest(array[
    'public.tagesbericht_signal_anwenden(jsonb,int,uuid)',
    'public.tagesbericht_stamm_schreiben(jsonb)',
    'public.tagesbericht_vorrat_an()',
    'public.tagesbericht_vorrat_ist_lohn(text)',
    'public.tagesbericht_vorrat_lesen()',
    'public.tagesbericht_vorrat_lohn_regeln()',
    'public.tagesbericht_vorrat_lohn_wortteile()',
    'public.tagesbericht_vorrat_standard()']) f;
-- 2. EXECUTE refusé à anon : attendu 0 ligne
select f from unnest(array[
    'public.tagesbericht_signal_anwenden(jsonb,int,uuid)',
    'public.tagesbericht_stamm_schreiben(jsonb)',
    'public.tagesbericht_vorrat_an()',
    'public.tagesbericht_vorrat_ist_lohn(text)',
    'public.tagesbericht_vorrat_lesen()',
    'public.tagesbericht_vorrat_lohn_regeln()',
    'public.tagesbericht_vorrat_lohn_wortteile()',
    'public.tagesbericht_vorrat_standard()']) f
 where to_regprocedure(f) is not null and has_function_privilege('anon', to_regprocedure(f), 'execute');
-- 4. aucun 40001 dans le module : attendu 0 ligne
select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public' and p.proname like 'tagesbericht%' and p.prosrc like '%40001%';
-- 5. la clé reste absente (null) : attendu null
select (select c.value ->> 'tagesbericht:vorrat' from public.app_config c where c.key = 'read_from') as cle;
rollback;
```
- **(e) Clé** : `tagesbericht:vorrat` — absente à la pose (ETAT-CIBLE null). Allumage : k97p r3 À REVOTER (md5 neuf 36264b48729f ; r2 : OUI sous réserves sf2r, R2 et R6 corrigés en r3) ; banc visuel TB.2 des écrans C ; jeton C-APP-PATCH (une ligne App.jsx 6127) posé.
- **(f) Retour** : d'abord la clé, `update public.app_config set value = value || '{"tagesbericht:vorrat":"aus"}'::jsonb where key = 'read_from';` — puis, seulement si nécessaire, `supabase/rollback/20261125210000_tagesbericht_vorrat_inverse.sql` (jamais joué d'office ; les tables et données restent). Jamais de DELETE.

## 220000 · B · Dialog
- **(a) Dépendances** : Garde ⓪ : to_regprocedure('public.notification_upsert(uuid, text, public.notification_prioritaet, text, text, jsonb, text, uuid, boolean)'). Pas de dépendance à D1 (6fqk). Redéfinit tagesbericht_themen_am (corps de 20261124210000).
- **(b) Fichiers** : `supabase/migrations/20261125220000_tagesbericht_dialog.sql` **13c71ade897f** · `supabase/rollback/20261125220000_tagesbericht_dialog_inverse.sql` **cc96c6e12b08** — source : claude/pensive-fermat-3zt4wa @2b088865ae (plage a4b30c6b25..1c7a4a286c).
- **(c) Objets** (manifest-abweichungen › ausstehend 20261125220000 de la branche, 143 ids : constraint 29, funktion 24, index 11, koerper 25, recht 12, spalte 38, tabelle 4) : tables tagesbericht_faden_gelesen, tagesbericht_gf_punkte, tagesbericht_rueckmeldungen, tagesbericht_weitergaben ; fonctions neuves 24 ; corps remplacés tagesbericht_themen_am.
- **(d) Sonde en lecture seule** (staging puis prod, après la pose) :
```sql
begin transaction read only;
-- 1. fonctions présentes : attendu « da = true » partout
select f, to_regprocedure(f) is not null as da from unnest(array[
    'public.tagesbericht_dialog_abwesend(uuid)',
    'public.tagesbericht_dialog_an()',
    'public.tagesbericht_dialog_gf(uuid)',
    'public.tagesbericht_dialog_gf_nachfuehren(boolean)',
    'public.tagesbericht_dialog_glocke(uuid,text,text,text,text,jsonb,text,boolean)',
    'public.tagesbericht_dialog_glocke_weg(text)',
    'public.tagesbericht_dialog_glocken_aufraeumen(uuid)',
    'public.tagesbericht_dialog_konto()',
    'public.tagesbericht_dialog_lesen(uuid,date,date)',
    'public.tagesbericht_dialog_thema_im_bericht(uuid,date,uuid)',
    'public.tagesbericht_dialog_vorname(uuid)',
    'public.tagesbericht_dialog_zahl_text(uuid,date,boolean)',
    'public.tagesbericht_faden_gelesen(uuid,date)',
    'public.tagesbericht_gf_punkt_erledigen(uuid,boolean)',
    'public.tagesbericht_gf_punkt_setzen(date,uuid,boolean,text,text)',
    'public.tagesbericht_gf_punkt_zurueckziehen(uuid)',
    'public.tagesbericht_gf_punkte_offen()',
    'public.tagesbericht_rueckmeldung_json(uuid,uuid)',
    'public.tagesbericht_rueckmeldung_korrigieren(uuid,text)',
    'public.tagesbericht_rueckmeldung_schreiben(uuid,date,uuid,text,text,text,text,boolean)',
    'public.tagesbericht_rueckmeldung_zuruecknehmen(uuid)',
    'public.tagesbericht_themen_am(uuid,date)',
    'public.tagesbericht_weitergabe_anbieten(uuid,date,uuid,text,text)',
    'public.tagesbericht_weitergabe_entscheiden(uuid,boolean)',
    'public.tagesbericht_weitergabe_zurueckziehen(uuid)']) f;
-- 2. EXECUTE refusé à anon : attendu 0 ligne
select f from unnest(array[
    'public.tagesbericht_dialog_abwesend(uuid)',
    'public.tagesbericht_dialog_an()',
    'public.tagesbericht_dialog_gf(uuid)',
    'public.tagesbericht_dialog_gf_nachfuehren(boolean)',
    'public.tagesbericht_dialog_glocke(uuid,text,text,text,text,jsonb,text,boolean)',
    'public.tagesbericht_dialog_glocke_weg(text)',
    'public.tagesbericht_dialog_glocken_aufraeumen(uuid)',
    'public.tagesbericht_dialog_konto()',
    'public.tagesbericht_dialog_lesen(uuid,date,date)',
    'public.tagesbericht_dialog_thema_im_bericht(uuid,date,uuid)',
    'public.tagesbericht_dialog_vorname(uuid)',
    'public.tagesbericht_dialog_zahl_text(uuid,date,boolean)',
    'public.tagesbericht_faden_gelesen(uuid,date)',
    'public.tagesbericht_gf_punkt_erledigen(uuid,boolean)',
    'public.tagesbericht_gf_punkt_setzen(date,uuid,boolean,text,text)',
    'public.tagesbericht_gf_punkt_zurueckziehen(uuid)',
    'public.tagesbericht_gf_punkte_offen()',
    'public.tagesbericht_rueckmeldung_json(uuid,uuid)',
    'public.tagesbericht_rueckmeldung_korrigieren(uuid,text)',
    'public.tagesbericht_rueckmeldung_schreiben(uuid,date,uuid,text,text,text,text,boolean)',
    'public.tagesbericht_rueckmeldung_zuruecknehmen(uuid)',
    'public.tagesbericht_themen_am(uuid,date)',
    'public.tagesbericht_weitergabe_anbieten(uuid,date,uuid,text,text)',
    'public.tagesbericht_weitergabe_entscheiden(uuid,boolean)',
    'public.tagesbericht_weitergabe_zurueckziehen(uuid)']) f
 where to_regprocedure(f) is not null and has_function_privilege('anon', to_regprocedure(f), 'execute');
-- 3. tables neuves : RLS on, 0 policy, aucun droit anon/authenticated : attendu rls = t, pol = 0, anon = f, auth = f
select c.relname, c.relrowsecurity as rls, (select count(*) from pg_policy p where p.polrelid = c.oid) as pol,
       has_table_privilege('anon', c.oid, 'select') as anon, has_table_privilege('authenticated', c.oid, 'select') as auth
  from pg_class c where c.oid in (select to_regclass(x) from unnest(array['public.tagesbericht_rueckmeldungen', 'public.tagesbericht_faden_gelesen', 'public.tagesbericht_gf_punkte', 'public.tagesbericht_weitergaben']) x);
-- 4. aucun 40001 dans le module : attendu 0 ligne
select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public' and p.proname like 'tagesbericht%' and p.prosrc like '%40001%';
-- 5. la clé reste absente (null) : attendu null
select (select c.value ->> 'tagesbericht:dialog' from public.app_config c where c.key = 'read_from') as cle;
rollback;
```
- **(e) Clé** : `tagesbericht:dialog` — absente à la pose (ETAT-CIBLE null). Allumage : Relecture TB.2 r2 (2eti) : B CONFORME. Les 4 tables du dialogue dans Auskunft / purge / Schwärzen → APRÈS 310000 A+3 (3bok) ; B4-APP-PATCH Patch 3 à reprendre (déplacement interdit) avant le jeton ; k97p 220000 r2 de M8.ersatz-m3 À CONFIRMER.
- **(f) Retour** : d'abord la clé, `update public.app_config set value = value || '{"tagesbericht:dialog":"aus"}'::jsonb where key = 'read_from';` — puis, seulement si nécessaire, `supabase/rollback/20261125220000_tagesbericht_dialog_inverse.sql` (jamais joué d'office ; les tables et données restent). Jamais de DELETE.

## 230000 · G3 · Lernen
- **(a) Dépendances** : Aucune garde. Lit les tables du lot 1 ; utilise l'op « thema » de tagesbericht_stamm_schreiben (indépendant du corps).
- **(b) Fichiers** : `supabase/migrations/20261125230000_tagesbericht_lernen.sql` **847d9847a668** · `supabase/rollback/20261125230000_tagesbericht_lernen_inverse.sql` **90da460c2233** — source : claude/nice-brown-3bubyx @e7448b1dd1 (déjà intégré).
- **(c) Objets** (manifest-abweichungen › ausstehend 20261125230000 de la branche, 34 ids : constraint 10, funktion 5, index 2, koerper 5, recht 3, spalte 8, tabelle 1) : tables tagesbericht_lernentscheide ; fonctions neuves 5 ; corps remplacés —.
- **(d) Sonde en lecture seule** (staging puis prod, après la pose) :
```sql
begin transaction read only;
-- 1. fonctions présentes : attendu « da = true » partout
select f, to_regprocedure(f) is not null as da from unnest(array[
    'public.tagesbericht_lernen_ablehnen(text,text,text)',
    'public.tagesbericht_lernen_an()',
    'public.tagesbericht_lernen_annehmen(text,text,text,date)',
    'public.tagesbericht_lernen_konto()',
    'public.tagesbericht_lernen_lesen()']) f;
-- 2. EXECUTE refusé à anon : attendu 0 ligne
select f from unnest(array[
    'public.tagesbericht_lernen_ablehnen(text,text,text)',
    'public.tagesbericht_lernen_an()',
    'public.tagesbericht_lernen_annehmen(text,text,text,date)',
    'public.tagesbericht_lernen_konto()',
    'public.tagesbericht_lernen_lesen()']) f
 where to_regprocedure(f) is not null and has_function_privilege('anon', to_regprocedure(f), 'execute');
-- 3. tables neuves : RLS on, 0 policy, aucun droit anon/authenticated : attendu rls = t, pol = 0, anon = f, auth = f
select c.relname, c.relrowsecurity as rls, (select count(*) from pg_policy p where p.polrelid = c.oid) as pol,
       has_table_privilege('anon', c.oid, 'select') as anon, has_table_privilege('authenticated', c.oid, 'select') as auth
  from pg_class c where c.oid in (select to_regclass(x) from unnest(array['public.tagesbericht_lernentscheide']) x);
-- 4. aucun 40001 dans le module : attendu 0 ligne
select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public' and p.proname like 'tagesbericht%' and p.prosrc like '%40001%';
-- 5. la clé reste absente (null) : attendu null
select (select c.value ->> 'tagesbericht:lernen' from public.app_config c where c.key = 'read_from') as cle;
rollback;
```
- **(e) Clé** : `tagesbericht:lernen` — absente à la pose (ETAT-CIBLE null). Allumage : OUI k97p q509 (et ddqv/juz8 pour le fix client) ; banc visuel de l'onglet « Vorschläge » À CONFIRMER.
- **(f) Retour** : d'abord la clé, `update public.app_config set value = value || '{"tagesbericht:lernen":"aus"}'::jsonb where key = 'read_from';` — puis, seulement si nécessaire, `supabase/rollback/20261125230000_tagesbericht_lernen_inverse.sql` (jamais joué d'office ; les tables et données restent). Jamais de DELETE.

## 240000 · E · Ziele
- **(a) Dépendances** : Aucune garde. Appelle tagesbericht_themen_am (redéfinie par 220000 : poser B avant). 40001 → PT409 fait en r2 (0 occurrence).
- **(b) Fichiers** : `supabase/migrations/20261125240000_tagesbericht_ziele.sql` **30f836685707** · `supabase/rollback/20261125240000_tagesbericht_ziele_inverse.sql` **bc4b0abc3e83** — source : claude/pensive-fermat-3zt4wa @2b088865ae.
- **(c) Objets** (manifest-abweichungen › ausstehend 20261125240000 de la branche, 126 ids : constraint 37, funktion 12, index 8, koerper 12, recht 9, spalte 44, tabelle 3, trigger 1) : tables tagesbericht_ziel_messpunkte, tagesbericht_ziel_schritte, tagesbericht_ziele ; fonctions neuves 12 ; corps remplacés —. Colonnes ajoutées : tagesbericht_eintraege.ziel_id, tagesbericht_eintraege.hindernis_art.
- **(d) Sonde en lecture seule** (staging puis prod, après la pose) :
```sql
begin transaction read only;
-- 1. fonctions présentes : attendu « da = true » partout
select f, to_regprocedure(f) is not null as da from unnest(array[
    'public.tagesbericht_hindernis_arten()',
    'public.tagesbericht_hindernis_auszuege(text,text,date,date)',
    'public.tagesbericht_hindernis_ohne_text()',
    'public.tagesbericht_messpunkt_schreiben(uuid,date,int,text)',
    'public.tagesbericht_werktag_nr(date)',
    'public.tagesbericht_ziel_json(uuid)',
    'public.tagesbericht_zielbezug_schreiben(date,jsonb)',
    'public.tagesbericht_ziele_an()',
    'public.tagesbericht_ziele_jauge(date,date)',
    'public.tagesbericht_ziele_konto()',
    'public.tagesbericht_ziele_lesen(date,date)',
    'public.tagesbericht_ziele_schreiben(jsonb)']) f;
-- 2. EXECUTE refusé à anon : attendu 0 ligne
select f from unnest(array[
    'public.tagesbericht_hindernis_arten()',
    'public.tagesbericht_hindernis_auszuege(text,text,date,date)',
    'public.tagesbericht_hindernis_ohne_text()',
    'public.tagesbericht_messpunkt_schreiben(uuid,date,int,text)',
    'public.tagesbericht_werktag_nr(date)',
    'public.tagesbericht_ziel_json(uuid)',
    'public.tagesbericht_zielbezug_schreiben(date,jsonb)',
    'public.tagesbericht_ziele_an()',
    'public.tagesbericht_ziele_jauge(date,date)',
    'public.tagesbericht_ziele_konto()',
    'public.tagesbericht_ziele_lesen(date,date)',
    'public.tagesbericht_ziele_schreiben(jsonb)']) f
 where to_regprocedure(f) is not null and has_function_privilege('anon', to_regprocedure(f), 'execute');
-- 3. tables neuves : RLS on, 0 policy, aucun droit anon/authenticated : attendu rls = t, pol = 0, anon = f, auth = f
select c.relname, c.relrowsecurity as rls, (select count(*) from pg_policy p where p.polrelid = c.oid) as pol,
       has_table_privilege('anon', c.oid, 'select') as anon, has_table_privilege('authenticated', c.oid, 'select') as auth
  from pg_class c where c.oid in (select to_regclass(x) from unnest(array['public.tagesbericht_ziele', 'public.tagesbericht_ziel_schritte', 'public.tagesbericht_ziel_messpunkte']) x);
-- 4. aucun 40001 dans le module : attendu 0 ligne
select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public' and p.proname like 'tagesbericht%' and p.prosrc like '%40001%';
-- 5. la clé reste absente (null) : attendu null
select (select c.value ->> 'tagesbericht:ziele' from public.app_config c where c.key = 'read_from') as cle;
rollback;
```
- **(e) Clé** : `tagesbericht:ziele` — absente à la pose (ETAT-CIBLE null). Allumage : Relecture TB.2 r2 (2eti) : SOUS RÉSERVE — le seuil de 2 auteurs doit valoir PAR CASE fonction × Art (et non par fonction) ; corrigé par TB.2 dans 240000 (gh32, md5 neuf à reporter), obligatoire avant ziele « an » ; réserves yzlb (Hindernis compté après effacement/Schwärzen) levée À CONFIRMER ; E dans Auskunft/purge → APRÈS 310000 A+3 ; §87 BetrVG : sans Betriebsrat (Q1), agrégats par fonction seulement.
- **(f) Retour** : d'abord la clé, `update public.app_config set value = value || '{"tagesbericht:ziele":"aus"}'::jsonb where key = 'read_from';` — puis, seulement si nécessaire, `supabase/rollback/20261125240000_tagesbericht_ziele_inverse.sql` (jamais joué d'office ; les tables et données restent). Jamais de DELETE.

## 260000 · G1 · Auftrag
- **(a) Dépendances** : Aucune garde lue dans le fichier. D1 recommandée avant (porteur du jour) — À CONFIRMER à l'intégration.
- **(b) Fichiers** : `supabase/migrations/20261125260000_tagesbericht_auftrag.sql` **a4f121f720f9** · `supabase/rollback/20261125260000_tagesbericht_auftrag_inverse.sql` **9ee522feed9d** — source : ersatz/tb-g1-auftrag-r1 @9decd87738.
- **(c) Objets** (manifest-abweichungen › ausstehend 20261125260000 de la branche, 71 ids : constraint 13, funktion 11, index 6, koerper 11, recht 9, spalte 18, tabelle 3) : tables tagesbericht_auftraege, tagesbericht_auftrag_empfang, tagesbericht_funktion_abteilungen ; fonctions neuves 11 ; corps remplacés —.
- **(d) Sonde en lecture seule** (staging puis prod, après la pose) :
```sql
begin transaction read only;
-- 1. fonctions présentes : attendu « da = true » partout
select f, to_regprocedure(f) is not null as da from unnest(array[
    'public.tagesbericht_auftraege_lesen(date)',
    'public.tagesbericht_auftrag_abteilung_setzen(text,text)',
    'public.tagesbericht_auftrag_an()',
    'public.tagesbericht_auftrag_anlegen(text,text,timestamptz)',
    'public.tagesbericht_auftrag_auskunft()',
    'public.tagesbericht_auftrag_json(text,text,uuid)',
    'public.tagesbericht_auftrag_konto()',
    'public.tagesbericht_auftrag_quittung_stunden()',
    'public.tagesbericht_auftrag_sicht(uuid,date)',
    'public.tagesbericht_auftrag_traeger(uuid,date)',
    'public.tagesbericht_auftrag_uebernehmen(text)']) f;
-- 2. EXECUTE refusé à anon : attendu 0 ligne
select f from unnest(array[
    'public.tagesbericht_auftraege_lesen(date)',
    'public.tagesbericht_auftrag_abteilung_setzen(text,text)',
    'public.tagesbericht_auftrag_an()',
    'public.tagesbericht_auftrag_anlegen(text,text,timestamptz)',
    'public.tagesbericht_auftrag_auskunft()',
    'public.tagesbericht_auftrag_json(text,text,uuid)',
    'public.tagesbericht_auftrag_konto()',
    'public.tagesbericht_auftrag_quittung_stunden()',
    'public.tagesbericht_auftrag_sicht(uuid,date)',
    'public.tagesbericht_auftrag_traeger(uuid,date)',
    'public.tagesbericht_auftrag_uebernehmen(text)']) f
 where to_regprocedure(f) is not null and has_function_privilege('anon', to_regprocedure(f), 'execute');
-- 3. tables neuves : RLS on, 0 policy, aucun droit anon/authenticated : attendu rls = t, pol = 0, anon = f, auth = f
select c.relname, c.relrowsecurity as rls, (select count(*) from pg_policy p where p.polrelid = c.oid) as pol,
       has_table_privilege('anon', c.oid, 'select') as anon, has_table_privilege('authenticated', c.oid, 'select') as auth
  from pg_class c where c.oid in (select to_regclass(x) from unnest(array['public.tagesbericht_funktion_abteilungen', 'public.tagesbericht_auftraege', 'public.tagesbericht_auftrag_empfang']) x);
-- 4. aucun 40001 dans le module : attendu 0 ligne
select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public' and p.proname like 'tagesbericht%' and p.prosrc like '%40001%';
-- 5. la clé reste absente (null) : attendu null
select (select c.value ->> 'tagesbericht:auftrag' from public.app_config c where c.key = 'read_from') as cle;
rollback;
```
- **(e) Clé** : `tagesbericht:auftrag` — absente à la pose (ETAT-CIBLE null). Allumage : k97p OUI SOUS RÉSERVE (t7dc) : audit ⑨ ; stub serveur tagesbericht_auftrag_traeger face à D1 — à trancher par M8.tb2 ; délai de quittance de 4 h d'horloge à confirmer ; banc visuel ; section styles §26.
- **(f) Retour** : d'abord la clé, `update public.app_config set value = value || '{"tagesbericht:auftrag":"aus"}'::jsonb where key = 'read_from';` — puis, seulement si nécessaire, `supabase/rollback/20261125260000_tagesbericht_auftrag_inverse.sql` (jamais joué d'office ; les tables et données restent). Jamais de DELETE.

## 270000 · G2 · Ablauf
- **(a) Dépendances** : Aucune garde lue dans le fichier. D1 recommandée avant — À CONFIRMER.
- **(b) Fichiers** : `supabase/migrations/20261125270000_tagesbericht_ablauf.sql` **95bcf108c7d0** · `supabase/rollback/20261125270000_tagesbericht_ablauf_inverse.sql` **1df99dab9cd2** — source : ersatz/tb-g2-ablauf-r1 @95b3df5915.
- **(c) Objets** (manifest-abweichungen › ausstehend 20261125270000 de la branche, 32 ids : constraint 5, funktion 7, index 1, koerper 7, recht 3, spalte 8, tabelle 1) : tables tagesbericht_ablaeufe ; fonctions neuves 7 ; corps remplacés —.
- **(d) Sonde en lecture seule** (staging puis prod, après la pose) :
```sql
begin transaction read only;
-- 1. fonctions présentes : attendu « da = true » partout
select f, to_regprocedure(f) is not null as da from unnest(array[
    'public.tagesbericht_ablaeufe_lesen()',
    'public.tagesbericht_ablauf_an()',
    'public.tagesbericht_ablauf_empfaenger(text,date)',
    'public.tagesbericht_ablauf_json(text)',
    'public.tagesbericht_ablauf_konto()',
    'public.tagesbericht_ablauf_schreiben(jsonb)',
    'public.tagesbericht_ablauf_traeger(text,date)']) f;
-- 2. EXECUTE refusé à anon : attendu 0 ligne
select f from unnest(array[
    'public.tagesbericht_ablaeufe_lesen()',
    'public.tagesbericht_ablauf_an()',
    'public.tagesbericht_ablauf_empfaenger(text,date)',
    'public.tagesbericht_ablauf_json(text)',
    'public.tagesbericht_ablauf_konto()',
    'public.tagesbericht_ablauf_schreiben(jsonb)',
    'public.tagesbericht_ablauf_traeger(text,date)']) f
 where to_regprocedure(f) is not null and has_function_privilege('anon', to_regprocedure(f), 'execute');
-- 3. tables neuves : RLS on, 0 policy, aucun droit anon/authenticated : attendu rls = t, pol = 0, anon = f, auth = f
select c.relname, c.relrowsecurity as rls, (select count(*) from pg_policy p where p.polrelid = c.oid) as pol,
       has_table_privilege('anon', c.oid, 'select') as anon, has_table_privilege('authenticated', c.oid, 'select') as auth
  from pg_class c where c.oid in (select to_regclass(x) from unnest(array['public.tagesbericht_ablaeufe']) x);
-- 4. aucun 40001 dans le module : attendu 0 ligne
select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public' and p.proname like 'tagesbericht%' and p.prosrc like '%40001%';
-- 5. la clé reste absente (null) : attendu null
select (select c.value ->> 'tagesbericht:ablauf' from public.app_config c where c.key = 'read_from') as cle;
rollback;
```
- **(e) Clé** : `tagesbericht:ablauf` — absente à la pose (ETAT-CIBLE null). Allumage : Verdict 78vy : S38 ×2 à corriger ; FUITE D'ABSENCE dans tagesbericht_ablauf_empfaenger (fenêtre J−7 à J+30) — À RÉGLER AVANT la clé ablauf ; stub tagesbericht_ablauf_traeger face à D1 (M8.tb2) ; banc visuel.
- **(f) Retour** : d'abord la clé, `update public.app_config set value = value || '{"tagesbericht:ablauf":"aus"}'::jsonb where key = 'read_from';` — puis, seulement si nécessaire, `supabase/rollback/20261125270000_tagesbericht_ablauf_inverse.sql` (jamais joué d'office ; les tables et données restent). Jamais de DELETE.

## 280000 · F2 · Vorschlag
- **(a) Dépendances** : Aucune garde. Appelle tagesbericht_themen_am (220000 avant).
- **(b) Fichiers** : `supabase/migrations/20261125280000_tagesbericht_vorschlag.sql` **9e0b099abc50** · `supabase/rollback/20261125280000_tagesbericht_vorschlag_inverse.sql` **ff16299d920f** — source : ersatz/tb-f2-vorschlag-r1 @b0069216fc.
- **(c) Objets** (manifest-abweichungen › ausstehend 20261125280000 de la branche, 17 ids : constraint 1, funktion 7, koerper 7, spalte 2) : tables — ; fonctions neuves 7 ; corps remplacés —. Colonnes ajoutées : tagesbericht_eintraege.herkunft, tagesbericht_personen.vorschlag_aus.
- **(d) Sonde en lecture seule** (staging puis prod, après la pose) :
```sql
begin transaction read only;
-- 1. fonctions présentes : attendu « da = true » partout
select f, to_regprocedure(f) is not null as da from unnest(array[
    'public.tagesbericht_herkunft_lesen(date)',
    'public.tagesbericht_herkunft_setzen(date,uuid,text,text)',
    'public.tagesbericht_vorschlag_abwahl(boolean)',
    'public.tagesbericht_vorschlag_an()',
    'public.tagesbericht_vorschlag_iso_tag(text)',
    'public.tagesbericht_vorschlag_konto()',
    'public.tagesbericht_vorschlag_lesen(date)']) f;
-- 2. EXECUTE refusé à anon : attendu 0 ligne
select f from unnest(array[
    'public.tagesbericht_herkunft_lesen(date)',
    'public.tagesbericht_herkunft_setzen(date,uuid,text,text)',
    'public.tagesbericht_vorschlag_abwahl(boolean)',
    'public.tagesbericht_vorschlag_an()',
    'public.tagesbericht_vorschlag_iso_tag(text)',
    'public.tagesbericht_vorschlag_konto()',
    'public.tagesbericht_vorschlag_lesen(date)']) f
 where to_regprocedure(f) is not null and has_function_privilege('anon', to_regprocedure(f), 'execute');
-- 4. aucun 40001 dans le module : attendu 0 ligne
select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public' and p.proname like 'tagesbericht%' and p.prosrc like '%40001%';
-- 5. la clé reste absente (null) : attendu null
select (select c.value ->> 'tagesbericht:vorschlag' from public.app_config c where c.key = 'read_from') as cle;
rollback;
```
- **(e) Clé** : `tagesbericht:vorschlag` — absente à la pose (ETAT-CIBLE null). Allumage : Paie tranchée par M3 (hegm) : codes ln_* NON, schicht_* OUI en nombre seul — OUI paie À CONFIRMER (contre-vérification M3-5 en cours, après 2k6o/5tj7) ; S38 VorschlagPanel ; DSFA (concept F) ; k97p r1 À CONFIRMER.
- **(f) Retour** : d'abord la clé, `update public.app_config set value = value || '{"tagesbericht:vorschlag":"aus"}'::jsonb where key = 'read_from';` — puis, seulement si nécessaire, `supabase/rollback/20261125280000_tagesbericht_vorschlag_inverse.sql` (jamais joué d'office ; les tables et données restent). Jamais de DELETE.

## 300000 · E4 · Zielgespräch
- **(a) Dépendances** : Aucune garde lue. Appelle des fonctions de 220000 (dialog_gf, dialog_glocke, dialog_glocke_weg) et 240000 (ziele, ziel_schritte, ziele_an, ziele_konto) : poser B et E avant.
- **(b) Fichiers** : `supabase/migrations/20261125300000_tagesbericht_zielgespraech.sql` **c84245982f93** · `supabase/rollback/20261125300000_tagesbericht_zielgespraech_inverse.sql` **bc4eee0206ee** — source : ersatz/tb-e4-zielgespraech-r1 @dc850d28f4.
- **(c) Objets** (manifest-abweichungen › ausstehend 20261125300000 de la branche, 66 ids : constraint 17, funktion 8, index 4, koerper 8, recht 6, spalte 21, tabelle 2) : tables tagesbericht_zielgespraech_ziele, tagesbericht_zielgespraeche ; fonctions neuves 8 ; corps remplacés —.
- **(d) Sonde en lecture seule** (staging puis prod, après la pose) :
```sql
begin transaction read only;
-- 1. fonctions présentes : attendu « da = true » partout
select f, to_regprocedure(f) is not null as da from unnest(array[
    'public.tagesbericht_zielgespraech_an()',
    'public.tagesbericht_zielgespraech_json(uuid,uuid)',
    'public.tagesbericht_zielgespraech_konto()',
    'public.tagesbericht_zielgespraech_lesen(uuid)',
    'public.tagesbericht_zielgespraech_protokoll_pruefen(uuid,jsonb)',
    'public.tagesbericht_zielgespraech_schreiben(jsonb)',
    'public.tagesbericht_zielgespraech_ziel_sichtbar(uuid,uuid)',
    'public.tagesbericht_zielgespraeche_uebersicht()']) f;
-- 2. EXECUTE refusé à anon : attendu 0 ligne
select f from unnest(array[
    'public.tagesbericht_zielgespraech_an()',
    'public.tagesbericht_zielgespraech_json(uuid,uuid)',
    'public.tagesbericht_zielgespraech_konto()',
    'public.tagesbericht_zielgespraech_lesen(uuid)',
    'public.tagesbericht_zielgespraech_protokoll_pruefen(uuid,jsonb)',
    'public.tagesbericht_zielgespraech_schreiben(jsonb)',
    'public.tagesbericht_zielgespraech_ziel_sichtbar(uuid,uuid)',
    'public.tagesbericht_zielgespraeche_uebersicht()']) f
 where to_regprocedure(f) is not null and has_function_privilege('anon', to_regprocedure(f), 'execute');
-- 3. tables neuves : RLS on, 0 policy, aucun droit anon/authenticated : attendu rls = t, pol = 0, anon = f, auth = f
select c.relname, c.relrowsecurity as rls, (select count(*) from pg_policy p where p.polrelid = c.oid) as pol,
       has_table_privilege('anon', c.oid, 'select') as anon, has_table_privilege('authenticated', c.oid, 'select') as auth
  from pg_class c where c.oid in (select to_regclass(x) from unnest(array['public.tagesbericht_zielgespraeche', 'public.tagesbericht_zielgespraech_ziele']) x);
-- 4. aucun 40001 dans le module : attendu 0 ligne
select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public' and p.proname like 'tagesbericht%' and p.prosrc like '%40001%';
-- 5. la clé reste absente (null) : attendu null
select (select c.value ->> 'tagesbericht:zielgespraech' from public.app_config c where c.key = 'read_from') as cle;
rollback;
```
- **(e) Clé** : `tagesbericht:zielgespraech` — absente à la pose (ETAT-CIBLE null). Allumage : Relecture k97p r1 à refaire (handoff) — À CONFIRMER ; §94 BetrVG sans Betriebsrat (Q1) ; mention Art. 13.
- **(f) Retour** : d'abord la clé, `update public.app_config set value = value || '{"tagesbericht:zielgespraech":"aus"}'::jsonb where key = 'read_from';` — puis, seulement si nécessaire, `supabase/rollback/20261125300000_tagesbericht_zielgespraech_inverse.sql` (jamais joué d'office ; les tables et données restent). Jamais de DELETE.

## 310000 · A+3 · DSGVO des étapes (Auskunft, Schwärzen, purge)
- **(a) Dépendances** : Garde ⓪ : tables de 200000, 220000, 240000 présentes, sinon P0001 sans rien poser ; to_regprocedure('public.tagesbericht_auskunft(integer)') et ('public.tagesbericht_aufbewahrung_purgen(date,boolean)'). Redéfinit tagesbericht_auskunft (corps 20261125100000 + sections) et tagesbericht_aufbewahrung_purgen (corps 20261125110000, liste fermée 12 tables).
- **(b) Fichiers** : `supabase/migrations/20261125310000_tagesbericht_dsgvo_etapes.sql` **b9758599b121** · `supabase/rollback/20261125310000_tagesbericht_dsgvo_etapes_inverse.sql` **af12f1e066c3** — source : claude/pensive-fermat-3zt4wa @2b088865ae (plage 1c7a4a286c..2c7b702064).
- **(c) Objets** (manifest-abweichungen › ausstehend 20261125310000 de la branche, 7 ids : funktion 2, koerper 4, spalte 1) : tables — ; fonctions neuves 2 ; corps remplacés tagesbericht_aufbewahrung_purgen, tagesbericht_auskunft. Colonnes ajoutées : tagesbericht_weitergaben.korrekturen.
- **(d) Sonde en lecture seule** (staging puis prod, après la pose) :
```sql
begin transaction read only;
-- 1. fonctions présentes : attendu « da = true » partout
select f, to_regprocedure(f) is not null as da from unnest(array[
    'public.tagesbericht_aufbewahrung_purgen(date,boolean)',
    'public.tagesbericht_auskunft(int)',
    'public.tagesbericht_stufen_schwaerzen(text,uuid,text,int)',
    'public.tagesbericht_stufen_version(text,uuid)']) f;
-- 2. EXECUTE refusé à anon : attendu 0 ligne
select f from unnest(array[
    'public.tagesbericht_aufbewahrung_purgen(date,boolean)',
    'public.tagesbericht_auskunft(int)',
    'public.tagesbericht_stufen_schwaerzen(text,uuid,text,int)',
    'public.tagesbericht_stufen_version(text,uuid)']) f
 where to_regprocedure(f) is not null and has_function_privilege('anon', to_regprocedure(f), 'execute');
-- 4. aucun 40001 dans le module : attendu 0 ligne
select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public' and p.proname like 'tagesbericht%' and p.prosrc like '%40001%';
rollback;
```
- **(e) Clé** : `(aucune clé neuve) — purge réelle : tagesbericht:aufbewahrung_loeschen ; Auskunft/Schwärzen : tagesbericht:datenschutz + la clé de chaque étape` — absente à la pose (ETAT-CIBLE null). Allumage : Relecture TB.2 r2 (2eti) : CONFORME après D1, avec un VOTE DELETE EXPLICITE requis pour la purge à 12 tables (exception nommée, à acter par M8) ; datenschutz : Art. 13 rempli par la GF (A+2b 330000, non commité) ; purge : à blanc d'abord, comptage AVANT/APRÈS relu par M8.ersatz-m3 ; k97p A+3 À CONFIRMER. La pose de 310000 conditionne l'allumage de vertretung, dialog et ziele.
- **(f) Retour** : clés concernées sur « aus » par UPDATE ||, puis, seulement si nécessaire, `supabase/rollback/20261125310000_tagesbericht_dsgvo_etapes_inverse.sql` (jamais joué d'office ; les tables et données restent). Jamais de DELETE.

## 320000 · D4 · Übergabe + cloches
- **(a) Dépendances** : Garde ⓪ : to_regprocedure('public.tagesbericht_traeger_am(text,date)') et table tagesbericht_fenster (D1) ; to_regprocedure('public.tagesbericht_stufen_schwaerzen(text,uuid,text,integer)') et ('public.tagesbericht_stufen_version(text,uuid)') (A+3) sinon « A+3 (20261125310000) doit être posée avant », rien posé ; notification_upsert appelée seulement si to_regprocedure la trouve. Appelle tagesbericht_vertretung_an/_konto (D1). Redéfinit tagesbericht_auskunft et tagesbericht_aufbewahrung_purgen depuis le corps EXACT d'A+3 (r1b) : bloquant ymjr R1 LEVÉ. **Ne JAMAIS intégrer m3/tb-d4-uebergabe-r1 @3f3826cd83** (un commit y porte un committer qui n'est pas M3).
- **(b) Fichiers** : `supabase/migrations/20261125320000_tagesbericht_uebergabe.sql` **54c673115e4d** · `supabase/rollback/20261125320000_tagesbericht_uebergabe_inverse.sql` **78b1afbe92f8** — source : m3/tb-d4-uebergabe-r1b @c4935c3b9b.
- **(c) Objets** (manifest-abweichungen › ausstehend 20261125320000 de la branche, 40 ids : constraint 7, funktion 7, index 3, koerper 9, recht 3, spalte 10, tabelle 1) : tables tagesbericht_uebergaben ; fonctions neuves 7 ; corps remplacés tagesbericht_aufbewahrung_purgen, tagesbericht_auskunft.
- **(d) Sonde en lecture seule** (staging puis prod, après la pose) :
```sql
begin transaction read only;
-- 1. fonctions présentes : attendu « da = true » partout
select f, to_regprocedure(f) is not null as da from unnest(array[
    'public.tagesbericht_aufbewahrung_purgen(date,boolean)',
    'public.tagesbericht_auskunft(int)',
    'public.tagesbericht_uebergabe_an()',
    'public.tagesbericht_uebergabe_glocken(boolean)',
    'public.tagesbericht_uebergabe_json(uuid)',
    'public.tagesbericht_uebergabe_konto()',
    'public.tagesbericht_uebergabe_lesen()',
    'public.tagesbericht_uebergabe_schreiben(jsonb,int)',
    'public.tagesbericht_uebergabe_tage(uuid,uuid)']) f;
-- 2. EXECUTE refusé à anon : attendu 0 ligne
select f from unnest(array[
    'public.tagesbericht_aufbewahrung_purgen(date,boolean)',
    'public.tagesbericht_auskunft(int)',
    'public.tagesbericht_uebergabe_an()',
    'public.tagesbericht_uebergabe_glocken(boolean)',
    'public.tagesbericht_uebergabe_json(uuid)',
    'public.tagesbericht_uebergabe_konto()',
    'public.tagesbericht_uebergabe_lesen()',
    'public.tagesbericht_uebergabe_schreiben(jsonb,int)',
    'public.tagesbericht_uebergabe_tage(uuid,uuid)']) f
 where to_regprocedure(f) is not null and has_function_privilege('anon', to_regprocedure(f), 'execute');
-- 3. tables neuves : RLS on, 0 policy, aucun droit anon/authenticated : attendu rls = t, pol = 0, anon = f, auth = f
select c.relname, c.relrowsecurity as rls, (select count(*) from pg_policy p where p.polrelid = c.oid) as pol,
       has_table_privilege('anon', c.oid, 'select') as anon, has_table_privilege('authenticated', c.oid, 'select') as auth
  from pg_class c where c.oid in (select to_regclass(x) from unnest(array['public.tagesbericht_uebergaben']) x);
-- 4. aucun 40001 dans le module : attendu 0 ligne
select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public' and p.proname like 'tagesbericht%' and p.prosrc like '%40001%';
-- 5. la clé reste absente (null) : attendu null
select (select c.value ->> 'tagesbericht:uebergabe' from public.app_config c where c.key = 'read_from') as cle;
rollback;
```
- **(e) Clé** : `tagesbericht:uebergabe` — absente à la pose (ETAT-CIBLE null). Allumage : k97p ymjr (OUI sous réserves R1/R2) À REVOTER sur r1b (R1 levée : corps d'A+3 ; R2 §22 → §28 à vérifier) ; R3 : liste fermée de la purge à 13 tables à acter par M8 ; cloches à blanc par défaut (envoi réel avec les 3 clés) ; la purge réelle reste sous tagesbericht:aufbewahrung_loeschen.
- **(f) Retour** : d'abord la clé, `update public.app_config set value = value || '{"tagesbericht:uebergabe":"aus"}'::jsonb where key = 'read_from';` — puis, seulement si nécessaire, `supabase/rollback/20261125320000_tagesbericht_uebergabe_inverse.sql` (jamais joué d'office ; les tables et données restent). Jamais de DELETE.

## Après chaque pose, et retour
- Sonde de la fiche (attendus en commentaire), puis `docs/schalter/sonde-etat-cible.sql` : `read_from` doit garder la clé de l'étape absente.
- Retour de plusieurs lots : TOUJOURS en ordre inverse de pose (320000 avant 310000 avant 240000 … avant 200000) — chaque inverse remet le corps de la migration précédente (table des croisements).
- Manifeste : retirer la ligne ausstehend de la version posée et réécrire le manifeste de prod (acte de M8).

droits : runbook en lecture (git show, md5sum), aucune pose (M8 seul pose)
