-- =============================================================================
-- M2.s-chantier 11.11.2026 — S-CHANTIER-03 (dat-01, dat-02, dat-03, pd-02, ln-10) :
-- DIE SPIEGEL- UND ARCHIVTAFELN DES BEREICHS BAUSTELLE SCHREIBEN SICH NICHT MEHR
-- DIREKT ÜBER REST — HINTER DEM SCHALTER read_from["chantier:spiegel_fest"] = "an",
-- STANDARD AUS.
-- =============================================================================
-- BEFUND (Bänke src/__tests__/m2-s-chantier/dat-tabellen-rls-pglite.test.js,
--  pd-dokumentation-archiv-pglite.test.js, ln-rls-16-pglite.test.js ; gemessen
--  auch von M2.s-droits) : die Policies « <tafel>_schreiben » (FOR ALL,
--  authorize('dateien.write') bzw. 'dokumentation.write') lassen 10 bis 15
--  Dispo-Profile jede Zeile direkt einfügen, ändern, LÖSCHEN :
--   · dokumente_versionen = das ARCHIV der Versionen aus state:dokumente (nach
--     dokument_version_archivieren die einzige Kopie) : 10 Profile löschen und
--     fälschen ; eine falsche Version wird der Chefin von dokument_kette_lesen serviert ;
--   · ausgangsdokumente (Spiegel von state:dokumente) : umgeht die Sperre
--     unterschriebener Dokumente, sobald read_from["kvs:dokumente"] = tables ;
--   · dokumentationen / dokumentation_gliederung (Spiegel der Dokumentation-Archive) :
--     15 Profile löschen Archivstücke, die der KV nie hergibt ;
--   · baustellen_fotos, datei_bearbeitung, dokument_archiv, dokumentregister,
--     dokumentregister_zeiger, dokumentkatalog, ln_postfach_abschluesse : Spiegel,
--     weiter als die KV-Schreibregel (z. B. material ohne schreiben.dateien).
--  KEIN Bildschirm schreibt diese Tafeln direkt : die Spiegel schreiben kvs_* und
--  die Archivtür dokument_version_archivieren, alle SECURITY DEFINER (Eigentümer
--  der Tafel, RLS nicht erzwungen) — die Policies dienen keiner Tür.
--
-- WAS :
--  ① chantier_spiegel_fest_an() : read_from["chantier:spiegel_fest"] = "an" (fehlt = AUS ;
--    nichts wird in app_config geschrieben). Muster : material_miete_zeilen_an().
--  ② Die 11 Policies « <tafel>_schreiben » neu : dasselbe Recht wie heute UND
--    (Schalter AUS oder sonder.vollzugriff). AUS = genau heute.
--    EIN = nur die Geschäftsführung (sonder.vollzugriff) schreibt noch direkt.
--  Lesen : unverändert (die Policies « _select » werden nicht angefasst).
--
-- RECHTE : AUS ändert NICHTS. EIN nimmt 8 bis 13 Dispo-Profilen das DIREKTE
--  Schreiben von Spiegeln und Archiv (kein Bildschirm nutzt es) ; die KV-Wege,
--  die Spiegel und dokument_version_archivieren bleiben (Bank : unter EIN).
-- NICHT GEÄNDERT : jede Lese-Policy, jede Tür, jede andere Tafel.
-- WÄCHTER : eine Policy wird nur ersetzt, wenn sie noch die heutige Form trägt
--  (FOR ALL, Bedingung = authorize(<Recht>)) oder schon die Form dieser Migration —
--  eine spätere fremde Fassung wird nicht überschrieben (NOTICE).
-- SPERRE : drop/create policy = kurze ACCESS EXCLUSIVE je Tafel. Keine Daten berührt.
-- REJOUABLE : ja.
-- EINSCHALTEN / ZURÜCK : docs/schalter/chantier-spiegel-fest.md
-- ROLLBACK ganz : je Tafel « create policy <tafel>_schreiben … for all to authenticated
--  using ((select authorize('<Recht>'))) with check ((select authorize('<Recht>'))) »,
--  danach drop function if exists public.chantier_spiegel_fest_an().
-- =============================================================================

create or replace function public.chantier_spiegel_fest_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'chantier:spiegel_fest' = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.chantier_spiegel_fest_an() from public, anon;
grant execute on function public.chantier_spiegel_fest_an() to authenticated, service_role;

do $do$
declare
  r record;
  v_qual text;
  v_cmd text;
  v_neu text;
begin
  for r in select * from (values
      ('dokumente_versionen', 'dateien.write'), ('ausgangsdokumente', 'dateien.write'),
      ('baustellen_fotos', 'dateien.write'), ('datei_bearbeitung', 'dateien.write'),
      ('dokument_archiv', 'dateien.write'), ('dokumentregister', 'dateien.write'),
      ('dokumentregister_zeiger', 'dateien.write'), ('dokumentkatalog', 'dateien.write'),
      ('ln_postfach_abschluesse', 'dateien.write'),
      ('dokumentationen', 'dokumentation.write'), ('dokumentation_gliederung', 'dokumentation.write')) as t(tafel, recht)
  loop
    if to_regclass('public.' || r.tafel) is null then continue; end if;
    select p.qual, p.cmd into v_qual, v_cmd from pg_policies p
     where p.schemaname = 'public' and p.tablename = r.tafel and p.policyname = r.tafel || '_schreiben';
    if v_qual is not null
       and not (v_cmd = 'ALL' and (replace(v_qual, ' ', '') = replace(format('( SELECT authorize(%L::text) AS authorize)', r.recht), ' ', '')
                                   or v_qual like '%chantier_spiegel_fest_an%')) then
      raise notice '20261111421300 : %_schreiben trägt eine fremde Fassung, bleibt stehen', r.tafel;
      continue;
    end if;
    v_neu := format('((select public.authorize(%L)) and (not (select public.chantier_spiegel_fest_an()) or (select public.authorize(''sonder.vollzugriff''))))', r.recht);
    execute format('drop policy if exists %I on public.%I', r.tafel || '_schreiben', r.tafel);
    execute format('create policy %I on public.%I for all to authenticated using %s with check %s',
                   r.tafel || '_schreiben', r.tafel, v_neu, v_neu);
  end loop;
end
$do$;
