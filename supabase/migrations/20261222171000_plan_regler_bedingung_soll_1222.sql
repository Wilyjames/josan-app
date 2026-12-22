-- =============================================================================
-- PLAN 1222 · REGLER (C2-PLAN-REGLER, 22.12.2026) — LE SOLL D'UNE BEDINGUNG (concept §4 : chaque boucle a son Soll réglable).
-- Depuis 20261213740200 (clé zwilling:q1_konzept_1213, an en prod), zwilling_soll_setzen refuse TOUJOURS « bedingung:* » : « le
-- serveur n'en garde aucune mesure ». Il en garde une : la file des cas (zwilling_fakten). Sous planspiel:plan_konzept_1222, ce
-- Soll est accepté quand la file est fraîche ; sans mesure, refusé comme avant.
-- Corps repris de 20261213740200 ; seule différence : ce bloc. Clé AUS : même résultat qu'hier. Droits inchangés (Leitung),
-- Verlauf inchangé (zwilling_soll_verlauf). Aucune table neuve.
-- Inverse : supabase/rollback/20261222171000_plan_regler_bedingung_soll_1222_inverse.sql
-- =============================================================================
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
      -- PLAN 1222 (clé planspiel:plan_konzept_1222) : la file des cas EST la mesure d'une Bedingung. Elle est fraîche si le Büro l'a
      -- redite dans les 35 derniers jours (la même durée que pour un maillon). AUS : refusée, comme hier.
      if coalesce((select c.value ->> 'planspiel:plan_konzept_1222' from public.app_config c where c.key = 'read_from'), '') <> 'an'
         or not exists (select 1 from public.zwilling_fakten z where z.quelle = 'kompass' and z.letzte_am >= now() - interval '35 days') then
        raise exception 'Diese Bedingung wird nicht gemessen' using errcode = '23514';
      end if;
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
