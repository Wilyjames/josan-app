-- =============================================================================
-- QCM K12.8b · 30.10.2026 — PAPIERKORB: TÄGLICHE PURGE NACH 30 TAGEN,
-- MIT SICHERUNG.
-- =============================================================================
-- Inhaber-Entscheid (docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md, ID K12.8b):
--   « Corbeille : suppression définitive après 30 jours →
--     a) Purge quotidienne après 30 jours (avec sauvegarde) et bouton
--        « Supprimer définitivement » réservé à l'administrateur. »
--
-- WAS ES SCHON GAB (EXT-21, 20261030270000) und was hier NICHT angefasst wird:
--   · die Frist selbst: `papierkorb_frist()` = interval '30 days' — die Zahl
--     des Inhabers steht da, unverändert;
--   · der ausdrückliche Griff des Administrators: `papierkorb_leeren(p_id)`,
--     und zwar schon auf 'administrator' beschränkt. Der Entscheid sagt
--     « réservé à l'administrateur » — also bleibt die Bindung, wie sie ist.
--     Kein Recht wird vergeben, entzogen oder umgehängt.
--   · die Lesung (`papierkorb_darf_lesen`) bleibt, wie 20261031097010 sie
--     gelassen hat.
--
-- WAS FEHLTE, und was diese Migration tut — die beiden Worte des Entscheids,
-- die noch nirgends standen:
--
--  ① « QUOTIDIENNE ». `papierkorb_frist_leeren()` gab es, aber NICHTS rief
--     sie: die Migration von EXT-21 schrieb es selbst hin, « aucun cron dans
--     ce lot ». Eine Purge, die niemand auslöst, ist keine Purge: der
--     Papierkorb wuchs unbegrenzt, und die 30 Tage waren eine Zusage ohne
--     Uhr. Hier bekommt sie ihre Uhr, einmal am Tag (pg_cron, wie die
--     Push-Uhr in 20260925090100).
--
--  ② « AVEC SAUVEGARDE ». `papierkorb_frist_leeren()` löschte ohne Netz:
--     ein `delete`, und die Fiche war fort. Genau das verbietet der Entscheid.
--     Die Zeilen wandern jetzt ZUERST nach `papierkorb_verfallen` und werden
--     erst dann aus dem Papierkorb genommen — in EINER Anweisung
--     (`with … delete … returning`), also gibt es keinen Augenblick, in dem
--     eine Zeile schon gelöscht und noch nicht gesichert wäre.
--
-- DIE SICHERUNG TRÄGT DIE GANZE ZEILE ALS JSONB (`zeile`), nicht Spalte für
-- Spalte. Grund, und er ist der Kern der Sache: der Papierkorb hat seit
-- EXT-21 dreimal Spalten bekommen (`teil` in 300000, `bezeichnung` und
-- `herkunft` in 340000). Eine abgeschriebene Spaltenliste hätte beim vierten
-- Mal still eine Spalte verloren — und eine Sicherung, die still etwas
-- verliert, ist schlimmer als keine. `to_jsonb(p)` nimmt, was da ist, auch
-- was morgen dazukommt. Die flachen Spalten daneben sind nur zum Lesen.
--
-- RLS: lesen darf, wer den Papierkorb der Domäne lesen darf — dieselbe
-- Funktion, derselbe Satz, kein zweites Urteil. Schreiben darf NUR der
-- Dienst: die Tabelle ist ein Archiv, keine Arbeitsfläche. Darum auch kein
-- `delete` für `authenticated`: « nichts wegwerfen » (Inhaber 18:42Z).
--
-- Rejouable: create table/index if not exists, on conflict do update,
-- create or replace function, und `cron.schedule` allein — es ERSETZT einen
-- Auftrag desselben Namens (pg_cron hängt an `jobname`), ein
-- `cron.unschedule` davor braucht es dafür nicht. Siehe ③ unten: die Doublure
-- des Bancs (scripts/lib/migrations-bootstrap.mjs:57) kennt `schedule` und
-- KEIN `unschedule`, ein Vorlauf davor nähme der Migration also den Banc.
-- (Die ROLLBACK-Zeile unten ist ein anderer Fall: dort soll der Auftrag
-- wirklich weg, und dort ist `cron.unschedule` richtig.)
-- ROLLBACK:
--   select cron.unschedule('papierkorb-frist');
--   die Funktion papierkorb_frist_leeren aus 20261030270000 (Zeilen 366-385)
--     erneut einspielen;
--   -- die Tabelle bleibt stehen (sie trägt Fichen); erst wenn sie leer ist:
--   -- drop table public.papierkorb_verfallen;
--   -- delete from public.tabellen_klassen where tabelle = 'papierkorb_verfallen';
-- =============================================================================

create extension if not exists pg_cron with schema pg_catalog;

-- ----------------------------------------------------------------------------
-- ① DIE SICHERUNG
-- ----------------------------------------------------------------------------
create table if not exists public.papierkorb_verfallen (
  id              uuid primary key default gen_random_uuid(),
  papierkorb_id   uuid not null,                 -- die Zeile, die sie war
  domaene         text not null,
  schluessel      text not null,
  eintrag_id      text,
  bezeichnung     text,
  entfernt_am     timestamptz not null,          -- wann sie in den Papierkorb kam
  verfallen_am    timestamptz not null default now(),   -- wann die Frist sie holte
  zeile           jsonb not null                 -- die GANZE Zeile, Spalten von heute und von morgen
);

create index if not exists papierkorb_verfallen_am_idx
  on public.papierkorb_verfallen (verfallen_am desc);
create index if not exists papierkorb_verfallen_eintrag_idx
  on public.papierkorb_verfallen (schluessel, eintrag_id);
-- Zweimal dieselbe Papierkorb-Zeile sichern kann die Purge nicht (sie löscht
-- sie dabei); der Index sagt es trotzdem, falls jemand von Hand nachhilft.
create unique index if not exists papierkorb_verfallen_einmal_idx
  on public.papierkorb_verfallen (papierkorb_id);

alter table public.papierkorb_verfallen enable row level security;

revoke all on table public.papierkorb_verfallen from public, anon, authenticated;
grant select on table public.papierkorb_verfallen to authenticated;
grant all on table public.papierkorb_verfallen to service_role;

drop policy if exists papierkorb_verfallen_lesen on public.papierkorb_verfallen;
create policy papierkorb_verfallen_lesen on public.papierkorb_verfallen for select to authenticated
  using (public.papierkorb_darf_lesen(domaene));

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('papierkorb_verfallen', 'betrieb',
  'QCM K12.8b (Inhaber 30.10.2026) : la sauvegarde que la purge quotidienne ecrit AVANT de retirer une fiche '
  'du Papierkorb apres 30 jours. C est de la SAISIE, comme le Papierkorb lui-meme (meme classe) : elle entre '
  'dans la sauvegarde et part a la sortie d usine. Pas de quelle_key : elle n est la copie d aucune cle KV.',
  null)
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();

-- ----------------------------------------------------------------------------
-- ② DIE PURGE: SICHERN UND LÖSCHEN IN EINER ANWEISUNG
-- ----------------------------------------------------------------------------
-- Der Rückgabewert bleibt die Anzahl der genommenen Zeilen (wie bisher) —
-- die Bank ext21/papierkorb-pglite zählt ihn.
create or replace function public.papierkorb_frist_leeren()
returns int
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare v_n int;
begin
  -- Eine Anweisung: das `delete` liefert die Zeilen, das `insert` legt sie ab.
  -- Es gibt keinen Zustand « gelöscht, aber nicht gesichert ».
  with weg as (
    delete from public.papierkorb p
     where p.entfernt_am < now() - public.papierkorb_frist()
    returning p.*
  ), gesichert as (
    insert into public.papierkorb_verfallen
      (papierkorb_id, domaene, schluessel, eintrag_id, bezeichnung, entfernt_am, zeile)
    select w.id, w.domaene, w.schluessel, w.eintrag_id, w.bezeichnung, w.entfernt_am, to_jsonb(w)
      from weg w
    on conflict (papierkorb_id) do nothing
    returning 1
  )
  select count(*)::int into v_n from gesichert;
  return v_n;
end;
$$;
revoke all on function public.papierkorb_frist_leeren() from public, anon, authenticated;
grant execute on function public.papierkorb_frist_leeren() to service_role;

-- ----------------------------------------------------------------------------
-- ③ DIE UHR: EINMAL AM TAG
-- ----------------------------------------------------------------------------
-- 02:41 Uhr, nicht 03:00: zur runden Stunde laufen schon der Kehraus von
-- pg_cron (03:17, 20260925090100) und die anderen Nachtläufe. Der Befehl
-- traegt kein Geheimnis (cron.log_statement schreibt ihn mit).
--
-- OHNE `cron.unschedule` davor, und das ist kein Versehen: `cron.schedule`
-- ersetzt einen Auftrag DESSELBEN Namens (pg_cron hängt an `jobname`), die
-- Migration bleibt also wiederholbar. Dieselbe Form wie die Push-Uhr in
-- 20260925090100, und sie läuft darum auch im Banc (die Doublure von
-- scripts/lib/migrations-bootstrap.mjs kennt `schedule`, nicht `unschedule`).
select cron.schedule('papierkorb-frist', '41 2 * * *',
  'select public.papierkorb_frist_leeren()');
