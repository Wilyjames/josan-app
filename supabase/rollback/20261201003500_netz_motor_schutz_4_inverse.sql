-- =============================================================================
-- INVERSE de 20261201003500_netz_motor_schutz_4.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) tant qu'une clé netz:* de read_from est "an" : éteindre D'ABORD. Rend netz_motor_schutz telle que
-- 20261201001500 la pose, À L'OCTET, mêmes droits (« HU-AU » / « HU+AU » redeviennent de la paie). Aucune donnée touchée.
-- Jouer AVANT les inverses de 20261201001600 / 001500.
-- =============================================================================
do $inv$
begin
  if exists (select 1 from public.app_config c, jsonb_each_text(case when jsonb_typeof(c.value) = 'object' then c.value else '{}'::jsonb end) k
              where c.key = 'read_from' and k.key like 'netz:%' and k.value = 'an') then
    raise exception 'Inverse 20261201003500 refusé : une clé netz:* est an' using errcode = '55000';
  end if;
end
$inv$;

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
