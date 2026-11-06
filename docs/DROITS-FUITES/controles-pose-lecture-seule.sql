-- =============================================================================
-- DROITS-FUITES · KIT DE POSE (06.11.2026) — CONTRÔLES APRÈS POSE, LECTURE SEULE, COMPTES SEULEMENT.
-- À jouer par le coordinateur : staging d'abord, puis prod (rôle lecture). N'écrit rien.
-- Ne rend que des booléens et des nombres : aucune clé de personne, aucun nom, aucune valeur.
-- Chaque ligne rend (controle, attendu, obtenu) ; un écart = arrêt de la pose (voir kit-de-pose.md §4).
-- Les contrôles 7 et 8 appellent des fonctions de 120500 : ne les jouer qu'APRÈS 120500.
-- =============================================================================

-- 1. Registre : les 7 versions du lot sont posées (attendu 7), 120100 avant 120500 par construction.
select '1 registre droits-fuites' as controle, 7 as attendu, count(*)::int as obtenu
  from supabase_migrations.schema_migrations
 where version in ('20261106120000','20261106120100','20261106120200','20261106120300','20261106120400','20261106120500','20261106120510');

-- 2. Fonctions et vues présentes (attendu : toutes vraies) ; l'ancienne fenêtre sans argument a disparu.
select '2 objet ' || n as controle, true as attendu, (to_regprocedure(n) is not null) as obtenu
  from unnest(array[
    'public.app_state_ma_ist_sicht(text,jsonb,text,text)',
    'public.app_state_eigene_ids()',
    'public.glocke_zurueckziehen(text[])',
    'public.dokumente_vor_ganzer_geste(text,bigint)',
    'public.med_detail_erlaubt()',
    'public.team_kollege(uuid)',
    'public.planbar_medizinisch(jsonb)',
    'public.planbar_medizinisch_fenster(date)',
    'public.med_maske()',
    'public.med_stueck_verdeckt(text,text,text,text,boolean)',
    'public.audit_med_verdeckt(jsonb)',
    'public.glocke_ist_stueck(text,text)',
    'public.glocke_med_verdeckt(text,text)',
    'public.verlauf_med_verdeckt(text,text,jsonb,text)',
    'public.notifv2_ohne_stueck()',
    'public.erinnerung_med_verdeckt(text,uuid)',
    'public.waechter_uhr_ma2_garde()']) n
union all
select '2 ancienne planbar_medizinisch_fenster() absente', true, to_regprocedure('public.planbar_medizinisch_fenster()') is null
union all
select '2 vue ' || v, true, to_regclass(v) is not null from unnest(array['public.ma_dokumente_meta','public.team_kontakte']) v;

-- 3. Trigger notifv2 (attendu 1).
select '3 trigger trg_13_notifv2_ohne_stueck' as controle, 1 as attendu, count(*)::int as obtenu
  from pg_trigger where tgname = 'trg_13_notifv2_ohne_stueck' and not tgisinternal;

-- 4. Policy event_log_select : sur le parent ET chaque partition, avec le masque à 4 arguments (attendu : égaux).
select '4 event_log_select masquées / toutes' as controle,
       count(*)::int as attendu,
       count(*) filter (where qual like '%verlauf_med_verdeckt(aktion, ref_text, payload, tabelle)%')::int as obtenu
  from pg_policies
 where schemaname = 'public' and policyname = 'event_log_select'
   and (tablename = 'event_log' or tablename like 'event_log\_%');

-- 5. Cloches : glocke_meldungen et glocke_zurueckziehen portent le masque des pièces (⑩, ⑨),
--    et glocke_meldungen porte ENCORE le m6 d'anrufen (140200) — vrai seulement après 140300.
select '5 glocke_meldungen masque des pièces' as controle, true as attendu,
       position('glocke_ist_stueck' in pg_get_functiondef('public.glocke_meldungen(text[])'::regprocedure)) > 0 as obtenu
union all
select '5 glocke_zurueckziehen masque des pièces', true,
       position('glocke_ist_stueck' in pg_get_functiondef('public.glocke_zurueckziehen(text[])'::regprocedure)) > 0
union all
select '5 glocke_meldungen m6 anrufen (après 140300)', true,
       position('anrufen_ma' in pg_get_functiondef('public.glocke_meldungen(text[])'::regprocedure)) > 0;

-- 6. Configuration : les 7 clés B1 ont leur part « ma » ; state:verwaltung : ligne entière au seul droit médical, part « dispo ».
select '6 eigen_spec part ma (7 clés)' as controle, 7 as attendu, count(*)::int as obtenu
  from public.app_state_eigen_spec
 where grundschluessel in ('state:ist','state:conf','state:conf2','state:verf','state:wa','state:qualis','state:durchfuehrung')
   and spec ? 'ma'
union all
select '6 verwaltung part dispo', 1, count(*)::int
  from public.app_state_eigen_spec where grundschluessel = 'state:verwaltung' and spec ? 'dispo'
union all
select '6 lesematrix verwaltung = droit médical', 1, count(*)::int
  from public.app_state_lesematrix where grundschluessel = 'state:verwaltung' and permission = 'dokumente.medizinisch.select';

-- 7. notifv2 : aucune cloche d'une pièce dans la valeur (attendu 0 ; mesuré en prod avant pose : 0).
--    Les demandes « dokument-angefordert » d'un type connu non médical restent permises par le trigger :
--    elles sont comptées à part (information, pas d'attendu).
with n as (
  select x.e
    from public.app_state a,
         lateral jsonb_array_elements(case when jsonb_typeof(a.value::jsonb) = 'array' then a.value::jsonb else '[]'::jsonb end) x(e)
   where (a.key = 'state:notifv2' or a.key like '%:state:notifv2')
     and position('dok' in a.value) > 0
     and jsonb_typeof(x.e) = 'object'
     and public.glocke_ist_stueck(x.e ->> 'typ', x.e ->> 'id')
)
select '7 notifv2 cloches d''une pièce (hors demandes)' as controle, 0 as attendu,
       count(*) filter (where coalesce(e ->> 'id', '') not like 'dokument-angefordert:%')::int as obtenu from n
union all
select '7 notifv2 demandes dokument-angefordert (info)', null, count(*) filter (where e ->> 'id' like 'dokument-angefordert:%')::int from n;

-- 8. MA actives sans maId : elles ne voient plus rien de leurs lignes (fail-closed). INFORMATION (pas d'écart) ; 0 après reliage
--    (mesuré avant pose : 1, à relier par le coordinateur).
--    Même critère que app_state_eigene_ids (120000) : ni mitarbeiter_uuid, ni mitarbeiter_id non vide.
select '8 MA actives sans maId (info ; 0 après reliage)' as controle, null::int as attendu, count(*)::int as obtenu
  from public.profiles p
 where coalesce(p.aktiv, true) and p.role::text = 'mitarbeiter'
   and p.mitarbeiter_uuid is null and nullif(btrim(coalesce(p.mitarbeiter_id, '')), '') is null;

-- 9. 120510 (Ma-2, mi-2) : le correctif de dokumente_ablauf_pruefen (texte EL unique, Ma-6), la garde de waechter_uhr, la policy
--    d'erinnerungen ; et audit_med_verdeckt (120500) qui juge « libre » par le KV (Ma-4).
select '9 dokumente_ablauf_pruefen porte le correctif Ma-2' as controle, true as attendu,
       position('DROITS-FUITES Ma-2' in coalesce((select p.prosrc from pg_proc p where p.oid = to_regprocedure('public.dokumente_ablauf_pruefen()')), '')) > 0 as obtenu
union all
select '9 dokumente_ablauf_pruefen texte EL unique, sans typ_frei (T4 Ma-6)', true,
       (select position('Ein Nachweis läuft in ' in p.prosrc) > 0 and position('typ_frei' in p.prosrc) = 0
          from pg_proc p where p.oid = to_regprocedure('public.dokumente_ablauf_pruefen()')) is true
union all
select '9 audit_med_verdeckt juge par le KV, pas par l''enum (T4 Ma-4)', true,
       (select position('split_part(m, ''|'', 6)' in p.prosrc) > 0 and position('t.kategorie' in p.prosrc) = 0
          from pg_proc p where p.oid = to_regprocedure('public.audit_med_verdeckt(jsonb)')) is true
union all
select '9 trigger trg_df_waechter_ma2_garde', true,
       exists (select 1 from pg_trigger where tgname = 'trg_df_waechter_ma2_garde' and not tgisinternal)
union all
select '9 erinnerungen_select masque les pièces', true,
       exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'erinnerungen' and policyname = 'erinnerungen_select'
                 and qual like '%erinnerung_med_verdeckt%')
union all
select '9 waechter_uhr allumée (info ; prod avant pose : non)', null::boolean, coalesce((select aktiv from public.waechter_uhr where id = 1), false)
union all
select '9 cloches dokument_ablauf déjà chez des EL (info ; posées avant 120510)', null, (select count(*) > 0 from public.notifications n
         join public.profiles p on p.id = n.empfaenger_id
        where n.typ = 'dokument_ablauf' and n.ref_tabelle = 'ma_dokumente' and p.rolle::text = 'einsatzleiter');

-- 10. (mi-K2) Les fonctions GREFFÉES par le lot (hors md5 : leur corps est celui de la base, motif remplacé) portent
--     leur greffe. Une fonction absente rend faux (coalesce), jamais une erreur.
select '10 greffe ' || g.sig || ' ⊃ ' || g.motif as controle, true as attendu,
       position(g.motif in coalesce(pg_get_functiondef(to_regprocedure(g.sig)), '')) > 0 as obtenu
  from (values
    ('public.verlauf_seite(text, timestamptz, timestamptz, text, timestamptz, bigint, integer)', 'verlauf_med_verdeckt'),
    ('public.verlauf_richtigstellungen(text, integer, text[])', 'verlauf_med_verdeckt'),
    ('public.verlauf_zu_refs(text[], integer)', 'verlauf_med_verdeckt'),
    ('public.event_log_partition_anlegen(date)', 'verlauf_med_verdeckt(aktion, ref_text, payload, tabelle)'),
    ('public.app_state_ma_projektion(text, text, jsonb)', 'app_state_ma_ist_sicht'),
    ('public.app_state_ma_projektion(text, text, jsonb)', 'verwaltung_dispo'),
    ('public.app_state_eigen_schreiben(text, text, bigint)', 'verwaltung_dispo')) as g(sig, motif);
