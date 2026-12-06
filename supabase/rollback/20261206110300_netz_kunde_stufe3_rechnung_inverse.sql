-- =============================================================================
-- INVERSE de 20261206110300_netz_kunde_stufe3_rechnung.sql (M40-W2, 06.12) — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) tant que read_from["netz:kunde_stufe3_1204"] = "an".
-- ① netz_kunde_stufe3_geld et ② netz_geld_stufe1_verlauf reprennent le corps de 20261204200310 À L'OCTET ;
-- ③ netz_kunde_stufe3_rechnungswort tombe. Mêmes droits. Aucune table, aucune donnée. 0 DELETE.
-- =============================================================================
do $inv$
begin
  if coalesce((select value->>'netz:kunde_stufe3_1204' from public.app_config where key='read_from'),'') = 'an' then
    raise exception 'Inverse 20261206110300 refusé : netz:kunde_stufe3_1204 est an' using errcode = '55000';
  end if;
end
$inv$;

-- ① netz_kunde_stufe3_geld, tel que 20261204200310 le pose (copie exacte)
create or replace function public.netz_kunde_stufe3_geld(p_ablauf text, p_nr int, p_signal text, p_schutz text)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_a public.tagesbericht_ablaeufe;
  v_text text := coalesce(p_ablauf, '') || ' ' || coalesce(p_signal, '');
begin
  if p_schutz = 'geld' then
    return true;
  end if;
  perform public.netz_schutz_cache(true);
  if (p_ablauf is not null and coalesce(current_setting('josan.nsk_' || md5('ablauf:' || p_ablauf), true), '') = 'geld')
     or (p_ablauf is not null and p_nr is not null
         and coalesce(current_setting('josan.nsk_' || md5('schritt:' || p_ablauf || '#' || p_nr::text), true), '') = 'geld')
     or (p_signal is not null and coalesce(current_setting('josan.nsk_' || md5('signal:' || p_signal), true), '') = 'geld') then
    return true;
  end if;
  if p_ablauf is not null then
    select * into v_a from public.tagesbericht_ablaeufe a where a.id = p_ablauf;
    if v_a.id is null then
      return true;   -- modèle illisible : dans le doute, de l'argent
    end if;
    v_text := v_text || ' ' || coalesce(v_a.name, '') || ' '
      || coalesce((select string_agg(coalesce(s ->> 'funktion_id', '') || ' ' || coalesce(s ->> 'titel', ''), ' ')
                     from jsonb_array_elements(case when jsonb_typeof(v_a.schritte) = 'array' then v_a.schritte else '[]'::jsonb end) s
                    where p_nr is null or (s ->> 'nr') = p_nr::text), '');
  end if;
  return public.netz_kunde_stufe3_geldwort(v_text);
end;
$$;
revoke all on function public.netz_kunde_stufe3_geld(text, int, text, text) from public, anon, authenticated;
grant execute on function public.netz_kunde_stufe3_geld(text, int, text, text) to service_role;

-- ② netz_geld_stufe1_verlauf, tel que 20261204200310 le pose (copie exacte)
create or replace function public.netz_geld_stufe1_verlauf(p_salz text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  if public.netz_geld_stufe1_an() and public.netz_kunde_stufe3_an() then   -- lot T14 (04.12) netz:kunde_stufe3_1204 : les sujets classés « geld » seuls, et le drapeau kunde_frei pour le jumeau (hier : —)
    return jsonb_build_object('geld_stufe1', jsonb_build_object('an', true, 'kunde_frei', true, 'geld', case when left(public.netz_schutz_cache(false), 1) <> 't' then '[]'::jsonb else coalesce((   -- lot T14
      select jsonb_agg(k.art || ':' || case when k.art = 'signal' and k.element ~ '[0-9A-Fa-f]{8}' then public.netz_zwilling_pseudo(k.element, p_salz) else k.element end order by k.art, k.element)   -- lot T14
        from public.netz_schutz_klassen k where coalesce(current_setting('josan.nsk_' || md5(k.art || ':' || k.element), true), '') = 'geld'), '[]'::jsonb) end));   -- lot T14
  end if;   -- lot T14
  if not public.netz_geld_stufe1_an() then
    return '{}'::jsonb;
  end if;
  if left(public.netz_schutz_cache(false), 1) <> 't' then
    return jsonb_build_object('geld_stufe1', jsonb_build_object('an', true, 'geld', '[]'::jsonb));
  end if;
  return jsonb_build_object('geld_stufe1', jsonb_build_object('an', true, 'geld', coalesce((
    select jsonb_agg(k.art || ':' || case when k.art = 'signal' and k.element ~ '[0-9A-Fa-f]{8}' then public.netz_zwilling_pseudo(k.element, p_salz) else k.element end
                     order by k.art, k.element)
      from public.netz_schutz_klassen k
     where coalesce(current_setting('josan.nsk_' || md5(k.art || ':' || k.element), true), '') in ('geld', 'kunde')), '[]'::jsonb)));
end;
$$;
revoke all on function public.netz_geld_stufe1_verlauf(text) from public, anon, authenticated;
grant execute on function public.netz_geld_stufe1_verlauf(text) to service_role;

-- ③ la fonction neuve tombe
drop function if exists public.netz_kunde_stufe3_rechnungswort(text);
