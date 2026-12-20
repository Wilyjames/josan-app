-- =============================================================================
-- 20261201001500 · NETZ — LE MOTEUR CÔTÉ SERVEUR, RÉSERVES M3 (lot « netz-motor-3 ») : D (motif AU), C (réglage du
-- plafond par destinataire), A (réouverture d'une étape arrêtée). BROUILLON M9 — POSÉ PAR M3 SEULEMENT, après son GO.
-- Prérequis : 20261201001000 … 001400 (B, motor-2, posés tels quels).
--
-- AUCUNE CLÉ NEUVE (read_from) : tout ne joue que sous netz:motor_1201 (AUS = rien ne tourne, comme hier). Fonctions de
-- motor-2 (001300) redéfinies en create or replace, MÊME signature, MÊMES droits ; chaque ligne changée porte
-- « M9 (01.12) netz-motor-3 … (hier : …) ». Aucune table, aucune donnée touchée, aucun DELETE.
--
--  D · netz_motor_schutz : « AU » seul en mot reste paie (AU fehlt, AU-Bescheinigung ; Arbeitsunfähig… par son propre
--      motif) SAUF précédé de « HU/ » ou « HU / » (HU/AU = TÜV du Fuhrpark, qui n'est pas de la paie).
--  C · netz_motor_standard : réglage max_glocken_pro_empfaenger_tag = 3 (cloches par destinataire et par jour de Berlin ;
--      le nom que lit la simulation). netz_motor_einstellungen_setzen N'EST PAS redéfinie (le lot E, 20261201003200, la
--      redéfinit après) : son corps de motor-2 accepte toute clé présente dans netz_motor_standard() ; la valeur n'y est
--      pas typée, netz_motor_ticken la borne (nombre → entier 1…50 ; autre chose → 3).
--  A · netz_motor_vorgang_oeffnen : une étape ARRÊTÉE (grund nicht_verfolgt — choix explicite de la Leitung, 001600 ;
--      ou abgelehnt / eingespruch, fermetures de motor-2) se ROUVRE sur sa ligne (stand offen, grund wieder_offen,
--      eroeffnet_am = maintenant, porteur et échéance recalculés) au lieu de buter sur l'unicité (ablauf_id, anlass, nr).
--      La trace de l'arrêt reste au journal (netz_motor_aktionen, grund nicht_verfolgt, 001600). L'observation des
--      dossiers ne rouvre jamais une étape arrêtée (001600) : seuls un départ (starten) ou un relais (weitergeben).
-- Inverse : supabase/rollback/20261201001500_netz_motor_schutz_einstellungen_3_inverse.sql (JAMAIS JOUÉ D'OFFICE ; rend
-- les corps de motor-2 à l'octet ; refuse 55000 tant qu'une clé netz:* est "an" ; jouer APRÈS l'inverse de 001600).
-- Banc : src/lib/zwilling/__tests__/netz-motor-3-1201-pglite.test.js
-- =============================================================================

create or replace function public.netz_motor_standard()
returns jsonb
language sql
immutable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'testmodus', true,
    'einspruch_stunden', 24,
    'stufe_max', 3,
    'stufen_standard', jsonb_build_object('schliessen', 1, 'erinnern', 1, 'starten', 1, 'weitergeben', 1),   -- M9 (01.12) R5 : le défaut global est 1 partout ; 2/3 s'ouvrent élément par élément (netz_motor_stufe_setzen) (hier : la répartition Q-A 3/3/2/2 en défaut global)
    'paliers', jsonb_build_object('erinnerung', 1, 'vertretung', 2, 'leitung', 3, 'gf', 5),
    'leitung_funktion', 'einsatzleitung',
    'max_aktionen_pro_lauf', 25,
    'max_glocken_pro_lauf', 10,
    'max_glocken_pro_empfaenger_tag', 3,   -- M9 (01.12) netz-motor-3 C : au plus 3 cloches par destinataire et par jour de Berlin (hier : aucun plafond par personne)
    'schritt_ende', '{}'::jsonb,
    'schutz_extra', '[]'::jsonb);
$$;
revoke all on function public.netz_motor_standard() from public, anon, authenticated;
grant execute on function public.netz_motor_standard() to service_role;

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
  if v_text ~ '(lohn|urlaub|abwesen|zeitbefund|stundenzettel|monatsabschluss|gehalts?|entgelt)' then return 'paie'; end if;
  if v_text ~ '(krank|arbeitsunfaehig|ueberstund|mehrarbeit|vorschuss|spesen)'
     or regexp_replace(v_text, 'hu\s*/\s*au([^a-z]|$)', 'hu_tuev\1', 'g') ~ '(^|[^a-z])au([^a-z]|$)' then return 'paie'; end if;   -- M9 (01.12) netz-motor-3 D : « AU » seul en mot = paie, sauf « HU/AU » / « HU / AU » (TÜV, Fuhrpark) ; Arbeitsunfähig…, AU-Bescheinigung restent paie (hier : tout « au » en mot, HU/AU compris)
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

create or replace function public.netz_motor_vorgang_oeffnen(p_ablauf text, p_nr int, p_anlass text, p_signal text,
                                                             p_herkunft text, p_vorschlag uuid)
returns uuid
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_heute date := public.tagesbericht_heute();
  v_s jsonb;
  v_t jsonb;
  v_id uuid;
begin
  select s into v_s from public.tagesbericht_ablaeufe a,
         jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s
   where a.id = p_ablauf and a.archiviert_am is null and (s ->> 'nr') = p_nr::text
   limit 1;
  if v_s is null then return null; end if;
  if public.netz_motor_schutz(p_ablauf, p_nr, p_signal) = 'paie' then return null; end if;   -- M9 (01.12) R4 : une étape de paie n'est pas même suivie (hier : suivie, gestes proposés)
  v_t := public.netz_motor_traeger(v_s ->> 'funktion_id', v_heute);
  insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, signal, herkunft, funktion_id, traeger, traeger_art, frist, vorschlag_id)
  values (p_ablauf, p_nr, p_anlass, p_signal, p_herkunft, v_s ->> 'funktion_id', nullif(v_t ->> 'traeger', '')::uuid, v_t ->> 'art',
          public.netz_motor_werktage_plus(v_heute, case when jsonb_typeof(v_s -> 'frist_werktage') = 'number' then (v_s ->> 'frist_werktage')::numeric::int else 0 end),
          p_vorschlag)
  on conflict (ablauf_id, anlass, nr) do update   -- M9 (01.12) netz-motor-3 A : une étape ARRÊTÉE (nicht_verfolgt ; ou abgelehnt / eingespruch, fermées par motor-2) se rouvre sur la même ligne — la trace de l'arrêt reste au journal (hier : do nothing, plus jamais suivie)
    set stand = 'offen', geschlossen_am = null, geschlossen_von = null, grund = 'wieder_offen', eroeffnet_am = now(),
        signal = excluded.signal, herkunft = excluded.herkunft, funktion_id = excluded.funktion_id, traeger = excluded.traeger,
        traeger_art = excluded.traeger_art, frist = excluded.frist, vorschlag_id = excluded.vorschlag_id
    where public.netz_motor_vorgaenge.stand = 'geschlossen' and public.netz_motor_vorgaenge.grund in ('nicht_verfolgt', 'abgelehnt', 'eingespruch')
  returning id into v_id;
  return v_id;
end;
$$;
revoke all on function public.netz_motor_vorgang_oeffnen(text, int, text, text, text, uuid) from public, anon, authenticated;
grant execute on function public.netz_motor_vorgang_oeffnen(text, int, text, text, text, uuid) to service_role;
