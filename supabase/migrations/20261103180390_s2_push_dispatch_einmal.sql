-- =============================================================================
-- LOT S2 (03.11.2026) — push-dispatch : EINE SIGNATUR GILT EINMAL.
-- =============================================================================
-- BEFUND : push_dispatch_tor(p_zeit, p_sig) (20260925090000) prüft HMAC und
--  Zeitfenster (−120 s / +30 s) — aber dieselbe (zeit, sig) öffnete die Tür
--  beliebig oft innerhalb dieser zwei Minuten : wer einen Aufruf der Uhr
--  mitliest (Logs, Proxy), konnte ihn wiederholen und push-dispatch Runden
--  drehen lassen.
--
-- WAS : push_dispatch_tor verbraucht die Signatur.
--  · public.push_dispatch_verbraucht (sig_sha text primary key, zeit bigint,
--    am timestamptz) — nur der Eigentümer liest/schreibt (RLS an, keine
--    Policy, kein Grant) ; gespeichert wird sha256(sig), nie die Signatur.
--  · push_dispatch_tor : dieselben Prüfungen wie bisher, DANN insert … on
--    conflict do nothing — schon verbraucht → false (401 in der Funktion).
--    Einträge älter als 10 Minuten werden beim Aufruf entfernt (das Fenster
--    ist 150 s). Die Funktion wird VOLATILE (sie schreibt).
--  Die Edge-Funktion bleibt, wie sie ist : sie fragt weiter push_dispatch_tor
--  (keine Reihenfolge zwischen Migration und Deploy nötig). Die Uhr
--  (push_uhr_ticken) rechnet je Tick eine neue Zeit und Signatur : sie trifft
--  die Sperre nie.
--
-- ROLLBACK : die Fassung aus 20260925090000_push_kette_zustellung.sql
--  (Zeilen 404–432) wieder einspielen ; drop table public.push_dispatch_verbraucht ;
--  delete from public.tabellen_klassen where tabelle = 'push_dispatch_verbraucht'.
-- Bank : src/__tests__/s2/s2-rechte-pglite.test.js
-- =============================================================================

create table if not exists public.push_dispatch_verbraucht (
  sig_sha text primary key,
  zeit    bigint not null,
  am      timestamptz not null default now()
);
alter table public.push_dispatch_verbraucht enable row level security;
revoke all on public.push_dispatch_verbraucht from public, anon, authenticated, service_role;

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('push_dispatch_verbraucht', 'system',
        'S2 (03.11.2026) : verbrauchte Signaturen der Push-Uhr (Schutz gegen Wiederholung), 10 Minuten, nur push_dispatch_tor.',
        null)
on conflict (tabelle) do nothing;

create or replace function public.push_dispatch_tor(p_zeit text, p_sig text)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_geheim text;
  v_jetzt bigint := floor(extract(epoch from now()))::bigint;
  v_t bigint;
  v_n int;
begin
  if coalesce(p_zeit, '') !~ '^[0-9]{10}$' or coalesce(p_sig, '') !~ '^[0-9a-f]{64}$' then
    return false;
  end if;
  v_t := p_zeit::bigint;
  if v_t < v_jetzt - 120 or v_t > v_jetzt + 30 then
    return false;
  end if;
  select s.decrypted_secret into v_geheim from vault.decrypted_secrets s
   where s.name = 'push_dispatch_secret';
  if v_geheim is null then
    return false;
  end if;
  if extensions.digest(encode(extensions.hmac(p_zeit, v_geheim, 'sha256'), 'hex'), 'sha256')
     <> extensions.digest(p_sig, 'sha256') then
    return false;
  end if;
  -- S2 : einmal. Gespeichert wird die Prüfsumme der Signatur, nicht sie selbst.
  delete from public.push_dispatch_verbraucht where am < now() - interval '10 minutes';
  insert into public.push_dispatch_verbraucht (sig_sha, zeit)
  values (encode(extensions.digest(p_zeit || ':' || p_sig, 'sha256'), 'hex'), v_t)
  on conflict (sig_sha) do nothing;
  get diagnostics v_n = row_count;
  return v_n = 1;
end $$;
revoke execute on function public.push_dispatch_tor(text, text) from public, anon, authenticated;
grant execute on function public.push_dispatch_tor(text, text) to service_role;
