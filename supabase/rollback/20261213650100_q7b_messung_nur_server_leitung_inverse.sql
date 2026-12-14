-- =============================================================================
-- INVERSE de 20261213650100_q7b_messung_nur_server_leitung.sql — n'efface rien.
--   · les trois écritures de mesure reprennent mot pour mot leurs corps de 20261213140000 / 20261213120000 (tout compte
--     du bureau, l'état d'avant Q7b) ;
--   · zwilling_kette_woche_korrigieren et zwilling_messung_hand ne sont plus exécutables (aucune fonction supprimée) ;
--   · la table zwilling_kette_woche_verlauf et sa classe RESTENT, avec leurs lignes (la trace ne s'efface jamais).
-- =============================================================================

create or replace function public.zwilling_kette_woche_schreiben(p_montag date, p_glieder jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_neu int := 0;
  k text;
  v jsonb;
  v_n int;
begin
  ich := public.zwilling_leitstand_garde();
  if p_montag is null or extract(isodow from p_montag) <> 1 or p_montag >= public.zwilling_montag_heute()
     or p_montag < public.zwilling_montag_heute() - 84 or jsonb_typeof(p_glieder) is distinct from 'object' then
    raise exception 'Ungültige Woche' using errcode = '22023';
  end if;
  for k, v in select * from jsonb_each(p_glieder) loop
    if k !~ '^[1-7]$' or not (jsonb_typeof(v) = 'null' or (jsonb_typeof(v) = 'number' and (v #>> '{}')::numeric >= 0 and (v #>> '{}')::numeric < 100000)) then
      raise exception 'Ungültiger Wert' using errcode = '22023';
    end if;
  end loop;
  for k, v in select * from jsonb_each(p_glieder) loop
    insert into public.zwilling_kette_woche (montag, glied, stunden, geschrieben_von)
    values (p_montag, k::int, case when jsonb_typeof(v) = 'null' then null else (v #>> '{}')::numeric end, ich)
    on conflict (montag, glied) do nothing;
    get diagnostics v_n = row_count;
    v_neu := v_neu + v_n;
  end loop;
  return jsonb_build_object('montag', p_montag, 'neu', v_neu);
end;
$$;
revoke all on function public.zwilling_kette_woche_schreiben(date, jsonb) from public, anon;
grant execute on function public.zwilling_kette_woche_schreiben(date, jsonb) to authenticated, service_role;

create or replace function public.zwilling_autonomie_melden(p_katalog_id text, p_ref text, p_ergebnis text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_n int;
begin
  ich := public.zwilling_leitstand_garde();
  if p_katalog_id is null or not exists (select 1 from public.zwilling_katalog where id = p_katalog_id)
     or p_ref is null or length(btrim(p_ref)) not between 1 and 200 or p_ergebnis not in ('ausgefuehrt', 'korrigiert', 'fehler') then
    raise exception 'Ungültige Meldung' using errcode = '22023';
  end if;
  insert into public.zwilling_autonomie_beleg (katalog_id, ref, ergebnis, von) values (p_katalog_id, btrim(p_ref), p_ergebnis, ich)
  on conflict (katalog_id, ref) do nothing;
  get diagnostics v_n = row_count;
  if v_n = 1 then
    perform public.zwilling_autonomie_messen(p_katalog_id, p_ergebnis);
  end if;
  return jsonb_build_object('id', p_katalog_id, 'neu', v_n = 1, 'verlauf', public.zwilling_autonomie_verlauf(p_katalog_id));
end;
$$;
revoke all on function public.zwilling_autonomie_melden(text, text, text) from public, anon;
grant execute on function public.zwilling_autonomie_melden(text, text, text) to authenticated, service_role;

create or replace function public.zwilling_eine_hand_messen(p_element text, p_schluessel text, p_ergebnis text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_kat text;
  v_neu int;
begin
  ich := public.zwilling_eine_hand_garde();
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
$$;
revoke all on function public.zwilling_eine_hand_messen(text, text, text) from public, anon;
grant execute on function public.zwilling_eine_hand_messen(text, text, text) to authenticated, service_role;

revoke all on function public.zwilling_kette_woche_korrigieren(date, jsonb, text) from public, anon, authenticated, service_role;
revoke all on function public.zwilling_messung_hand() from public, anon, authenticated, service_role;

comment on table public.zwilling_kette_woche is
  'Z1 (13.12.2026) : la chaîne de l''heure d''une semaine close, maillon par maillon (null = nicht gemessen). Écrite une fois. Nur über RPC. Nie löschen.';
