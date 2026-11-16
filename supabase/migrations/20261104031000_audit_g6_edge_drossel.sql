-- =============================================================================
-- AUDIT 04.11.2026 · AUD-BACK-G6-028 — DIE DROSSEL VON assistent-ki (40 / 10 min)
-- UND kartenlink (30 / 10 min) LEBT NUR IM SPEICHER EINER INSTANZ.
-- =============================================================================
-- BEFUND : `const zaehler = new Map()` im Modul ; jede neue Instanz (Kaltstart,
--  zweite Instanz unter Last) beginnt bei null — die Grenze gilt je Instanz,
--  nicht je Konto.
--
-- WAS : public.edge_drossel (konto, bereich, am) + public.edge_drossel_zaehlen
--  (p_uid, p_bereich, p_max, p_fenster_s) : unter einem Transaktions-Riegel je
--  (Konto, Bereich) werden die Zeilen ausserhalb des Fensters gelöscht, gezählt,
--  und — unter der Grenze — eine Zeile gesetzt ; Rückgabe true = erlaubt.
--  Bereiche geschlossen ('assistent_ki', 'kartenlink'), p_max 1–200, Fenster
--  60–3600 s. Nur service_role (die Funktionen rufen mit ihrem Dienstschlüssel,
--  nach der Prüfung des JWT). Die Funktionen behalten die Map als Rückfall,
--  wenn die RPC nicht antwortet (dann gilt wie bisher die Grenze je Instanz).
--
-- NICHT GEÄNDERT : die Grenzen (40 / 30 je 10 min), die Antworten (429).
--
-- ROLLBACK : drop function if exists public.edge_drossel_zaehlen(uuid, text, int, int);
--   drop table if exists public.edge_drossel;
--   (die Funktionen fallen ohne RPC von selbst auf die Map zurück)
-- Bank : src/__tests__/audit-g6/g6-edge-drossel-pglite.test.js
-- =============================================================================

create table if not exists public.edge_drossel (
  konto   uuid not null,
  bereich text not null check (bereich in ('assistent_ki', 'kartenlink')),
  am      timestamptz not null default now()
);
create index if not exists edge_drossel_konto_idx on public.edge_drossel (konto, bereich, am);
alter table public.edge_drossel enable row level security;
revoke all on public.edge_drossel from public, anon, authenticated;

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('edge_drossel', 'system',
        'AUD-BACK-G6-028 (04.11.2026) : Zähler der Drossel von assistent-ki / kartenlink, 10 Minuten, nur edge_drossel_zaehlen.',
        null)
on conflict (tabelle) do nothing;

create or replace function public.edge_drossel_zaehlen(p_uid uuid, p_bereich text, p_max int, p_fenster_s int default 600)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_n int;
begin
  if p_uid is null or p_bereich not in ('assistent_ki', 'kartenlink')
     or p_max is null or p_max not between 1 and 200
     or coalesce(p_fenster_s, 0) not between 60 and 3600 then
    raise exception 'edge_drossel_zaehlen : ungültige Angaben' using errcode = '22023';
  end if;
  perform pg_advisory_xact_lock(hashtext('edge_drossel:' || p_uid::text || ':' || p_bereich));
  delete from public.edge_drossel
   where konto = p_uid and bereich = p_bereich and am < now() - make_interval(secs => p_fenster_s);
  select count(*) into v_n from public.edge_drossel where konto = p_uid and bereich = p_bereich;
  if v_n >= p_max then return false; end if;
  insert into public.edge_drossel (konto, bereich) values (p_uid, p_bereich);
  return true;
end $$;
revoke all on function public.edge_drossel_zaehlen(uuid, text, int, int) from public, anon, authenticated;
grant execute on function public.edge_drossel_zaehlen(uuid, text, int, int) to service_role;
