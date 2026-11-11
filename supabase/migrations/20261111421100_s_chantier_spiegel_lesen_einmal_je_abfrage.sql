-- =============================================================================
-- M2.s-chantier 11.11.2026 — S-CHANTIER-06 : DIE LESE-POLICY DER SPIEGELTAFELN
-- (…_kv_…) URTEILT EINMAL JE ABFRAGE STATT EINMAL JE ZEILE.
-- =============================================================================
-- BEFUND (Bank src/__tests__/m2-s-chantier/pd-spiegel-policy-perf-pglite.test.js,
--  4 000 Zeilen) : die Policy « using (app_state_lesbar(quelle)) » ruft die
--  Urteilsfunktion für JEDE Zeile (Plan : Seq Scan, Filter: app_state_lesbar(quelle)) :
--  qm_kv_eintraege 1 616 ms (ohne RLS 1 ms), statistik_kv_eintraege 1 293 ms.
--
-- WAS :
--  ① kv_spiegel_lesbare_quellen(tafel) : die Quellen (Spalte quelle, führende
--    Spalte des Primärschlüssels) der Tafel, die der Aufrufer lesen darf —
--    app_state_lesbar je VERSCHIEDENER Quelle, nicht je Zeile. Die verschiedenen
--    Quellen kommen über den Primärschlüssel (Sprung von Wert zu Wert).
--  ② Die Lese-Policy von acht Tafeln des Bereichs Baustelle (ln, rechnung,
--    dateien, unterkunft, qm, statistik/nachtraege) : « quelle = any ((select
--    kv_spiegel_lesbare_quellen(…))) » — als InitPlan, einmal je Abfrage.
--
-- RECHTE : NICHTS geändert. Eine Zeile ist genau dann lesbar, wenn
--  app_state_lesbar(quelle) wahr ist — vorher wie nachher (Bank : 16 Rollen ×
--  8 Tafeln, dieselben Zeilen mit und ohne diese Migration). Kein Schalter nötig :
--  kein Profil sieht mehr oder weniger.
-- NICHT GEÄNDERT : app_state_lesbar, jede andere Policy, die 26 anderen
--  Spiegeltafeln (gleiche Form ; dieselbe Funktion trägt sie, eigene Migration
--  ihrer Besitzer).
-- SPERRE : drop/create policy = kurze ACCESS EXCLUSIVE je Tafel, keine Daten berührt.
-- REJOUABLE : create or replace ; drop policy if exists.
-- ROLLBACK : je Tafel
--   drop policy <tafel>_lesen on public.<tafel>;
--   create policy <tafel>_lesen on public.<tafel> for select to authenticated using (public.app_state_lesbar(quelle));
--   danach : drop function if exists public.kv_spiegel_lesbare_quellen(regclass);
-- Bank : src/__tests__/m2-s-chantier/spiegel-lesen-einmal-perf-pglite.test.js
-- =============================================================================

create or replace function public.kv_spiegel_lesbare_quellen(p_tafel regclass)
returns text[]
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v text[];
begin
  -- nur Spiegeltafeln des Schemas public (Name …_kv_…) mit der Spalte quelle
  if not exists (select 1 from pg_class c join pg_namespace n on n.oid = c.relnamespace
                  where c.oid = p_tafel and n.nspname = 'public' and c.relname like '%\_kv\_%'
                    and exists (select 1 from pg_attribute a
                                 where a.attrelid = c.oid and a.attname = 'quelle' and not a.attisdropped)) then
    return '{}'::text[];
  end if;
  execute format($q$
    with recursive r(quelle) as (
      (select t.quelle from %1$s t order by t.quelle limit 1)
      union all
      select (select t.quelle from %1$s t where t.quelle > r.quelle order by t.quelle limit 1)
        from r where r.quelle is not null)
    select coalesce(array_agg(r.quelle), '{}'::text[]) from r
     where r.quelle is not null and public.app_state_lesbar(r.quelle)$q$, p_tafel)
    into v;
  return v;
end;
$$;
revoke all on function public.kv_spiegel_lesbare_quellen(regclass) from public, anon;
grant execute on function public.kv_spiegel_lesbare_quellen(regclass) to authenticated;

do $$
declare
  t text;
begin
  foreach t in array array['ln_kv_anfragen', 'ln_kv_nachweise', 'rechnung_kv_eintraege', 'dateien_kv_eintraege',
                           'dateien_kv_bleibend', 'unterkunft_kv_eintraege', 'qm_kv_eintraege', 'statistik_kv_eintraege'] loop
    execute format('drop policy if exists %I on public.%I', t || '_lesen', t);
    execute format('create policy %I on public.%I for select to authenticated
                      using (quelle = any ((select public.kv_spiegel_lesbare_quellen(%L::regclass))::text[]))',
                   t || '_lesen', t, 'public.' || t);
  end loop;
end $$;
