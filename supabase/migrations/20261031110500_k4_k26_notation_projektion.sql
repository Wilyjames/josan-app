-- =============================================================================
-- K4 · COCKPIT-TEST K26.7c (30.10.2026, Leitstand K4) — DIE DISPO-PROJEKTION
-- VON state:notation OHNE STELLUNGNAHME-BERICHT UND OHNE SCHULD-BEGRÜNDUNG.
-- =============================================================================
-- BEFUND (docs/COCKPIT-TEST/K4-K26-KATALOG.md, K26.7c, test/cockpit-k4-k26) :
-- die Dispo-Projektion von state:notation (20261029180500, spec -> 'dispo')
-- entfernt nur notenVorschlaege, regelnVerlauf, stellungnahmen.*.antworten und
-- bewertungEreignisse.*.notiz. Der Bericht der Stellungnahme (`text`) und die
-- Begründung der Schuldfrage (`schuldfrage.<ma>.begruendung`) reisten in den
-- Browser der Profile ohne Menü Notation (Material, Unterkunft, Fuhrpark …).
--
-- LESER AUSSERHALB DES MODULS (gemessen) :
--  · Wochenplan (App.jsx, hinweiseFuerPersonen → maStellungnahmeHinweise) :
--    betreff, baustelle, status, verursacher, schuldfrage.<ma>.status — bleibt ;
--  · Kandidatenvergleich (App.jsx, Notenpunkte je Person) : bewertungEreignisse
--    (mitarbeiterId, quelle, delta) — bleibt (offene Frage F1) ;
--  · Baustellen-Postfach (dateien/logic.js « Stellungnahme: » + text) : fragt
--    state:notation ohne notation.daten_lesen nicht mehr an (K4 Nr. 13,
--    fix/quelle-fehlt-notation) ; fällt sonst auf `beschreibung` zurück ;
--  · Monatsabschluss (Koordinations-Buch) : liest ganz (schreiben.abschluss).
--
-- WAS NEU IST : die beiden Pfade kommen in die Regel « ohne » OHNE Recht von
-- spec.dispo (derselbe Mechanismus wie die Nachbarn, app_state_pfad_ohne mit
-- « * » über Liste und Objekt). Kein Recht, keine Lesezeile, keine Funktion
-- ändert sich ; die MA-Projektion (spec - 'dispo') bleibt, wie sie ist ;
-- Profile mit Menü (oder benannter Ausnahme) lesen weiter ganz.
--
-- Rejouable : ein Pfad, der schon in der Regel steht, wird nicht verdoppelt.
-- ROLLBACK :
--   update public.app_state_eigen_spec
--      set spec = jsonb_set(spec, '{dispo,ohne,0,pfade}',
--        (select coalesce(jsonb_agg(p), '[]') from jsonb_array_elements(spec #> '{dispo,ohne,0,pfade}') p
--          where p not in ('["stellungnahmen","*","text"]'::jsonb,
--                          '["stellungnahmen","*","schuldfrage","*","begruendung"]'::jsonb)))
--    where grundschluessel = 'state:notation' and spec #> '{dispo,ohne,0}' ? 'pfade';
-- =============================================================================

do $k4k267c$
declare
  v_neu  constant jsonb := '[["stellungnahmen", "*", "text"],
                             ["stellungnahmen", "*", "schuldfrage", "*", "begruendung"]]';
  v_ohne jsonb;
  v_i    int;
  p      jsonb;
begin
  if to_regclass('public.app_state_eigen_spec') is null then
    raise notice 'K26.7c : app_state_eigen_spec fehlt (20261027040100), nichts gesetzt';
    return;
  end if;

  select spec #> '{dispo,ohne}' into v_ohne
    from public.app_state_eigen_spec where grundschluessel = 'state:notation';
  if jsonb_typeof(v_ohne) is distinct from 'array' then
    raise notice 'K26.7c : state:notation trägt keine Dispo-Projektion (20261029180500), nichts gesetzt';
    return;
  end if;

  -- Die Regel « ohne » ohne Recht (die für jede Dispo-Sitzung gilt).
  select (t.n - 1)::int into v_i
    from jsonb_array_elements(v_ohne) with ordinality as t(r, n)
   where jsonb_typeof(t.r) = 'object' and not (t.r ? 'recht') and jsonb_typeof(t.r -> 'pfade') = 'array'
     and not (t.r ? 'entfernen') and not (t.r ? 'felder_ohne')
   order by t.n limit 1;
  if v_i is null then
    v_ohne := v_ohne || jsonb_build_array(jsonb_build_object('pfade', '[]'::jsonb));
    v_i := jsonb_array_length(v_ohne) - 1;
  end if;

  for p in select x from jsonb_array_elements(v_neu) x loop
    if not exists (select 1 from jsonb_array_elements(v_ohne -> v_i -> 'pfade') y where y = p) then
      v_ohne := jsonb_set(v_ohne, array[v_i::text, 'pfade'], (v_ohne -> v_i -> 'pfade') || jsonb_build_array(p));
    end if;
  end loop;

  update public.app_state_eigen_spec
     set spec = jsonb_set(spec, '{dispo,ohne}', v_ohne)
   where grundschluessel = 'state:notation'
     and (spec #> '{dispo,ohne}') is distinct from v_ohne;
end
$k4k267c$;
