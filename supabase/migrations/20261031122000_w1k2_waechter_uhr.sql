-- =============================================================================
-- 20261031122000_w1k2_waechter_uhr.sql : DIE UHR DER WÄCHTER.
-- =============================================================================
-- QCM Q-143 (ID W1K.2), Entscheid des Inhabers, Wortlaut:
--   « Cloches automatiques sans navigateur ouvert » → « a) Oui, tâche serveur
--     (1–2 jours de travail) ».
--
-- DER BEFUND (RENDU 6523029536, Punkt 2, fix/w1k-waechter-gate). Die Glocken
-- der Unterkunft-Prüfung (Freigabe an den MA, Leerstand, Bedarf) entstehen nur,
-- wenn ein Profil mit `schreiben.unterkunft` ONLINE ist; dasselbe gilt für die
-- Tankbeleg-Mahnung (10-M5). Niemand am Schirm, keine Glocke — und am Montag
-- liegt die Mahnung des Freitags nicht vor.
--
-- UND ES GIBT SCHON SERVER-ARBEIT, DIE NIE LIEF. Drei Aufgaben des 17. und
-- 18.07 planen sich selbst — aber NUR, wenn pg_cron da ist. pg_cron kam erst
-- am 25.09 (20260925090100_push_kette_die_uhr.sql), und jene Migration sagt es
-- ausdrücklich: « Les trois taches dormantes … ne sont PAS rattrapees : deux
-- d entre elles creent des avis, donc des pushes. Les planifier est une
-- decision a part. » Diese Entscheidung ist jetzt getroffen, und zwar vom
-- Inhaber. Sie werden hier nachgeholt — unter EINEM Schalter.
--
-- WAS DIESE MIGRATION TUT, UND NICHTS SONST:
--   ① `waechter_uhr` — EIN Schalter (`aktiv`, standardmäßig false) und der
--      Puls. Angewendet ändert diese Migration nichts am Verhalten: solange
--      der Schalter unten ist, gibt der Tick « aus » zurück und schreibt
--      keine Zeile. Genau das Muster der Push-Uhr.
--   ② `waechter_uhr_ticken()` — der Lauf. Jede Aufgabe in ihrem eigenen
--      Block: eine, die wirft, hält die anderen nicht auf, ihr Grund steht in
--      `letzte_zahlen`. Keine Aufgabe wird angefasst, die es in dieser Welt
--      nicht gibt (`to_regprocedure`).
--   ③ `uebernommen` — WELCHE GLOCKEN-FAMILIE DER SERVER FÜHRT. Das ist die
--      Naht zum Browser: solange eine Familie hier nicht steht, läutet der
--      Wächter im Browser wie bisher; steht sie hier, schweigt er. Niemals
--      beide — der Zwilling mit gleicher Kennung ist genau das, wovor der
--      Befund warnt. Heute ist die Liste LEER: dieser Lauf übernimmt noch
--      keine der vier Familien, er macht die Übernahme möglich und prüfbar.
--   ④ `waechter_uhr_stand()` — was der Browser und die System-Health-Karte
--      lesen: Booleans, Alter, die geführten Familien. Kein Geheimnis, keine
--      Zeile der Glocken.
--
-- WAS SIE NICHT TUT. Sie installiert keine Erweiterung (pg_cron und pg_net
-- stehen seit dem 25.09), sie ändert keine angewendete Migration, sie fasst
-- kein Recht an, sie löscht nichts, und sie weckt keine Glocke, bevor ein
-- Mensch den Schalter umlegt.
--
-- WER DEN SCHALTER UMLEGT: die Deploy-Sitzung, in der Welt, in der die
-- Glocken in der TABELLE leben (`v2:read_from = tables`). Im KV-Modus
-- schreibt der Browser die Glocken in `state:notifv2`; ein Server-Lauf, der
-- in die Tabelle schreibt, wäre dort ein zweiter Satz. Siehe
-- docs/W1K2-WAECHTER-UHR.md.
--
-- Rejouable: jeder Schritt ist idempotent.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- ① DER SCHALTER UND DER PULS
-- ---------------------------------------------------------------------------
create table if not exists public.waechter_uhr (
  id              int primary key default 1 check (id = 1),
  aktiv           boolean not null default false,
  -- Die Glocken-Familien, die der Server FÜHRT. Die Namen sind die Präfixe
  -- der Kennungen, damit Browser und Server dasselbe Wort benutzen und ein
  -- Zwilling gar nicht erst entstehen kann.
  uebernommen     text[] not null default '{}'::text[],
  letzter_tick    timestamptz,
  letzter_lauf    timestamptz,
  letzter_lauf_ok boolean,
  letzter_grund   text,
  letzte_zahlen   jsonb,
  geaendert_am    timestamptz not null default now(),
  constraint waechter_uhr_familien check (
    uebernommen <@ array['ks-beleg-mahnung', 'uk-bedarf', 'uk-leerstand', 'uk-freigabe']::text[])
);
comment on table public.waechter_uhr is
  'Uhr der Wächter (QCM W1K.2): der Schalter (aktiv), die Glocken-Familien, die der Server führt (uebernommen), und der Puls. Eine einzige Zeile.';
comment on column public.waechter_uhr.uebernommen is
  'Präfixe der Glocken-Kennungen, die der Server erzeugt und zurückzieht. Eine Familie, die hier steht, schweigt im Browser (waechter_uhr_stand() → modules/notifications/waechterUhr.js). Eine Familie, die hier NICHT steht, bleibt allein beim Browser. Nie beide.';
comment on column public.waechter_uhr.letzte_zahlen is
  'Was der letzte Lauf je Aufgabe getan hat, und warum eine Aufgabe nicht lief. Zahlen und Gründe, keine Glocken-Zeile.';

insert into public.waechter_uhr (id) values (1) on conflict (id) do nothing;
alter table public.waechter_uhr enable row level security;
revoke all on public.waechter_uhr from public, anon, authenticated, service_role;

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key) values
  ('waechter_uhr', 'system', 'Uhr der Wächter: eine Betriebseinstellung und ihr Puls, keine Unternehmensdaten.', null)
on conflict (tabelle) do nothing;

-- ---------------------------------------------------------------------------
-- ② DER LAUF
--
-- Die drei Aufgaben sind die, die es im Depot GIBT und die nie liefen:
--   · dokumente_ablauf_pruefen()            (18.07) — J-30/J-7 der Dokumente,
--                                            legt die Erinnerungen an;
--   · erinnerungen_verarbeiten()            (17.07) — die Eskalation der
--                                            Erinnerungen, Stufe 1 → 2 → 3;
--   · event_log_partitionen_vorbereiten(3)  (17.07) — ohne sie hört das
--                                            Journal eines Tages auf zu
--                                            schreiben, und mit ihm jede Spur.
-- Keine davon ist neu. Was neu ist, ist dass sie LAUFEN.
-- ---------------------------------------------------------------------------
create or replace function public.waechter_uhr_ticken()
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  u       public.waechter_uhr%rowtype;
  zahlen  jsonb := '{}'::jsonb;
  ok      boolean := true;
  n       int;
  j       jsonb;
begin
  update public.waechter_uhr set letzter_tick = now() where id = 1 returning * into u;
  if not found then
    return 'kein_zustand';
  end if;
  if not u.aktiv then
    return 'aus';
  end if;

  -- ① Die Dokumente, die ablaufen. Sie legt die Erinnerungen an, die ②
  --    danach eskaliert — in dieser Reihenfolge, sonst eskaliert ② eine
  --    Erinnerung, die ① im selben Lauf erst erzeugt hätte.
  if pg_catalog.to_regprocedure('public.dokumente_ablauf_pruefen()') is null then
    zahlen := zahlen || pg_catalog.jsonb_build_object('dokumente_ablauf', 'fehlt');
  else
    begin
      execute 'select public.dokumente_ablauf_pruefen()' into j;
      zahlen := zahlen || pg_catalog.jsonb_build_object('dokumente_ablauf', j);
    exception when others then
      ok := false;
      zahlen := zahlen || pg_catalog.jsonb_build_object('dokumente_ablauf', 'fehler: ' || sqlerrm);
    end;
  end if;

  -- ② Die Eskalation der Erinnerungen (Tankbeleg, Dokument-Ablauf,
  --    Bestätigung, Leistungsnachweis). Stufe 1 → Empfänger und Einsatzplaner,
  --    Stufe 2 → die Eskalations-Rolle, dann ist die Erinnerung zu Ende.
  if pg_catalog.to_regprocedure('public.erinnerungen_verarbeiten()') is null then
    zahlen := zahlen || pg_catalog.jsonb_build_object('erinnerungen', 'fehlt');
  else
    begin
      execute 'select public.erinnerungen_verarbeiten()' into n;
      zahlen := zahlen || pg_catalog.jsonb_build_object('erinnerungen', n);
    exception when others then
      ok := false;
      zahlen := zahlen || pg_catalog.jsonb_build_object('erinnerungen', 'fehler: ' || sqlerrm);
    end;
  end if;

  -- ③ Die Partitionen des Journals. Keine Glocke — aber ohne sie verliert die
  --    Maschine irgendwann ihre Spur, und eine Glocke ohne Spur ist kein
  --    Fortschritt.
  if pg_catalog.to_regprocedure('public.event_log_partitionen_vorbereiten(integer)') is null then
    zahlen := zahlen || pg_catalog.jsonb_build_object('event_log_partitionen', 'fehlt');
  else
    begin
      execute 'select public.event_log_partitionen_vorbereiten(3)';
      zahlen := zahlen || pg_catalog.jsonb_build_object('event_log_partitionen', 'ok');
    exception when others then
      ok := false;
      zahlen := zahlen || pg_catalog.jsonb_build_object('event_log_partitionen', 'fehler: ' || sqlerrm);
    end;
  end if;

  update public.waechter_uhr
     set letzter_lauf = now(),
         letzter_lauf_ok = ok,
         letzter_grund = case when ok then null else 'aufgabe_fehlgeschlagen' end,
         letzte_zahlen = zahlen,
         geaendert_am = now()
   where id = 1;
  return case when ok then 'gelaufen' else 'teilweise' end;
end $$;

comment on function public.waechter_uhr_ticken() is
  'Ein Tick der Wächter-Uhr. Schalter unten → « aus », keine Zeile. Schalter oben → die drei Server-Aufgaben, jede in ihrem eigenen Block: eine, die wirft, hält die anderen nicht auf.';
revoke execute on function public.waechter_uhr_ticken() from public, anon, authenticated, service_role;

-- ---------------------------------------------------------------------------
-- ④ WAS SICH LESEN LÄSST
-- ---------------------------------------------------------------------------
create or replace function public.waechter_uhr_stand()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select pg_catalog.jsonb_build_object(
    'aktiv', u.aktiv,
    'uebernommen', pg_catalog.to_jsonb(u.uebernommen),
    -- `extract(epoch from …)` ist Syntax, keine Funktion: unter leerem
    -- Suchpfad lässt sie sich nicht qualifizieren. `date_part` ist dieselbe
    -- Rechnung als gewöhnliche Funktion, und die trägt ihr Schema.
    'letzter_tick_alter_s', case when u.letzter_tick is null then null
      else pg_catalog.floor(pg_catalog.date_part('epoch', now() - u.letzter_tick)) end,
    'letzter_lauf_alter_s', case when u.letzter_lauf is null then null
      else pg_catalog.floor(pg_catalog.date_part('epoch', now() - u.letzter_lauf)) end,
    'letzter_lauf_ok', u.letzter_lauf_ok,
    'letzter_grund', u.letzter_grund,
    'letzte_zahlen', u.letzte_zahlen)
  from public.waechter_uhr u where u.id = 1
$$;
comment on function public.waechter_uhr_stand() is
  'Der Stand der Wächter-Uhr für den Browser und die System-Health-Karte: Schalter, geführte Familien, Alter des Ticks und des letzten Laufs, Grund. Keine Glocken-Zeile, kein Geheimnis.';
revoke execute on function public.waechter_uhr_stand() from public, anon;
grant execute on function public.waechter_uhr_stand() to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- ⑤ DER TAKT. Alle fünf Minuten, wie die Aufgabe des 17.07 es wollte. Er
--    tickt ab jetzt — und rendet « aus », bis der Schalter oben ist.
--    pg_cron wird hier NICHT installiert (das tat die Uhr des Push am 25.09);
--    fehlt sie, sagt die Migration es und ändert sonst nichts.
-- ---------------------------------------------------------------------------
-- `cron.schedule` auf einen Namen, den es schon gibt, ERSETZT ihn (pg_cron
-- >= 1.4) : kein `unschedule` davor, genau wie die Uhr des Push und die drei
-- Aufgaben vom 17./18.07 es tun. Ein Zweig, den PGlite nie spielt, soll so
-- kurz sein wie möglich — er ist der einzige, den keine Bank liest.
do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then
    perform cron.schedule('waechter-uhr', '*/5 * * * *',
      $job$ select public.waechter_uhr_ticken() $job$);
  else
    raise notice 'pg_cron absent — job "waechter-uhr" à activer au staging/prod.';
  end if;
end $$;
