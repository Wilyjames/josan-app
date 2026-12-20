-- =============================================================================
-- INVERSE de 20261204200230_netz_motor_t2.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) tant que read_from["netz:kette_start_d2_1204"] ou ["netz:regel_server_1204"] vaut « an ».
-- Rend netz_motor_ereignisse() (corps de 20261201001000) et netz_motor_fakt_da(text, text, jsonb) (corps de 20261202000310)
-- À L'OCTET (copies exactes ci-dessous). Aucune donnée touchée, 0 DELETE ; les propositions déjà nées restent (jugées null).
-- =============================================================================
-- M10-A16c (04.12, intégration 6, décision M10 108) : REFUSE (55000) tant que netz_motor_fakt_da porte une marque de l'intégration 6
-- (« -- lot T17 », « -- lot T1-greffe », « -- lot T14 ») : une migration de l'int6 l'a reposée APRÈS celle-ci ; jouer d'abord
-- les inverses de l'int6 (ordre inverse strict), sinon ses lignes seraient effacées sans bruit. Sans ces marques : comme hier.
do $g108$
begin
  if exists (select 1 from pg_catalog.pg_proc p
              where p.pronamespace = 'public'::regnamespace and p.proname in ('netz_motor_fakt_da')
                and (strpos(p.prosrc, '-- lot T17') > 0 or strpos(p.prosrc, '-- lot T1-greffe') > 0 or strpos(p.prosrc, '-- lot T14') > 0)) then
    raise exception 'Inverse 20261204200230 refusé : netz_motor_fakt_da porte encore des lignes de l''intégration 6 (jouer d''abord ses inverses)' using errcode = '55000';
  end if;
end
$g108$;

do $inv$
begin
  if coalesce((select c.value ->> 'netz:kette_start_d2_1204' = 'an' or c.value ->> 'netz:regel_server_1204' = 'an'
                 from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Inverse 20261204200230 refusé : netz:kette_start_d2_1204 ou netz:regel_server_1204 est an' using errcode = '55000';
  end if;
end
$inv$;

create or replace function public.netz_motor_ereignisse()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  g text;
  r jsonb;
  v_gelesen jsonb := '[]'::jsonb;
  v_liste jsonb := '[]'::jsonb;
begin
  foreach g in array array['fuhrpark', 'rechnung', 'verwaltung', 'projektierung', 'plan'] loop
    if to_regprocedure('public.tagesbericht_netz_ereignisse_' || g || '()') is null then continue; end if;
    begin
      execute format('select public.%I()', 'tagesbericht_netz_ereignisse_' || g) into r;
    exception when others then
      r := null;
    end;
    if jsonb_typeof(r) = 'array' then
      v_gelesen := v_gelesen || to_jsonb(g);
      v_liste := v_liste || coalesce((select jsonb_agg(jsonb_build_object('typ', e ->> 'typ', 'objekt', e ->> 'objekt'))
                                        from jsonb_array_elements(r) e
                                       where jsonb_typeof(e) = 'object' and starts_with(coalesce(e ->> 'typ', ''), g || ':')), '[]'::jsonb);
    end if;
  end loop;
  return jsonb_build_object('gelesen', v_gelesen, 'liste', v_liste);
end;
$$;
revoke all on function public.netz_motor_ereignisse() from public, anon, authenticated;
grant execute on function public.netz_motor_ereignisse() to service_role;

create or replace function public.netz_motor_fakt_da(p_quelle text, p_anlass text, p_lage jsonb)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_art text := split_part(coalesce(p_quelle, ''), ':', 1);
  v_typ text;
  v_objekt text;
  v_heute date := coalesce((p_lage ->> 'heute')::date, public.tagesbericht_heute());
  v_modell text;
  v_nr int;
  d jsonb;
begin
  if coalesce(p_quelle, '') !~ '^[a-z]+:.+$' then return null; end if;
  v_typ := substr(p_quelle, length(v_art) + 2);
  v_objekt := case when starts_with(coalesce(p_anlass, ''), v_typ || ':') then substr(p_anlass, length(v_typ) + 2) end;
  if v_art = 'glocke' then
    if to_regclass('public.notifications') is null then return null; end if;
    -- M9 (02.12) netz-perf : le passage a lu UNE fois les Glocken actives des types qu'il juge (p_lage.glocken : { typ: { objekt: true } }) ;
    -- même prédicat que ci-dessous (typ, non retirée, objekt = quelle_id / ref_id nettoyé, 120 car.) (hier : un parcours de
    -- notifications par appel). Un type absent de la carte, ou pas de carte (autres appelants) : la requête d'hier.
    if jsonb_typeof(p_lage -> 'glocken') = 'object' and jsonb_typeof(p_lage #> array['glocken', v_typ]) = 'object' then
      return case when v_objekt is null then (p_lage #> array['glocken', v_typ]) <> '{}'::jsonb
                  else (p_lage #> array['glocken', v_typ]) ? v_objekt end;
    end if;
    return exists (select 1 from public.notifications n
                    where n.typ = v_typ and n.zurueckgezogen_am is null
                      and (v_objekt is null
                        or left(regexp_replace(coalesce(n.quelle_id, n.ref_id::text, ''), '[^A-Za-z0-9_:./-]', '_', 'g'), 120) = v_objekt));
  elsif v_art = 'ereignis' then
    if v_objekt is null or not ((p_lage #> '{ereignisse,gelesen}') ? split_part(v_typ, ':', 1)) then return null; end if;
    return exists (select 1 from jsonb_array_elements(coalesce(p_lage #> '{ereignisse,liste}', '[]'::jsonb)) e
                    where e ->> 'typ' = v_typ and e ->> 'objekt' = v_objekt);
  elsif v_art = 'kalender' then
    if v_objekt is null then return null; end if;
    return v_objekt = case v_typ
      when 'woechentlich' then to_char(v_heute, 'IYYY') || '-W' || to_char(v_heute, 'IW')
      when 'monatlich' then to_char(v_heute, 'YYYY-MM')
      when 'quartal' then to_char(v_heute, 'YYYY') || '-Q' || to_char(v_heute, 'Q')
      when 'halbjaehrlich' then to_char(v_heute, 'YYYY') || '-H' || case when extract(month from v_heute) <= 6 then '1' else '2' end
      when 'jaehrlich' then to_char(v_heute, 'YYYY')
    end;
  elsif v_art in ('schritt', 'ende') then
    if v_objekt is null then return null; end if;
    v_modell := split_part(v_typ, '#', 1);
    v_nr := case when split_part(v_typ, '#', 2) ~ '^[1-8]$' then split_part(v_typ, '#', 2)::int end;
    select x into d from jsonb_array_elements(coalesce(p_lage -> 'dossiers', '[]'::jsonb)) x
     where x ->> 'modell' = v_modell and x ->> 'anlass' = v_objekt limit 1;
    if d is null then return false; end if;
    if (d ->> 'abgebrochen')::boolean then return false; end if;
    if v_art = 'ende' then
      return not exists (select 1 from jsonb_array_elements(d -> 'schritte') s where s ->> 'stand' <> 'erledigt');
    end if;
    return v_nr is not null and v_nr = (select min((s ->> 'nr')::int) from jsonb_array_elements(d -> 'schritte') s where s ->> 'stand' <> 'erledigt');
  end if;
  return null;
end;
$$;
revoke all on function public.netz_motor_fakt_da(text, text, jsonb) from public, anon, authenticated;
grant execute on function public.netz_motor_fakt_da(text, text, jsonb) to service_role;
