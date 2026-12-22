-- =============================================================================
-- AU-9.6 (audit du 22.12.2026, C2-PLAN-REGLER) — UNE FRIST POUR UN CLIENT. Clé fix:frist_kunde_1222.
-- La table zwilling_frist connaît trois portées : firma, projekt, profil. Ici : une quatrième, « kunde » (portee_ref = le nom
-- du client, comme il est écrit dans le plan). L'app l'applique à chaque Baustelle de ce client, aussi aux nouvelles.
--   · zwilling_frist_setzen : corps de 20261213090000 ; différences : « kunde » accepté clé AN (22023 sinon, comme hier),
--     l'enlever reste toujours permis, la réponse d'une Frist de client est la sienne. Droits et Verlauf inchangés.
--   · Le serveur ne connaît pas le client d'une Baustelle : zwilling_frist_wert et ses appelants ne changent pas.
-- Inverse : supabase/rollback/20261222181000_frist_kunde_1222_inverse.sql
-- =============================================================================
alter table public.zwilling_frist drop constraint if exists zwilling_frist_portee_check;
alter table public.zwilling_frist add constraint zwilling_frist_portee_check check (portee in ('firma', 'projekt', 'profil', 'kunde'));

create or replace function public.zwilling_frist_setzen(p_art text, p_element text, p_portee text, p_portee_ref text, p_wert numeric, p_einheit text, p_grund text default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_wer text;
  v_ref text := coalesce(btrim(p_portee_ref), '');
  v_alt public.zwilling_frist%rowtype;
begin
  ich := public.zwilling_regler_garde();
  v_wer := public.zwilling_regler_leitung(ich);
  if v_wer is null then raise exception 'Nur Geschäftsführung oder Administrator' using errcode = '42501'; end if;
  if p_art not in ('objektiv', 'schritt', 'relance', 'vorwarnung', 'veraltet') or p_portee not in ('firma', 'projekt', 'profil', 'kunde')
     -- fix:frist_kunde_1222 AUS : la portée « kunde » est refusée comme hier ; l'enlever reste permis
     or (p_portee = 'kunde' and (length(v_ref) > 200 or (p_wert is not null
         and coalesce((select c.value ->> 'fix:frist_kunde_1222' from public.app_config c where c.key = 'read_from'), '') <> 'an')))
     or coalesce(btrim(p_element), '') = '' or length(p_element) > 120
     or (p_portee = 'firma' and v_ref <> '') or (p_portee <> 'firma' and v_ref = '')
     or (p_portee = 'profil' and not (v_ref = any (public.zwilling_buero_profile())))
     or (p_wert is not null and (p_wert <= 0 or p_wert > 3650 or p_einheit not in ('werktage', 'tage', 'stunden')))
     or (p_art = 'schritt' and p_element !~ '^[a-z0-9_]{2,40}#[1-8]$') then
    raise exception 'Ungültige Frist' using errcode = '22023';
  end if;
  select * into v_alt from public.zwilling_frist f where f.art = p_art and f.element = p_element and f.portee = p_portee and f.portee_ref = v_ref for update;
  if p_wert is null then
    update public.zwilling_frist set aktiv = false, geaendert_am = now(), geaendert_von = ich
     where art = p_art and element = p_element and portee = p_portee and portee_ref = v_ref;
  else
    insert into public.zwilling_frist (art, element, portee, portee_ref, wert, einheit, herkunft, aktiv, geaendert_am, geaendert_von)
    values (p_art, p_element, p_portee, v_ref, p_wert, p_einheit, 'leitung', true, now(), ich)
    on conflict (art, element, portee, portee_ref) do update set wert = excluded.wert, einheit = excluded.einheit, herkunft = 'leitung',
      aktiv = true, geaendert_am = excluded.geaendert_am, geaendert_von = excluded.geaendert_von;
  end if;
  insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
  values ('frist', p_art || ':' || p_element || '@' || p_portee || coalesce(nullif(':' || v_ref, ':'), ''),
          case when v_alt.id is not null and v_alt.aktiv then jsonb_build_object('wert', v_alt.wert, 'einheit', v_alt.einheit) end,
          case when p_wert is not null then jsonb_build_object('wert', p_wert, 'einheit', p_einheit) end,
          nullif(btrim(coalesce(p_grund, '')), ''), ich, v_wer);
  if p_portee = 'kunde' and p_wert is not null then
    return jsonb_build_object('wert', p_wert, 'einheit', p_einheit, 'herkunft', 'leitung', 'portee', 'kunde', 'portee_ref', v_ref, 'geaendert_am', now());
  end if;
  return public.zwilling_frist_wert(p_art, p_element, case when p_portee = 'projekt' then v_ref end, case when p_portee = 'profil' then v_ref end);
end;
$$;
revoke all on function public.zwilling_frist_setzen(text, text, text, text, numeric, text, text) from public, anon;
grant execute on function public.zwilling_frist_setzen(text, text, text, text, numeric, text, text) to authenticated, service_role;
