-- =============================================================================
-- INVERSE de 20261208034100_zwilling_mein_fokus_profil_aktiv.sql — JAMAIS JOUÉ D'OFFICE (à la main).
-- GARDE : 55000 tant que read_from["zwilling:mein_fokus_1208"] = "an" ; 55000 si le corps en place de netz_schritt_fokus_meine
-- n'est ni celui de 20261208034100 (046cc62c33bde74a145823a4ad79c620) ni celui de 20261208034000 (c3f891ba113e3d62a221cae3f9f00437, rejouable).
-- Sinon : rend le corps de 20261208034000 à l'octet, puis retire netz_schritt_fokus_profil. Aucune donnée touchée.
-- =============================================================================
do $inv$
declare
  v_an boolean;
  v_m text;
begin
  begin
    select coalesce((select (c.value::text)::jsonb ->> 'zwilling:mein_fokus_1208' = 'an' from public.app_config c where c.key = 'read_from'), false) into v_an;
  exception when others then
    v_an := false;
  end;
  if v_an then
    raise exception 'inverse 20261208034100 : la clé zwilling:mein_fokus_1208 est AN — l''éteindre d''abord' using errcode = '55000';
  end if;
  select md5(p.prosrc) into v_m from pg_proc p where p.oid = to_regprocedure('public.netz_schritt_fokus_meine(uuid)');
  if v_m is null or v_m not in ('046cc62c33bde74a145823a4ad79c620', 'c3f891ba113e3d62a221cae3f9f00437') then
    raise exception 'inverse 20261208034100 : corps inconnu (md5 %) — rien n''est écrit', v_m using errcode = '55000';
  end if;
  execute $ddl$
create or replace function public.netz_schritt_fokus_meine(p_wer uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with offen as (
    select x.* from public.netz_motor_vorgaenge x where x.stand = 'offen' and x.herkunft = 'motor'
  ), traeger as (
    select f.funktion_id, coalesce(public.netz_motor_traeger(f.funktion_id, public.tagesbericht_heute()) ->> 'traeger', '') wer
      from (select distinct o.funktion_id from offen o where o.funktion_id is not null) f
  ), meine as (
    select o.*, case when exists (select 1 from traeger t where t.funktion_id = o.funktion_id and t.wer = p_wer::text) then 'funktion' else 'profil' end via
      from offen o
     where p_wer is not null
       and (exists (select 1 from traeger t where t.funktion_id = o.funktion_id and t.wer = p_wer::text)
            or public.netz_schritt_profil_offen(o.id, o.ablauf_id, o.nr, p_wer))
  )
  select jsonb_build_object('schritte', coalesce((
    select jsonb_agg(jsonb_build_object('vorgang', x.id, 'ablauf', x.ablauf_id, 'name', coalesce(nullif(b.name, ''), x.ablauf_id), 'nr', x.nr,
             'anzahl', (select count(*) from jsonb_array_elements(case when jsonb_typeof(b.schritte) = 'array' then b.schritte else '[]'::jsonb end) s),
             'titel', (select s ->> 'titel' from jsonb_array_elements(case when jsonb_typeof(b.schritte) = 'array' then b.schritte else '[]'::jsonb end) s where (s ->> 'nr') = x.nr::text limit 1),
             'frist', x.frist, 'via', x.via, 'funktion', coalesce(nullif(f.name, ''), x.funktion_id)) order by x.frist nulls last, x.eroeffnet_am, x.id)
      from meine x
      left join public.tagesbericht_ablaeufe b on b.id = x.ablauf_id
      left join public.tagesbericht_funktionen f on f.id = x.funktion_id), '[]'::jsonb));
$$;
revoke all on function public.netz_schritt_fokus_meine(uuid) from public, anon, authenticated;
grant execute on function public.netz_schritt_fokus_meine(uuid) to service_role;
$ddl$;
  drop function if exists public.netz_schritt_fokus_profil(uuid, text, int, uuid);
end
$inv$;
