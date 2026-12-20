-- =============================================================================
-- INVERSE de 20261204000100_ln_nummer_journal.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) tant que ln:projekt_buero_1203 est « an » (éteindre D'ABORD).
-- Retire ln_nummer_zuordnen et ln_nummer_verloren ; remet le corps de public.ln_nummer_ziehen(text, integer) de
-- 20261203004300 À L'IDENTIQUE (sans le journal). La table public.ln_nummer_journal et ses lignes RESTENT : c'est
-- la trace des numéros donnés (la retirer = retirer des données : décision humaine à part, hors de l'inverse).
-- À jouer AVANT l'inverse de 20261203004300 si les deux le sont. Aucune donnée touchée.
-- =============================================================================
do $inv$
begin
  if coalesce((select value->>'ln:projekt_buero_1203' from public.app_config where key='read_from'),'') = 'an' then
    raise exception 'Inverse 20261204000100 refusé : ln:projekt_buero_1203 est an' using errcode = '55000';
  end if;
end
$inv$;

drop function if exists public.ln_nummer_zuordnen(text, integer, integer, text);
drop function if exists public.ln_nummer_verloren(text, integer);

-- le tirage, corps d'origine (copié de 20261203004300, à l'identique)
create or replace function public.ln_nummer_ziehen(p_projekt_key text, p_jahr integer)
returns integer
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_ok boolean := false;
  v_n  integer;
  v_s  record;
  v_j  jsonb;
begin
  if not public.ln_nummer_an() then
    raise exception 'Diese Funktion ist noch nicht freigeschaltet (ln:projekt_buero_1203)' using errcode = '55000';
  end if;
  if auth.uid() is null then
    raise exception 'ln_nummer_ziehen: nicht angemeldet' using errcode = '42501';
  end if;
  if not coalesce(public.hat_recht('schreiben.ln'), false) then
    raise exception 'ln_nummer_ziehen: kein Schreibrecht auf die Leistungsnachweise' using errcode = '42501';
  end if;
  if p_projekt_key is null or p_projekt_key !~ '^[A-Za-z0-9_.:-]{1,80}$' then
    raise exception 'ln_nummer_ziehen: Projekt ungültig' using errcode = '22023';
  end if;
  if p_jahr is null or p_jahr < 2000 or p_jahr > 2999 then
    raise exception 'ln_nummer_ziehen: Jahr ungültig (%)', p_jahr using errcode = '22023';
  end if;
  for v_s in select s.value from public.app_state s where s.key in ('state:projekte', 'demo:state:projekte') loop
    begin
      v_j := v_s.value::jsonb;
    exception when others then
      v_j := null;
    end;
    if v_j is not null and jsonb_typeof(v_j) = 'array' and exists (
         select 1 from jsonb_array_elements(v_j) e(p)
          where jsonb_typeof(e.p) = 'object' and e.p ->> 'id' = p_projekt_key
            and e.p ->> 'ln_modus' = 'infrago_buero'
            and jsonb_typeof(e.p -> 'ln_buchstabe') = 'string' and e.p ->> 'ln_buchstabe' ~ '^[A-Z]$') then
      v_ok := true;
    end if;
  end loop;
  if not v_ok then
    raise exception 'ln_nummer_ziehen: kein Büro-Projekt mit Buchstabe (%)', p_projekt_key using errcode = 'P0002';
  end if;
  insert into public.ln_nummer_zaehler as z (projekt_key, jahr, n)
  values (p_projekt_key, p_jahr, 1)
  on conflict (projekt_key, jahr) do update set n = z.n + 1, geaendert_am = now()
  returning z.n into v_n;
  return v_n;
end
$function$;
revoke all on function public.ln_nummer_ziehen(text, integer) from public, anon;
grant execute on function public.ln_nummer_ziehen(text, integer) to authenticated, service_role;
comment on function public.ln_nummer_ziehen(text, integer) is
  'OF-1 (03.12.2026) : tire le numéro de LN suivant d''un projet Büro pour une année (1, 2, …), atomique, jamais réutilisé. Clé ln:projekt_buero_1203 (AUS = 55000).';

