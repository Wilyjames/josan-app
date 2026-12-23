-- =============================================================================
-- 20261223520300 · A3-PERSONAL (23.12.2026) — LE VERLAUF NE DONNE PLUS LES DONNÉES D'UNE PERSONNE À QUI N'A PAS L'ÉCRAN VERLAUF.
-- ÉCRITE SEULEMENT : COORD2 la pose, puis allume la clé. Décision : docs/plan-1217/compte4/DECISIONS-1223.md.
--
-- POURQUOI. Une fiche changée garde au journal l'anniversaire, l'adresse, le téléphone et l'e-mail d'avant et d'après. Einsatzleiter
--   et Verwaltung n'ont pas l'écran Verlauf, mais le serveur leur donnait ces valeurs (domaine stammdaten).
-- QUOI. Sans le droit « ansicht.verlauf », ces quatre valeurs arrivent « — ». La ligne reste : quoi, qui, quand, quelle personne.
--   Une Richtigstellung d'une telle ligne : pareil, ses details compris. Qui a l'écran : rien ne change.
-- CLÉ. app_config.read_from["verlauf:personendaten_wie_schirm_1223"] = "an". Absente ou autre valeur : comme hier, à l'octet.
-- DROITS, DONNÉES : rien de changé, rien d'effacé. Les trois portes du Verlauf passent toutes par ces deux masques.
-- INVERSE : supabase/rollback/20261223520300_verlauf_personendaten_wie_schirm_1223_inverse.sql. REJOUABLE.
-- BANC : src/__tests__/antraege-motiv-1117/verlauf-personendaten-1223-pglite.test.js
-- =============================================================================

-- ① la ligne porte-t-elle une de ces quatre données ? (sans table, sans droit)
create or replace function public.verlauf_person_zeile(p_aktion text, p_payload jsonb)
returns boolean
language sql
immutable
as $$
  select case
    when p_aktion = 'mitarbeiter_geaendert'
      then coalesce(lower(p_payload #>> '{details,feld}'), '') in ('geburtstag', 'geburtsdatum', 'start', 'adresse', 'tel', 'telefon', 'email')
    when p_aktion = 'eintrag_richtiggestellt'
      then coalesce(public.verlauf_korrigierte_aktion(p_aktion, p_payload), '') = 'mitarbeiter_geaendert'
    else false end
$$;
revoke all on function public.verlauf_person_zeile(text, jsonb) from public, anon;
grant execute on function public.verlauf_person_zeile(text, jsonb) to authenticated, service_role;

-- ② faut-il la cacher à cette session ?
create or replace function public.verlauf_person_verdeckt()
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
begin
  return coalesce((select c.value ->> 'verlauf:personendaten_wie_schirm_1223' = 'an' from public.app_config c where c.key = 'read_from'), false)
     and not coalesce(public.hat_recht('ansicht.verlauf'), false);
end
$$;
revoke all on function public.verlauf_person_verdeckt() from public, anon;
grant execute on function public.verlauf_person_verdeckt() to authenticated, service_role;

-- ③ la greffe : une ligne en tête de chacun des deux masques, le reste du texte ne bouge pas
do $greffe$
declare
  r     record;
  v_def text;
  v_alt constant text := E'  select case\n    when p_euro then';
begin
  for r in select * from (values
      ('public.verlauf_wert_maske(text,text,jsonb,boolean,text)',
       E'  select case\n    when public.verlauf_person_zeile(p_aktion, p_payload) and public.verlauf_person_verdeckt() then case when p_wert is not null then ''—'' end\n    when p_euro then'),
      ('public.verlauf_details_maske(text,jsonb,boolean)',
       E'  select case\n    when p_aktion = ''eintrag_richtiggestellt'' and public.verlauf_person_zeile(p_aktion, p_payload) and public.verlauf_person_verdeckt() then (p_payload -> ''details'') - ''vorher'' - ''richtig''\n    when p_euro then')) x(f, neu) loop
    if to_regprocedure(r.f) is null then raise exception 'verlauf-personendaten : % introuvable', r.f using errcode = 'P0001'; end if;
    v_def := replace(pg_get_functiondef(to_regprocedure(r.f)), r.neu, v_alt);   -- rejeu : on repart du texte d'avant
    if (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt) <> 1 then
      raise exception 'verlauf-personendaten : % : texte inattendu', r.f using errcode = 'P0001';
    end if;
    execute replace(v_def, v_alt, r.neu);
  end loop;
end
$greffe$;
