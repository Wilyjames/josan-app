-- =============================================================================
-- INVERSE de 20261201001500_netz_motor_schutz_einstellungen_3.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) tant qu'une clé netz:* de read_from est "an" : éteindre D'ABORD.
-- Rend netz_motor_standard, _schutz, _vorgang_oeffnen aux corps de motor-2 (20261201001300) À
-- L'OCTET, mêmes droits. Aucune donnée touchée (un réglage max_glocken_pro_empfaenger_tag déjà écrit reste dans la ligne,
-- inerte : motor-2 ne le lit pas). Jouer APRÈS l'inverse de 20261201001600.
-- M9 (01.12) netz-steuerung-4 (5) : REFUSE aussi (55000) tant qu'existe une étape restée ouverte après un « nein » sur sa
-- fermeture, un arrêt nicht_mehr_verfolgen (grund nicht_verfolgt, ligne halt:…), un fait vu absent (fakt_weg_am) ou une
-- étape rouverte (wieder_offen) : motor-2 ne sait pas les lire. Dans ce cas : aller de l'avant, pas d'inverse.
-- =============================================================================
do $inv$
begin
  if exists (select 1 from public.app_config c, jsonb_each_text(case when jsonb_typeof(c.value) = 'object' then c.value else '{}'::jsonb end) k
              where c.key = 'read_from' and k.key like 'netz:%' and k.value = 'an') then
    raise exception 'Inverse 20261201001500 refusé : une clé netz:* est an' using errcode = '55000';
  end if;
  -- M9 (01.12) netz-steuerung-4 (5) : motor-2 ne connaît ni l'étape restée ouverte après un « nein » sur sa fermeture, ni
  -- l'arrêt explicite (nicht_mehr_verfolgen : grund nicht_verfolgt, ligne halt:…), ni le fait vu absent (fakt_weg_am), ni
  -- la réouverture (wieder_offen) : tant qu'il en existe, le retour en arrière changerait leur sens (hier : refus sur la clé seule)
  if exists (select 1 from public.netz_motor_aktionen a join public.netz_motor_vorgaenge v on v.id = a.vorgang_id
              where a.aktion = 'schliessen' and a.zustand in ('eingespruch', 'abgelehnt') and v.stand = 'offen')
     or exists (select 1 from public.netz_motor_aktionen a where a.schluessel like 'halt:%' or a.fakt_weg_am is not null)
     or exists (select 1 from public.netz_motor_vorgaenge v where v.grund in ('nicht_verfolgt', 'wieder_offen')) then
    raise exception 'Inverse 20261201001500 refusé : Schritte mit „nein“ auf das Schließen, angehalten (nicht_mehr_verfolgen) oder wieder geöffnet (motor-3) existieren' using errcode = '55000';
  end if;
end
$inv$;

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
  if v_text ~ '(krank|arbeitsunfaehig|ueberstund|mehrarbeit|vorschuss|spesen)' or v_text ~ '(^|[^a-z])au([^a-z]|$)' then return 'paie'; end if;   -- M9 (01.12) R4 : krank / AU / Krankmeldung, Überstunden, Vorschuss, Spesen = paie (hier : non couverts)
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
  on conflict (ablauf_id, anlass, nr) do nothing
  returning id into v_id;
  return v_id;
end;
$$;
revoke all on function public.netz_motor_vorgang_oeffnen(text, int, text, text, text, uuid) from public, anon, authenticated;
grant execute on function public.netz_motor_vorgang_oeffnen(text, int, text, text, text, uuid) to service_role;
