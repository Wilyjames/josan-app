-- ============================================================================
--  20261111304000 · rev-verlauf-1111 · H1 + n° 26 : interrupteur, listes, masques (vorher/nachher/details) des taux par personne et des Richtigstellungen de Fixgehalt/taux
--  Décision n° 26 du coordinateur (11.11.2026, sur ordre de Wilfrid) — numéros donnés par le
--  coordinateur (304000 H1, 304100 H2, 304200, 304300 verlauf_seite). NON POSÉE : staging d'abord,
--  interrupteur read_from["verlauf:lohnsatz_maske"] = "an" ensuite (runbook :
--  docs/schalter/verlauf-lohnsatz-maske.md). Interrupteur ABSENT = AUS = comportement d'aujourd'hui,
--  octet pour octet (banc src/modules/verlauf/__tests__/n26-lohnsatz-maske-entwurf-pglite.test.js ①).
--  Idempotente ; aucune donnée touchée ; fonctions redéfinies depuis leur DERNIÈRE définition.
-- ============================================================================

-- 0 · l'interrupteur ---------------------------------------------------------------
create or replace function public.verlauf_lohnsatz_maske_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'verlauf:lohnsatz_maske' from public.app_config c where c.key = 'read_from'), '') = 'an'
$$;
revoke all on function public.verlauf_lohnsatz_maske_an() from public, anon;
grant execute on function public.verlauf_lohnsatz_maske_an() to authenticated, service_role;

-- 1 · les listes ----------------------------------------------------------------------
create or replace function public.verlauf_stundensatz_aktion(p_aktion text)
returns boolean
language sql
immutable
set search_path = public, pg_temp
as $$
  select coalesce(p_aktion, '') in (
    'grundlohn_geaendert', 'grundlohn geaendert',
    'fester_stundensatz_geaendert', 'fester stundensatz geaendert',
    'funktions_zusatz_geaendert', 'funktions-zusatz geaendert',
    'verwaister_stundenlohn_entfernt', 'verwaister stundenlohn entfernt',
    'lohn_kondition_gesetzt', 'lohn_kondition_zurueckgenommen')
$$;
revoke all on function public.verlauf_stundensatz_aktion(text) from public, anon;
grant execute on function public.verlauf_stundensatz_aktion(text) to authenticated, service_role;

-- L'action que démente une Richtigstellung (konsequenzen.js#korrekturEintrag : details.vorher.aktion).
create or replace function public.verlauf_korrigierte_aktion(p_aktion text, p_payload jsonb)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  select case when p_aktion = 'eintrag_richtiggestellt' and jsonb_typeof(p_payload -> 'details') = 'object'
              then coalesce(case when jsonb_typeof(p_payload #> '{details,vorher}') = 'object'
                                 then p_payload #>> '{details,vorher,aktion}' end,
                            p_payload #>> '{details,korrigierteAktion}') end
$$;
revoke all on function public.verlauf_korrigierte_aktion(text, jsonb) from public, anon;
grant execute on function public.verlauf_korrigierte_aktion(text, jsonb) to authenticated, service_role;

-- Une ligne que l'interrupteur concerne : Fixgehalt, taux par personne, ou leur correction.
create or replace function public.verlauf_lohnsatz_zeile(p_aktion text, p_payload jsonb)
returns boolean
language sql
immutable
set search_path = public, pg_temp
as $$
  select coalesce(p_aktion, '') in ('buero_kondition', 'buero_kondition_entfernt')
      or public.verlauf_stundensatz_aktion(p_aktion)
      or coalesce(public.verlauf_korrigierte_aktion(p_aktion, p_payload), '') in ('buero_kondition', 'buero_kondition_entfernt')
      or public.verlauf_stundensatz_aktion(public.verlauf_korrigierte_aktion(p_aktion, p_payload))
$$;
revoke all on function public.verlauf_lohnsatz_zeile(text, jsonb) from public, anon;
grant execute on function public.verlauf_lohnsatz_zeile(text, jsonb) to authenticated, service_role;

-- 2 · les deux masques des RPC ----------------------------------------------------------
-- AUS : exactement « case when euro or aktion not in (buero_kondition…) then wert
--        else verlauf_ohne_fixgehalt(wert) end » (20261101563800 / 177500 / 177600).
create or replace function public.verlauf_wert_maske(p_aktion text, p_wert text, p_payload jsonb, p_euro boolean, p_seite text)
returns text
language sql
stable
set search_path = public, pg_temp
as $$
  select case
    when p_euro then p_wert
    when coalesce(p_aktion, '') in ('buero_kondition', 'buero_kondition_entfernt') then public.verlauf_ohne_fixgehalt(p_wert)
    when p_wert is null then p_wert
    when not public.verlauf_lohnsatz_zeile(p_aktion, p_payload) then p_wert
    when not public.verlauf_lohnsatz_maske_an() then p_wert
    when p_seite = 'vorher'
         and coalesce(public.verlauf_korrigierte_aktion(p_aktion, p_payload), '') in ('buero_kondition', 'buero_kondition_entfernt')
      then public.verlauf_ohne_fixgehalt(p_wert)
    else '—'
  end
$$;
revoke all on function public.verlauf_wert_maske(text, text, jsonb, boolean, text) from public, anon, authenticated;
grant execute on function public.verlauf_wert_maske(text, text, jsonb, boolean, text) to service_role;

-- AUS : exactement « case when euro or typeof(details) not in (object, array) then details
--        else verlauf_ohne_betraege(details) end ».
create or replace function public.verlauf_details_maske(p_aktion text, p_payload jsonb, p_euro boolean)
returns jsonb
language sql
stable
set search_path = public, pg_temp
as $$
  select case
    when p_euro then p_payload -> 'details'
    when jsonb_typeof(p_payload -> 'details') = 'object'
         and public.verlauf_lohnsatz_zeile(p_aktion, p_payload)
         and public.verlauf_lohnsatz_maske_an()
      then public.verlauf_ohne_betraege(
             (select coalesce(jsonb_object_agg(k, case when k in ('wert', 'std', 'feste', 'zusaetze', 'richtig')
                                                           and jsonb_typeof(v) <> 'null'
                                                       then to_jsonb('—'::text) else v end), '{}'::jsonb)
                from jsonb_each(p_payload -> 'details') e(k, v)))
    when coalesce(jsonb_typeof(p_payload -> 'details'), 'null') not in ('object', 'array') then p_payload -> 'details'
    else public.verlauf_ohne_betraege(p_payload -> 'details')
  end
$$;
revoke all on function public.verlauf_details_maske(text, jsonb, boolean) from public, anon, authenticated;
grant execute on function public.verlauf_details_maske(text, jsonb, boolean) to service_role;
