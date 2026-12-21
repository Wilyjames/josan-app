-- =============================================================================
-- M2.chef-serveur-2 11.11.2026 — AUDIT-1111 Flotte W-03 (MAJEURE · BLOQUANT TERRAIN).
-- DER MITARBEITER LIEST SEINE DOPPELBELEG-FREIGABEN UND -VERSUCHE — hinter dem
-- Schalter read_from["kraftstoff.ma_doppel_lesen"] = 'ein' (AUS).
-- =============================================================================
-- URSACHE : die Sicht des Mitarbeiters auf state:fuelreq (app_state_eigen_spec,
--  letzte Fassung der Zeile : 20261027040100 + 20261027040770 « ganz_mit/ohne »)
--  kennt die Teile doppelFreigaben und doppelVersuche nicht. Seine Schreibregel
--  (20261027120000, app_state_ma_schreibregel) sieht sie aber vor. Folge :
--   · die Freigabe des Leitstands erreicht ihn nie : doppelTor
--     (kraftstoff/repository.js:3478) sucht sie in S.doppelFreigaben, findet nichts,
--     der zweite Beleg wird wieder abgewiesen (trg_11, 23514) ;
--   · sein abgewiesener Versuch (doppelVersuchMerken) wird beim Zusammenführen
--     (app_state_eigen_mischen : Teil ohne Eintrag in der Sicht) still verworfen —
--     der Leitstand sieht nichts, kann nichts freigeben.
--
-- WAS — ein HINZUGEFÜGTES Leserecht (und das Schreiben, das die Regel schon erlaubt),
--  NUR in einer Mitarbeiter-Sitzung, NUR für state:fuelreq, NUR unter EIN :
--  kraftstoff_ma_doppel_spec(gk, spec) hängt an die Teile der Spec zwei Teile an
--  (nach transaktionen, Bezug wie belege/chats) :
--   · doppelVersuche  : eigen = transaktionId ∈ SEINE Transaktionen (Anfragen mit
--     seiner maId) ; schreiben « anhaengen » (neu anhängen ; die Regel 120000 : nur_neu,
--     kein_weg) ; er sieht nur die Felder id, schluessel, transaktionId, maId,
--     gegenBelegId, rang, weg, status, am, freigabeId, entschiedenAm — NICHT text,
--     grund, akteur, entschiedenVon, belegBetrag, dateienSha256 (ein Versuch, den die
--     Dispo für seine Transaktion gegen den Beleg eines ANDEREN angelegt hat, nennt
--     dessen Namen in text).
--   · doppelFreigaben : eigen = transaktionId ∈ seine Transaktionen ; schreiben
--     « eigen », änderbar NUR verbrauchtVon / verbrauchtAm (die Regel 120000 :
--     kein_neu, kein_weg, rest gleich) ; Felder id, schluessel, transaktionId,
--     gegenBelegId, rang, versuchId, freigegebenAm, verbrauchtVon, verbrauchtAm —
--     NICHT grund, freigegebenVon.
--  Einträge ANDERER (andere Transaktion, oder ohne transaktionId : Postfach) bleiben
--  unsichtbar und beim Schreiben unberührt (mischen : fremd « nein »).
--  Der Client (doppelTor, freigabeVerbrauchen, doppelVersuchMerken) liest nur
--  id, schluessel, gegenBelegId, status, verbrauchtVon und verteilt den Rest mit « ... » :
--  er geht OHNE Änderung (Bank : Freigabe → zweiter Beleg geht durch).
--
-- WIE : app_state_eigen_spec_von(text) (GELTENDE Fassung 20261111422100 — Prod 33 :
--  « case when s.spec ? 'einsatzleitung_ohne' … » über 20261029180600 ; einzige) wird
--  GEPFROPFT (pg_get_functiondef + replace ; zwei Motive, je genau 1 Mal, sonst Abbruch ;
--  Marke « 429410 ma_doppel_lesen » schon da → übersprungen ; Funktion fehlt → notice) :
--  ihr Ergebnis geht durch kraftstoff_ma_doppel_spec. Alle Leser der Spec (Lesen,
--  Schreiben, je Zeile, je Eintrag, Wachen) sehen dieselben Teile. Die Zeile
--  app_state_eigen_spec bleibt UNVERÄNDERT (kein « ma », kein « ma_schalter » :
--  app_state_eigen_schreiben liest « ma » ohne Schalter).
--
-- WER GEWINNT unter EIN : Konten ohne jedes Recht (Mitarbeiter) — die Einträge ihrer
--  eigenen Transaktionen. Niemand verliert. Andere Sitzungen : Spec unverändert.
-- AUS (fehlt / jeder andere Wert) : kraftstoff_ma_doppel_spec gibt die Spec unverändert
--  zurück — Wort für Wort wie heute.
-- RECHTE : beide Funktionen SECURITY DEFINER, search_path fest ; spec_von behält
--  Attribute und Grants (create or replace aus pg_get_functiondef).
-- NICHT GEÄNDERT : app_state_eigen_spec, app_state_ma_schreibregel, Policies, Daten.
-- REJOUABLE : ja. Fiche : docs/schalter/kraftstoff-ma-doppel-lesen.md
-- ROLLBACK : sofort : update public.app_config set value = value - 'kraftstoff.ma_doppel_lesen' where key = 'read_from';
--   ganz : app_state_eigen_spec_von aus 20261111422100 neu einspielen, dann
--   drop function if exists public.kraftstoff_ma_doppel_spec(text, jsonb);
--   drop function if exists public.kraftstoff_ma_doppel_lesen_an();
-- Bank : src/__tests__/zero-flotte-1111/w03-ma-doppel-lesen-pglite.test.js
-- NEUFASSUNG 12.11.2026 (nicht gepostet) : Pfropfen auf den Körper von 20261111422100
--  umgestellt (Motiv 1 war « select s.spec from public.app_state_eigen_spec s », in 422100
--  0 Mal) ; Semantik gleich : das ganze Ergebnis von spec_von geht durch kraftstoff_ma_doppel_spec.
-- =============================================================================

create or replace function public.kraftstoff_ma_doppel_lesen_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'kraftstoff.ma_doppel_lesen' from public.app_config c where c.key = 'read_from'), '') = 'ein'
$$;
revoke all on function public.kraftstoff_ma_doppel_lesen_an() from public, anon;
grant execute on function public.kraftstoff_ma_doppel_lesen_an() to authenticated, service_role;

create or replace function public.kraftstoff_ma_doppel_spec(p_gk text, p_spec jsonb)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
begin
  if p_gk is distinct from 'state:fuelreq' or p_spec is null
     or jsonb_typeof(p_spec -> 'teile') is distinct from 'array' then
    return p_spec;
  end if;
  if not public.kraftstoff_ma_doppel_lesen_an() or not public.app_state_ma_sitzung() then
    return p_spec;
  end if;
  if exists (select 1 from jsonb_array_elements(p_spec -> 'teile') t
              where t ->> 'feld' in ('doppelVersuche', 'doppelFreigaben')) then
    return p_spec;
  end if;
  return jsonb_set(p_spec, '{teile}', (p_spec -> 'teile') || '[
    {"feld": "doppelVersuche", "eigen": {"verweis": [{"feld": "transaktionId", "teil": "transaktionen"}]},
     "schreiben": "anhaengen",
     "eigen_felder": ["id", "schluessel", "transaktionId", "maId", "gegenBelegId", "rang", "weg", "status", "am", "freigabeId", "entschiedenAm"]},
    {"feld": "doppelFreigaben", "eigen": {"verweis": [{"feld": "transaktionId", "teil": "transaktionen"}]},
     "schreiben": "eigen",
     "eigen_felder": ["id", "schluessel", "transaktionId", "gegenBelegId", "rang", "versuchId", "freigegebenAm", "verbrauchtVon", "verbrauchtAm"],
     "eigen_aenderbar": ["verbrauchtVon", "verbrauchtAm"]}]'::jsonb);
end;
$$;
revoke all on function public.kraftstoff_ma_doppel_spec(text, jsonb) from public, anon;
grant execute on function public.kraftstoff_ma_doppel_spec(text, jsonb) to authenticated, service_role;

comment on function public.kraftstoff_ma_doppel_spec(text, jsonb) is
  'AUDIT-1111 W-03 (429410) : unter read_from["kraftstoff.ma_doppel_lesen"]=ein bekommt die Mitarbeiter-Sitzung in state:fuelreq die Teile doppelVersuche/doppelFreigaben ihrer eigenen Transaktionen (Felder ohne Freitext). Aufgerufen aus app_state_eigen_spec_von.';

do $greffe$
declare
  v_marke constant text := '/* 429410 ma_doppel_lesen */';
  v_fn    constant text := 'public.app_state_eigen_spec_von(text)';
  v_motiv constant text[] := array[
    'select case when s.spec ? ''einsatzleitung_ohne''',
    'limit 1;'];
  v_neu_t constant text[] := array[
    'select public.kraftstoff_ma_doppel_spec(p_gk, (' || '/* 429410 ma_doppel_lesen */' || ' select case when s.spec ? ''einsatzleitung_ohne''',
    'limit 1));'];
  v_def text;
  v_n   int;
begin
  if to_regprocedure(v_fn) is null then
    raise notice '429410 : % fehlt — nicht gepfropft', v_fn;
    return;
  end if;
  v_def := pg_get_functiondef(v_fn::regprocedure);
  if strpos(v_def, v_marke) > 0 then
    return;   -- schon gepfropft
  end if;
  for i in 1 .. array_length(v_motiv, 1) loop
    v_n := (length(v_def) - length(replace(v_def, v_motiv[i], ''))) / length(v_motiv[i]);
    if v_n <> 1 then
      raise exception '429410 : Motiv « % » in % gefunden : % Mal (erwartet 1) — Körper geändert, Pfropfen neu prüfen', v_motiv[i], v_fn, v_n;
    end if;
    v_def := replace(v_def, v_motiv[i], v_neu_t[i]);
  end loop;
  execute v_def;
end
$greffe$;
