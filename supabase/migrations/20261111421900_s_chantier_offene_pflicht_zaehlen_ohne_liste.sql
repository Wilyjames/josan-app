-- =============================================================================
-- M2.s-chantier 11.11.2026 — S-CHANTIER-19 (PR-lohn-l-03, Teil 1, gemessen von
-- M2.p-lohn-l) : dokumente_offene_pflicht_zaehlen ZÄHLT, OHNE DIE LISTE DER KÖPFE
-- ZU BAUEN.
-- =============================================================================
-- BEFUND : dokumente_offene_pflicht_zaehlen() (20261030240000_ext17_dokumente_ein_parse.sql)
--  ist « select r - 'liste' from dokumente_koepfe_stand_lesen() r » : sie baut die
--  ganze Liste der Dokumentköpfe (dokumente_kopf_liste, oder dokument_kopf_aus je
--  Fiche) und wirft sie weg, um eine ZAHL zu liefern (Badge « Postfach »). 81–121 ms
--  im Profil-Banc der Lohnbuchhaltung.
--
-- WAS : create or replace, dieselbe Signatur, dasselbe Ergebnis { n, version, am } :
--  dieselben Wege wie dokumente_koepfe_stand_lesen, ohne die Liste :
--   · Zeile von state:dokumente unter der RLS des Aufrufers ; fehlt sie : NULL ;
--   · gültiger Kopf-Stand (Version, Zeit, Länge gleich), nicht je Fiche : das gespeicherte n ;
--   · je Fiche : das n von dokumente_kopf_je_fiche — nur, wo auch die Liste gelesen
--     würde (app_state_lesbar ; sonst wie bisher der Rückfall) ;
--   · sonst (Rückfall) : count(*) der Fiches mit dokument_offene_pflicht — dieselbe
--     Zahl wie dokumente_koepfe_stand_rechnen, ohne dokument_kopf_aus je Fiche.
-- RECHTE : NICHTS geändert (STABLE, SECURITY INVOKER, search_path, Grants bleiben).
--  Kein Ergebnis ändert sich (Bank : 16 Rollen, alle Wege, gleich der alten Formel).
--  Kein Schalter nötig.
-- SPERRE : keine. Keine Daten. REJOUABLE : ja.
-- ROLLBACK : create or replace function public.dokumente_offene_pflicht_zaehlen() returns jsonb
--  language sql stable set search_path = public, pg_temp
--  as $$ select r - 'liste' from public.dokumente_koepfe_stand_lesen() r $$;
-- Bank : src/__tests__/m2-s-chantier/offene-pflicht-zaehlen-perf-pglite.test.js
-- =============================================================================

create or replace function public.dokumente_offene_pflicht_zaehlen()
returns jsonb
language plpgsql
stable
set search_path = public, pg_temp
as $$
declare
  v_version bigint;
  v_am      timestamptz;
  v_laenge  bigint;
  v_n       bigint;
  v_je      boolean;
begin
  -- die Zeile unter der RLS des Aufrufers ; octet_length detoastet nicht
  select a.version, a.updated_at, octet_length(a.value) into v_version, v_am, v_laenge
    from public.app_state a
   where a.key = 'state:dokumente' and a.value is not null;
  if not found then return null; end if;
  select s.n, s.je_fiche into v_n, v_je
    from public.dokumente_kopf_stand s
   where s.key = 'state:dokumente' and s.gueltig
     and s.version = v_version and s.am is not distinct from v_am and s.laenge = v_laenge;
  if found then
    if not v_je then
      return jsonb_build_object('n', v_n, 'version', v_version, 'am', v_am);
    end if;
    -- je Fiche : wie dokumente_koepfe_stand_lesen nur, wenn auch die Liste gelesen würde
    v_n := public.dokumente_kopf_je_fiche('state:dokumente', v_version, v_am, v_laenge);
    if v_n is not null and coalesce(public.app_state_lesbar('state:dokumente'), false) then
      return jsonb_build_object('n', v_n, 'version', v_version, 'am', v_am);
    end if;
  end if;
  -- Rückfall : wie dokumente_koepfe_stand_rechnen, nur die Zahl
  return (
    with zeile as materialized (
      select a.value::jsonb as liste, a.version, a.updated_at
        from public.app_state a
       where a.key = 'state:dokumente' and a.value is not null)
    select jsonb_build_object(
      'n', (select count(*) from jsonb_array_elements(case when jsonb_typeof(z.liste) = 'array' then z.liste else '[]'::jsonb end) d(dok)
             where public.dokument_offene_pflicht(d.dok)),
      'version', z.version,
      'am', z.updated_at)
      from zeile z);
end;
$$;
