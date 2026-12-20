-- =============================================================================
-- INVERSE de 20261217410200_c14_hand_beweis : zwilling_eine_hand_messen reprend le corps de 20261213650100 à l'octet ; les
-- fonctions c14_hand_* et c14_huelle sont retirées ; le journal public.sicherheit_journal_1217 reste. Aucune ligne effacée.
-- =============================================================================

do $c14hi$
begin
  if to_regprocedure('public.c14_hand_beleg(text,text,text)') is null or to_regprocedure('public.zwilling_messung_hand()') is null then return; end if;
  execute $c14$create or replace function public.zwilling_eine_hand_messen(p_element text, p_schluessel text, p_ergebnis text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_kat text;
  v_neu int;
begin
  ich := public.zwilling_messung_hand();
  if ich is not null then
    perform public.zwilling_eine_hand_garde();
  elsif not public.zwilling_alle_sinne_an() then
    raise exception 'Die eine Hand ist ausgeschaltet' using errcode = '55000';
  end if;
  if coalesce(p_ergebnis, '') not in ('ausgefuehrt', 'fehler') or coalesce(p_schluessel, '') !~ '^[0-9a-f]{16}\|[a-z_]{2,40}#[0-9]{1,2}\|[0-9]{1,9}$'
     or split_part(p_schluessel, '|', 2) is distinct from p_element then
    raise exception 'Ungültige Messung' using errcode = '22023';
  end if;
  select a.katalog_id into v_kat from public.zwilling_anker a where a.art = 'kette' and a.element = p_element;
  if v_kat is null then return jsonb_build_object('gemessen', false, 'grund', 'ohne_zeile'); end if;
  insert into public.zwilling_eine_hand_spur (schluessel, element, katalog_id, ergebnis, von) values (p_schluessel, p_element, v_kat, p_ergebnis, ich)
  on conflict (schluessel) do nothing;
  get diagnostics v_neu = row_count;
  if v_neu = 0 then return jsonb_build_object('gemessen', false, 'grund', 'schon_gemessen'); end if;
  perform public.zwilling_autonomie_messen(v_kat, p_ergebnis);
  return jsonb_build_object('gemessen', true, 'katalog_id', v_kat);
end;
$$$c14$;
  execute $c14$revoke all on function public.zwilling_eine_hand_messen(text, text, text) from public, anon$c14$;
  execute $c14$grant execute on function public.zwilling_eine_hand_messen(text, text, text) to authenticated, service_role$c14$;
end
$c14hi$;

drop function if exists public.c14_hand_abgelehnt(text, text, text);
drop function if exists public.c14_hand_beleg(text, text, text);
drop function if exists public.c14_huelle(text);
drop function if exists public.c14_hand_beweis_an();
