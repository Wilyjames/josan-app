-- =============================================================================
-- M2.chef-serveur-2 11.11.2026 — P059-1 « Lohnbuchhaltung · Stundenlöhne :
-- app:stammdaten 403 ». DIE LOHNBUCHHALTUNG DARF DEN SCHLÜSSEL `loehne` AUS
-- app:stammdaten ENTFERNEN (nur GANZ entfernen) — hinter dem Schalter
-- read_from["stammdaten.loehne_entfernen_lohn"], Standard AUS.
-- =============================================================================
-- URSACHE : der Client (lohnsaetze.js stammdatenSchreiben / ohneLohnTeil) schickt
--  den Blob app:stammdaten OHNE `loehne` — gewollt (Lücke n°370 : keine Sätze im
--  Blob ; Bank src/lib/__tests__/n429-… ⑥). Die Projektion (20261028020400)
--  führt `"loehne":{"g":"-"}` : niemand hält « - », nur « ganz » (config.write :
--  administrator, geschaeftsfuehrung) schreibt durch. Solange der Blob der Prod
--  noch `loehne` trägt, bekommt die Rolle lohn bei jedem Satz 42501
--  « gehört nicht zum eigenen Schreibbereich ».
--
-- WAS :
--  ① app_state_stammdaten_loehne_entfernen_lohn_an() : true nur bei read_from-Wert « ein ».
--  ② app_state_stammdaten_loehne_weg(p_gk, p_alt, p_neu) : true genau dann, wenn
--    p_gk = app:stammdaten, Schalter ①, alt UND neu Objekte, alt hat `loehne`,
--    neu hat den Schlüssel NICHT (gar nicht — leeres Objekt, null o. ä. zählen
--    als Änderung, nicht als Entfernen) und die Sitzung hat `lohn.write`.
--  ③ ZWEI Richter, beide GEPFROPFT auf den GELTENDEN Körper (pg_get_functiondef),
--    NICHT neu geschrieben ; je Funktion EIN Motiv, genau 1 Mal (sonst Abbruch) :
--    a) trg_17 app_state_feldprojektion_garde() (heute Fassung 20261028020700),
--       Motiv « if v_alt is not distinct from v_neu then return new; end if; » :
--       davor gilt unter ② alt := alt - 'loehne' (v_alt_text := null) ;
--    b) app_state_ma_r32_feld(text, jsonb, jsonb) (Vor-Projektion in
--       app_state_eigen_schreiben, heute Fassung 20261029180600), Motiv
--       « if coalesce(cardinality(v_halt), 0) = 0 or 'ganz' = any (v_halt) then return p_aus; end if; » :
--       danach gilt unter ② p_voll := p_voll - 'loehne' — sonst verwirft die
--       Vor-Projektion das Entfernen still, sobald dasselbe Schreiben noch ein
--       Feld der eigenen Gruppen ändert (gemessen : Bank « … ET change sa part »).
--    Der Rest des Schreibens wird wie bisher projiziert : Felder außerhalb der
--    Gruppen der Sitzung bleiben verworfen / 42501.
--    Folge : NUR das Entfernen ist erlaubt. Hinzufügen (alt ohne loehne) und
--    Ändern (neu MIT loehne) gehen unverändert in den Richter : `loehne` bleibt
--    « - » → 42501 bzw. still_ergaenzt (nichts geschrieben).
--    Schon gepfropft (Marke « 428900 loehne_entfernen_lohn » im Körper) : übersprungen.
--    Funktion fehlt : notice, weiter mit der nächsten.
--    Schalter AUS (fehlt, « aus », jeder andere Wert) : Wort für Wort wie vorher.
--
-- MIT 20261111428800 (m2/zero-gf-c-12-recht-1111) : jene Migration pfropft
--  app_state_feld_halt(text) (Motive « from unnest(case when v_ohne_plan » und
--  « where g.grundschluessel = p_gk ») ; diese hier pfropft ZWEI ANDERE Funktionen
--  (app_state_feldprojektion_garde, app_state_ma_r32_feld), die feld_halt nur
--  AUFRUFEN — kein Körper wird von beiden gepfropft, kein Motiv überlappt. Beide Reihenfolgen (428800 → 428900, 428900 → 428800)
--  ergeben dieselben Körper (Bank : zero-p059-1-1111/mit-428800-beide-reihenfolgen-pglite). Inhaltlich : unter 428800 EIN kann die
--  Geschäftsführung « ganz » verlieren — sie hat lohn.write (Prod), der Zweig
--  hier lässt sie `loehne` dann trotzdem entfernen (nur mit 428900 EIN).
--
-- WER GEWINNT UNTER EIN (rollenrechte-produktion.json, lohn.write) :
--  administrator, geschaeftsfuehrung (haben schon « ganz » → keine Änderung),
--  lohn → darf den Blob von `loehne` befreien. Niemand verliert.
--
-- NICHT GEÄNDERT : keine Zeile (app_state_feldprojektion, app_state_feldgruppe,
--  role_permissions unberührt), keine Policy, keine Tabelle, kein DROP, kein DELETE.
-- RECHTE : die Garde behält Attribute und Grants (create or replace aus pg_get_functiondef).
-- SCHALTER : NICHT einschalten, bevor diese Migration (Staging, dann Prod) liegt.
--  Runbook : docs/schalter/stammdaten-loehne-entfernen-lohn.md
-- REJOUABLE : create or replace ; Pfropfen übersprungen, wenn die Marke da ist.
-- ROLLBACK : sofort : update public.app_config set value = value - 'stammdaten.loehne_entfernen_lohn' where key = 'read_from';
--   ganz : app_state_feldprojektion_garde aus 20261028020700 (Block ④) und
--   app_state_ma_r32_feld aus 20261029180600 neu einspielen, dann
--   drop function if exists public.app_state_stammdaten_loehne_weg(text, jsonb, jsonb);
--   drop function if exists public.app_state_stammdaten_loehne_entfernen_lohn_an();
-- Bank : src/__tests__/zero-p059-1-1111/
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create or replace function public.app_state_stammdaten_loehne_entfernen_lohn_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'stammdaten.loehne_entfernen_lohn' from public.app_config c where c.key = 'read_from'), '') = 'ein'
$$;
revoke all on function public.app_state_stammdaten_loehne_entfernen_lohn_an() from public, anon;
grant execute on function public.app_state_stammdaten_loehne_entfernen_lohn_an() to authenticated, service_role;

-- ② ---------------------------------------------------------------------------
create or replace function public.app_state_stammdaten_loehne_weg(p_gk text, p_alt jsonb, p_neu jsonb)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce(p_gk = 'app:stammdaten'
     and jsonb_typeof(p_alt) = 'object' and jsonb_typeof(p_neu) = 'object'
     and p_alt ? 'loehne' and not (p_neu ? 'loehne')
     and public.app_state_stammdaten_loehne_entfernen_lohn_an()
     and public.authorize('lohn.write'), false)
$$;
revoke all on function public.app_state_stammdaten_loehne_weg(text, jsonb, jsonb) from public, anon, authenticated;

-- ③ ---------------------------------------------------------------------------
do $greffe$
declare
  v_marke constant text := '/* 428900 loehne_entfernen_lohn */';
  v_fn    constant text[] := array[
    'public.app_state_feldprojektion_garde()',
    'public.app_state_ma_r32_feld(text, jsonb, jsonb)'];
  v_motiv constant text[] := array[
    'if v_alt is not distinct from v_neu then return new; end if;',
    'if coalesce(cardinality(v_halt), 0) = 0 or ''ganz'' = any (v_halt) then return p_aus; end if;'];
  v_neu_t constant text[] := array[
    'if public.app_state_stammdaten_loehne_weg(v_gk, v_alt, v_neu) /* 428900 loehne_entfernen_lohn */ then'
      || E'\n    v_alt := v_alt - ''loehne''; v_alt_text := null;\n  end if;\n  '
      || 'if v_alt is not distinct from v_neu then return new; end if;',
    'if coalesce(cardinality(v_halt), 0) = 0 or ''ganz'' = any (v_halt) then return p_aus; end if;'
      || E'\n  if public.app_state_stammdaten_loehne_weg(public.app_state_grundschluessel(p_key), p_voll, p_aus) /* 428900 loehne_entfernen_lohn */ then'
      || E'\n    p_voll := p_voll - ''loehne'';\n  end if;'];
  v_def text;
  v_n   int;
begin
  for i in 1 .. array_length(v_fn, 1) loop
    if to_regprocedure(v_fn[i]) is null then
      raise notice '428900 : % fehlt — nicht gepfropft', v_fn[i];
      continue;
    end if;
    v_def := pg_get_functiondef(v_fn[i]::regprocedure);
    if strpos(v_def, v_marke) > 0 then
      continue;   -- schon gepfropft
    end if;
    v_n := (length(v_def) - length(replace(v_def, v_motiv[i], ''))) / length(v_motiv[i]);
    if v_n <> 1 then
      raise exception '428900 : Motiv « % » in % gefunden : % Mal (erwartet 1) — Körper geändert, Pfropfen neu prüfen', v_motiv[i], v_fn[i], v_n;
    end if;
    execute replace(v_def, v_motiv[i], v_neu_t[i]);
  end loop;
end
$greffe$;
