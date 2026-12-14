-- INVERSE de 20261213740200_zwilling_q1_soll_garde (HF2 · Q1 #21, 13.12.2026). Il n'efface rien : zwilling_soll_setzen
-- reprend son corps de 20261213060000 (sans la garde sous clé) ; zwilling_q1_konzept_an reste (lecture seule de la clé).
-- Le vrai retour est la clé : zwilling:q1_konzept_1213 ≠ « an » → la garde ne joue pas, sans cet inverse.
create or replace function public.zwilling_soll_setzen(p_ziel text, p_geste text, p_wert numeric default null, p_einheit text default null,
  p_abgeleitet jsonb default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_alt public.zwilling_soll%rowtype;
  v_profil text;
begin
  ich := public.zwilling_soll_garde();
  if not public.zwilling_darf_regeln(ich) then raise exception 'Nur Geschäftsführung oder Administrator' using errcode = '42501'; end if;
  if p_ziel is null or p_ziel !~ '^(gesamt|glied:[1-7]|bedingung:[a-z_]{2,30})$' or p_geste not in ('bestaetigen', 'ersetzen', 'zuruecksetzen') then
    raise exception 'Ungültige Angabe' using errcode = '22023';
  end if;
  if p_geste <> 'zuruecksetzen' and (p_wert is null or p_wert < 0 or p_einheit not in ('anteil', 'stunden', 'faelle')
     or (p_einheit = 'anteil' and p_wert > 1)) then
    raise exception 'Ungültiger Wert' using errcode = '22023';
  end if;
  v_profil := case when 'chefin' = any (public.zwilling_konto_profile(ich)) then 'chefin' else 'master' end;
  select * into v_alt from public.zwilling_soll where ziel = p_ziel for update;
  if p_geste = 'zuruecksetzen' then
    update public.zwilling_soll set aktiv = false, geaendert_am = now(), geaendert_von = ich where ziel = p_ziel;
  else
    insert into public.zwilling_soll (ziel, wert, einheit, art, abgeleitet, aktiv, geaendert_am, geaendert_von)
    values (p_ziel, p_wert, p_einheit, case when p_geste = 'bestaetigen' then 'bestaetigt' else 'ersetzt' end, p_abgeleitet, true, now(), ich)
    on conflict (ziel) do update set wert = excluded.wert, einheit = excluded.einheit, art = excluded.art, abgeleitet = excluded.abgeleitet,
      aktiv = true, geaendert_am = excluded.geaendert_am, geaendert_von = excluded.geaendert_von;
  end if;
  insert into public.zwilling_soll_verlauf (ziel, vorher, nachher, von, von_profil)
  values (p_ziel, case when v_alt.ziel is null then null else jsonb_build_object('wert', v_alt.wert, 'art', v_alt.art, 'aktiv', v_alt.aktiv) end,
          jsonb_build_object('geste', p_geste, 'wert', p_wert, 'einheit', p_einheit), ich, v_profil);
  return jsonb_build_object('ziel', p_ziel, 'geste', p_geste, 'wert', p_wert);
end;
$$;
revoke all on function public.zwilling_soll_setzen(text, text, numeric, text, jsonb) from public, anon;
grant execute on function public.zwilling_soll_setzen(text, text, numeric, text, jsonb) to authenticated, service_role;
