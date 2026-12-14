-- =============================================================================
-- INVERSE de 20261214120200_autopilot_autonomie.sql — les corps d'hier à l'octet :
--   zwilling_autonomie_grenze (20261214110000), zwilling_autonomie_stufe (20261213090000), zwilling_autonomie_setzen
--   (20261213775000), autopilot_an / autopilot_tx (20261214120000). Mêmes droits.
-- La table zwilling_selbststaendigkeit et les briques (zwilling_autopilot_projekte, zwilling_autopilot_frei, zwilling_selbst_*,
-- autopilot_bereich, autopilot_stufe, zwilling_selbststaendigkeit_lesen / _setzen) RESTENT, inertes : plus aucun corps d'hier
-- ne les appelle ; les deux portes répondent 55000 (clé AUS). Aucune ligne effacée.
-- =============================================================================
create or replace function public.zwilling_autonomie_grenze(p_id text)
returns int language sql stable security definer set search_path = '' as $$
  select case
    when k.modul = 'lohn' then 1
    when exists (select 1 from public.zwilling_anker a where a.katalog_id = k.id and a.art = 'regel'
                  and a.element in ('lohn_ist_abweichung', 'monat_nicht_abschliessbar', 'lohn_abrechnung_ungesehen', 'abwesenheit_offen')) then 2
    when k.domaene = 'geld' then 3
    when public.zwilling_stufe5_tx() and public.zwilling_stufe5_schwelle(k.id) is not null then 5
    else 4 end
    from public.zwilling_katalog k where k.id = p_id;
$$;
revoke all on function public.zwilling_autonomie_grenze(text) from public, anon, authenticated;
grant execute on function public.zwilling_autonomie_grenze(text) to service_role;

create or replace function public.zwilling_autonomie_stufe(p_id text)
returns int language sql stable security definer set search_path = '' as $$
  select least(coalesce((select a.stufe from public.zwilling_autonomie a where a.katalog_id = p_id),
                        (select case when k.art = 'aktion' then 2 else 1 end from public.zwilling_katalog k where k.id = p_id)),
               public.zwilling_autonomie_grenze(p_id));
$$;
revoke all on function public.zwilling_autonomie_stufe(text) from public, anon, authenticated;
grant execute on function public.zwilling_autonomie_stufe(text) to service_role;

create or replace function public.zwilling_autonomie_setzen(p_id text, p_stufe int, p_grund text default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_alt int;
  v_grenze int;
  v_erlaubt int;
begin
  ich := public.zwilling_regler_garde();
  if public.zwilling_regler_leitung(ich) is distinct from 'chefin' then
    raise exception 'Nur die Geschäftsführung stellt die Selbstständigkeit ein' using errcode = '42501';
  end if;
  if not exists (select 1 from public.zwilling_katalog where id = p_id) or p_stufe is null or p_stufe < 1 or p_stufe > 5 then
    raise exception 'Ungültige Stufe' using errcode = '22023';
  end if;
  if p_stufe = 5 then
    if not public.zwilling_stufe5_an() then raise exception 'Stufe 5 gibt es noch nicht' using errcode = '0A000'; end if;
    return public.zwilling_stufe5_setzen(p_id, null, null, p_grund);
  end if;
  v_alt := public.zwilling_autonomie_stufe(p_id);
  v_grenze := public.zwilling_autonomie_grenze(p_id);
  if p_stufe > v_grenze then raise exception 'Über der Grenze dieser Zeile' using errcode = '23514'; end if;
  v_erlaubt := (public.zwilling_autonomie_verlauf(p_id) ->> 'erlaubt')::int;
  if p_stufe > 2 and p_stufe > v_alt and p_stufe > v_erlaubt then
    raise exception 'Noch zu wenig gemessener Verlauf' using errcode = '23P01';
  end if;
  insert into public.zwilling_autonomie (katalog_id, stufe, geaendert_am, geaendert_von) values (p_id, p_stufe, now(), ich)
  on conflict (katalog_id) do update set stufe = excluded.stufe, geaendert_am = excluded.geaendert_am, geaendert_von = excluded.geaendert_von;
  update public.zwilling_stufe5 set aktiv = false where katalog_id = p_id and aktiv;
  insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
  values ('autonomie', p_id, jsonb_build_object('stufe', v_alt), jsonb_build_object('stufe', p_stufe), nullif(btrim(coalesce(p_grund, '')), ''), ich, 'chefin');
  return jsonb_build_object('id', p_id, 'stufe', p_stufe, 'vorher', v_alt, 'grenze', v_grenze);
end;
$$;
revoke all on function public.zwilling_autonomie_setzen(text, int, text) from public, anon;
grant execute on function public.zwilling_autonomie_setzen(text, int, text) to authenticated, service_role;

create or replace function public.autopilot_an(p_domaene text)
returns boolean language sql stable security definer set search_path = '' as $$
  select case
    when p_domaene is null or p_domaene not in ('netz', 'plan', 'terrain', 'ln', 'geld', 'res', 'verw', 'komm') then false
    else coalesce((select (c.value ->> 'zwilling:autopilot_1214') = 'an'
                      and (p_domaene = 'netz' or (c.value ->> ('autopilot:' || p_domaene || '_1214')) = 'an')
                     from public.app_config c where c.key = 'read_from'), false)
  end;
$$;
revoke all on function public.autopilot_an(text) from public, anon, authenticated;
grant execute on function public.autopilot_an(text) to service_role;

create or replace function public.autopilot_tx(p_domaene text)
returns boolean language plpgsql volatile security definer set search_path = '' as $$
declare k jsonb;
begin
  if p_domaene is null or p_domaene not in ('netz', 'plan', 'terrain', 'ln', 'geld', 'res', 'verw', 'komm') then
    return false;
  end if;
  k := public.autopilot_karte_tx();
  return coalesce(k ->> 'zwilling:autopilot_1214', '') = 'an'
     and (p_domaene = 'netz' or coalesce(k ->> ('autopilot:' || p_domaene || '_1214'), '') = 'an');
end;
$$;
revoke all on function public.autopilot_tx(text) from public, anon, authenticated;
grant execute on function public.autopilot_tx(text) to service_role;
