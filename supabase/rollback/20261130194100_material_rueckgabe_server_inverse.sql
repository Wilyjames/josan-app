-- =============================================================================
-- INVERSE de 20261130194100_material_rueckgabe_server.sql — vague 3 F2, 30.11.2026
-- JAMAIS JOUÉ D'OFFICE. ① rend la famille au navigateur ; ② rend le tick de 20261130131000 (md5 prosrc
-- bf334636a1653cadfde84417d2a5dec6) ; ③ les CHECK d'avant ; ④ retire les fonctions de la famille.
-- Aucune ligne de notifications n'est touchée (les cloches posées restent ; le navigateur reprend la famille).
-- =============================================================================
update public.waechter_uhr set uebernommen = array_remove(uebernommen, 'material-rueckgabe')
 where id = 1 and 'material-rueckgabe' = any (uebernommen);
update public.app_config set value = value - 'material:rueckgabe_server_1130' where key = 'read_from';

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

  -- ⑥ 30.11.2026 (L7, C43) : l'escalade des Aufgaben restées sans réponse 24 h (la règle de
  --    KoordinationWaechter, mot pour mot). La fonction lit SON interrupteur
  --    read_from["koordination:eskalation_server_1130"] ; éteint, elle rend {lauf:"aus"} sans rien
  --    écrire, et le navigateur garde la famille comme avant. Allumé, le navigateur se tait
  --    (KoordinationWaechter) : jamais deux émetteurs pour la même cloche.
  if pg_catalog.to_regprocedure('public.aufgabe_eskalation_fuehren(timestamp with time zone)') is not null then
    begin
      execute 'select public.aufgabe_eskalation_fuehren(now())' into j;
      zahlen := zahlen || pg_catalog.jsonb_build_object('aufgabe_eskalation', j);
    exception when others then
      ok := false;
      zahlen := zahlen || pg_catalog.jsonb_build_object('aufgabe_eskalation', 'fehler: ' || sqlerrm);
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

alter table public.waechter_uhr drop constraint if exists waechter_uhr_nur_gefuehrte;
alter table public.waechter_uhr add constraint waechter_uhr_nur_gefuehrte
  check (uebernommen <@ array['ks-beleg-mahnung', 'uk-bedarf']::text[]);
alter table public.waechter_uhr drop constraint if exists waechter_uhr_familien;
alter table public.waechter_uhr add constraint waechter_uhr_familien
  check (uebernommen <@ array['ks-beleg-mahnung', 'uk-bedarf', 'uk-leerstand', 'uk-freigabe']::text[]);

drop function if exists public.material_rueckgabe_fuehren(timestamptz);
drop function if exists public._mat_rg_dispo_ruht(timestamptz);
drop function if exists public._mat_rg_soll(jsonb, jsonb, jsonb, timestamptz, boolean);
drop function if exists public._mat_vb_zahl(jsonb);
drop function if exists public._mat_aelter(text, timestamptz, int);
drop function if exists public._mat_js_instant(text);
drop function if exists public._mat_r2(float8);
drop function if exists public._mat_menge(jsonb);
drop function if exists public._mat_norm(jsonb);
drop function if exists public._mat_js_s(jsonb);
