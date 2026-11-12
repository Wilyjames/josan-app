-- =============================================================================
-- M2.chef-serveur-2 11.11.2026 — AUDIT-1111 Flotte R-01 (MAJEURE · BLOQUANT TERRAIN).
-- D5-REGEL R-F2 KENNT DAS FAHRZEUG-ARCHIV — hinter dem Schalter
-- read_from["fuhrpark.rf2_archiv"] = 'ein' (AUS).
-- =============================================================================
-- URSACHE : Fahrzeug löschen ARCHIVIERT seit F1-2 (06.11, « das Geld von gestern
--  bleibt », fuhrpark/repository.js:950-968) : die Fiche geht nach fahrzeugeArchiv,
--  kfzKosten, versicherungen und die bezifferten ereignisse BLEIBEN mit ihrer
--  fahrzeugId. R-F2 (d5_regeln_pruefen, 20261031500200, einzige Fassung) prüft
--  « jedes Kind nennt ein Fahrzeug aus fahrzeuge » und liest fahrzeugeArchiv nicht :
--  diese Kinder werden zu NEUEN Verletzungen → 23503. Ein Fahrzeug mit Versicherung,
--  Leasing oder bezifferter Panne lässt sich nicht mehr löschen, sobald
--  schreib_zeile.fuhrpark = ein (Bank audit-flotte-1111 R-01).
--
-- WAHL : « fahrzeugId im Archiv zählt » (nicht « nur neue Kinder prüfen »), und NUR für
--  die drei Teile, die der Client beim Archivieren behält : ereignisse, kfzKosten,
--  versicherungen. Begründung :
--   · « nur neue Kinder » würde auch ein ECHTES Waisenkind (Fahrzeug ganz verschwunden,
--     nicht archiviert) durchlassen — genau den Write-Skew, gegen den R-F2 steht ;
--   · « im Archiv » sagt, was F1-2 will : die Kosten hängen an einer Fiche, die man
--     noch lesen kann (Kennzeichen) ; ein Kind, dessen Fahrzeug weder lebt noch im
--     Archiv liegt, bleibt verboten ;
--   · dokumente, protokolle und offene fahrzeugAnfragen nimmt der Client beim
--     Archivieren mit bzw. schliesst sie : für sie bleibt R-F2 wie heute (Fahrzeug
--     muss leben).
--  Gilt für den alten UND den neuen Zustand (« nur was die Schreibung NEU verletzt »
--  bleibt symmetrisch) : ein Kind eines archivierten Fahrzeugs verletzt nichts ;
--  wird die Archiv-Fiche später entfernt, ist es eine neue Verletzung (23503).
--
-- WIE : d5_regeln_pruefen(text, jsonb, jsonb) GEPFROPFT (pg_get_functiondef + replace ;
--  zwei Motive — die Bedingung « Fahrzeug fehlt » im neuen (fz_n) und im alten (fz_a)
--  Zustand —, je genau 1 Mal, sonst Abbruch ; Marke « 429420 rf2_archiv » schon da →
--  übersprungen ; Funktion fehlt → notice). R-F1, R-V1..3 und der Auslöser
--  trg_41_d5_regeln : unverändert. Die Regel spielt weiterhin NUR bei
--  schreib_zeile.fuhrpark = ein ; bei AUS tut der Auslöser nichts (wie heute).
--
-- WER GEWINNT unter EIN (rollenrechte-produktion.json, schreiben.fuhrpark /
--  verwaltung / plan) : administrator, einsatzleiter, fuhrpark, geschaeftsfuehrung,
--  teamleiter, verwaltung — sie können ein Fahrzeug mit Kosten wieder löschen
--  (archivieren). Niemand verliert ein Recht.
-- AUS (fehlt / jeder andere Wert) : die zusätzliche Bedingung ist falsch — R-F2 Wort
--  für Wort wie heute.
-- RECHTE : d5_rf2_archiv_an SECURITY DEFINER, search_path fest ; d5_regeln_pruefen
--  behält Attribute und Grants (create or replace aus pg_get_functiondef).
-- NICHT GEÄNDERT : Daten, Policies, Tabellen, role_permissions.
-- REJOUABLE : ja. Fiche : docs/schalter/fuhrpark-rf2-archiv.md
-- ROLLBACK : sofort : update public.app_config set value = value - 'fuhrpark.rf2_archiv' where key = 'read_from';
--   ganz : d5_regeln_pruefen aus 20261031500200 neu einspielen, dann
--   drop function if exists public.d5_rf2_archiv_an();
-- Bank : src/__tests__/zero-flotte-1111/r01-rf2-archiv-pglite.test.js
-- =============================================================================

create or replace function public.d5_rf2_archiv_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'fuhrpark.rf2_archiv' from public.app_config c where c.key = 'read_from'), '') = 'ein'
$$;
revoke all on function public.d5_rf2_archiv_an() from public, anon;
grant execute on function public.d5_rf2_archiv_an() to authenticated, service_role;

do $greffe$
declare
  v_marke constant text := '/* 429420 rf2_archiv */';
  v_fn    constant text := 'public.d5_regeln_pruefen(text, jsonb, jsonb)';
  v_motiv constant text[] := array[
    'and not exists (select 1 from fz_n where fz_n.id = e ->> ''fahrzeugId'')',
    'and not exists (select 1 from fz_a where fz_a.id = e ->> ''fahrzeugId'')'];
  v_neu_t constant text[] := array[
    'and not exists (select 1 from fz_n where fz_n.id = e ->> ''fahrzeugId'')'
      || E'\n                   and not (t.teil in (''ereignisse'', ''kfzKosten'', ''versicherungen'') and public.d5_rf2_archiv_an() /* 429420 rf2_archiv */'
      || E'\n                            and exists (select 1 from jsonb_array_elements(public.als_array(p_neu -> ''fahrzeugeArchiv'')) ar'
      || E'\n                                         where jsonb_typeof(ar) = ''object'' and ar ->> ''id'' = e ->> ''fahrzeugId''))',
    'and not exists (select 1 from fz_a where fz_a.id = e ->> ''fahrzeugId'')'
      || E'\n                   and not (t.teil in (''ereignisse'', ''kfzKosten'', ''versicherungen'') and public.d5_rf2_archiv_an()'
      || E'\n                            and exists (select 1 from jsonb_array_elements(public.als_array(p_alt -> ''fahrzeugeArchiv'')) ar'
      || E'\n                                         where jsonb_typeof(ar) = ''object'' and ar ->> ''id'' = e ->> ''fahrzeugId''))'];
  v_def text;
  v_n   int;
begin
  if to_regprocedure(v_fn) is null then
    raise notice '429420 : % fehlt — nicht gepfropft', v_fn;
    return;
  end if;
  v_def := pg_get_functiondef(v_fn::regprocedure);
  if strpos(v_def, v_marke) > 0 then
    return;   -- schon gepfropft
  end if;
  for i in 1 .. array_length(v_motiv, 1) loop
    v_n := (length(v_def) - length(replace(v_def, v_motiv[i], ''))) / length(v_motiv[i]);
    if v_n <> 1 then
      raise exception '429420 : Motiv « % » in % gefunden : % Mal (erwartet 1) — Körper geändert, Pfropfen neu prüfen', v_motiv[i], v_fn, v_n;
    end if;
    v_def := replace(v_def, v_motiv[i], v_neu_t[i]);
  end loop;
  execute v_def;
end
$greffe$;
