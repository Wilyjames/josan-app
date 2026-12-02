-- =============================================================================
-- 20261202000480 · NETZ — LES GARDE-FOUS §7 ÉLARGIS (lot « netz-schutz-erweitert », M9 02.12, demande M3).
-- BROUILLON M9 — POSÉ PAR M3 SEULEMENT, après son GO. Prérequis : 20261201003500 (corps d'hier de netz_motor_schutz).
--
-- POURQUOI : « niveau 3 partout, garde-fous niveau 1 » (propriétaire). Le prochain lot met le niveau par défaut à 3 ;
-- ce que netz_motor_schutz ne reconnaît pas part alors en automatique. Ce lot élargit le vocabulaire, ajoute des
-- filets dans schutz_extra et donne à la Leitung la LISTE de ce qui tournerait en automatique sans garde-fou.
--
-- CLÉ SERVEUR NEUVE netz:schutz_erweitert_1202 (absente = AUS), garde canonique T12 :
--   coalesce((select value->>'netz:schutz_erweitert_1202' from public.app_config where key='read_from'),'') = 'an'
--   AUS = les lignes de 003500, À L'OCTET, jouées telles quelles (le bloc AN est sauté) ;
--   AN  = mêmes catégories, MÊME ORDRE (extra, paie, plan, person, signatur, kunde, geld, irreversibel), vocabulaire élargi
--         (détail et choix contre les faux positifs : docs/schalter/netz-schutz-erweitert-1202.md). Sous AN, tout ce que
--         AUS protège reste protégé (les motifs d'hier sont repris tels quels dans le bloc AN).
-- ① netz_motor_schutz redéfinie (create or replace, MÊME signature, MÊMES droits). Les appels Ablauf / Schritt / Signal
--   (netz_motor_schutz_element, netz_motor_stufe, verlauf) passent tous par elle : rien d'autre à changer.
-- ①bis schutz_extra : sous AN, la liste du réglage (netz_motor_einstellungen.werte.schutz_extra, qu'on n'agrandit que)
--   est complétée À LA LECTURE par jahresabschluss, steuer_finanzamt, ust_bwa, rechnung_verfolgung, ausschreibung_angebot :
--   même comparaison (Ablauf, Ablauf#n, signal), même catégorie « extra », rien du réglage n'est remplacé ni retiré, AUCUNE
--   écriture de données (une écriture du réglage changeait sa version et ses listes pour toute la Steuerung : 17 rouges des
--   bancs netz ; variante proposée à M3 dans la fiche). « rechnung_* » : un joker est impossible (le setter refuse « * ») ;
--   la seule id rechnung_* du modèle (28.11) est rechnung_verfolgung, et le motif « rechnung » couvre toute id qui le contient.
-- ② netz_schutz_liste() NEUVE, lecture seule : les éléments (Abläufe, étapes, signaux réglés ou vus en 28 jours, hors
--   signaux portant une forme d'uuid) SANS garde-fou dont le niveau configuré atteint 2 ou 3 pour au moins une action.
--   Garde : netz_steuerung_leitung() (Leitung + netz:motor_1201 → 42501 ; netz:steuerung_1201 → 55000), comme
--   netz_steuerung_versionen. Nom hors de netz_motor_% (28) et de netz_steuerung_% (17).
-- Aucune table, aucun DELETE/DROP/TRUNCATE de données, aucun droit neuf sur un objet existant.
-- PAIE : aucune table de Lohn, Urlaub, Abwesenheit, Zeitbefund ou Stundenzettel n'est lue (jugement sur les libellés).
-- Inverse : supabase/rollback/20261202000480_netz_schutz_erweitert_inverse.sql (JAMAIS JOUÉ D'OFFICE ; 55000 tant
-- qu'une clé netz:* est "an" ; rend le corps de 003500 à l'octet ; retire netz_schutz_liste).
-- Fiche : docs/schalter/netz-schutz-erweitert-1202.md
-- Banc : src/lib/zwilling/__tests__/netz-schutz-erweitert-1202-pglite.test.js (liste dorée prod 28.11 + Q-E)
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create or replace function public.netz_motor_schutz(p_ablauf text, p_nr int, p_signal text)
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_a public.tagesbericht_ablaeufe;
  v_text text;
  v_extra jsonb := public.netz_motor_werte() -> 'schutz_extra';
  v_neu text;   -- M9 (02.12) netz-schutz-erweitert : le texte jugé sous la clé AN (hier : —)
begin
  v_text := coalesce(p_ablauf, '') || ' ' || coalesce(p_signal, '');
  if p_ablauf is not null and to_regclass('public.tagesbericht_ablaeufe') is not null then
    select * into v_a from public.tagesbericht_ablaeufe a where a.id = p_ablauf;
    if v_a.id is not null then
      v_text := v_text || ' ' || coalesce(v_a.name, '') || ' '
        || coalesce((select string_agg(coalesce(s ->> 'funktion_id', '') || ' ' || coalesce(s ->> 'titel', ''), ' ')
                       from jsonb_array_elements(case when jsonb_typeof(v_a.schritte) = 'array' then v_a.schritte else '[]'::jsonb end) s
                      where p_nr is null or (s ->> 'nr') = p_nr::text), '');
    end if;
  end if;
  v_text := lower(v_text);
  v_text := replace(replace(replace(replace(v_text, 'ä', 'ae'), 'ö', 'oe'), 'ü', 'ue'), 'ß', 'ss');
  if jsonb_typeof(v_extra) = 'array' and exists (
       select 1 from jsonb_array_elements_text(v_extra) x
        where x in (p_ablauf, p_ablauf || '#' || p_nr::text, p_signal)) then
    return 'extra';
  end if;
  if coalesce((select value->>'netz:schutz_erweitert_1202' from public.app_config where key='read_from'),'') = 'an' then   -- M9 (02.12) netz-schutz-erweitert : clé AN = le vocabulaire élargi, dans le même ordre de catégories ; AUS = les lignes d'hier ci-dessous, inchangées (hier : sans ce bloc)
    v_neu := replace(replace(replace(v_text, 'Ä', 'ae'), 'Ö', 'oe'), 'Ü', 'ue');   -- M9 (02.12) netz-schutz-erweitert : majuscules à tréma que lower() laisse sous une locale C (hier : seules ä ö ü ß)
    v_neu := replace(replace(v_neu, 'projekt_altlasten_steuer', 'projekt_altlasten'), 'bilanz_eingang', 'eingang');
    if exists (select 1 from unnest(array['jahresabschluss', 'steuer_finanzamt', 'ust_bwa', 'rechnung_verfolgung', 'ausschreibung_angebot']) x
                where x in (p_ablauf, p_ablauf || '#' || p_nr::text, p_signal)) then
      return 'extra';   -- M9 (02.12) netz-schutz-erweitert (b) : schutz_extra du lot, FUSIONNÉ à celui du réglage (ajouté, jamais à sa place ; même comparaison, même catégorie) ; aucune écriture de données (hier : —)
    end if;   -- M9 (02.12) netz-schutz-erweitert : deux ids de FONCTION ne déclenchent pas les mots neufs steuer / bilanz (le titre juge l'étape) (hier : —)
    if v_neu ~ '(lohn|urlaub|abwesen|zeitbefund|stundenzettel|monatsabschluss|gehalts?|entgelt)'
       or v_neu ~ '(gleitzeit|stundenkont|zeitkont|freizeitausgleich|elternzeit|freistellung|fehlzeit|abfindung|bonus|verguetung)'
       or v_neu ~ 'ferien(?!wohnung|haus)' or v_neu ~ '(?<!versicherungs)praemie'
       or v_neu ~ '(nacht|sonntags|feiertags|schicht|erschwernis|ueberstunden)zuschla[g]' then return 'paie'; end if;   -- M9 (02.12) netz-schutz-erweitert : + Gleitzeit, Stunden-/Zeitkonto, Freizeitausgleich, Elternzeit, Freistellung (le nom, pas « freistellen »), Fehlzeit, Ferien (hors Ferienwohnung/-haus), Abfindung, Bonus, Prämie (hors Versicherungsprämie), Vergütung, Zuschläge de paie (hier : —)
    if v_neu ~ '(krank|arbeitsunfaehig|ueberstund|mehrarbeit|vorschuss|spesen)'
       or regexp_replace(v_neu, 'hu\s*[-/+]\s*au([^a-z]|$)', 'hu_tuev\1', 'g') ~ '(^|[^a-z])au([^a-z]|$)' then return 'paie'; end if;
    if v_neu ~ '(wochenplan|plansperre|planversand|dienstplan|schichtplan|einsatzplan|personalplan|schicht[-_ ]?tausch)' or v_neu ~ '(^|[^a-z])kw([^a-z]|$)' then return 'plan'; end if;   -- M9 (02.12) netz-schutz-erweitert : + Dienst-/Schicht-/Einsatz-/Personalplan(ung), Schicht-Tausch (hier : —)
    if v_neu ~ '(abmahn|sanktion|kuendig|entlass|verwarn|einbehalt|retenue|neueinstellung|einstellung|bewerb|austritt|personalakte|disziplin|probezeit|arbeitsvertr(ag|aeg))'
       or v_neu ~ '(?<!personen|waren|gueter|material)befoerderung' then return 'person'; end if;   -- M9 (02.12) netz-schutz-erweitert : + Probezeit, Arbeitsvertrag, Beförderung (le nom ; hors Personen-/Waren-/Güter-/Materialbeförderung) (hier : —)
    if v_neu ~ '(unterschrift|unterschreib|signatur|signier|jahresabschluss|bilanz|vertraege)' or v_neu ~ 'vertrag(?!en)' then return 'signatur'; end if;   -- M9 (02.12) netz-schutz-erweitert : + Jahresabschluss, Bilanz, Vertrag/Verträge (hors « vertragen », « verträglich ») (hier : —)
    if v_neu ~ '(kunde|auftraggeber|angebot|rechnung|nachtrag|nachtraeg|ausschreib|mahnung|lieferschein)' then return 'kunde'; end if;   -- M9 (02.12) netz-schutz-erweitert : + Nachträge (pluriel à tréma), ausschreib(en) (hier : nachtrag, ausschreibung)
    if v_neu ~ '(zahlung|ueberweis|rueckzahl|auszahl|erstatt|bezahl|kaution|tank|strafzettel|bussgeld|koste[n]|bestellung|einkauf|finanzamt|praemie|auslage|(ein|nach|voraus)zahl)'
       or v_neu ~ 'steuer(?!ung|te?([^a-z]|$)|ten([^a-z]|$))' or v_neu ~ '(^|[^a-z])(ge)?zahl(en|t)([^a-z]|$)'
       or v_neu ~ 'zuschla[g](?!stoff)' then return 'geld'; end if;   -- M9 (02.12) netz-schutz-erweitert : + Steuer (hors Steuerung, (ge)steuert, steuerte), Finanzamt, « zahlen / zahlt / gezahlt » en mot seul (pas Kennzahlen, Anzahl), ein-/nach-/vorauszahlen, Versicherungsprämie, Auslage(n), Zuschlag (hors Zuschlagstoff) (hier : —)
    if v_neu ~ '(loesch|storno|endgueltig|vernicht|abmeld|stilleg|verschrott|verkauf)' then return 'irreversibel'; end if;
    return null;
  end if;
  if v_text ~ '(lohn|urlaub|abwesen|zeitbefund|stundenzettel|monatsabschluss|gehalts?|entgelt)' then return 'paie'; end if;
  if v_text ~ '(krank|arbeitsunfaehig|ueberstund|mehrarbeit|vorschuss|spesen)'
     or regexp_replace(v_text, 'hu\s*[-/+]\s*au([^a-z]|$)', 'hu_tuev\1', 'g') ~ '(^|[^a-z])au([^a-z]|$)' then return 'paie'; end if;   -- M9 (01.12) netz-steuerung-4 (7) : « HU-AU », « HU+AU » (et « HU - AU », « HU + AU ») échappent aussi à la paie, comme « HU/AU » ; « AU » seul, AU-Bescheinigung, Arbeitsunfähig… restent paie (hier : 'hu\s*/\s*au' — le seul « / »)
  if v_text ~ '(wochenplan|plansperre|planversand)' or v_text ~ '(^|[^a-z])kw([^a-z]|$)' then return 'plan'; end if;   -- M9 (01.12) R4 : Wochenplan / Plansperre / KW = garde-fou « plan », niveau 1 au plus (hier : non couvert)
  if v_text ~ '(abmahn|sanktion|kuendig|entlass|verwarn|einbehalt|retenue|neueinstellung|einstellung|bewerb|austritt|personalakte|disziplin)' then return 'person'; end if;
  if v_text ~ '(unterschrift|unterschreib|signatur|signier)' then return 'signatur'; end if;
  if v_text ~ '(kunde|auftraggeber|angebot|rechnung|nachtrag|ausschreibung|mahnung|lieferschein)' then return 'kunde'; end if;   -- M9 (01.12) R4 : + Lieferschein (hier : sans)
  if v_text ~ '(zahlung|ueberweis|rueckzahl|auszahl|erstatt|bezahl|kaution|tank|strafzettel|bussgeld|koste[n]|bestellung|einkauf)' then return 'geld'; end if;
  if v_text ~ '(loesch|storno|endgueltig|vernicht|abmeld|stilleg|verschrott|verkauf)' then return 'irreversibel'; end if;
  return null;
end;
$$;
revoke all on function public.netz_motor_schutz(text, int, text) from public, anon, authenticated;
grant execute on function public.netz_motor_schutz(text, int, text) to service_role;

-- ② ---------------------------------------------------------------------------
create or replace function public.netz_schutz_liste()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_steuerung_leitung();   -- 42501 : pas la Leitung ou moteur éteint ; 55000 : Steuerung éteinte
  v_von timestamptz := ((public.tagesbericht_heute() - 28)::timestamp at time zone 'Europe/Berlin');
  v_uuid text := '[0-9A-Fa-f]{8}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{12}';
  r jsonb;
begin
  with el(art, element, ablauf, nr, signal) as (
    select 'ablauf'::text, a.id, a.id, null::int, null::text from public.tagesbericht_ablaeufe a where a.archiviert_am is null
    union
    select 'schritt', a.id || '#' || (s ->> 'nr'), a.id, (s ->> 'nr')::int, null
      from public.tagesbericht_ablaeufe a, jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s
     where a.archiviert_am is null and (s ->> 'nr') ~ '^[1-8]$'
    union
    select 'signal', x.sig, null, null, x.sig from (
      select st.element sig from public.netz_motor_stufen st where st.art = 'signal'
      union select p.quelle from public.tagesbericht_netz_vorschlaege p where p.erstellt_am >= v_von
      union select v.signal from public.netz_motor_vorgaenge v where v.eroeffnet_am >= v_von or v.stand = 'offen') x
     where x.sig is not null and x.sig !~ v_uuid
  ), frei as (
    select el.* from el where public.netz_motor_schutz(el.ablauf, el.nr, el.signal) is null
  ), st as (
    select f.art, f.element, k.aktion,
           (public.netz_motor_stufe(k.aktion, f.ablauf, f.nr, f.signal, true) ->> 'stufe')::int vorgesehen,
           (public.netz_motor_stufe(k.aktion, f.ablauf, f.nr, f.signal, false) ->> 'stufe')::int jetzt
      from frei f cross join unnest(array['starten', 'schliessen', 'weitergeben', 'erinnern']) k(aktion)
  ), z as (
    select st.art, st.element, jsonb_object_agg(st.aktion, st.vorgesehen) stufen, max(st.vorgesehen) hoechste, max(st.jetzt) jetzt
      from st group by st.art, st.element having max(st.vorgesehen) >= 2
  )
  select jsonb_build_object('stufen_an', public.netz_motor_schalter('netz:stufen_1201'), 'anzahl', count(*)::int,
           'liste', coalesce(jsonb_agg(jsonb_build_object('art', z.art, 'element', z.element, 'stufen', z.stufen, 'hoechste', z.hoechste,
                                         'jetzt_automatisch', z.jetzt >= 2)
                              order by case z.art when 'ablauf' then 0 when 'schritt' then 1 else 2 end, z.element), '[]'::jsonb))
    into r from z;
  return r;
end;
$$;
revoke all on function public.netz_schutz_liste() from public, anon;
grant execute on function public.netz_schutz_liste() to authenticated, service_role;
