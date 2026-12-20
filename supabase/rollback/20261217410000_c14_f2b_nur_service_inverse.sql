-- =============================================================================
-- INVERSE de 20261217410000_c14_f2b_nur_service : zwilling_f2b_anwenden / zwilling_f2b_zurueck reprennent le corps de
-- 20261213700000 à l'octet ; les quatre fonctions c14_f2b_* sont retirées ; le journal public.sicherheit_journal_1217
-- RESTE (la trace). Aucune ligne effacée.
-- =============================================================================

do $c14i$
begin
  if to_regprocedure('public.zwilling_f2b_anwenden()') is null then return; end if;   -- 700000 absente : rien à rendre
  execute $c14$create or replace function public.zwilling_f2b_anwenden()
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  g record;
  v_out text[] := '{}';
  v_fr boolean := public.zwilling_fristen_wirken_an();
  v_ls boolean := public.zwilling_leitstand_an();
begin
  perform public.netz_frist_mindest_gf();
  if not v_fr and not v_ls then raise exception 'Ausgeschaltet' using errcode = '55000'; end if;
  for g in select * from public.zwilling_f2b_greffen_liste() loop
    continue when (g.teil = 'fristen' and not v_fr) or (g.teil = 'simulator' and not v_ls);
    perform public.zwilling_f2b_greffen(g.fn, g.motiv, g.neu, g.marke);
    v_out := v_out || btrim(g.marke);
  end loop;
  return jsonb_build_object('gesetzt', to_jsonb(v_out));
end;
$$$c14$;
  execute $c14$revoke all on function public.zwilling_f2b_anwenden() from public, anon$c14$;
  execute $c14$grant execute on function public.zwilling_f2b_anwenden() to authenticated, service_role$c14$;
  -- LE RETOUR : toutes les greffes retirées (toujours permis : il rend l'app d'hier). → { entfernt:[marque…] }
  execute $c14$create or replace function public.zwilling_f2b_zurueck()
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  g record;
  v_out text[] := '{}';
begin
  perform public.netz_frist_mindest_gf();
  for g in select * from public.zwilling_f2b_greffen_liste() loop
    if public.zwilling_f2b_entgreffen(g.fn, g.motiv, g.neu, g.marke) then v_out := v_out || btrim(g.marke); end if;
  end loop;
  return jsonb_build_object('entfernt', to_jsonb(v_out));
end;
$$$c14$;
  execute $c14$revoke all on function public.zwilling_f2b_zurueck() from public, anon$c14$;
  execute $c14$grant execute on function public.zwilling_f2b_zurueck() to authenticated, service_role$c14$;
end
$c14i$;

drop function if exists public.c14_f2b_garde(text);
drop function if exists public.c14_f2b_abgelehnt();
drop function if exists public.c14_f2b_spur(text, jsonb);
drop function if exists public.c14_f2b_nur_service_an();
