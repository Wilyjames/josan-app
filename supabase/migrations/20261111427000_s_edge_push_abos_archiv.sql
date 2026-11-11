-- =============================================================================
-- M2.s-edge · 11.11.2026 · S-EDGE-01 — EIN TOTES PUSH-ABO WIRD ARCHIVIERT, NICHT
-- GELÖSCHT.
-- =============================================================================
-- BEFUND : push-dispatch löschte die Abos, deren Push-Dienst 404 / 410 meldet,
--  mit einem nackten DELETE (supabase/functions/push-dispatch/index.ts, ⑤).
--  Regel der Kampagne (PROTOCOLE §7) : man archiviert, man löscht nie. Nach dem
--  DELETE wusste niemand mehr, dass dieses Gerät je angemeldet war, noch wann
--  und warum es verschwand.
--
-- WAS : public.push_subscriptions_archiv (die Zeile ohne ihre Schlüssel) und
--  public.push_abos_archivieren(p_ids, p_grund) : in EINER Anweisung wandert
--  die Zeile aus dem Kreislauf (push_subscriptions) ins Archiv. Die fünfzehn
--  SQL-Leser von push_subscriptions (« hat dieser Empfänger ein Gerät ? »)
--  bleiben, wie sie sind : im Kreislauf steht nur, was lebt.
--  Die Schlüssel (p256dh / auth) werden NICHT archiviert : der Endpunkt ist
--  tot, sie öffnen nichts mehr und sind keine Betriebsdaten.
--  Nur service_role (push-dispatch ruft mit seinem Dienstschlüssel, nach
--  push_dispatch_tor).
--
-- NICHT GEÄNDERT : push_geraet_anmelden / push_geraet_austragen (M2.s-komm),
--  RLS und Rechte von push_subscriptions, keine bestehende Zeile.
--
-- REIHENFOLGE : diese Migration VOR push-dispatch v2 (11.11). Ohne sie fällt
--  die Funktion von selbst zurück : sie MARKIERT das Abo (abgelehnt_am) und
--  löscht nichts.
-- ROLLBACK : drop function if exists public.push_abos_archivieren(uuid[], text);
--   (die Tabelle push_subscriptions_archiv bleibt : sie ist das Archiv)
-- Bank : src/__tests__/m2-s-edge/push-dispatch-archiv-pglite.test.js
-- =============================================================================

create table if not exists public.push_subscriptions_archiv (
  id                    uuid primary key,
  profile_id            uuid,
  endpoint              text not null,
  user_agent            text,
  created_at            timestamptz,
  zuletzt_bestaetigt_am timestamptz,
  abgelehnt_am          timestamptz,
  archiviert_am         timestamptz not null default now(),
  grund                 text not null default 'tot' check (grund in ('tot', 'endpunkt_unbekannt'))
);
create index if not exists push_subscriptions_archiv_profil_idx
  on public.push_subscriptions_archiv (profile_id, archiviert_am);
alter table public.push_subscriptions_archiv enable row level security;
revoke all on public.push_subscriptions_archiv from public, anon, authenticated;
grant select, insert on public.push_subscriptions_archiv to service_role;

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('push_subscriptions_archiv', 'system',
        'S-EDGE-01 (11.11.2026) : Archiv der toten Push-Abos (404 / 410 des Push-Dienstes), ohne Schlüssel ; nur push_abos_archivieren.',
        null)
on conflict (tabelle) do nothing;

create or replace function public.push_abos_archivieren(p_ids uuid[], p_grund text default 'tot')
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_n integer;
begin
  if p_ids is null or coalesce(array_length(p_ids, 1), 0) = 0 then return 0; end if;
  if array_length(p_ids, 1) > 1000 then
    raise exception 'push_abos_archivieren : zu viele Abos' using errcode = '22023';
  end if;
  if coalesce(p_grund, '') not in ('tot', 'endpunkt_unbekannt') then
    raise exception 'push_abos_archivieren : unbekannter Grund' using errcode = '22023';
  end if;
  with weg as (
    delete from public.push_subscriptions s
     where s.id = any(p_ids)
    returning s.id, s.profile_id, s.endpoint, s.user_agent, s.created_at, s.zuletzt_bestaetigt_am, s.abgelehnt_am
  )
  insert into public.push_subscriptions_archiv
         (id, profile_id, endpoint, user_agent, created_at, zuletzt_bestaetigt_am, abgelehnt_am, grund)
  select w.id, w.profile_id, w.endpoint, w.user_agent, w.created_at, w.zuletzt_bestaetigt_am, w.abgelehnt_am, p_grund
    from weg w
  on conflict (id) do nothing;
  get diagnostics v_n = row_count;
  return v_n;
end $$;
revoke all on function public.push_abos_archivieren(uuid[], text) from public, anon, authenticated;
grant execute on function public.push_abos_archivieren(uuid[], text) to service_role;

comment on function public.push_abos_archivieren(uuid[], text) is
  'S-EDGE-01 : ein totes Push-Abo verlässt den Kreislauf und steht im Archiv (ohne Schlüssel). Nur service_role (push-dispatch).';
