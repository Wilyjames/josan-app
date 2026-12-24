-- Retour de 20261223649000 : les deux corps d'avant au caractère près ; la table et les trois fonctions internes s'en vont.
do $c2$
begin
  if not exists (select 1 from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.netz_plan_server_fakten(date)') and position('20261223649000' in p.prosrc) > 0) then return; end if;
  execute $c2alt$CREATE OR REPLACE FUNCTION public.netz_plan_server_fakten(p_heute date)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_montag date := p_heute - (extract(isodow from p_heute)::int - 1);
  v_w record;
  v_woche jsonb;
  v_fakten jsonb := '[]'::jsonb;
begin
  if p_heute is null then return '[]'::jsonb; end if;
  for v_w in select w.id, w.kopf from public.plan_wochen w
              where w.monday = v_montag and w.deleted_at is null and w.kopf is not null
              order by w.rang nulls last, w.tag collate "C" loop
    -- la semaine telle que plan_woche_lesen la rend (cpu_2210) : kopf + blocs (ordre block_index), jours par wochentag
    select v_w.kopf || jsonb_build_object('blocks', coalesce(jsonb_agg(jsonb_build_object('d', d.tage) order by b.block_index), '[]'::jsonb))
      into v_woche
      from public.plan_bloecke b
      cross join lateral (
        select coalesce(jsonb_agg(coalesce(s.roh, 'null'::jsonb) order by t.t), '[]'::jsonb) tage
          from generate_series(0, (select coalesce(max(x.wochentag), -1) from public.schichten x where x.block_id = b.id)) t(t)
          left join public.schichten s on s.block_id = b.id and s.wochentag = t.t
      ) d
     where b.woche_id = v_w.id;
    v_fakten := v_fakten || coalesce((select jsonb_agg(jsonb_build_object('typ', 'plan:schicht_problem', 'objekt', x ->> 'sid'))
                                        from jsonb_array_elements(public.netz_plan_schicht_problem(v_woche)) x
                                       where x ->> 'sid' ~ '^[A-Za-z0-9_.-]{1,71}$'), '[]'::jsonb);
  end loop;
  v_fakten := v_fakten || public.netz_plan_s57_fakten(p_heute);   -- lot T15-bis (S57, 20261204202110) : les besoins de véhicule de la semaine du jour et de la suivante
  v_fakten := v_fakten || public.netz_plan_s90_fakten(p_heute);   -- lot T15-bis (S90, 20261204202120) : un lit sur un autre chantier, semaine du jour
  v_fakten := v_fakten || public.netz_plan_s70_fakten(p_heute);   -- lot T15-bis (S70, 20261204202130) : covoiturages devenus faux après un changement de plan, semaine du jour
  v_fakten := v_fakten || public.netz_plan_s80_fakten(p_heute);   -- lot T15-bis (S80, 20261204202140) : matériel signalé « nicht erhalten » encore ouvert, par état de propriété
  return coalesce((select jsonb_agg(distinct f order by f) from jsonb_array_elements(v_fakten) f), '[]'::jsonb);
end;
$function$$c2alt$;
  execute $c2alt$CREATE OR REPLACE FUNCTION public.netz_plan_unterkunft_fehlt(p_woche jsonb, p_montag text, p_uk jsonb)
 RETURNS jsonb
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$
  with uk as (
    select u.v, u.o from jsonb_array_elements(case when jsonb_typeof(p_uk) = 'array' then p_uk else '[]'::jsonb end) with ordinality u(v, o)
     where jsonb_typeof(u.v) = 'object'
  ), e as (
    select x.v, x.o, x.v ->> 'datum' datum, x.v ->> 'name' nmw, x.v ->> 'maid' maid, public.netz_plan_js_cleanj(x.v -> 'baustelle') bname
      from jsonb_array_elements(public.netz_plan_einsaetze(jsonb_build_array(jsonb_build_object('montag', p_montag, 'woche', p_woche)), array[p_montag]))
           with ordinality x(v, o)
     where not (public.netz_plan_js_cleanj(x.v -> 'status') = 'Storniert' or public.netz_plan_js_cleanj(x.v -> 'status') ~* '^Ausfallschicht')
  ), bett as (   -- maUnterkunftAm : la PREMIÈRE maison dont une Belegung couvre le jour, par l'id d'abord (s'il y en a un), sinon par le nom
    select e.*, w.wer,
           (select u.v from uk u
             where w.wer <> '' and exists (select 1 from jsonb_array_elements(case when jsonb_typeof(u.v -> 'belegungen') = 'array' then u.v -> 'belegungen' else '[]'::jsonb end) b(x)
                                         where jsonb_typeof(b.x) = 'object'
                                           and (public.netz_plan_js_gleich(b.x -> 'maId', to_jsonb(w.wer)) or lower(public.netz_plan_js_cleanj(b.x -> 'name')) = lower(w.wer))
                                           and public.netz_plan_deckt(b.x, e.datum))
             order by u.o limit 1) haus
      from e
      cross join lateral (
        select case when e.maid <> '' and exists (
                 select 1 from uk u, jsonb_array_elements(case when jsonb_typeof(u.v -> 'belegungen') = 'array' then u.v -> 'belegungen' else '[]'::jsonb end) b(x)
                  where jsonb_typeof(b.x) = 'object'
                    and (public.netz_plan_js_gleich(b.x -> 'maId', to_jsonb(e.maid)) or lower(public.netz_plan_js_cleanj(b.x -> 'name')) = lower(e.maid))
                    and public.netz_plan_deckt(b.x, e.datum)) then e.maid else e.nmw end wer
      ) w
  ), fall as (
    select distinct on (lower(b.nmw) || '|' || lower(b.bname)) b.o, b.datum, b.maid, b.bname
      from bett b
     where b.haus is not null
       and lower(public.netz_plan_js_cleanj(b.haus -> 'baustelle')) <> '' and lower(b.bname) <> ''
       and lower(public.netz_plan_js_cleanj(b.haus -> 'baustelle')) <> lower(b.bname)
     order by lower(b.nmw) || '|' || lower(b.bname), b.o
  )
  select coalesce(jsonb_agg(jsonb_build_object('tag', f.datum, 'maId', f.maid, 'baustelle', f.bname) order by f.o), '[]'::jsonb) from fall f;
$function$$c2alt$;
  drop function if exists public.netz_plan_server_fakten_rechnen_1223(date);
  drop function if exists public.netz_plan_fakten_merken_1223(date, text, jsonb);
  drop function if exists public.netz_plan_fakten_stand_1223(date);
  drop table if exists public.netz_plan_fakten_1223;
  if to_regclass('public.tabellen_klassen') is not null then delete from public.tabellen_klassen where tabelle = 'netz_plan_fakten_1223'; end if;
end $c2$;
