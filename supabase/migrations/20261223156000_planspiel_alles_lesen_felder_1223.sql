-- =============================================================================
-- 20261223156000 · LEITWERK, ALLES LESEN : vier Angaben, Feld für Feld (gehört zu 20261223149100 ; Entscheid des Chefs, 23.12.2026, 16:53)
-- Urlaubskonto, Punkte der Notation, Kosten der Verwaltung : diese Schlüssel (state:verwaltung, state:notation) bleiben zu. Es kommen nur die genannten Felder dazu,
--   und nur Zahlen, Tage, Kennungen und feste Wörter : kein Grund, keine Notiz, keine Bezeichnung, kein Name, keine Datei, keine Antwort einer Person.
-- Tankbelege in der Buchhaltung : nur der Stand, durch eine eigene lesende Funktion ; die Tabelle selbst (Beträge, Dateien, Fehlertexte) bleibt zu.
-- SCHALTER und RECHT : public.planspiel_alles_lesen() (read_from["planspiel:alles_lesen_1223"], « planspiel.lesen », Kopfzeile des Leitwerks). Aus : alles wie gestern.
-- NUR AUF EINEM LESEWEG : public.planspiel_leseweg() aus 20261223659100 (sie liegt später in der Kette ; fehlt sie : zu).
-- LOHN : ein Kostenposten, der nach Lohn klingt, kommt gar nicht ; bei den anderen fehlt die Person.
-- Steht app_state_eigen_lesen nicht wie erwartet : Abbruch, nichts geändert. Wiederholbar.
-- UMKEHR : supabase/rollback/20261223156000_planspiel_alles_lesen_felder_1223_inverse.sql
-- =============================================================================

-- darf diese Anfrage die Felder dazu bekommen ?
create or replace function public.planspiel_liest_felder(p_key text)
returns boolean language plpgsql stable security definer set search_path = ''
as $f$
declare v boolean;
begin
  if p_key is null or p_key <> all (array['state:verwaltung', 'state:notation']) then return false; end if;
  if strpos(coalesce(current_setting('request.headers', true), ''), 'josan-planspiel') = 0 then return false; end if;
  if to_regprocedure('public.planspiel_leseweg()') is null then return false; end if;
  execute 'select public.planspiel_leseweg()' into v;
  return coalesce(v, false) and public.planspiel_alles_lesen();
end
$f$;
revoke all on function public.planspiel_liest_felder(text) from public, anon, authenticated;

-- REIN : eine Zahl, auch als kurzer Text geschrieben
create or replace function public.planspiel_ist_zahl(p jsonb)
returns boolean language sql immutable set search_path = ''
as $f$ select coalesce(jsonb_typeof(p) = 'number' or (jsonb_typeof(p) = 'string' and (p #>> '{}') ~ '^-?[0-9]{0,4}([.,][0-9]{1,2})?$'), false) $f$;
revoke all on function public.planspiel_ist_zahl(jsonb) from public, anon, authenticated;

-- REIN : aus jedem Objekt einer Liste nur diese Felder ; was kein Objekt ist, fällt weg
create or replace function public.planspiel_nur_felder(p_liste jsonb, p_felder text[])
returns jsonb language sql immutable set search_path = ''
as $f$
  select coalesce(jsonb_agg((select coalesce(jsonb_object_agg(f.key, f.value), '{}'::jsonb) from jsonb_each(l.e) f where f.key = any (p_felder)) order by l.n), '[]'::jsonb)
    from jsonb_array_elements(case when jsonb_typeof(p_liste) = 'array' then p_liste else '[]'::jsonb end) with ordinality l(e, n)
   where jsonb_typeof(l.e) = 'object'
$f$;
revoke all on function public.planspiel_nur_felder(jsonb, text[]) from public, anon, authenticated;

-- REIN : der Teil dieses Kontos, plus die genannten Felder aus dem ganzen Wert
create or replace function public.planspiel_felder_dazu(p_key text, p_teil jsonb, p_ganz jsonb)
returns jsonb language plpgsql immutable set search_path = ''
as $f$
declare
  v jsonb := case when jsonb_typeof(p_teil) = 'object' then p_teil else '{}'::jsonb end;
  v_punkte jsonb;
begin
  if jsonb_typeof(p_ganz) is distinct from 'object' then return p_teil; end if;
  if p_key = 'state:verwaltung' then
    -- wer das Feld schon ganz hat (sein eigenes Recht), behält es, wie es ist
    if not v ? 'urlaubKonto' then v := v || jsonb_build_object('urlaubKonto', (
      select coalesce(jsonb_object_agg(k.key, (select coalesce(jsonb_object_agg(f.key, case when jsonb_typeof(f.value) = 'object' then (select coalesce(jsonb_object_agg(t.key, t.value), '{}'::jsonb) from jsonb_each(f.value) t where public.planspiel_ist_zahl(t.value)) else f.value end), '{}'::jsonb) from jsonb_each(k.value) f
                where (f.key in ('jahr', 'anspruch', 'genommen', 'uebertrag') and public.planspiel_ist_zahl(f.value))
                   -- je Jahr genommen oder zugesagt, und der Rest vom Dezember : ohne sie wäre der Rest zum Jahreswechsel falsch
                   or (f.key in ('genommenJahre', 'anspruchJahre', 'dezemberStand') and jsonb_typeof(f.value) = 'object')
                   or (f.key = 'einheit' and f.value #>> '{}' in ('lun-ven', 'personne')))), '{}'::jsonb)
        from jsonb_each(case when jsonb_typeof(p_ganz -> 'urlaubKonto') = 'object' then p_ganz -> 'urlaubKonto' else '{}'::jsonb end) k where jsonb_typeof(k.value) = 'object')); end if;
    if not v ? 'kostenPositionen' then v := v || jsonb_build_object('kostenPositionen', public.planspiel_nur_felder((
      select jsonb_agg(p.e order by p.n) from jsonb_array_elements(case when jsonb_typeof(p_ganz -> 'kostenPositionen') = 'array' then p_ganz -> 'kostenPositionen' else '[]'::jsonb end) with ordinality p(e, n)
       where jsonb_typeof(p.e) = 'object' and concat_ws(' ', p.e ->> 'kategorie', p.e ->> 'kategorieFrei', p.e ->> 'bezeichnung', p.e ->> 'quelle') !~* '(lohn|gehalt|vorschuss|abzug|sozialvers|prämie|praemie|pfändung|pfaendung)'),
      array['id', 'kategorie', 'betrag', 'datum', 'von', 'bis', 'baustelle', 'zielAnr', 'fahrzeugId', 'fahrzeugAnteil', 'verteilungsregel', 'aufteilung', 'wirkung', 'rhythmus', 'satz', 'satzAb', 'satzBis', 'satzModus', 'einheit', 'gueltigBis', 'monatsposten', 'abgeleitet', 'eigen', 'deletedAt'])); end if;
    return v;
  end if;
  if p_key = 'state:notation' then
    -- « quelle » : nur die festen Wörter der App ; jedes andere Wort kommt als « manuell »
    foreach v_punkte in array array[jsonb_build_object('n', 'bewertungEreignisse'), jsonb_build_object('n', 'notenVorschlaege')] loop
      v := v || jsonb_build_object(v_punkte ->> 'n', (
        select coalesce(jsonb_agg(x.e || case when x.e ->> 'quelle' = any (array['stellungnahme', 'ln_ablehnung', 'bestaetigungs_quote', 'puenktlichkeit', 'manuell', 'ln_verspaetung', 'tankbeleg_fehlt', 'dokument_verspaetung']) then '{}'::jsonb else '{"quelle":"manuell"}'::jsonb end order by x.n), '[]'::jsonb)
          from jsonb_array_elements(public.planspiel_nur_felder(p_ganz -> (v_punkte ->> 'n'), array['id', 'mitarbeiterId', 'quelle', 'delta', 'refTabelle', 'refId', 'status', 'am', 'createdAt'])) with ordinality x(e, n)));
    end loop;
    return v;
  end if;
  return p_teil;
end
$f$;
revoke all on function public.planspiel_felder_dazu(text, jsonb, jsonb) from public, anon, authenticated;

do $do$
declare
  d text := pg_catalog.pg_get_functiondef('public.app_state_eigen_lesen(text)'::regprocedure);
  a text := $a$v_aus := public.app_state_eigen_lesen_ohne(v_spec || jsonb_build_object('_schluessel', p_key), v_teil, v_wert);$a$;
  b text := $a$ if public.planspiel_liest_felder(p_key) /* 156000 */ then v_aus := public.planspiel_felder_dazu(p_key, v_aus, v_wert); end if;$a$;
begin
  if position('/* 156000 */' in d) > 0 then return; end if;
  if (length(d) - length(replace(d, a, ''))) / length(a) <> 1 then raise exception 'Leitwerk alles lesen : app_state_eigen_lesen steht nicht wie erwartet ; nichts geändert'; end if;
  execute replace(d, a, a || b);
end
$do$;

-- der Stand jedes Tankbelegs in der Buchhaltung : wo er steht und wann er ging ; kein Betrag, keine Datei, kein Text
create or replace function public.planspiel_buchung_stand_1223()
returns table (beleg_id text, status text, gesendet_am timestamptz, zurueckgezogen boolean, versucht boolean, vorgefunden boolean)
language plpgsql stable security definer set search_path = ''
as $f$
begin
  if not public.planspiel_alles_lesen() then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  return query
    select b.beleg_id::text, b.status::text, b.gesendet_am::timestamptz, b.zurueckgezogen_am is not null,
           coalesce(b.post_versucht, false) or b.lexoffice_voucher_id is not null, b.adoptiert_am is not null
      from public.kraftstoff_lexoffice_belege b order by b.eingereiht_am desc nulls last limit 1000;
end
$f$;
revoke all on function public.planspiel_buchung_stand_1223() from public, anon;
grant execute on function public.planspiel_buchung_stand_1223() to authenticated;
comment on function public.planspiel_buchung_stand_1223() is 'Leitwerk: Stand der Tankbelege in der Buchhaltung, ohne Betrag, Datei und Text. Nur lesen.';
