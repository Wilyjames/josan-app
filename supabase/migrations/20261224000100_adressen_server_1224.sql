-- ============================================================
-- 20261224000100 · Z5-SERVER (24.12.2026) — LES ADRESSES PASSENT PAR NOTRE SERVEUR. PAS POSÉE (COORD2 seul pose).
-- Constat : le navigateur envoie lui-même les adresses (domiciles compris) à nominatim, photon et OSRM ; une adresse introuvable est
--   redemandée à chaque ouverture, une adresse trouvée n'est gardée qu'après un clic.
-- Pose (rejouable) : ① le magasin des réponses, nommées par une empreinte, lisible par le serveur seul ; ② le tour : une demande par
--   seconde et par service, 300 demandes neuves par compte et par heure ; ③ l'oubli : une réponse vide après 30 jours, un compteur après un jour.
-- Rien ne change pour l'app tant que la fonction Edge « adressen » n'est pas là et que read_from["fix:adressen_server_1224"] ≠ « an ».
-- Inverse : supabase/rollback/20261224000100_adressen_server_1224_inverse.sql. Banc : src/lib/__tests__/adressen-server-1224-pglite.test.js.
-- ============================================================
create table if not exists public.adressen_antwort_1224 (
  schluessel text primary key check (schluessel ~ '^[0-9a-f]{64}$'),
  daten jsonb not null check (pg_column_size(daten) <= 4096),
  leer boolean not null,
  am timestamptz not null default now()
);
create table if not exists public.adressen_reihe_1224 (
  dienst text primary key check (dienst in ('nominatim', 'photon', 'osrm')),
  frei_ab timestamptz not null default '-infinity'
);
create table if not exists public.adressen_konto_1224 (
  konto uuid not null, stunde timestamptz not null, n integer not null default 0, primary key (konto, stunde)
);
alter table public.adressen_antwort_1224 enable row level security;
alter table public.adressen_reihe_1224 enable row level security;
alter table public.adressen_konto_1224 enable row level security;
revoke all on table public.adressen_antwort_1224, public.adressen_reihe_1224, public.adressen_konto_1224 from public, anon, authenticated;
grant select, insert, update, delete on table public.adressen_antwort_1224, public.adressen_reihe_1224, public.adressen_konto_1224 to service_role;
comment on table public.adressen_antwort_1224 is '24.12.2026 · réponses des services de cartes, nommées par une empreinte. Le serveur seul lit et écrit.';

-- la réponse gardée ; rien si elle n'est pas là, ou vide depuis plus de 30 jours
create or replace function public.adressen_gemerkt_1224(p_schluessel text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select a.daten from public.adressen_antwort_1224 a
   where a.schluessel = p_schluessel and (not a.leer or a.am > now() - interval '30 days');
$$;

create or replace function public.adressen_merken_1224(p_schluessel text, p_daten jsonb, p_leer boolean)
returns void language sql volatile security definer set search_path = '' as $$
  insert into public.adressen_antwort_1224 as a (schluessel, daten, leer, am) values (p_schluessel, p_daten, p_leer, now())
  on conflict (schluessel) do update set daten = excluded.daten, leer = excluded.leer, am = excluded.am
   where a.leer;   -- un lieu trouvé ne s'efface pas par une réponse vide
$$;

-- le tour : millisecondes à attendre avant de demander ; -1 la file est trop longue ; -2 ce compte a assez demandé pour cette heure
create or replace function public.adressen_reihe_nehmen_1224(p_konto uuid, p_dienst text)
returns integer language plpgsql volatile security definer set search_path = '' as $$
declare
  v_jetzt timestamptz := clock_timestamp();
  v_frei timestamptz;
  v_n integer;
begin
  if p_konto is null then raise exception 'Konto fehlt' using errcode = '22023'; end if;
  if p_dienst is null or p_dienst not in ('nominatim', 'photon', 'osrm') then raise exception 'Dienst unbekannt' using errcode = '22023'; end if;
  insert into public.adressen_reihe_1224 (dienst) values (p_dienst) on conflict do nothing;
  select r.frei_ab into v_frei from public.adressen_reihe_1224 r where r.dienst = p_dienst for update;
  v_jetzt := clock_timestamp();
  v_frei := greatest(v_frei, v_jetzt);
  if v_frei > v_jetzt + interval '8 seconds' then return -1; end if;
  delete from public.adressen_konto_1224 k where k.stunde < v_jetzt - interval '1 day';
  insert into public.adressen_konto_1224 as k (konto, stunde, n) values (p_konto, date_trunc('hour', v_jetzt), 1)
    on conflict (konto, stunde) do update set n = k.n + 1 returning k.n into v_n;
  if v_n > 300 then return -2; end if;
  update public.adressen_reihe_1224 r set frei_ab = v_frei + interval '1100 milliseconds' where r.dienst = p_dienst;
  return ceil(extract(epoch from v_frei - v_jetzt) * 1000)::integer;
end;
$$;
revoke all on function public.adressen_gemerkt_1224(text) from public, anon, authenticated;
revoke all on function public.adressen_merken_1224(text, jsonb, boolean) from public, anon, authenticated;
revoke all on function public.adressen_reihe_nehmen_1224(uuid, text) from public, anon, authenticated;
grant execute on function public.adressen_gemerkt_1224(text) to service_role;
grant execute on function public.adressen_merken_1224(text, jsonb, boolean) to service_role;
grant execute on function public.adressen_reihe_nehmen_1224(uuid, text) to service_role;

-- les classes (werksreset, wache1)
do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('adressen_antwort_1224', 'betrieb', 'Z5 (24.12) : behaltene Antworten der Kartendienste; enthaelt Orte, bildet sich bei der naechsten Frage neu.', null, 0),
      ('adressen_reihe_1224', 'betrieb', 'Z5 (24.12) : wann der naechste Aufruf je Kartendienst dran ist; die Zeilen legt adressen_reihe_nehmen_1224 selbst wieder an.', null, 0),
      ('adressen_konto_1224', 'betrieb', 'Z5 (24.12) : Zaehler je Konto und Stunde, ein Tag.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;
