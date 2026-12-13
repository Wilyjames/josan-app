-- =============================================================================
-- Z1 Q7b (13.12.2026) : les écritures de MESURE du Zwilling, réservées au serveur lui-même et à la Leitung.
--
-- Constat (contre-audit Q7b, docs/z1-rapports/q7-securite-1213.md) : trois fonctions SECURITY DEFINER laissaient
-- N'IMPORTE QUEL compte du bureau (les 15 profils) écrire des mesures qui nourrissent le Soll et l'autonomie :
--   · zwilling_kette_woche_schreiben (140000) : les heures d'une semaine close, de 0 à 100000, écrites une fois par le
--     premier compte qui ouvre le Leitstand — un compte pouvait fausser l'historique ;
--   · zwilling_autonomie_melden (140000) : une pièce d'autonomie par (ligne, fait) ;
--   · zwilling_eine_hand_messen (120000) : une étape de Kette mesurée une fois.
-- Décision de Z1 : seulement le serveur lui-même (job, service_role, fonction appelante interne) ou la Leitung
-- (Geschäftsführung « chefin », Administrator « master ») ; jamais un compte du bureau quelconque. Une semaine close ne
-- se réécrit qu'avec trace (qui, quand, avant, après).
--
-- Ce que fait la migration :
--   ① zwilling_messung_hand() : la garde. Le serveur passe (jeton service_role, ou aucun jeton hors PostgREST : job,
--     fonction interne) et rend null ; la Leitung passe et rend son uid ; tout autre appelant : 42501 ;
--   ② les trois fonctions gardent signature, entrée, sortie et clés (AUS : 55000 comme hier) ; seule la garde change.
--     Leurs corps sont repris de 140000 / 120000, la garde de l'appelant mise à part ;
--   ③ zwilling_kette_woche_verlauf (RLS, aucune policy, aucun droit direct) et zwilling_kette_woche_korrigieren() :
--     la seule voie pour réécrire une ligne d'une semaine close — serveur ou Leitung, avec une raison ; chaque
--     changement laisse une ligne (montag, glied, vorher, nachher, von, am, grund). zwilling_kette_woche_schreiben
--     reste « écrite une fois » : elle n'écrase jamais.
-- Le chemin normal : l'écran (vorwocheSichern, autonomieMelden, eineHandMessen) avale déjà tout refus ; le geste n'est
-- jamais bloqué. Pour un compte hors Leitung, la mesure n'est simplement plus écrite.
-- Aucune donnée de paie ni de santé lue ou écrite. Aucune clé allumée. Rien n'est effacé.
-- ROLLBACK : supabase/rollback/20261213650100_q7b_messung_nur_server_leitung_inverse.sql (n'efface rien).
-- BANC : src/__tests__/q7-securite-1213/q7b-messung-nur-server-leitung-pglite.test.js
-- =============================================================================

-- ① la garde --------------------------------------------------------------------------------------------------------
create or replace function public.zwilling_messung_hand()
returns uuid language plpgsql stable security definer set search_path = '' as $$
declare
  v_rolle text := coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role', '');
  ich uuid := auth.uid();
begin
  -- le serveur : un jeton service_role, ou aucun jeton du tout hors de PostgREST (job, fonction interne)
  if v_rolle = 'service_role' or (v_rolle = '' and ich is null and session_user::text <> 'authenticator') then
    return null;
  end if;
  if ich is null or public.zwilling_regler_leitung(ich) is null then
    raise exception 'Nur die Geschäftsführung oder der Administrator' using errcode = '42501';
  end if;
  return ich;
end;
$$;
revoke all on function public.zwilling_messung_hand() from public, anon, authenticated;
grant execute on function public.zwilling_messung_hand() to service_role;

-- ② les trois écritures de mesure -------------------------------------------------------------------------------------
create or replace function public.zwilling_kette_woche_schreiben(p_montag date, p_glieder jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_neu int := 0;
  k text;
  v jsonb;
  v_n int;
begin
  ich := public.zwilling_messung_hand();
  if ich is not null then
    perform public.zwilling_leitstand_garde();
  elsif not public.zwilling_leitstand_an() then
    raise exception 'Ausgeschaltet' using errcode = '55000';
  end if;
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
  ich := public.zwilling_messung_hand();
  if ich is not null then
    perform public.zwilling_leitstand_garde();
  elsif not public.zwilling_leitstand_an() then
    raise exception 'Ausgeschaltet' using errcode = '55000';
  end if;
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
$$;
revoke all on function public.zwilling_eine_hand_messen(text, text, text) from public, anon;
grant execute on function public.zwilling_eine_hand_messen(text, text, text) to authenticated, service_role;

-- ③ réécrire une semaine close : seulement avec trace ------------------------------------------------------------------
create table if not exists public.zwilling_kette_woche_verlauf (
  nr      bigint generated always as identity primary key,
  montag  date not null check (extract(isodow from montag) = 1),
  glied   int  not null check (glied between 1 and 7),
  vorher  numeric,
  nachher numeric,
  von     uuid,
  am      timestamptz not null default now(),
  grund   text not null check (length(btrim(grund)) between 3 and 300)
);
comment on table public.zwilling_kette_woche_verlauf is
  'Z1 Q7b (20261213650100) : chaque réécriture d''une ligne de zwilling_kette_woche (qui, quand, avant, après, raison). von null = le serveur. Nur über RPC. Nie löschen.';
alter table public.zwilling_kette_woche_verlauf enable row level security;
revoke all on table public.zwilling_kette_woche_verlauf from public, anon, authenticated;

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('zwilling_kette_woche_verlauf', 'betrieb', 'Z1 Q7b (13.12) : Verlauf jeder Korrektur einer abgeschlossenen Woche der Kette (wer, wann, vorher, nachher, Grund), folgt zwilling_kette_woche.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;

comment on table public.zwilling_kette_woche is
  'Z1 (13.12.2026) : la chaîne de l''heure d''une semaine close, maillon par maillon (null = nicht gemessen). Écrite une fois (serveur ou Leitung, Q7b 650100) ; réécrite seulement par zwilling_kette_woche_korrigieren, avec trace dans zwilling_kette_woche_verlauf. Nur über RPC. Nie löschen.';

create or replace function public.zwilling_kette_woche_korrigieren(p_montag date, p_glieder jsonb, p_grund text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  k text;
  v jsonb;
  v_neu numeric;
  v_alt numeric;
  v_da boolean;
  v_geaendert int := 0;
begin
  ich := public.zwilling_messung_hand();
  if ich is not null then
    perform public.zwilling_leitstand_garde();
  elsif not public.zwilling_leitstand_an() then
    raise exception 'Ausgeschaltet' using errcode = '55000';
  end if;
  if p_montag is null or extract(isodow from p_montag) <> 1 or p_montag >= public.zwilling_montag_heute()
     or p_montag < public.zwilling_montag_heute() - 84 or jsonb_typeof(p_glieder) is distinct from 'object' then
    raise exception 'Ungültige Woche' using errcode = '22023';
  end if;
  if p_grund is null or length(btrim(p_grund)) not between 3 and 300 then
    raise exception 'Ein Grund ist nötig' using errcode = '22023';
  end if;
  for k, v in select * from jsonb_each(p_glieder) loop
    if k !~ '^[1-7]$' or not (jsonb_typeof(v) = 'null' or (jsonb_typeof(v) = 'number' and (v #>> '{}')::numeric >= 0 and (v #>> '{}')::numeric < 100000)) then
      raise exception 'Ungültiger Wert' using errcode = '22023';
    end if;
  end loop;
  for k, v in select * from jsonb_each(p_glieder) loop
    v_neu := case when jsonb_typeof(v) = 'null' then null else (v #>> '{}')::numeric end;
    select true, w.stunden into v_da, v_alt from public.zwilling_kette_woche w where w.montag = p_montag and w.glied = k::int for update;
    if coalesce(v_da, false) and v_alt is not distinct from v_neu then
      v_da := null;
      continue;
    end if;
    if coalesce(v_da, false) then
      update public.zwilling_kette_woche set stunden = v_neu, geschrieben_am = now(), geschrieben_von = ich
       where montag = p_montag and glied = k::int;
    else
      insert into public.zwilling_kette_woche (montag, glied, stunden, geschrieben_von) values (p_montag, k::int, v_neu, ich);
      v_alt := null;
    end if;
    insert into public.zwilling_kette_woche_verlauf (montag, glied, vorher, nachher, von, grund)
    values (p_montag, k::int, v_alt, v_neu, ich, btrim(p_grund));
    v_geaendert := v_geaendert + 1;
    v_da := null;
    v_alt := null;
  end loop;
  return jsonb_build_object('montag', p_montag, 'geaendert', v_geaendert);
end;
$$;
revoke all on function public.zwilling_kette_woche_korrigieren(date, jsonb, text) from public, anon;
grant execute on function public.zwilling_kette_woche_korrigieren(date, jsonb, text) to authenticated, service_role;
