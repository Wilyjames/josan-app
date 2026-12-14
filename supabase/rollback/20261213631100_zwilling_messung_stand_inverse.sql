-- INVERSE de 20261213631100_zwilling_messung_stand (MESURE 361, 13.12.2026) : zwilling_messung_lesen(text) reprend le corps
-- de 20261213630000 à l'identique (sans `stand_quelle`) ; zwilling_messung_stand reste, plus personne ne l'appelle. Rien effacé.
create or replace function public.zwilling_messung_lesen(p_profil text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_ziel text;
  v_fn text;
  v_r jsonb;
  v_out jsonb := '{}'::jsonb;
begin
  if auth.uid() is null or cardinality(public.zwilling_verteil_profile(auth.uid())) = 0 then
    raise exception 'Nur für das Büro' using errcode = '42501';
  end if;
  if not public.zwilling_messung_an() then raise exception 'Die Messung ist ausgeschaltet' using errcode = '55000'; end if;
  if not public.zwilling_messung_darf(p_profil) then
    raise exception 'Nur der Träger dieses Profils' using errcode = '42501';
  end if;
  foreach v_ziel in array public.zwilling_messung_ziele(p_profil) loop
    v_fn := 'zwilling_messung_q_' || v_ziel;
    if to_regprocedure('public.' || v_fn || '(text)') is null then continue; end if;
    begin
      execute format('select public.%I($1)', v_fn) using p_profil into v_r;
    exception when others then v_r := null;   -- une source illisible : « nicht gemessen », jamais un zéro
    end;
    if v_r is null or jsonb_typeof(v_r) <> 'object' then continue; end if;
    v_out := v_out || jsonb_build_object(v_ziel, v_r || jsonb_build_object('seit', public.zwilling_messung_seit(v_ziel)));
  end loop;
  return jsonb_build_object('profil', p_profil, 'stand', now(), 'quellen', v_out);
end;
$$;
revoke all on function public.zwilling_messung_lesen(text) from public, anon;
grant execute on function public.zwilling_messung_lesen(text) to authenticated, service_role;
