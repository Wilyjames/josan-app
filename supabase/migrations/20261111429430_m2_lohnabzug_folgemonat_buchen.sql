-- =============================================================================
-- M2.chef-serveur-2 11.11.2026 — AUDIT-1111 Flotte W-01 (MAJEURE) : Serverteil von P053-1.
-- « ABZUG AUF FOLGEMONAT BUCHEN » GEHT DURCH, UND DER REFUS NENNT DEN RICHTIGEN MONAT.
-- KEIN SCHALTER (Begründung unten).
-- =============================================================================
-- URSACHE : lohndroits_lohnabzug_monat_garde() (20261107152900, einzige Fassung ;
--  trg_17_lohndroits_lohnabzug_monat) verbietet einer bestehenden Retenue jeden
--  Monats-, Betrags- oder MA-Wechsel, sobald der alte ODER der neue Monat zu ist —
--  und nennt dabei coalesce(neu.monat, alt.monat), also den NEUEN, offenen Monat
--  (« Monat 2026-11 ist abgeschlossen »). Der Client (P053-1, schon in Prod :
--  lohn/abzugFolgeMonat.js + kraftstoff/repository.js lohnabzugBestaetigen
--  :1921-1955) bucht eine VOR der Schliessung vorgeschlagene Retenue nach dem Refus
--  des geschlossenen Monats auf den Folgemonat : der Server verweigert IMMER — die
--  Retenue bleibt « vorgeschlagen », bis jemand die Lohnabrechnung wieder öffnet.
--
-- WAS DER CLIENT SCHREIBT (gemessen) : dieselbe Retenue (id, maId), status
--  vorgeschlagen → bestaetigt, monat = der Folgemonat (oder später : lohnabzugZielMonat
--  überspringt einen für diesen MA schon freigegebenen Monat), betrag = min(alt.betrag,
--  Schuld) (nie mehr), dazu gekuerzt, verschobenVon, bestaetigtVon/Am, ausgleichId ; und
--  eine NEUE bewegung grund « lohnabzug » (die Teilrecht-Regel lohn_abzuege urteilt).
--
-- WAS :
--  ① lohnabzug_folgemonat_ok(alt, neu, vor) : wahr genau dann, wenn alt.status =
--    vorgeschlagen, neu.status = bestaetigt, gleiche maId, alt.monat ZU, neu.monat ein
--    gültiger Monat, SPÄTER als alt.monat und OFFEN, 0 < neu.betrag ≤ alt.betrag.
--    Dann lässt die Garde diese Retenue durch (sonst Wort für Wort wie heute).
--    Eine Retenue « vorgeschlagen » zählt in keiner Abrechnung : sie aus einem
--    geschlossenen Monat in einen offenen zu verschieben ändert die geschlossene
--    Abrechnung nicht. Mehr Betrag, anderer MA, früherer/geschlossener Zielmonat,
--    Status ≠ bestaetigt, eine schon bestätigte Retenue : weiter 42501.
--  ② Der Refus nennt den GESCHLOSSENEN Monat : den neuen, wenn er zu ist, sonst den
--    alten (vorher immer den neuen). Der Client liest den Monat aus diesem Text
--    (auswegAusMonatsRefus) und bietet dessen Folgemonat an : jetzt der richtige.
--  WIE : beide Änderungen GEPFROPFT auf den geltenden Körper (pg_get_functiondef +
--  replace, zwei Motive je genau 1 Mal, sonst Abbruch ; Marke « 429430 folgemonat »
--  schon da → übersprungen ; Funktion fehlt → notice). Kein neuer Auslöser.
--
-- KEIN SCHALTER — Begründung : der Geste von heute wird IMMER verweigert (kein
--  Schreiben, das heute durchgeht, ändert sich) ; nichts wird entzogen ; geöffnet wird
--  nur der eine Weg, den die Maison entschieden hat (P053-1, analog S52 und Entscheidung
--  10.11 tank M4) und den der Client schon zeigt — ein Schalter AUS hielte einen Knopf
--  der Prod weiter tot. ② ändert nur den Text eines Refus.
-- WER GEWINNT (rollenrechte-produktion.json, schreiben.lohn_abzuege ∪ schreiben.kraftstoff) :
--  administrator, geschaeftsfuehrung, lohn, teamleiter, kraftstoff, einsatzleiter :
--  « Abzug auf Folgemonat buchen » geht. Niemand verliert.
-- RECHTE : Funktion ① SECURITY DEFINER, search_path fest ; die Garde behält Attribute
--  und Grants (create or replace aus pg_get_functiondef).
-- NICHT GEÄNDERT : lohnmonat_geschlossen, Daten, Policies, Teilrecht.
-- REJOUABLE : ja.
-- ROLLBACK : lohndroits_lohnabzug_monat_garde aus 20261107152900 neu einspielen, dann
--   drop function if exists public.lohnabzug_folgemonat_ok(jsonb, jsonb, text);
-- Bank : src/__tests__/zero-flotte-1111/w01-folgemonat-pglite.test.js
-- =============================================================================

create or replace function public.lohnabzug_folgemonat_ok(p_alt jsonb, p_neu jsonb, p_vor text default '')
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_ab numeric; v_nb numeric;
begin
  if jsonb_typeof(p_alt) is distinct from 'object' or jsonb_typeof(p_neu) is distinct from 'object' then return false; end if;
  if coalesce(p_alt ->> 'status', '') <> 'vorgeschlagen' or coalesce(p_neu ->> 'status', '') <> 'bestaetigt' then return false; end if;
  if (p_alt ->> 'maId') is distinct from (p_neu ->> 'maId') or (p_alt ->> 'id') is distinct from (p_neu ->> 'id') then return false; end if;
  if coalesce(p_neu ->> 'monat', '') !~ '^[0-9]{4}-(0[1-9]|1[0-2])$' or (p_neu ->> 'monat') <= coalesce(p_alt ->> 'monat', '') then return false; end if;
  if not public.lohnmonat_geschlossen(p_alt ->> 'monat', p_vor) or public.lohnmonat_geschlossen(p_neu ->> 'monat', p_vor) then return false; end if;
  begin
    v_ab := (p_alt ->> 'betrag')::numeric; v_nb := (p_neu ->> 'betrag')::numeric;
  exception when others then return false;
  end;
  return v_ab is not null and v_nb is not null and v_nb > 0 and v_nb <= v_ab + 0.005;
end;
$$;
revoke all on function public.lohnabzug_folgemonat_ok(jsonb, jsonb, text) from public, anon, authenticated;

comment on function public.lohnabzug_folgemonat_ok(jsonb, jsonb, text) is
  'AUDIT-1111 W-01 (429430, P053-1) : eine vorgeschlagene Retenue eines geschlossenen Monats wird bestätigt UND auf einen späteren, offenen Monat gebucht (gleicher MA, Betrag nicht höher). Aufgerufen aus lohndroits_lohnabzug_monat_garde.';

do $greffe$
declare
  v_marke constant text := '/* 429430 folgemonat */';
  v_fn    constant text := 'public.lohndroits_lohnabzug_monat_garde()';
  v_motiv constant text[] := array[
    'elsif ((a ->> ''monat'') is distinct from (e ->> ''monat'')',
    'coalesce(e ->> ''monat'', a ->> ''monat'') using errcode = ''42501'';'];
  v_neu_t constant text[] := array[
    'elsif public.lohnabzug_folgemonat_ok(a, e, v_vor) /* 429430 folgemonat */ then'
      || E'\n      null;   -- P053-1 : Abzug auf Folgemonat buchen'
      || E'\n    elsif ((a ->> ''monat'') is distinct from (e ->> ''monat'')',
    'case when public.lohnmonat_geschlossen(e ->> ''monat'', v_vor) then e ->> ''monat'' else coalesce(a ->> ''monat'', e ->> ''monat'') end using errcode = ''42501'';'];
  v_def text;
  v_n   int;
begin
  if to_regprocedure(v_fn) is null then
    raise notice '429430 : % fehlt — nicht gepfropft', v_fn;
    return;
  end if;
  v_def := pg_get_functiondef(v_fn::regprocedure);
  if strpos(v_def, v_marke) > 0 then
    return;   -- schon gepfropft
  end if;
  for i in 1 .. array_length(v_motiv, 1) loop
    v_n := (length(v_def) - length(replace(v_def, v_motiv[i], ''))) / length(v_motiv[i]);
    if v_n <> 1 then
      raise exception '429430 : Motiv « % » in % gefunden : % Mal (erwartet 1) — Körper geändert, Pfropfen neu prüfen', v_motiv[i], v_fn, v_n;
    end if;
    v_def := replace(v_def, v_motiv[i], v_neu_t[i]);
  end loop;
  execute v_def;
end
$greffe$;
