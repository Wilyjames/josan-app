-- =============================================================================
-- LOT H · 03.11.2026 — stammdaten_fichen_lesen : DAS PIN-RECHT EINMAL JE AUFRUF.
-- =============================================================================
-- BEFUND (nur lesend, 03.11.2026) : pg_stat_statements Prod 641 Aufrufe, Ø 63 ms.
--  `case when public.authorize('config.write') then m.pin end` stand IN der
--  Projektion : authorize (plpgsql, SECURITY DEFINER, aktuelle_rollen_enum +
--  role_permissions) lief einmal JE FICHE. Gemessen (Prod, administrator, die
--  innere Abfrage) : 35,0 / 36,9 ms → 13,9 / 13,2 ms ; Staging 49,7 → 15,2 ms.
--
-- WAS : `v_pin := public.authorize('config.write')` einmal vor der Abfrage, die
--  Projektion liest `v_pin`. authorize ist STABLE : innerhalb eines Aufrufs gibt
--  sie für alle Fichen dasselbe — gleiche Ausgabe, gleiche Fehler, gleiche
--  Rechte (mitarbeiter.write für den Aufruf, config.write für den PIN).
--
-- NICHT GEÄNDERT : Signatur, SECURITY DEFINER, search_path, Felder, Filter
--  (p_refs), Rechte (anon nein ; authenticated, service_role ja), mitarbeiter.
--
-- ROLLBACK : die Fassung aus 20261027040750_app_state_stammdaten_projektion.sql
--  (create or replace, gleiche Signatur) erneut ausführen. Rejouierbar.
-- Bank : src/__tests__/lot-h/lesungen-einmal-pglite.test.js
-- =============================================================================

CREATE OR REPLACE FUNCTION public.stammdaten_fichen_lesen(p_refs text[] DEFAULT NULL::text[])
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_pin boolean;   -- LOT H : config.write une fois par appel, plus une fois par fiche
begin
  if auth.uid() is null then
    raise exception 'Nicht angemeldet' using errcode = '28000';
  end if;
  if not public.authorize('mitarbeiter.write') then
    raise exception 'Keine Berechtigung — Mitarbeiter-Stammdaten' using errcode = '42501';
  end if;
  v_pin := public.authorize('config.write');
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', m.id, 'source_key', m.source_key, 'fiche_version', m.fiche_version,
      'name', m.name, 'tel', m.tel, 'email', m.email, 'start_adresse', m.start_adresse, 'geo', m.geo,
      'funktionen', m.funktionen, 'eintritt', m.eintritt, 'austritt', m.austritt, 'aktiv', m.aktiv,
      'gesperrte_funktionen', m.gesperrte_funktionen, 'personalnr', m.personalnr,
      'geburtstag', m.geburtstag, 'sprache', m.sprache, 'vertrag', m.vertrag,
      'steuerklasse', m.steuerklasse, 'notfall_name', m.notfall_name, 'notfall_tel', m.notfall_tel,
      'urlaub_tage', m.urlaub_tage, 'pin', case when v_pin then m.pin end, 'setup_ok', m.setup_ok,
      'weitere', m.weitere, 'getragene_felder', m.getragene_felder))
      from public.mitarbeiter m
     where m.source_key is not null
       and (p_refs is null or m.source_key = any (p_refs))
  ), '[]'::jsonb);
end $function$;

revoke execute on function public.stammdaten_fichen_lesen(text[]) from public, anon;
grant execute on function public.stammdaten_fichen_lesen(text[]) to authenticated, service_role;
