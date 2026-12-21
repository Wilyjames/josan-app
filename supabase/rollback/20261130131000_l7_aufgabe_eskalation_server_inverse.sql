-- =============================================================================
-- INVERSE de 20261130131000_l7_aufgabe_eskalation_server.sql — JAMAIS JOUÉ D'OFFICE (acte de M3).
-- ① le tick reprend le corps de 20261108250800 (md5 prosrc e83a471bfc3980e5eac7b595bf4eb8e5), mêmes droits ;
-- ② les deux fonctions de L7 sont retirées (elles n'ont aucune donnée). Les cloches déjà posées restent.
-- =============================================================================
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

  -- ④ 08.11.2026 (B.k5, 250500) : die Tankbeleg-Mahnung — NUR wenn der Server die
  --    Familie führt (uebernommen). Sonst führt sie der Browser, und der Server
  --    schweigt: nie beide (waechterUhr.js#serverFuehrt).
  if 'ks-beleg-mahnung' = any (u.uebernommen) then
    begin
      execute 'select public.ks_beleg_mahnungen_fuehren()' into j;
      zahlen := zahlen || pg_catalog.jsonb_build_object('ks_beleg_mahnung', j);
    exception when others then
      ok := false;
      zahlen := zahlen || pg_catalog.jsonb_build_object('ks_beleg_mahnung', 'fehler: ' || sqlerrm);
    end;
  end if;

  -- ⑤ 08.11.2026 (B.k5, 250800) : der Unterkunft-Bedarf — NUR wenn der Server die
  --    Familie führt (uebernommen). Sonst führt sie der Browser (UnterkunftWaechter),
  --    und der Server schweigt.
  if 'uk-bedarf' = any (u.uebernommen) then
    begin
      execute 'select public.uk_bedarf_fuehren()' into j;
      zahlen := zahlen || pg_catalog.jsonb_build_object('uk_bedarf', j);
    exception when others then
      ok := false;
      zahlen := zahlen || pg_catalog.jsonb_build_object('uk_bedarf', 'fehler: ' || sqlerrm);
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
revoke execute on function public.waechter_uhr_ticken() from public, anon, authenticated, service_role;

drop function if exists public.aufgabe_eskalation_fuehren(timestamptz);
drop function if exists public.aufgabe_eskalation_soll(timestamptz);
