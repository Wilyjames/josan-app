-- ============================================================
-- HF2 · Q1 #21 (13.12.2026) — PAS D'OBJECTIF SANS MESURE FRAÎCHE, À TOUTES LES PORTES (clé zwilling:q1_konzept_1213)
-- Avant : la garde « mesure fraîche » n'existait que dans zwilling_leitstand_soll_setzen (20261213140000) ; l'onglet Ziele
-- (KettenZiele → zwilling_soll_setzen) l'évitait, et « bedingung:* » n'était jamais contrôlé.
-- Ici : zwilling_soll_setzen (corps le plus récent : 20261213060000, seule définition) reçoit la garde, SOUS LA CLÉ —
-- toutes les portes passent par elle (le Leitstand l'appelle aussi). Clé AUS : corps d'hier au caractère près (la seule
-- différence est le bloc sous `zwilling_q1_konzept_an()`, faux sans la clé). Aucune table neuve, aucune ligne effacée ;
-- droits inchangés (revoke / grant redits à l'identique). Inverse : supabase/rollback/20261213740200_zwilling_q1_soll_garde_inverse.sql
-- (le corps de 20261213060000, n'efface rien).
-- ============================================================
create or replace function public.zwilling_q1_konzept_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'zwilling:q1_konzept_1213' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.zwilling_q1_konzept_an() from public, anon, authenticated;   -- Z1 13.12 (t6 q7c) : convention du jour, service_role seul ; lue par zwilling_soll_setzen (security definer)
grant execute on function public.zwilling_q1_konzept_an() to service_role;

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
  -- HF2 · Q1 #21 (clé zwilling:q1_konzept_1213) : pas d'objectif sans mesure fraîche, quelle que soit la porte (onglet Ziele,
  -- Leitstand, appel direct). Un maillon : une semaine mesurée dans les 5 dernières ; « gesamt » : maillon 1 et un maillon ≥ 5
  -- mesurés ; une Bedingung : le serveur n'en garde aucune mesure — refusée. « zuruecksetzen » reste toujours permis.
  if p_geste <> 'zuruecksetzen' and public.zwilling_q1_konzept_an() then
    if p_ziel like 'bedingung:%' then
      raise exception 'Diese Bedingung wird nicht gemessen' using errcode = '23514';
    elsif p_ziel like 'glied:%' then
      if not exists (select 1 from public.zwilling_kette_woche w where w.glied = split_part(p_ziel, ':', 2)::int and w.stunden is not null
                      and w.montag >= public.zwilling_montag_heute() - 35) then
        raise exception 'Dieses Glied wird nicht gemessen' using errcode = '23514';
      end if;
    elsif p_ziel = 'gesamt' then
      if not exists (select 1 from public.zwilling_kette_woche w where w.glied = 1 and w.stunden > 0 and w.montag >= public.zwilling_montag_heute() - 35)
         or not exists (select 1 from public.zwilling_kette_woche w where w.glied >= 5 and w.stunden is not null and w.montag >= public.zwilling_montag_heute() - 35) then
        raise exception 'Das Gesamt-Soll braucht eine gemessene Kette' using errcode = '23514';
      end if;
    end if;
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
