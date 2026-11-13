-- =============================================================================
-- M2.a2-sql (13.11.2026) — MINEURES de l'audit SQL (docs/AUDIT-1113/sql.md) sur les
-- REPRISES ponctuelles (service_role seul, appelées par aucun écran ni par le miroir) :
-- FAUTE-A2-sql-19..22 (R1-R4), -09, -10. Leur effet est historique : ce fichier ne
-- touche à AUCUNE donnée ; il rend un rejeu futur juste, ou le refuse en le disant.
--
-- Corps DÉRIVÉS des dernières définitions, changements marqués « R1..R4 / 09 / 10 » :
--  R1 reprise_lohn_buero_aus_kv (20261008100000 l.479) : « 12,50 » passait le filtre puis
--     faisait échouer le cast, et TOUTE la reprise s'annulait → la virgule devient un point.
--  R2 même fonction : un mois « geschlossen » sans photo était EXCLU (verlauf compris), contre
--     le commentaire « il entre OUVERT, et la ligne de reprise le dit » → il entre ouvert, et
--     une ligne « buero_monatsabschluss_ohne_foto_offen » donne leur nombre.
--  R3 reprise_durchfuehrung_aus_kv (l.278) : jointure par nom ; deux fiches au même nom →
--     deux propositions pour une clé, la reprise entière échouait → lien seulement si le nom
--     est unique ; le rejeu remet aussi mitarbeiter_id, schicht_id, kv_rest (autoévaluations).
--     Les autres blocs ne sont pas touchés (un lien posé à la main n'y est pas écrasé).
--  R4 reprise_material_aus_kv (l.36) : un mouvement d'article inconnu était perdu sans compte,
--     un type inconnu devenait « ausgabe » → type inconnu non inventé (absent : l'ancien
--     défaut), et le retour compte bewegungen_ohne_artikel / _typ_unbekannt / rueckgaben_ohne_artikel.
--  09 uebernahme_plan_woche (K14 20261011140000 l.401, greffée par g6 20261104030100 et
--     20261104030900) : upsert par position sans suppression, lignes en trop sans le dire →
--     le passage est REFUSÉ (P0001, nombre de lignes en trop), rien n'est effacé (jamais de
--     DELETE). GREFFE (pg_get_functiondef + motifs exacts), pas de recopie : voir plus bas.
--  10 uebernahme_verwaltung (20261111400100 l.503) : n_ub écrasé à chaque salarié → additionné ;
--     uebernahme_antraege (20260912210000 l.1580) : un rejeu comptait « ohne erkannten Mann »
--     → compté « schon_uebernommen ».
-- Signatures, volatilité, security definer, search_path et droits : inchangés (les revoke/grant
-- qui suivent chaque fonction sont recopiés de la source ; create or replace garde les autres).
-- Rejouable : create or replace.
-- ROLLBACK : rejouer les cinq fonctions recopiées depuis leurs fichiers source ; pour 09,
--   rejouer 20261011140000 puis les greffes 20261104030100 et 20261104030900.
-- =============================================================================

create or replace function public.reprise_lohn_buero_aus_kv(p_prefix text default '')
returns table (tabelle text, uebernommen bigint)
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare v jsonb; n bigint;
begin
  perform set_config('josan.intern', 'on', true);

  -- 11.1) state:lohn → lohn_abrechnungen
  select value into v from public.app_state where key = p_prefix || 'state:lohn';
  with q as (
    insert into public.lohn_abrechnungen
      (mitarbeiter_ref, mitarbeiter_id, name, monat, datei_ref, dateiname,
       freigegeben, hochgeladen_am, source_key)
    select e->>'maId', public.lohn_ma_uuid(e->>'maId'), e->>'name', e->>'monat',
           nullif(e->>'fileId', ''), e->>'fname',
           coalesce((e->>'freigegeben')::boolean, false),
           coalesce((e->>'ts')::timestamptz, now()),
           p_prefix || 'state:lohn|' || (e->>'id')
      from jsonb_array_elements(case when jsonb_typeof(v) = 'array' then v else '[]'::jsonb end) e
     where public.ist_monat(e->>'monat')
    on conflict (source_key) do nothing
    returning 1)
  select count(*) into n from q;
  tabelle := 'lohn_abrechnungen'; uebernommen := n; return next;

  -- 11.2) state:lohnabschluss → lohn_abrechnungsstand
  --       { "YYYY-MM": { <maId|nom>: "ts" | null } } ; null = décoché.
  select value into v from public.app_state where key = p_prefix || 'state:lohnabschluss';
  with q as (
    insert into public.lohn_abrechnungsstand
      (monat, mitarbeiter_ref, mitarbeiter_id, abgerechnet, abgerechnet_am, source_key)
    select m.key, r.key, public.lohn_ma_uuid(r.key),
           jsonb_typeof(r.value::jsonb) = 'string',
           case when jsonb_typeof(r.value::jsonb) = 'string' then (r.value::jsonb #>> '{}')::timestamptz end,
           p_prefix || 'state:lohnabschluss|' || m.key || '|' || r.key
      from jsonb_each(public.als_objekt(v)) m,
           lateral jsonb_each(case when jsonb_typeof(m.value::jsonb) = 'object' then m.value::jsonb else '{}'::jsonb end) r
     where public.ist_monat(m.key)
    on conflict (source_key) do nothing
    returning 1)
  select count(*) into n from q;
  tabelle := 'lohn_abrechnungsstand'; uebernommen := n; return next;

  -- 11.3) state:lohnkonfig → lohn_konfig (un réglage par ligne)
  select value into v from public.app_state where key = p_prefix || 'state:lohnkonfig';
  with q as (
    insert into public.lohn_konfig (schluessel, wert, source_key)
    select k.key, k.value, p_prefix || 'state:lohnkonfig|' || k.key
      from jsonb_each(public.als_objekt(v)) k
     where k.key in ('ausfallBezahltZuschlaege', 'nurBestaetigt', 'rundung', 'zielStundenWoche')
    on conflict (source_key) do nothing
    returning 1)
  select count(*) into n from q;
  tabelle := 'lohn_konfig'; uebernommen := n; return next;

  -- 11.4) state:lohnsaetze → cinq tables de barème
  select value into v from public.app_state where key = p_prefix || 'state:lohnsaetze';

  --  a) loehne[maId].std                → grundlohn
  --  b) loehne[maId][<Funktion>]        → funktionssatz (taux fixe)
  --  c) loehne[maId].zusaetze[<code>]   → eigener_zusatz
  with q as (
    insert into public.lohn_stundensaetze (mitarbeiter_ref, mitarbeiter_id, art, funktion, satz, source_key)
    select * from (
      select ma.key, public.lohn_ma_uuid(ma.key), 'grundlohn'::public.lohn_satz_art, null::text,
             replace(ma.value::jsonb ->>'std', ',', '.')::numeric,   -- R1 : « 12,50 » passait le filtre puis cassait le cast
             p_prefix || 'state:lohnsaetze|loehne|' || ma.key || '|grundlohn'
        from jsonb_each(public.als_objekt(v->'loehne')) ma
       where (ma.value::jsonb ->>'std') ~ '^-?[0-9]+([.,][0-9]+)?$'
      union all
      select ma.key, public.lohn_ma_uuid(ma.key), 'funktionssatz', f.key,
             (f.value::jsonb #>> '{}')::numeric,
             p_prefix || 'state:lohnsaetze|loehne|' || ma.key || '|funktionssatz|' || f.key
        from jsonb_each(public.als_objekt(v->'loehne')) ma,
             lateral jsonb_each(case when jsonb_typeof(ma.value::jsonb) = 'object' then ma.value::jsonb else '{}'::jsonb end) f
       where f.key not in ('std', 'zusaetze')
         and (f.value::jsonb #>> '{}') ~ '^-?[0-9]+([.][0-9]+)?$'
      union all
      select ma.key, public.lohn_ma_uuid(ma.key), 'eigener_zusatz', z.key,
             (z.value::jsonb #>> '{}')::numeric,
             p_prefix || 'state:lohnsaetze|loehne|' || ma.key || '|eigener_zusatz|' || z.key
        from jsonb_each(public.als_objekt(v->'loehne')) ma,
             lateral jsonb_each(case when jsonb_typeof(ma.value::jsonb ->'zusaetze') = 'object'
                                     then ma.value::jsonb ->'zusaetze' else '{}'::jsonb end) z
       where (z.value::jsonb #>> '{}') ~ '^-?[0-9]+([.][0-9]+)?$'
    ) s
    on conflict (source_key) do nothing
    returning 1)
  select count(*) into n from q;
  tabelle := 'lohn_stundensaetze'; uebernommen := n; return next;

  with q as (
    insert into public.lohn_funktionszusaetze (funktion, zusatz, source_key)
    select f.key, (f.value::jsonb #>> '{}')::numeric,
           p_prefix || 'state:lohnsaetze|funktionsZusaetze|' || f.key
      from jsonb_each(public.als_objekt(v->'funktionsZusaetze')) f
     where (f.value::jsonb #>> '{}') ~ '^-?[0-9]+([.][0-9]+)?$'
    on conflict (source_key) do nothing
    returning 1)
  select count(*) into n from q;
  tabelle := 'lohn_funktionszusaetze'; uebernommen := n; return next;

  with q as (
    insert into public.lohn_zuschlagsregeln
      (regel_ref, name, proz, typ, von, bis, tage, aktiv, lohnart, gueltig_ab, source_key)
    select r->>'id', coalesce(r->>'name', r->>'id'),
           coalesce(nullif(r->>'proz', '')::numeric, 0),
           coalesce(nullif(r->>'typ', ''), 'tag'),
           nullif(r->>'von', '')::time, nullif(r->>'bis', '')::time,
           coalesce((select array_agg((t #>> '{}')::int)
                       from jsonb_array_elements(public.als_array(r->'tage')) t), '{}'),
           coalesce((r->>'aktiv')::boolean, true),
           nullif(r->>'lohnart', '')::int,
           case when (r->>'gueltigAb') ~ '^\d{4}-\d{2}-\d{2}$' then (r->>'gueltigAb')::date end,
           p_prefix || 'state:lohnsaetze|zuschlaege|regeln|' || (r->>'id')
             || coalesce('|' || nullif(r->>'gueltigAb', ''), '')
      from jsonb_array_elements(public.als_array(v->'zuschlaege'->'regeln')) r
     where nullif(r->>'id', '') is not null
    on conflict (source_key) do nothing
    returning 1)
  select count(*) into n from q;
  tabelle := 'lohn_zuschlagsregeln'; uebernommen := n; return next;

  with q as (
    insert into public.lohn_feiertage (datum, source_key)
    select (d #>> '{}')::date, p_prefix || 'state:lohnsaetze|zuschlaege|feiertage|' || (d #>> '{}')
      from jsonb_array_elements(public.als_array(v->'zuschlaege'->'feiertage')) d
     where (d #>> '{}') ~ '^\d{4}-\d{2}-\d{2}$'
    on conflict (datum) do nothing
    returning 1)
  select count(*) into n from q;
  tabelle := 'lohn_feiertage'; uebernommen := n; return next;

  with q as (
    insert into public.lohn_vma_regeln (gueltig_ab, modus, satz, schwelle, lohnart, source_key)
    select case when (v->'vma'->>'gueltigAb') ~ '^\d{4}-\d{2}-\d{2}$'
                then (v->'vma'->>'gueltigAb')::date else date '1970-01-01' end,
           case when v->'vma'->>'modus' = 'auszahlung' then 'auszahlung' else 'hinweis' end::public.vma_modus,
           coalesce(nullif(v->'vma'->>'satz', '')::numeric, 14),
           coalesce(nullif(coalesce(v->'vma'->>'schwelle', v->'vma'->>'abStunden'), '')::numeric, 8),
           nullif(v->'vma'->>'lohnart', '')::int,
           p_prefix || 'state:lohnsaetze|vma|'
             || coalesce(nullif(v->'vma'->>'gueltigAb', ''), '1970-01-01')
     where jsonb_typeof(v->'vma') = 'object'
    on conflict (source_key) do nothing
    returning 1)
  select count(*) into n from q;
  tabelle := 'lohn_vma_regeln'; uebernommen := n; return next;

  -- 11.5) state:lohnfreigabe → lohn_freigaben ; clef « monat|maId »
  select value into v from public.app_state where key = p_prefix || 'state:lohnfreigabe';
  with q as (
    insert into public.lohn_freigaben
      (monat, mitarbeiter_ref, mitarbeiter_id, name, status, freigegeben_von, freigabe_ts,
       zurueck_von, zurueck_ts, zurueck_grund, source_key)
    select f.value::jsonb ->>'monat', f.value::jsonb ->>'mitarbeiterId', public.lohn_ma_uuid(f.value::jsonb ->>'mitarbeiterId'),
           f.value::jsonb ->>'name',
           case when f.value::jsonb ->>'status' = 'freigegeben' then 'freigegeben'
                else 'zurückgenommen' end::public.lohn_freigabe_status,
           f.value::jsonb ->>'freigegebenVon', nullif(f.value::jsonb ->>'freigabeTs', '')::timestamptz,
           f.value::jsonb ->>'freigabeZurueckVon', nullif(f.value::jsonb ->>'freigabeZurueckTs', '')::timestamptz,
           -- Une reprise ancienne sans motif ne peut pas entrer sans mentir :
           -- on inscrit qu'il manque, on n'en invente pas un.
           case when f.value::jsonb ->>'status' <> 'freigegeben'
                then coalesce(nullif(btrim(f.value::jsonb ->>'freigabeZurueckGrund'), ''),
                              'Grund nicht erfasst (Übernahme aus state:lohnfreigabe)') end,
           p_prefix || 'state:lohnfreigabe|' || f.key
      from jsonb_each(public.als_objekt(v)) f
     where public.ist_monat(f.value::jsonb ->>'monat')
       and nullif(f.value::jsonb ->>'mitarbeiterId', '') is not null
    on conflict (source_key) do nothing
    returning 1)
  select count(*) into n from q;
  tabelle := 'lohn_freigaben'; uebernommen := n; return next;

  -- 11.6) state:lohnklaerung → lohn_klaerungsfaelle
  select value into v from public.app_state where key = p_prefix || 'state:lohnklaerung';
  with q as (
    insert into public.lohn_klaerungsfaelle
      (nummer, monat, name, schicht_ref, grund, frist, status, frage, frage_ts,
       antwort, antwort_von, antwort_ts, entscheidung, geklaert_von, geklaert_ts,
       freigegeben_von, freigabe_ts, verworfen, verworfen_von, verworfen_ts,
       verworfen_grund, angelegt_von, created_at, source_key)
    select nullif(e->>'nummer', '')::int,
           nullif(e->>'monat', ''), e->>'name', nullif(e->>'schicht', ''), e->>'grund',
           case when (e->>'frist') ~ '^\d{4}-\d{2}-\d{2}$' then (e->>'frist')::date end,
           coalesce(nullif(e->>'status', ''), 'Klärung erforderlich')::public.lohn_klaerung_status,
           e->>'frage', nullif(e->>'frageTs', '')::timestamptz,
           e->>'antwort', e->>'antwortVon', nullif(e->>'antwortTs', '')::timestamptz,
           e->>'entscheidung', e->>'geklaertVon', nullif(e->>'geklaertTs', '')::timestamptz,
           e->>'freigegebenVon', nullif(e->>'freigabeTs', '')::timestamptz,
           coalesce((e->>'verworfen')::boolean, false),
           e->>'verworfenVon', nullif(e->>'verworfenTs', '')::timestamptz,
           case when coalesce((e->>'verworfen')::boolean, false)
                then coalesce(nullif(btrim(e->>'verworfenGrund'), ''),
                              'Grund nicht erfasst (Übernahme aus state:lohnklaerung)') end,
           e->>'von', coalesce(nullif(e->>'createdAt', '')::timestamptz, now()),
           p_prefix || 'state:lohnklaerung|' || (e->>'id')
      from jsonb_array_elements(case when jsonb_typeof(v) = 'array' then v else '[]'::jsonb end) e
     where nullif(e->>'name', '') is not null and nullif(e->>'grund', '') is not null
    on conflict (source_key) do nothing
    returning 1)
  select count(*) into n from q;
  tabelle := 'lohn_klaerungsfaelle'; uebernommen := n; return next;

  -- 11.7) state:lohnexporte.items → lohn_exporte
  select value into v from public.app_state where key = p_prefix || 'state:lohnexporte';
  with q as (
    insert into public.lohn_exporte
      (schluessel, kanal, monat, typ, art, modul, dateiname, mitarbeiter_ref, mitarbeiter_id,
       personen, ohne_freigabe, umfang, herkunft, pruefsumme, summe_quelle, status,
       akteur, rolle, abgelegt_am, ersetzt_am, source_key)
    select coalesce(nullif(e->>'schluessel', ''),
                    concat_ws('|', e->>'monat', e->>'typ', e->>'mitarbeiter')),
           case when e->>'kanal' = 'buero' then 'buero' else 'baustelle' end::public.lohn_export_kanal,
           nullif(e->>'monat', ''), e->>'typ', e->>'art', e->>'modul',
           coalesce(nullif(e->>'datei', ''),
                    concat_ws(' ', coalesce(nullif(e->>'typ', ''), 'Datei'), e->>'monat', e->>'mitarbeiter')),
           nullif(e->>'mitarbeiter', ''), public.lohn_ma_uuid(e->>'mitarbeiter'),
           nullif(e->>'personen', '')::int, nullif(e->>'ohneFreigabe', '')::int,
           nullif(e->>'umfang', ''), coalesce(nullif(e->>'herkunft', ''), 'Lohn-Export'),
           e->>'pruefsumme', e->>'summeQuelle',
           case when e->>'status' = 'archiviert' then 'archiviert' else 'aktuell' end::public.lohn_export_stand,
           e->>'akteur', e->>'rolle',
           coalesce(nullif(e->>'ts', '')::timestamptz, now()),
           nullif(e->>'ersetztAm', '')::timestamptz,
           p_prefix || 'state:lohnexporte|' || (e->>'id')
      from jsonb_array_elements(
             case when jsonb_typeof(v->'items') = 'array' then v->'items' else '[]'::jsonb end) e
     where nullif(e->>'typ', '') is not null
       and (e->>'typ') in ('DATEV','CSV','PDF','Excel','Nachweis','Verlauf')
    on conflict (source_key) do nothing
    returning 1)
  select count(*) into n from q;
  tabelle := 'lohn_exporte'; uebernommen := n; return next;
  -- Le chaînage remplaçant → remplacé se repose une fois les lignes en place.
  update public.lohn_exporte a
     set ersetzt_durch = b.id
    from public.lohn_exporte b, public.app_state s,
         lateral jsonb_array_elements(
           case when jsonb_typeof(s.value::jsonb ->'items') = 'array' then s.value::jsonb ->'items' else '[]'::jsonb end) e
   where s.key = p_prefix || 'state:lohnexporte'
     and a.source_key = p_prefix || 'state:lohnexporte|' || (e->>'id')
     and b.source_key = p_prefix || 'state:lohnexporte|' || (e->>'ersetztDurch')
     and a.ersetzt_durch is null;

  -- 11.8) state:nachweis → lohn_nachweis_azk ; clef « maId|monat »
  select value into v from public.app_state where key = p_prefix || 'state:nachweis';
  with q as (
    insert into public.lohn_nachweis_azk
      (monat, mitarbeiter_ref, mitarbeiter_id, azk_vormonat, autor, erfasst_am, grund, source_key)
    select split_part(k.key, '|', 2), split_part(k.key, '|', 1),
           public.lohn_ma_uuid(split_part(k.key, '|', 1)),
           nullif(k.value::jsonb ->>'azkVormonat', '')::numeric,
           k.value::jsonb ->>'autor',
           coalesce(nullif(k.value::jsonb ->>'datum', '')::timestamptz, now()),
           k.value::jsonb ->>'grund',
           p_prefix || 'state:nachweis|' || k.key
      from jsonb_each(public.als_objekt(v)) k
     where public.ist_monat(split_part(k.key, '|', 2))
       and nullif(split_part(k.key, '|', 1), '') is not null
    on conflict (source_key) do nothing
    returning 1)
  select count(*) into n from q;
  tabelle := 'lohn_nachweis_azk'; uebernommen := n; return next;

  -- 11.9) state:bueroabschluss → buero_monatsabschluss (+ son verlauf)
  --       AVANT buero_zeiten : le verrou du §6 doit connaître les mois clos.
  select value into v from public.app_state where key = p_prefix || 'state:bueroabschluss';
  with q as (
    insert into public.buero_monatsabschluss (monat, status, schnappschuss, von, ts, source_key)
    select m.key,
           -- R2 : un mois « geschlossen » SANS photo entre OUVERT (au lieu d'être perdu, verlauf compris)
           case when coalesce(m.value::jsonb ->>'status', 'offen') = 'offen'
                  or nullif(m.value::jsonb ->'schnappschuss', 'null'::jsonb) is null then 'offen'
                else 'geschlossen' end::public.monatsstand,
           m.value::jsonb ->'schnappschuss', m.value::jsonb ->>'von',
           coalesce(nullif(m.value::jsonb ->>'ts', '')::timestamptz, now()),
           p_prefix || 'state:bueroabschluss|' || m.key
      from jsonb_each(public.als_objekt(v)) m
     where public.ist_monat(m.key)
       -- Un mois dit « geschlossen » SANS photo ne peut pas entrer clos : la
       -- contrainte le refuserait. Il entre OUVERT, et la ligne de reprise le
       -- dit. On ne fabrique pas une photo qui n'a pas été prise.
    on conflict (source_key) do nothing
    returning 1)
  select count(*) into n from q;
  tabelle := 'buero_monatsabschluss'; uebernommen := n; return next;
  -- R2 : « la ligne de reprise le dit » — combien de mois clos au KV sont entrés OUVERTS faute de photo.
  select count(*) into n from jsonb_each(public.als_objekt(v)) m
   where public.ist_monat(m.key) and coalesce(m.value::jsonb ->>'status', 'offen') <> 'offen'
     and nullif(m.value::jsonb ->'schnappschuss', 'null'::jsonb) is null;
  tabelle := 'buero_monatsabschluss_ohne_foto_offen'; uebernommen := n; return next;

  with q as (
    insert into public.buero_abschluss_verlauf (monat, aktion, akteur, ts, source_key)
    select m.key,
           case when h.value::jsonb ->>'aktion' = 'geschlossen' then 'geschlossen'
                else 'wieder_geoeffnet' end,
           h.value::jsonb ->>'akteur',
           coalesce(nullif(h.value::jsonb ->>'ts', '')::timestamptz, now()),
           p_prefix || 'state:bueroabschluss|' || m.key || '|verlauf|' || h.ordinality
      from jsonb_each(public.als_objekt(v)) m,
           lateral jsonb_array_elements(
             case when jsonb_typeof(m.value::jsonb ->'verlauf') = 'array'
                  then m.value::jsonb ->'verlauf' else '[]'::jsonb end) with ordinality h(value, ordinality)
     where exists (select 1 from public.buero_monatsabschluss b where b.monat = m.key)
    on conflict (source_key) do nothing
    returning 1)
  select count(*) into n from q;
  tabelle := 'buero_abschluss_verlauf'; uebernommen := n; return next;

  -- 11.10) state:buerokonfig → buero_konditionen
  --        Le KV ne porte AUCUNE date d'effet : la condition reprise vaut
  --        « depuis toujours » (1970-01) pour ne rien antidater ni écraser.
  select value into v from public.app_state where key = p_prefix || 'state:buerokonfig';
  with q as (
    insert into public.buero_konditionen
      (mitarbeiter_ref, mitarbeiter_id, gueltig_ab, modus, fixgehalt,
       stunden_tag, stunden_woche, stunden_monat, notiz, gesetzt_von, gesetzt_ts, source_key)
    select k.key, public.lohn_ma_uuid(k.key), '1970-01',
           case when k.value::jsonb ->>'modus' = 'fix' then 'fix' else 'stunden' end::public.buero_lohn_modus,
           nullif(k.value::jsonb ->>'fixgehalt', '')::numeric,
           nullif(k.value::jsonb ->>'stundenTag', '')::numeric,
           nullif(k.value::jsonb ->>'stundenWoche', '')::numeric,
           nullif(k.value::jsonb ->>'stundenMonat', '')::numeric,
           k.value::jsonb ->>'notiz', k.value::jsonb ->>'von',
           coalesce(nullif(k.value::jsonb ->>'ts', '')::timestamptz, now()),
           p_prefix || 'state:buerokonfig|' || k.key
      from jsonb_each(public.als_objekt(v)) k
     where jsonb_typeof(k.value::jsonb) = 'object'
       and (k.value::jsonb ->>'modus' <> 'fix' or nullif(k.value::jsonb ->>'fixgehalt', '') is not null)
    on conflict (source_key) do nothing
    returning 1)
  select count(*) into n from q;
  tabelle := 'buero_konditionen'; uebernommen := n; return next;

  -- 11.11) state:buero → buero_zeiten (corbeille comprise)
  select value into v from public.app_state where key = p_prefix || 'state:buero';
  with q as (
    insert into public.buero_zeiten
      (mitarbeiter_ref, mitarbeiter_id, datum, von, bis, stunden, notiz, akteur, erfasst_am,
       geprueft, geprueft_von, geprueft_ts,
       geprueft_zurueck_von, geprueft_zurueck_ts, geprueft_zurueck_grund,
       geloescht, geloescht_von, geloescht_am, loesch_grund, source_key)
    select e->>'maId', public.lohn_ma_uuid(e->>'maId'), (e->>'datum')::date,
           nullif(e->>'von', '')::time, nullif(e->>'bis', '')::time,
           (e->>'stunden')::numeric, e->>'notiz', e->>'akteur',
           coalesce(nullif(e->>'ts', '')::timestamptz, now()),
           (e->'geprueft') is not null and jsonb_typeof(e->'geprueft') = 'object',
           e->'geprueft'->>'von', nullif(e->'geprueft'->>'ts', '')::timestamptz,
           e->'gepruefetZurueck'->>'von', nullif(e->'gepruefetZurueck'->>'ts', '')::timestamptz,
           case when jsonb_typeof(e->'gepruefetZurueck') = 'object'
                then coalesce(nullif(btrim(e->'gepruefetZurueck'->>'grund'), ''),
                              'Grund nicht erfasst (Übernahme aus state:buero)') end,
           coalesce((e->>'geloescht')::boolean, false),
           e->>'geloeschtVon', nullif(e->>'deletedAt', '')::timestamptz,
           case when coalesce((e->>'geloescht')::boolean, false)
                then coalesce(nullif(btrim(e->>'loeschGrund'), ''),
                              'Grund nicht erfasst (Übernahme aus state:buero)') end,
           p_prefix || 'state:buero|' || (e->>'id')
      from jsonb_array_elements(case when jsonb_typeof(v) = 'array' then v else '[]'::jsonb end) e
     where (e->>'datum') ~ '^\d{4}-\d{2}-\d{2}$'
       and (e->>'stunden') ~ '^[0-9]+([.][0-9]+)?$' and (e->>'stunden')::numeric > 0
    on conflict (source_key) do nothing
    returning 1)
  select count(*) into n from q;
  tabelle := 'buero_zeiten'; uebernommen := n; return next;

  perform set_config('josan.intern', '', true);
  return;
end $$;
revoke all on function public.reprise_lohn_buero_aus_kv(text) from public, anon, authenticated;

create or replace function public.reprise_durchfuehrung_aus_kv()
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v jsonb;
  n_df int := 0; n_ek int := 0; n_ist int := 0; n_anw int := 0; n_sm int := 0;
  n_unlesbar int := 0;
begin
  -- 1) state:durchfuehrung
  select value::jsonb into v from public.app_state where key = 'state:durchfuehrung';
  if v is not null then
    insert into public.durchfuehrung_befunde as d
      (woche_tag, block_idx, tag_idx, pos_idx, ma_schluessel, ma_name, ma_id,
       mitarbeiter_id, status, grund_id, notiz, akteur, festgestellt_am,
       zugeordnet_von, zugeordnet_am, schicht_id, kv_rest)
    select x.woche, x.bl, x.tg, x.po, x.maschl,
           coalesce(nullif(x.eintrag->>'maName', ''), x.maschl),
           nullif(x.eintrag->>'maId', ''), ma.id,
           (x.eintrag->>'st')::public.durchfuehrung_befund,
           nullif(btrim(coalesce(x.eintrag->>'grundId', '')), ''),
           nullif(x.eintrag->>'notiz', ''),
           coalesce(nullif(x.eintrag->>'akteur', ''), 'Einsatzplanung'),
           coalesce(nullif(x.eintrag->>'ts', '')::timestamptz, now()),
           nullif(x.eintrag->>'zugeordnetVon', ''),
           nullif(x.eintrag->>'zugeordnetAm', '')::timestamptz,
           s.id,
           x.eintrag - array['st','ts','akteur','grundId','notiz','maId','maName',
                            'zugeordnetVon','zugeordnetAm']
    from (
      select substring(aussen.key from '^(.*)_[^_]*$')                    as woche,
             substring(aussen.key from '_([^_]*)$')                       as maschl,
             (regexp_match(innen.key, '^b(\d+):t(\d+):p(\d+)$'))[1]::int  as bl,
             (regexp_match(innen.key, '^b(\d+):t(\d+):p(\d+)$'))[2]::int  as tg,
             (regexp_match(innen.key, '^b(\d+):t(\d+):p(\d+)$'))[3]::int  as po,
             innen.value                                                  as eintrag
      from jsonb_each(v) aussen
      cross join lateral jsonb_each(public.als_objekt(aussen.value::jsonb ->'schichten')) innen
      where innen.key ~ '^b\d+:t\d+:p\d+$'
        and innen.value::jsonb ->>'st' in ('durchgefuehrt', 'nicht_durchgefuehrt')
    ) x
    left join public.mitarbeiter ma on ma.source_key = 'ma:' || x.maschl and ma.deleted_at is null
    left join public.schichten  s  on s.source_key = 'plan:' || x.woche || ':b' || x.bl::text || ':t' || x.tg::text
    on conflict (woche_tag, block_idx, tag_idx, pos_idx, ma_schluessel) do update set
      status = excluded.status, grund_id = excluded.grund_id,
      notiz = excluded.notiz, akteur = excluded.akteur,
      festgestellt_am = excluded.festgestellt_am, updated_at = now();
    get diagnostics n_df = row_count;
  end if;

  -- 2) state:elkontrolle
  select value::jsonb into v from public.app_state where key = 'state:elkontrolle';
  if v is not null then
    insert into public.einsatz_kontrollen as e
      (woche_tag, block_idx, tag_idx, status, wer, bemerkung, entschieden_am,
       schicht_id, kv_rest)
    select x.woche, x.bl, x.tg,
           (x.eintrag->>'status')::public.kontroll_entscheidung,
           nullif(x.eintrag->>'wer', ''), nullif(x.eintrag->>'bemerkung', ''),
           coalesce(nullif(x.eintrag->>'ts', '')::timestamptz, now()),
           s.id,
           x.eintrag - array['status','wer','bemerkung','ts']
    from (
      select split_part(kv.key, '|', 1)        as woche,
             split_part(kv.key, '|', 2)::int   as bl,
             split_part(kv.key, '|', 3)::int   as tg,
             kv.value                          as eintrag
      from jsonb_each(v) kv
      where kv.key ~ '^[^|]+\|\d+\|\d+$'
        and kv.value::jsonb ->>'status' in ('bestaetigt', 'abgeschlossen')
    ) x
    left join public.schichten s
           on s.source_key = 'plan:' || x.woche || ':b' || x.bl::text || ':t' || x.tg::text
    on conflict (woche_tag, block_idx, tag_idx) do update set
      status = excluded.status, wer = excluded.wer,
      bemerkung = excluded.bemerkung, entschieden_am = excluded.entschieden_am,
      updated_at = now();
    get diagnostics n_ek = row_count;
  end if;

  -- 3) state:ist
  select value::jsonb into v from public.app_state where key = 'state:ist';
  if v is not null then
    insert into public.ist_zeiten as i
      (woche_tag, block_idx, tag_idx, pos_idx, von, bis, status, motiv,
       plan_minuten, gemeldet_am, schicht_id, kv_rest)
    select x.woche, x.bl, x.tg, x.po,
           nullif(x.eintrag->>'von', ''), nullif(x.eintrag->>'bis', ''),
           coalesce(nullif(x.eintrag->>'st', ''), 'offen')::public.ist_status,
           nullif(x.eintrag->>'motiv', ''),
           nullif(x.eintrag->>'plan', '')::int,
           coalesce(nullif(x.eintrag->>'ts', '')::timestamptz, now()),
           s.id,
           x.eintrag - array['von','bis','st','motiv','plan','ts']
    from (
      select (regexp_match(kv.key, '^(.*)_(\d+)_(\d+)_(\d+)$'))[1]      as woche,
             (regexp_match(kv.key, '^(.*)_(\d+)_(\d+)_(\d+)$'))[2]::int as bl,
             (regexp_match(kv.key, '^(.*)_(\d+)_(\d+)_(\d+)$'))[3]::int as tg,
             (regexp_match(kv.key, '^(.*)_(\d+)_(\d+)_(\d+)$'))[4]::int as po,
             kv.value                                                    as eintrag
      from jsonb_each(v) kv
      where kv.key ~ '^.*_\d+_\d+_\d+$'
        and jsonb_typeof(kv.value::jsonb) = 'object'
    ) x
    left join public.schichten s
           on s.source_key = 'plan:' || x.woche || ':b' || x.bl::text || ':t' || x.tg::text
    on conflict (woche_tag, block_idx, tag_idx, pos_idx) do update set
      von = excluded.von, bis = excluded.bis, status = excluded.status,
      motiv = excluded.motiv, plan_minuten = excluded.plan_minuten,
      gemeldet_am = excluded.gemeldet_am, updated_at = now();
    get diagnostics n_ist = row_count;
  end if;

  -- 4) state:anwesen — LE BLOB SE COUPE EN DEUX, selon le fait qu'il porte.
  select value::jsonb into v from public.app_state where key = 'state:anwesen';
  if v is not null then
    -- 4.a) le constat (SAKRA / Einsatzleitung)
    insert into public.anwesenheit_befunde as a
      (woche_tag, block_idx, tag_idx, pos_idx, status, grund, quelle, melder,
       gemeldet_am, schicht_id, kv_rest)
    select x.woche, x.bl, x.tg, x.po,
           x.st::public.anwesenheit_befund,
           nullif(x.eintrag->>'grund', ''),
           (case when x.eintrag->>'von' = 'sakra' then 'sakra' else 'einsatzleitung' end)::public.anwesenheit_quelle,
           nullif(x.eintrag->>'name', ''),
           coalesce(nullif(x.eintrag->>'ts', '')::timestamptz, now()),
           s.id,
           x.eintrag - array['st','ts','name','von','grund']
    from (
      select (regexp_match(kv.key, '^(.*)_(\d+)_(\d+)_(\d+)$'))[1]      as woche,
             (regexp_match(kv.key, '^(.*)_(\d+)_(\d+)_(\d+)$'))[2]::int as bl,
             (regexp_match(kv.key, '^(.*)_(\d+)_(\d+)_(\d+)$'))[3]::int as tg,
             (regexp_match(kv.key, '^(.*)_(\d+)_(\d+)_(\d+)$'))[4]::int as po,
             case when jsonb_typeof(kv.value::jsonb) = 'object' then kv.value::jsonb ->>'st'
                  else kv.value::jsonb #>> '{}' end                             as st,
             case when jsonb_typeof(kv.value::jsonb) = 'object' then kv.value::jsonb
                  else '{}'::jsonb end                                   as eintrag
      from jsonb_each(v) kv
      where kv.key ~ '^.*_\d+_\d+_\d+$'
    ) x
    left join public.schichten s
           on s.source_key = 'plan:' || x.woche || ':b' || x.bl::text || ':t' || x.tg::text
    where x.st in ('anwesend', 'abwesend')
    on conflict (woche_tag, block_idx, tag_idx, pos_idx) do update set
      status = excluded.status, grund = excluded.grund,
      quelle = excluded.quelle, melder = excluded.melder,
      gemeldet_am = excluded.gemeldet_am, updated_at = now();
    get diagnostics n_anw = row_count;

    -- 4.b) la parole du Mitarbeiter sur lui-même
    insert into public.anwesenheit_selbstmeldungen as a
      (woche_tag, block_idx, tag_idx, pos_idx, ma_name, mitarbeiter_id, status,
       gemeldet_am, schicht_id, kv_rest)
    select x.woche, x.bl, x.tg, x.po,
           nullif(x.eintrag->>'name', ''), ma.id,
           x.st::public.anwesenheit_selbst,
           coalesce(nullif(x.eintrag->>'ts', '')::timestamptz, now()),
           s.id,
           x.eintrag - array['st','ts','name','von','grund']
    from (
      select (regexp_match(kv.key, '^(.*)_(\d+)_(\d+)_(\d+)$'))[1]      as woche,
             (regexp_match(kv.key, '^(.*)_(\d+)_(\d+)_(\d+)$'))[2]::int as bl,
             (regexp_match(kv.key, '^(.*)_(\d+)_(\d+)_(\d+)$'))[3]::int as tg,
             (regexp_match(kv.key, '^(.*)_(\d+)_(\d+)_(\d+)$'))[4]::int as po,
             case when jsonb_typeof(kv.value::jsonb) = 'object' then kv.value::jsonb ->>'st'
                  else kv.value::jsonb #>> '{}' end                             as st,
             case when jsonb_typeof(kv.value::jsonb) = 'object' then kv.value::jsonb
                  else '{}'::jsonb end                                   as eintrag
      from jsonb_each(v) kv
      where kv.key ~ '^.*_\d+_\d+_\d+$'
    ) x
    -- R3 : un nom porté par DEUX fiches vivantes ne désigne personne (n°159) : sans lien,
    --      au lieu de deux propositions pour la même clé (« cannot affect row a second time »).
    left join lateral (select min(m.id::text)::uuid as id from public.mitarbeiter m
                        where lower(btrim(m.name)) = lower(btrim(coalesce(x.eintrag->>'name', '')))
                          and m.deleted_at is null
                       having count(*) = 1) ma on true
    left join public.schichten s
           on s.source_key = 'plan:' || x.woche || ':b' || x.bl::text || ':t' || x.tg::text
    where x.st in ('unterwegs', 'vorort', 'feierabend')
    on conflict (woche_tag, block_idx, tag_idx, pos_idx) do update set
      status = excluded.status, ma_name = excluded.ma_name,
      mitarbeiter_id = excluded.mitarbeiter_id, schicht_id = excluded.schicht_id,   -- R3 : un rejeu remet tout
      kv_rest = excluded.kv_rest,
      gemeldet_am = excluded.gemeldet_am, updated_at = now();
    get diagnostics n_sm = row_count;

    select count(*) into n_unlesbar
    from jsonb_each(v) kv
    where kv.key !~ '^.*_\d+_\d+_\d+$';
  end if;

  return jsonb_build_object(
    'durchfuehrung_befunde', n_df, 'einsatz_kontrollen', n_ek,
    'ist_zeiten', n_ist, 'anwesenheit_befunde', n_anw,
    'anwesenheit_selbstmeldungen', n_sm,
    'anwesen_schluessel_unlesbar', n_unlesbar);
end $$;
revoke execute on function public.reprise_durchfuehrung_aus_kv() from public, anon, authenticated;
grant  execute on function public.reprise_durchfuehrung_aus_kv() to service_role;

create or replace function public.reprise_material_aus_kv()
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v          jsonb;
  v_doppelt  text;
  n_art int; n_bew int; n_rg int; n_vs int; n_qr int; n_jn int; n_tb int;
  n_bew_oa int; n_bew_typ int; n_rg_oa int;   -- R4 : ce qui n'entre pas est COMPTÉ
begin
  select value::jsonb into v from public.app_state where key = 'state:material';
  if v is null then
    return jsonb_build_object('quelle', 'state:material', 'gefunden', false);
  end if;

  -- GARDE, et elle refuse au lieu de fusionner en silence : material_katalog
  -- identifie un article par son NOM (unique, P1), le KV par son ID. Deux
  -- articles KV de même nom ne peuvent pas coexister — c'est un arbitrage
  -- humain, pas une décision de migration.
  select string_agg(nm, ', ') into v_doppelt from (
    select lower(btrim(a->>'name')) as nm
    from jsonb_array_elements(public.als_array(v->'inventar')) a
    group by 1 having count(*) > 1
  ) d;
  if v_doppelt is not null then
    raise exception 'Reprise Material abgebrochen — derselbe Artikelname mehrfach im KV: % (material_katalog.name ist unique)', v_doppelt
      using errcode = '23505';
  end if;

  -- 1) Les articles que le planning avait déjà créés PAR LEUR NOM reçoivent
  --    l'identité KV : sans cela l'upsert par source_key buterait sur le nom.
  update public.material_katalog k
     set source_key = a->>'id'
    from jsonb_array_elements(public.als_array(v->'inventar')) a
   where k.source_key is null
     and lower(btrim(k.name)) = lower(btrim(a->>'name'));

  -- 2) L'inventaire.
  insert into public.material_katalog as k
    (source_key, name, einheit, min_bestand, aktiv, kategorie, gruppe,
     bestand_gesamt, preis, standort, notiz, lager, qr_anzahl, stammdatum,
     kv_erstellt_am)
  select a->>'id',
         btrim(a->>'name'),
         coalesce(nullif(btrim(coalesce(a->>'einheit', '')), ''), 'Stück'),
         coalesce(nullif(a->>'mindest', '')::numeric, 0),
         true,
         nullif(btrim(coalesce(a->>'kategorie', '')), ''),
         nullif(btrim(coalesce(a->>'gruppe', '')), ''),
         coalesce(nullif(a->>'bestand', '')::numeric, 0),
         coalesce(nullif(a->>'preis', '')::numeric, 0),
         nullif(btrim(coalesce(a->>'standort', '')), ''),
         nullif(btrim(coalesce(a->>'notiz', '')), ''),
         nullif(btrim(coalesce(a->>'lager', '')), ''),
         nullif(a->>'qrAnzahl', '')::numeric,
         coalesce((a->>'stammdatum')::boolean, false),
         nullif(a->>'createdAt', '')::timestamptz
  from jsonb_array_elements(public.als_array(v->'inventar')) a
  on conflict (source_key) do update set
    name = excluded.name, einheit = excluded.einheit,
    min_bestand = excluded.min_bestand, kategorie = excluded.kategorie,
    gruppe = excluded.gruppe, bestand_gesamt = excluded.bestand_gesamt,
    preis = excluded.preis, standort = excluded.standort, notiz = excluded.notiz,
    lager = excluded.lager, qr_anzahl = excluded.qr_anzahl,
    stammdatum = excluded.stammdatum, updated_at = now();
  get diagnostics n_art = row_count;

  -- 3) Les mouvements. Le nom de chantier est conservé TEL QUEL ; la FK n'est
  --    posée que lorsqu'elle se résout — un chantier introuvable ne fait pas
  --    perdre le mouvement.
  insert into public.material_bewegungen as b
    (source_key, material_id, baustelle_id, baustelle_name, typ, richtung,
     menge, wer, empfaenger, empfaenger_id, empfaenger_geplant,
     abweichung_grund, einheit_nr, foto_id, foto_name, uebergabe_art, zustand,
     geplant_fuer, grund, notiz, quelle, transfer_id, von_baustelle,
     nach_baustelle, absender, annahme, menge_erhalten, menge_abgelehnt,
     empfang_bestaetigt, empfang_zustand, empfang_maengel, empfang_notiz,
     empfang_foto_id, annahme_von, erste_annahme, erste_menge_erhalten,
     annahme_korrigiert_von, annahme_korrigiert_grund, storniert,
     storniert_von, storniert_ts, storno_von, fehlgeschlagen, fehlschlag_von,
     rueckgabe_id, rueckgabe_eingereicht_ts, pruefer, pruef_notiz, pruef_ts,
     freigegeben_von, gebucht_am, kv_rest)
  select bw->>'id', k.id, bs.id,
         nullif(btrim(coalesce(bw->>'baustelle', '')), ''),
         (case when bw->>'typ' in ('ausgabe','rueckgabe','transfer','verlust','schaden')
               then bw->>'typ' else 'ausgabe' end)::public.material_bewegung_typ,
         (case when bw->>'typ' = 'rueckgabe' then 'rueck' else 'hin' end)::public.material_richtung,
         coalesce(nullif(bw->>'menge', '')::numeric, 1),
         nullif(btrim(coalesce(bw->>'wer', '')), ''),
         nullif(btrim(coalesce(bw->>'empfaenger', '')), ''),
         nullif(btrim(coalesce(bw->>'empfaengerId', '')), ''),
         nullif(btrim(coalesce(bw->>'empfaengerGeplant', '')), ''),
         nullif(btrim(coalesce(bw->>'abweichungGrund', '')), ''),
         nullif(bw->>'einheitNr', '')::int,
         nullif(bw->>'fotoId', ''), nullif(bw->>'fotoName', ''),
         coalesce(nullif(bw->>'uebergabeArt', ''), 'direkt'),
         coalesce(nullif(bw->>'zustand', ''), 'einsatzbereit'),
         nullif(bw->>'geplantFuer', '')::date,
         nullif(btrim(coalesce(bw->>'grund', '')), ''),
         nullif(btrim(coalesce(bw->>'notiz', '')), ''),
         nullif(bw->>'quelle', ''), nullif(bw->>'transferId', ''),
         nullif(btrim(coalesce(bw->>'vonBaustelle', '')), ''),
         nullif(btrim(coalesce(bw->>'nachBaustelle', '')), ''),
         nullif(btrim(coalesce(bw->>'absender', '')), ''),
         nullif(bw->>'annahme', '')::public.material_annahme,
         nullif(bw->>'mengeErhalten', '')::numeric,
         nullif(bw->>'mengeAbgelehnt', '')::numeric,
         (bw->>'empfangBestaetigt')::boolean,
         nullif(bw->>'empfangZustand', ''), nullif(bw->>'empfangMaengel', ''),
         nullif(bw->>'empfangNotiz', ''), nullif(bw->>'empfangFotoId', ''),
         nullif(bw->>'annahmeVon', ''),
         nullif(bw->>'ersteAnnahme', '')::public.material_annahme,
         nullif(bw->>'ersteMengeErhalten', '')::numeric,
         nullif(bw->>'annahmeKorrigiertVon', ''),
         nullif(bw->>'annahmeKorrigiertGrund', ''),
         coalesce((bw->>'storniert')::boolean, false),
         nullif(bw->>'storniertVon', ''),
         nullif(bw->>'storniertTs', '')::timestamptz,
         nullif(bw->>'stornoVon', ''),
         coalesce((bw->>'fehlgeschlagen')::boolean, false),
         nullif(bw->>'fehlschlagVon', ''),
         nullif(bw->>'rueckgabeId', ''),
         nullif(bw->>'rueckgabeEingereichtTs', '')::timestamptz,
         nullif(bw->>'pruefer', ''), nullif(bw->>'pruefNotiz', ''),
         nullif(bw->>'pruefTs', '')::timestamptz,
         nullif(bw->>'freigegebenVon', ''),
         nullif(bw->>'ts', '')::timestamptz,
         bw - array['id','artikelId','typ','menge','baustelle','wer','empfaenger',
                    'empfaengerId','empfaengerGeplant','abweichungGrund','einheitNr',
                    'fotoId','fotoName','uebergabeArt','zustand','geplantFuer','grund',
                    'notiz','quelle','transferId','vonBaustelle','nachBaustelle',
                    'absender','annahme','mengeErhalten','mengeAbgelehnt',
                    'empfangBestaetigt','empfangZustand','empfangMaengel',
                    'empfangNotiz','empfangFotoId','annahmeVon','ersteAnnahme',
                    'ersteMengeErhalten','annahmeKorrigiertVon','annahmeKorrigiertGrund',
                    'storniert','storniertVon','storniertTs','stornoVon',
                    'fehlgeschlagen','fehlschlagVon','rueckgabeId',
                    'rueckgabeEingereichtTs','pruefer','pruefNotiz','pruefTs',
                    'freigegebenVon','ts']
  from jsonb_array_elements(public.als_array(v->'bewegungen')) bw
  join public.material_katalog k on k.source_key = bw->>'artikelId'
  left join public.baustellen bs
         on lower(btrim(bs.name)) = lower(btrim(coalesce(bw->>'baustelle', '')))
        and bs.deleted_at is null
  -- R4 : un type INCONNU n'est plus inventé en « ausgabe » (un type absent garde l'ancien défaut).
  where coalesce(nullif(bw->>'typ', ''), 'ausgabe') in ('ausgabe','rueckgabe','transfer','verlust','schaden')
  on conflict (source_key) do nothing;
  get diagnostics n_bew = row_count;
  select count(*) filter (where not exists (select 1 from public.material_katalog k where k.source_key = bw->>'artikelId')),
         count(*) filter (where coalesce(nullif(bw->>'typ', ''), 'ausgabe') not in ('ausgabe','rueckgabe','transfer','verlust','schaden'))
    into n_bew_oa, n_bew_typ
    from jsonb_array_elements(public.als_array(v->'bewegungen')) bw;

  -- 4) Les demandes de restitution.
  insert into public.material_rueckgaben as r
    (source_key, material_id, baustelle_id, baustelle_name, menge, einheit_nr,
     ma_id, mitarbeiter_id, ma_name, foto_id, foto_name, zustand, notiz,
     status, pruefer, pruef_notiz, pruef_ts, kv_erstellt_am, kv_rest)
  select rg->>'id', k.id, bs.id, btrim(rg->>'baustelle'),
         coalesce(nullif(rg->>'menge', '')::numeric, 1),
         nullif(rg->>'einheitNr', '')::int,
         nullif(rg->>'maId', ''), ma.id, btrim(rg->>'maName'),
         rg->>'fotoId', nullif(rg->>'fotoName', ''),
         coalesce(nullif(rg->>'zustand', ''), 'einsatzbereit'),
         nullif(rg->>'notiz', ''),
         coalesce(nullif(rg->>'status', ''), 'pruefung')::public.material_rueckgabe_status,
         nullif(rg->>'pruefer', ''), nullif(rg->>'pruefNotiz', ''),
         nullif(rg->>'pruefTs', '')::timestamptz,
         nullif(rg->>'createdAt', '')::timestamptz,
         rg - array['id','artikelId','baustelle','menge','einheitNr','maId','maName',
                    'fotoId','fotoName','zustand','notiz','status','pruefer',
                    'pruefNotiz','pruefTs','createdAt']
  from jsonb_array_elements(public.als_array(v->'rueckgaben')) rg
  join public.material_katalog k on k.source_key = rg->>'artikelId'
  left join public.baustellen bs
         on lower(btrim(bs.name)) = lower(btrim(coalesce(rg->>'baustelle', '')))
        and bs.deleted_at is null
  left join public.mitarbeiter ma
         on lower(btrim(ma.name)) = lower(btrim(coalesce(rg->>'maName', '')))
        and ma.deleted_at is null
  on conflict (source_key) do nothing;
  get diagnostics n_rg = row_count;
  select count(*) into n_rg_oa from jsonb_array_elements(public.als_array(v->'rueckgaben')) rg
   where not exists (select 1 from public.material_katalog k where k.source_key = rg->>'artikelId');

  -- 5) Les décisions du radar.
  insert into public.material_vorschlag_entscheidungen as e
    (vorschlag_key, status, wer, notiz, entschieden_am)
  select kv.key,
         (kv.value::jsonb ->>'status')::public.material_entscheidung,
         nullif(kv.value::jsonb ->>'wer', ''), nullif(kv.value::jsonb ->>'notiz', ''),
         coalesce(nullif(kv.value::jsonb ->>'ts', '')::timestamptz, now())
  from jsonb_each(public.als_objekt(v->'vorschlagEntscheidungen')) kv
  where kv.value::jsonb ->>'status' in ('akzeptiert', 'abgelehnt')
  on conflict (vorschlag_key) do update set
    status = excluded.status, wer = excluded.wer, notiz = excluded.notiz,
    entschieden_am = excluded.entschieden_am, updated_at = now();
  get diagnostics n_vs = row_count;

  -- 6) Le réglage QR par catégorie.
  insert into public.material_qr_kategorien as q (kategorie, einzel_qr)
  select kv.key, coalesce((kv.value)::text::boolean, false)
  from jsonb_each(public.als_objekt(v->'qrEinzelKategorien')) kv
  on conflict (kategorie) do update set
    einzel_qr = excluded.einzel_qr, updated_at = now();
  get diagnostics n_qr = row_count;

  -- 7) Le journal interne.
  insert into public.material_journal as j
    (source_key, aktion, ziel_id, material_id, artikel_key, artikel_name,
     kategorie, baustelle_name, menge, wer, empfaenger, ma_id, zustand, notiz,
     pruef_notiz, grund, foto_id, foto_name, vorher, nachher, daten,
     geschehen_am)
  select a->>'id', coalesce(nullif(a->>'aktion', ''), 'unbekannt'),
         nullif(a->>'zielId', ''), k.id, nullif(a->>'artikelId', ''),
         nullif(a->>'artikel', ''), nullif(a->>'kategorie', ''),
         nullif(btrim(coalesce(a->>'baustelle', '')), ''),
         nullif(a->>'menge', '')::numeric,
         nullif(a->>'wer', ''), nullif(a->>'empfaenger', ''),
         nullif(a->>'maId', ''), nullif(a->>'zustand', ''),
         nullif(a->>'notiz', ''), nullif(a->>'pruefNotiz', ''),
         nullif(a->>'grund', ''), nullif(a->>'fotoId', ''),
         nullif(a->>'fotoName', ''),
         a->'vorher', a->'nachher', a->'daten',
         coalesce(nullif(a->>'ts', '')::timestamptz, now())
  from jsonb_array_elements(public.als_array(v->'audit')) a
  left join public.material_katalog k on k.source_key = a->>'artikelId'
  on conflict (source_key) do nothing;
  get diagnostics n_jn = row_count;

  -- 8) Les pierres tombales des Stammdaten.
  insert into public.material_stammdaten_tombstones (source_key)
  select t.value::jsonb #>> '{}'
  from jsonb_array_elements(public.als_array(v->'geloeschteStammdaten')) t
  on conflict (source_key) do nothing;
  get diagnostics n_tb = row_count;

  return jsonb_build_object(
    'quelle', 'state:material', 'gefunden', true,
    'artikel', n_art, 'bewegungen', n_bew, 'rueckgaben', n_rg,
    'vorschlaege', n_vs, 'qr_kategorien', n_qr, 'journal', n_jn,
    'tombstones', n_tb,
    'bewegungen_ohne_artikel', n_bew_oa, 'bewegungen_typ_unbekannt', n_bew_typ,
    'rueckgaben_ohne_artikel', n_rg_oa);
end $$;
revoke execute on function public.reprise_material_aus_kv() from public, anon, authenticated;
grant  execute on function public.reprise_material_aus_kv() to service_role;

-- 09 · GREFFE de uebernahme_plan_woche(text) (même façon que 20261104030100 / 20261111429530) :
-- le corps servi aujourd'hui (K14 20261011140000, greffé par g6 20261104030100 et 20261104030900)
-- n'est PAS recopié ; six motifs exacts, chacun présent UNE fois, reçoivent leur ajout.
-- Rejouable : la marque /* 20261113432470 09 */ arrête un second passage.
do $do$
declare
  v_def text := pg_get_functiondef(to_regprocedure('public.uebernahme_plan_woche(text)'));
  v_alt text[] := array[
    $g$  v_n      int := 0;
$g$,
    $g$    returning pb.id into v_block;
$g$,
    $g$      returning s.id into v_sid;
$g$,
    $g$          mit_auto = excluded.mit_auto, updated_at = now();
$g$,
    $g$          empfaenger_id = excluded.empfaenger_id, empfaenger_name = excluded.empfaenger_name,
          updated_at = now();
$g$,
    $g$  perform set_config('josan.intern', '', true);
  return v_n;
$g$];
  v_neu text[] := array[
    $g$  v_n      int := 0;
  v_keys   text[] := '{}';   /* 20261113432470 09 : les clés écrites par CE passage */
$g$,
    $g$    returning pb.id into v_block;
    v_keys := v_keys || ('plan:' || p_tag || ':b' || v_bi);
$g$,
    $g$      returning s.id into v_sid;
      v_keys := v_keys || ('plan:' || p_tag || ':b' || v_bi || ':t' || v_d);
$g$,
    $g$          mit_auto = excluded.mit_auto, updated_at = now();
        v_keys := v_keys || ('plan:' || p_tag || ':b' || v_bi || ':t' || v_d || ':p' || v_pi);
$g$,
    $g$          empfaenger_id = excluded.empfaenger_id, empfaenger_name = excluded.empfaenger_name,
          updated_at = now();
        v_keys := v_keys || ('plan:' || p_tag || ':b' || v_bi || ':t' || v_d || ':m' || v_mi);
$g$,
    $g$  -- 09 (FAUTE-A2-sql-09) : l'upsert va par POSITION et n'efface rien. Un Kasten retiré ou un
  -- ordre changé laissait des lignes EN TROP sans le dire. Aucune suppression (jamais de DELETE) :
  -- le passage est REFUSÉ et annulé entier, il nomme le nombre de lignes en trop ; un humain décide.
  select count(*) into v_bi from (
    select pb.source_key from public.plan_bloecke pb where pb.woche_id = v_woche
    union all select s.source_key from public.schichten s where s.woche_id = v_woche
    union all select z.source_key from public.schicht_zeilen z join public.schichten s on s.id = z.schicht_id where s.woche_id = v_woche
    union all select mb.source_key from public.material_bewegungen mb join public.schichten s on s.id = mb.schicht_id where s.woche_id = v_woche
  ) x where x.source_key like 'plan:' || p_tag || ':b%' and not (x.source_key = any (v_keys));
  if v_bi > 0 then
    raise exception 'uebernahme_plan_woche(%) : % Zeile(n) der Woche stehen nicht mehr im KV — nichts übernommen, ein Mensch entscheidet.', p_tag, v_bi
      using errcode = 'P0001';
  end if;
  perform set_config('josan.intern', '', true);
  return v_n;
$g$];
  i int;
begin
  if v_def is null then raise exception 'uebernahme_plan_woche(text) introuvable'; end if;
  if position('/* 20261113432470 09' in v_def) > 0 then return; end if;
  for i in 1 .. array_length(v_alt, 1) loop
    if (length(v_def) - length(replace(v_def, v_alt[i], ''))) / length(v_alt[i]) <> 1 then
      raise exception 'greffe 09 : le motif % n''est pas présent exactement une fois', i;
    end if;
    v_def := replace(v_def, v_alt[i], v_neu[i]);
  end loop;
  execute v_def;
end
$do$;

CREATE OR REPLACE FUNCTION public.uebernahme_verwaltung()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v     jsonb;
  r     record;
  n_frg int := 0; n_fkt int := 0; n_pa int := 0; n_pb int := 0;
  n_uk  int := 0; n_ub int := 0; n_x int;
begin
  select value::jsonb into v from public.app_state where key = 'state:verwaltung';
  if v is null then return jsonb_build_object('quelle', 'leer'); end if;

  -- 9.1 urlaubFreigaben : { antragId → { … } }
  for r in select key as antrag_ref, value as f from jsonb_each(public.als_objekt(v->'urlaubFreigaben'))
  loop
    insert into public.urlaub_freigaben
      (antrag_ref, mitarbeiter_id, ma_name, von, bis, schichten, status,
       angefordert_am, entschieden_am, grund, source_key)
    values (
      r.antrag_ref,
      public.ma_von_source(r.f->>'maId'),
      r.f->>'maName',
      nullif(r.f->>'von', '')::date,
      nullif(r.f->>'bis', '')::date,
      coalesce(r.f->'schichten', '[]'::jsonb),
      coalesce(nullif(r.f->>'status', ''), 'offen')::public.freigabe_status,
      coalesce(nullif(r.f->>'angefordertAm', '')::timestamptz, now()),
      nullif(r.f->>'entschiedenAm', '')::timestamptz,
      -- La contrainte exige un motif hors « offen » : une décision reprise sans
      -- motif est NOMMÉE comme telle, jamais inventée.
      case when coalesce(r.f->>'status', 'offen') = 'offen' then r.f->>'grund'
           else coalesce(nullif(btrim(coalesce(r.f->>'grund', '')), ''),
                         'Übernahme aus dem Speicher — kein Grund erfasst') end,
      'vw:freigabe:' || r.antrag_ref)
    on conflict (source_key) do nothing;
    n_frg := n_frg + 1;
  end loop;

  -- 9.2 maFunktionen : { maId → [funktion] }  →  une ligne par fonction
  for r in
    select public.ma_von_source(e.key) as ma, f.wert
      from jsonb_each(public.als_objekt(v->'maFunktionen')) e
      cross join lateral jsonb_array_elements_text(
        case when jsonb_typeof(e.value::jsonb) = 'array' then e.value::jsonb else '[]'::jsonb end) as f(wert)
  loop
    continue when r.ma is null;
    insert into public.ma_funktionen (mitarbeiter_id, funktion)
    values (r.ma, r.wert)
    on conflict (mitarbeiter_id, funktion) do nothing;
    n_fkt := n_fkt + 1;
  end loop;

  -- 9.3 psaArtikel
  for r in select a from jsonb_array_elements(public.als_array(v->'psaArtikel')) a
  loop
    insert into public.psa_artikel (name, groesse, bestand, mindest, notiz, source_key)
    values (coalesce(r.a->>'name', '—'), r.a->>'groesse',
            coalesce(nullif(r.a->>'bestand', '')::numeric, 0),
            nullif(r.a->>'mindest', '')::numeric,
            r.a->>'notiz', r.a->>'id')
    on conflict (source_key) do nothing;
    n_pa := n_pa + 1;
  end loop;
  -- la corbeille garde sa date : une pièce à la corbeille n'est pas une pièce vivante
  for r in select a from jsonb_array_elements(public.als_array(v->'psaArtikelPapierkorb')) a
  loop
    insert into public.psa_artikel (name, groesse, bestand, mindest, notiz, source_key,
                                    deleted_at, geloescht_grund)
    values (coalesce(r.a->>'name', '—'), r.a->>'groesse',
            coalesce(nullif(r.a->>'bestand', '')::numeric, 0),
            nullif(r.a->>'mindest', '')::numeric, r.a->>'notiz', r.a->>'id',
            coalesce(nullif(r.a->>'deletedAt', '')::timestamptz, now()), r.a->>'grund')
    on conflict (source_key) do nothing;
  end loop;

  -- 9.4 psaBestellungen
  for r in select b from jsonb_array_elements(public.als_array(v->'psaBestellungen')) b
  loop
    insert into public.psa_bestellungen
      (artikel_id, artikel_name, menge, betrag, lieferant, bestellt_am, status,
       geliefert_am, notiz, source_key)
    values (
      (select p.id from public.psa_artikel p where p.source_key = r.b->>'artikelId'),
      r.b->>'artikelName',
      coalesce(nullif(r.b->>'menge', '')::numeric, 1),
      nullif(r.b->>'betrag', '')::numeric,
      r.b->>'lieferant',
      nullif(r.b->>'bestelltAm', '')::date,
      coalesce(nullif(r.b->>'status', ''), 'offen')::public.psa_bestell_status,
      case when r.b->>'status' = 'geliefert'
           then coalesce(nullif(r.b->>'geliefertAm', '')::timestamptz, now()) end,
      r.b->>'notiz', r.b->>'id')
    on conflict (source_key) do nothing;
    n_pb := n_pb + 1;
  end loop;

  -- 9.5 urlaubKonto : le compte, puis SES JOURS.
  --     `genommen` reste dans `verbraucht` (l'écran ne bouge pas), et les jours
  --     de `gebuchteAntraege.tageListe` deviennent des lignes. Un jour porté
  --     deux fois par deux Anträge ne fait qu'UNE ligne : c'est exactement le
  --     double décompte que `neueUrlaubstage` évitait à la main.
  for r in select key as ma_ref, value as k from jsonb_each(public.als_objekt(v->'urlaubKonto'))
  loop
    declare v_ma uuid := public.ma_von_source(r.ma_ref);
            v_jahr int := coalesce(nullif(r.k->>'jahr', '')::int, extract(year from public.server_heute())::int);
    begin
      continue when v_ma is null;
      insert into public.urlaub_konto
        (mitarbeiter_id, jahr, anspruch, uebertrag, verbraucht,
         basis_anspruch, basis_genommen, basis_uebertrag, source_key)
      values (v_ma, v_jahr,
              coalesce(nullif(r.k->>'anspruch', '')::numeric, 0),
              coalesce(nullif(r.k->>'uebertrag', '')::numeric, 0),
              coalesce(nullif(r.k->>'genommen', '')::numeric, 0),
              nullif(r.k->'basis'->>'anspruch', '')::numeric,
              nullif(r.k->'basis'->>'genommen', '')::numeric,
              nullif(r.k->'basis'->>'uebertrag', '')::numeric,
              'vw:urlaubkonto:' || r.ma_ref || ':' || v_jahr)
      on conflict (mitarbeiter_id, jahr) do nothing;
      n_uk := n_uk + 1;

      insert into public.urlaub_buchungen (mitarbeiter_id, tag, antrag_ref, source_key)
      select v_ma, t.tag::date, g.key,
             'vw:urlaubtag:' || r.ma_ref || ':' || t.tag
        from jsonb_each(public.als_objekt(r.k->'gebuchteAntraege')) g
        cross join lateral jsonb_array_elements_text(
          case when jsonb_typeof(g.value::jsonb ->'tageListe') = 'array' then g.value::jsonb ->'tageListe' else '[]'::jsonb end) as t(tag)
       where t.tag ~ '^\d{4}-\d{2}-\d{2}$'
      on conflict (mitarbeiter_id, tag) do nothing;
      get diagnostics n_x = row_count;
      n_ub := n_ub + n_x;   -- 10 : on ADDITIONNE (le compteur était écrasé à chaque salarié)
    end;
  end loop;

  return jsonb_build_object('freigaben', n_frg, 'funktionen', n_fkt,
    'psa_artikel', n_pa, 'psa_bestellungen', n_pb,
    'urlaub_konten', n_uk, 'urlaub_tage', n_ub);
end $function$;


create or replace function public.uebernahme_antraege()
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare r record; n_p int := 0; n_offen int := 0; n_ohne_mann int := 0; n_schon int := 0;
begin
  -- state:antraege est un TABLEAU. urlaub / krank → presence.
  -- gespraech / sonstige → sonstige_antraege : la valeur d'enum vient d'être
  -- ajoutée (§4.7) et NE PEUT PAS être utilisée dans cette transaction. Ces
  -- lignes sont donc comptées, pas déposées, et la migration le DIT.
  for r in
    select a from jsonb_array_elements(public.als_array((select value::jsonb from public.app_state where key = 'state:antraege'))) a
  loop
    if coalesce(r.a->>'typ', '') in ('urlaub', 'krank') then
      insert into public.presence
        (mitarbeiter_id, typ, von, bis, status, name_erfasst, detail, quelle,
         kommentar, entschieden_am, fname, freigegeben, abzug_monat, abzug_betrag,
         deleted_at, archiviert_grund, source_key, created_at)
      select coalesce(public.ma_von_source(coalesce(r.a->>'mitarbeiterId', r.a->>'maId')),
                      public.ma_von_name(r.a->>'name')),
             (r.a->>'typ')::public.presence_typ,
             nullif(r.a->>'von', '')::date,
             coalesce(nullif(r.a->>'bis', '')::date, nullif(r.a->>'von', '')::date),
             case r.a->>'status'
               when 'genehmigt' then 'genehmigt'
               when 'abgelehnt' then 'abgelehnt'
               else 'beantragt' end::public.presence_status,
             r.a->>'name', r.a->>'detail', coalesce(nullif(r.a->>'quelle', ''), 'app'),
             r.a->>'notiz',
             nullif(r.a->>'entschieden', '')::timestamptz,
             r.a->>'fname',
             coalesce((r.a->>'freigegeben')::boolean, false),
             nullif(r.a->>'abzugMonat', ''),
             nullif(r.a->>'abzugBetrag', '')::numeric,
             nullif(r.a->>'deletedAt', '')::timestamptz,
             r.a->>'archiviertGrund',
             'antrag:' || (r.a->>'id'),
             coalesce(nullif(r.a->>'erstellt', '')::timestamptz, now())
      -- 12.09.2026 — UNE DEMANDE DONT ON NE SAIT PAS DE QUI ELLE EST NE SE
      --  DEPOSE PAS. `ma_von_name` rend NULL quand deux hommes vivants portent
      --  le meme nom, et c'est voulu (n°159 : un nom n'est pas une identite).
      --  Sans cette condition, la reprise forcait un conge sans salarie et la
      --  base refusait la ligne — ce qui arretait le deversement de TOUT le
      --  domaine pour une seule ligne ambigue. Desormais la ligne est comptee
      --  a part et la migration le DIT, au lieu de mourir ou de designer le
      --  mauvais homme.
      where nullif(r.a->>'von', '') is not null
        and coalesce(public.ma_von_source(coalesce(r.a->>'mitarbeiterId', r.a->>'maId')),
                     public.ma_von_name(r.a->>'name')) is not null
      on conflict (source_key) do nothing;
      -- 10 : un rejeu (ligne déjà là) n'est pas « ohne erkannten Mann ».
      if found then n_p := n_p + 1;
      elsif nullif(r.a->>'von', '') is not null
        and coalesce(public.ma_von_source(coalesce(r.a->>'mitarbeiterId', r.a->>'maId')),
                     public.ma_von_name(r.a->>'name')) is not null then n_schon := n_schon + 1;
      else n_ohne_mann := n_ohne_mann + 1; end if;
    else
      n_offen := n_offen + 1;
    end if;
  end loop;

  return jsonb_build_object(
    'presence', n_p,
    'ohne_erkannten_mann', n_ohne_mann,
    'schon_uebernommen', n_schon,
    'wartet_auf_folgemigration', n_offen,
    'warum', 'gespraech/sonstige : la valeur d''enum est ajoutée dans ce fichier '
             'et PostgreSQL en interdit l''usage dans la même transaction.');
end $$;

