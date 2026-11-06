-- =============================================================================
-- K3/wiedervorlage-geteilt · 06.11.2026 — DER REPORT EINER AUFFÄLLIGKEIT
-- (Datencenter, `wiedervorlage`) WIRD GETEILT : eine Tabelle statt localStorage.
-- =============================================================================
-- VORHER : src/modules/datencenter/zurueckstellung.js legte { id: { bis, fakt } }
--  im Browser ab, « nur auf diesem Gerät ». JETZT : eine Zeile je Auffälligkeit,
--  von jedem Gerät mit dem Recht gelesen und gesetzt.
-- Ein Report kommt nur an seinem Tag (bis) oder bei einem neuen Fakt (fakt) zurück
-- und schließt NIE die Auffälligkeit.
--
-- RECHT : public.authorize('schreiben.dateien') — dasselbe Recht, das im Client die
--  Knöpfe des Datencenters hütet (darfSchreiben("dateien", …) in DatencenterView).
--  GELESEN wird mit dem Recht, das die Anzeige hütet : 'ansicht.datencenter' (Menü
--  « Datencenter », roles.js ALLOW "datencenter" ; Menüpunkt App.jsx:3458). Wer
--  die Seite öffnen darf, sieht die Reports (auch ohne Schreibrecht, z. B. QM) ;
--  kein Konto ohne Ansicht, auch keine MA-Sitzung.
-- KEIN DELETE : keine DELETE-Policy, kein DELETE-Recht, kein DELETE hier. Einen
--  Report aufheben = zustand 'gehoben' (UPDATE) ; die Zeile bleibt als Spur.
-- REJOUABLE : if not exists / drop policy if exists / create or replace.
-- ROLLBACK (nur durch die Koordination, bewusst) :
--   drop table if exists public.datencenter_zurueckstellungen;
--   drop function if exists public.datencenter_zurueckstellung_stempel();
-- BANK : src/__tests__/k3-wiedervorlage-geteilt-pglite.test.js
-- =============================================================================

create table if not exists public.datencenter_zurueckstellungen (
  anomalie_id text primary key check (length(anomalie_id) between 1 and 500),
  bis         date not null,
  fakt        text not null default '',
  zustand     text not null default 'aktiv' check (zustand in ('aktiv', 'gehoben')),
  von         uuid,
  gesetzt_am  timestamptz not null default now()
);

alter table public.datencenter_zurueckstellungen enable row level security;

-- Der Server setzt Autor und Zeit selbst : der Client kann sie nicht vortäuschen.
create or replace function public.datencenter_zurueckstellung_stempel()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  new.von := auth.uid();
  new.gesetzt_am := now();
  return new;
end;
$$;

revoke all on function public.datencenter_zurueckstellung_stempel() from public, anon, authenticated;

drop trigger if exists datencenter_zurueckstellung_stempel on public.datencenter_zurueckstellungen;
create trigger datencenter_zurueckstellung_stempel
  before insert or update on public.datencenter_zurueckstellungen
  for each row execute function public.datencenter_zurueckstellung_stempel();

drop policy if exists dc_zurueck_lesen on public.datencenter_zurueckstellungen;
create policy dc_zurueck_lesen on public.datencenter_zurueckstellungen
  for select to authenticated
  using (public.authorize('ansicht.datencenter'));

drop policy if exists dc_zurueck_anlegen on public.datencenter_zurueckstellungen;
create policy dc_zurueck_anlegen on public.datencenter_zurueckstellungen
  for insert to authenticated
  with check (public.authorize('schreiben.dateien'));

drop policy if exists dc_zurueck_aendern on public.datencenter_zurueckstellungen;
create policy dc_zurueck_aendern on public.datencenter_zurueckstellungen
  for update to authenticated
  using (public.authorize('schreiben.dateien'))
  with check (public.authorize('schreiben.dateien'));

-- Rechte : lesen, anlegen, ändern. Kein DELETE, für niemanden.
revoke all on public.datencenter_zurueckstellungen from public, anon, authenticated;
grant select, insert, update on public.datencenter_zurueckstellungen to authenticated;
grant select, insert, update on public.datencenter_zurueckstellungen to service_role;

-- Klasse der Tabelle (Wache ① : « dans la migration QUI LA CRÉE », lot rouges-toleres 06.11.2026).
-- betrieb : von Dispo und Büro im Betrieb geschriebene Reports, kein Stammdatum und
-- keine Referenz ; sie ersetzt den localStorage-Eintrag, keinen KV-Schlüssel (quelle_key null).
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key) values
  ('datencenter_zurueckstellungen', 'betrieb',
   'K3/wiedervorlage-geteilt (06.11.2026) : Report einer Auffaelligkeit des Datencenters (bis, fakt, zustand), im Betrieb gesetzt und aufgehoben, '
   'nie geloescht. Ersetzt den Eintrag im localStorage, keine KV-Kopie.',
   null)
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();
