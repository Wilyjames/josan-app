-- =============================================================================
-- 20260913090000_k2_divergenzmarke.sql : LE VERROU DE BASCULE
-- =============================================================================
-- POURQUOI. Tant que read_from vaut 'kv' partout, les lignes de recette sont
-- invisibles. C'est la bascule qui les fait remonter a l'ecran. Un geste qui
-- n'a pas atteint les tables laisse donc une DETTE, et cette dette doit
-- fermer l'interrupteur jusqu'a ce qu'un homme dise pourquoi il l'ouvre.

create table if not exists public.divergenz_marken (
  id             uuid primary key default gen_random_uuid(),
  geste          text not null check (geste in ('werksreset','wiederherstellung','kaskade','demo','manuell')),
  gesetzt_am     timestamptz not null default now(),
  wer            text,
  wer_id         uuid,
  grund          text,
  kv_stand       jsonb,
  tabellen_stand jsonb,
  aufgehoben_am  timestamptz,
  aufgehoben_von text,
  aufhebung_grund text
);
comment on table public.divergenz_marken is
  'Le magasin et les tables ne disent plus la meme chose. Tant qu''une marque est ouverte, aucun domaine ne passe en lecture tables.';

alter table public.divergenz_marken enable row level security;
create policy divergenz_marken_select on public.divergenz_marken
  for select to authenticated using (true);
-- Aucune ecriture cliente : on entre par les fonctions ci-dessous.
revoke all on public.divergenz_marken from anon;
grant select on public.divergenz_marken to authenticated;

create or replace function public.divergenz_offen()
returns boolean language sql stable
security definer set search_path = public, pg_temp
as $$ select exists (select 1 from public.divergenz_marken where aufgehoben_am is null) $$;

create or replace function public.divergenz_setzen(
  p_geste text, p_wer text, p_grund text,
  p_kv_stand jsonb default null, p_tabellen_stand jsonb default null)
returns uuid
language plpgsql security definer set search_path = public, pg_temp
as $$
declare v_id uuid;
begin
  insert into public.divergenz_marken (geste, wer, wer_id, grund, kv_stand, tabellen_stand)
  values (p_geste, coalesce(p_wer,'Administrator'), auth.uid(), p_grund, p_kv_stand, p_tabellen_stand)
  returning id into v_id;
  return v_id;
end $$;

-- La levee exige son motif : sans motif, pas de levee.
create or replace function public.divergenz_aufheben(p_wer text, p_grund text)
returns int
language plpgsql security definer set search_path = public, pg_temp
as $$
declare n int;
begin
  if nullif(btrim(coalesce(p_grund,'')),'') is null then
    raise exception 'Grund ist Pflicht' using errcode = '23514';
  end if;
  update public.divergenz_marken
     set aufgehoben_am = now(), aufgehoben_von = coalesce(p_wer,'Administrator'), aufhebung_grund = p_grund
   where aufgehoben_am is null;
  get diagnostics n = row_count;
  return n;
end $$;

revoke all on function public.divergenz_setzen(text,text,text,jsonb,jsonb) from public, anon, authenticated;
revoke all on function public.divergenz_aufheben(text,text) from public, anon;
grant execute on function public.divergenz_offen() to authenticated;
grant execute on function public.divergenz_setzen(text,text,text,jsonb,jsonb) to service_role;
grant execute on function public.divergenz_aufheben(text,text) to service_role;

-- La marque d'aujourd'hui, posee par cette migration elle-meme : les douze
-- reprises du 12.09 ont deverse le magasin dans les tables, et deux gestes
-- (sortie d'usine, restauration) ne savent pas encore les atteindre.
insert into public.divergenz_marken (geste, wer, grund, tabellen_stand)
select 'manuell', 'Migration K2',
       'Audit du 12.09 : la sortie d''usine et la restauration n''atteignent aucune table.',
       public.betriebsdaten_zaehlen()
 where not exists (select 1 from public.divergenz_marken where aufgehoben_am is null);