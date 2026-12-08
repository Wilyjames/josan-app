-- =============================================================================
-- 08.12.2026 · M3 — « DIGITAL » SANS DOCUMENT : LES JOURNÉES REVIENNENT À « LN FEHLT ».
-- =============================================================================
-- ORDRE DE LA PROPRIÉTAIRE (08.12) : « il y a bcp de mitarbeiter qui ont cliqué
-- digital alors que digital n'existe plus. et dans le system ça a fait comme si
-- le leistungsnachweis existait alors que tout est vide... corrige cela.. […] et
-- toutes les baustelle dont un ln digital a été zugeordnet doivent être corrigées ».
--
-- MESURÉ EN PRODUCTION (lecture seule, 08.12, comptes seulement) : state:ln porte
-- 3 entrées `st = "digital"`, toutes sans fileId ni dateien, sur 3 Kästen /
-- 3 Baustellen / 3 semaines (2 posées par un Mitarbeiter, 1 sans quelle). Aucun
-- autre magasin ne porte « digital » (leistungsnachweise vide ; ln_kv_nachweise
-- et kv_zeilen sont les miroirs de state:ln, que les déclencheurs suivent).
--
-- CE QUE FAIT CETTE MIGRATION (UPDATE seulement, jamais de DELETE) :
--  ① chaque entrée de JOUR (`<semaine>|<bloc>|<jour>`) de state:ln avec
--    st = "digital", sans fileId et sans dateien, passe à st = "" (« fehlt »,
--    LN_STATI) et garde sa trace : korrektur_1208 = { st_vorher, quelle_vorher,
--    ts, migration }. Tout le reste de l'entrée est gardé tel quel ;
--  ② une cloche par Baustelle et KW au LN-Management (dispo:lnb) :
--    « LN fehlt — digital ohne Dokument zurückgesetzt », quelle_id stable
--    `ln-digital-1208:<semaine>|<bloc>` (on conflict do nothing).
-- IDEMPOTENTE : une entrée corrigée n'est plus « digital » ; la cloche a un id
-- stable. Une entrée qui porte un fichier n'est jamais touchée.
-- Le client lit la coquille (st "" + korrektur_1208, sans fichier) comme
-- l'absence de rec (src/modules/ln/digitalOhneDokument.js) ; la clé
-- ln:digital_ohne_dokument_zaehlt_nicht_1208 règle le reste (AUS par défaut).
-- TRACE : event_log, typ ln.digital_korrektur_1208 (best-effort).
-- POSE : hors des heures de travail, APRÈS read_from["ln_ma_digital"] = "aus" (fiche docs/schalter/ln-digital-ohne-dokument-zaehlt-nicht-1208.md).
-- ROLLBACK : supabase/rollback/20261208025500_ln_digital_ohne_dokument_korrektur_inverse.sql
-- =============================================================================
do $mig$
declare
  v_row record;
  v_alt jsonb;
  v_neu jsonb;
  v_n int := 0;
  v_ts text := to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS"Z"');
  v_intern text;
  g record;
  e uuid;
begin
  select key, value, version into v_row from public.app_state where key = 'state:ln' for update;
  if not found then
    raise notice '20261208025500 : state:ln absent — rien à corriger';
    return;
  end if;
  begin
    v_alt := v_row.value::jsonb;
  exception when others then
    raise notice '20261208025500 : state:ln illisible — rien n''est changé';
    return;
  end;
  if jsonb_typeof(v_alt) <> 'object' then
    raise notice '20261208025500 : state:ln n''est pas un objet — rien n''est changé';
    return;
  end if;

  create temporary table if not exists ln_digital_1208_ziele (k text primary key, tag text, bi int, baustelle text) on commit drop;
  truncate ln_digital_1208_ziele;
  insert into ln_digital_1208_ziele (k, tag, bi, baustelle)
  select x.key, split_part(x.key, '|', 1), split_part(x.key, '|', 2)::int, nullif(trim(coalesce(x.value ->> 'baustelle', '')), '')
    from jsonb_each(v_alt) x
   where x.key ~ '^[^|]+\|[0-9]+\|[0-9]+$'
     and jsonb_typeof(x.value) = 'object'
     and x.value ->> 'st' = 'digital'
     and coalesce(trim(x.value ->> 'fileId'), '') = ''
     and (jsonb_typeof(x.value -> 'dateien') is distinct from 'array' or jsonb_array_length(x.value -> 'dateien') = 0);
  get diagnostics v_n = row_count;
  if v_n = 0 then
    raise notice '20261208025500 : aucune entrée « digital » sans document — rien à faire';
    return;
  end if;

  select jsonb_object_agg(x.key, case when z.k is null then x.value
           else x.value || jsonb_build_object('st', '', 'korrektur_1208', jsonb_build_object(
             'st_vorher', x.value -> 'st', 'quelle_vorher', coalesce(x.value -> 'quelle', 'null'::jsonb),
             'ts', v_ts, 'migration', '20261208025500')) end)
    into v_neu
    from jsonb_each(v_alt) x left join ln_digital_1208_ziele z on z.k = x.key;

  update public.app_state
     set value = v_neu::text, version = coalesce(version, 0) + 1, updated_at = now()
   where key = 'state:ln' and version is not distinct from v_row.version;
  if not found then
    raise exception '20261208025500 : state:ln a changé pendant la correction — rien n''est changé, rejouer' using errcode = 'P0001';
  end if;
  raise notice '20261208025500 : % entrée(s) « digital » sans document remises à « fehlt »', v_n;

  -- trace au journal standard (event_log), best-effort : les clés de journée seulement (semaine|bloc|jour), aucun nom
  if to_regprocedure('public.log_event(text,text,uuid,jsonb,text)') is not null then
    begin
      perform public.log_event('ln.digital_korrektur_1208', 'app_state', null,
        jsonb_build_object('key', 'state:ln', 'anzahl', v_n, 'migration', '20261208025500',
                           'tage', (select jsonb_agg(z.k order by z.k) from ln_digital_1208_ziele z)),
        'ln-digital-korrektur:20261208025500');
    exception when others then
      raise notice '20261208025500 : trace event_log non posée (%)', sqlerrm;
    end;
  end if;

  -- ② la cloche, par Baustelle et KW (best-effort : la correction ne dépend pas d'elle)
  if to_regclass('public.notifications') is null or to_regprocedure('public.glocke_empfaenger(text)') is null then
    raise notice '20261208025500 : cloche sautée (notifications ou glocke_empfaenger absent)';
    return;
  end if;
  v_intern := coalesce(current_setting('josan.intern', true), '');
  perform set_config('josan.intern', 'on', true);
  for g in
    select z.tag, z.bi,
           coalesce(min(z.baustelle),
             -- plan:week lu par app_state_ma_json (20261113432580) : une semaine illisible rend null, jamais une erreur
             -- qui annulerait la correction déjà écrite ; un titre qui n'est pas un tableau est ignoré.
             (select y from public.app_state w,
                     jsonb_array_elements_text(case when jsonb_typeof(coalesce(public.app_state_ma_json(w.value) -> 'blocks' -> z.bi -> 't',
                                                                                public.app_state_ma_json(w.value) -> 'blocks' -> z.bi -> 'titles')) = 'array'
                                                    then coalesce(public.app_state_ma_json(w.value) -> 'blocks' -> z.bi -> 't',
                                                                  public.app_state_ma_json(w.value) -> 'blocks' -> z.bi -> 'titles')
                                                    else '[]'::jsonb end) y
               where w.key = 'plan:week:' || z.tag and trim(y) <> '' limit 1),
             'Kasten ' || z.bi) as baustelle,
           case when z.tag ~ '^[0-9]{2}\.[0-9]{2}-[0-9]{2}\.[0-9]{2}\.[0-9]{2}$'
                then extract(week from to_date(split_part(z.tag, '-', 2), 'DD.MM.YY') - 6)::int end as kw,   -- clé de semaine illisible : KW « ? », jamais une erreur
           string_agg(split_part(z.k, '|', 3), ',' order by split_part(z.k, '|', 3)::int) as tage
      from ln_digital_1208_ziele z
     group by z.tag, z.bi
  loop
    for e in select * from public.glocke_empfaenger('dispo:lnb') loop
      begin
        insert into public.notifications as n (empfaenger_id, an, typ, prioritaet, titel, text, ziel, daten, quelle_id, absender_id)
        values (e, 'dispo:lnb', 'ln_digital_zurueckgesetzt', 'wichtig'::public.notification_prioritaet,
                'LN fehlt — digital ohne Dokument zurückgesetzt',
                left(g.baustelle || ' · KW ' || coalesce(g.kw::text, '?') || ' — „digital“ ohne Dokument zählt nicht als LN. Bitte den echten LN anfordern.', 2000),
                jsonb_build_object('view', 'ln', 'weekTag', g.tag, 'bi', g.bi),
                jsonb_build_object('tage', g.tage, 'migration', '20261208025500'),
                'ln-digital-1208:' || g.tag || '|' || g.bi, null)
        on conflict (empfaenger_id, quelle_id) where quelle_id is not null do nothing;
      exception when others then
        raise notice '20261208025500 : cloche % non posée (%)', g.tag || '|' || g.bi, sqlerrm;
      end;
    end loop;
  end loop;
  perform set_config('josan.intern', v_intern, true);
end
$mig$;
