-- =============================================================================
-- 20261223520300 · A3-PERSONAL (23.12.2026) — LE VERLAUF GARDE LA TRACE D'UNE DONNÉE PERSONNELLE, PLUS SA VALEUR.
-- ÉCRITE SEULEMENT : COORD2 la pose, de préférence APRÈS 20261223624000, puis allume la clé. Décision du 23.12.2026.
--
-- POURQUOI. Une fiche changée garde au journal l'anniversaire, l'adresse, le téléphone et l'e-mail d'avant et d'après, même effacés de la fiche.
-- QUOI. Pour TOUS les profils, ces lignes disent « Telefon geändert » : quoi, qui, quand, quelle personne, sans la valeur.
--   Une Richtigstellung d'une telle ligne : sans valeur non plus, ses details compris. La lecture directe de event_log ne rend pas ces lignes ;
--   l'écran Verlauf, lui, passe par les trois portes, qui utilisent ces masques.
-- CLÉ. app_config.read_from["verlauf:personendaten_ohne_wert_1223"] = "an". Absente ou autre valeur : comme hier, à l'octet.
--   La même clé fait écrire les nouvelles lignes sans valeur (app, src/lib/verlaufPersonWert.js).
-- DROITS, DONNÉES : rien de changé, rien d'effacé.
-- INVERSE : supabase/rollback/20261223520300_verlauf_personendaten_ohne_wert_1223_inverse.sql. REJOUABLE.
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

-- ② la clé
create or replace function public.verlauf_person_verdeckt()
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
begin
  return coalesce((select c.value ->> 'verlauf:personendaten_ohne_wert_1223' = 'an' from public.app_config c where c.key = 'read_from'), false);
end
$$;
revoke all on function public.verlauf_person_verdeckt() from public, anon;
grant execute on function public.verlauf_person_verdeckt() to authenticated, service_role;

-- ③ ce que la ligne dit à la place de la valeur
create or replace function public.verlauf_person_wert(p_aktion text, p_payload jsonb, p_seite text)
returns text
language sql
immutable
as $$
  select case when p_aktion is distinct from 'mitarbeiter_geaendert' then '—'
              when p_seite = 'nachher' then case lower(p_payload #>> '{details,feld}')
                when 'geburtstag' then 'Geburtstag geändert' when 'geburtsdatum' then 'Geburtstag geändert'
                when 'start' then 'Adresse geändert' when 'adresse' then 'Adresse geändert'
                when 'tel' then 'Telefon geändert' when 'telefon' then 'Telefon geändert'
                else 'E-Mail geändert' end end
$$;
revoke all on function public.verlauf_person_wert(text, jsonb, text) from public, anon;
grant execute on function public.verlauf_person_wert(text, jsonb, text) to authenticated, service_role;

-- ④ la greffe : une ligne en tête des deux masques, une condition à la fin de la lecture directe ; le reste du texte ne bouge pas
do $greffe$
declare
  r     record;
  v_def text;
begin
  for r in select * from (values
      ('public.verlauf_wert_maske(text,text,jsonb,boolean,text)', E'  select case\n    when p_euro then',
       E'  select case\n    when public.verlauf_person_zeile(p_aktion, p_payload) and public.verlauf_person_verdeckt() then public.verlauf_person_wert(p_aktion, p_payload, p_seite)\n    when p_euro then'),
      ('public.verlauf_details_maske(text,jsonb,boolean)', E'  select case\n    when p_euro then',
       E'  select case\n    when p_aktion = ''eintrag_richtiggestellt'' and public.verlauf_person_zeile(p_aktion, p_payload) and public.verlauf_person_verdeckt() then (p_payload -> ''details'') - ''vorher'' - ''richtig''\n    when p_euro then'),
      ('public.verlauf_direkt_verdeckt(text,jsonb)', 'public.app_state_lese_recht(''lohn.betraege_lesen'')',
       'public.app_state_lese_recht(''lohn.betraege_lesen'') or (public.verlauf_person_zeile(p_aktion, p_payload) and public.verlauf_person_verdeckt())')) x(f, alt, neu) loop
    if to_regprocedure(r.f) is null then raise exception 'verlauf-personendaten : % introuvable', r.f using errcode = 'P0001'; end if;
    v_def := replace(pg_get_functiondef(to_regprocedure(r.f)), r.neu, r.alt);   -- rejeu : on repart du texte d'avant
    if (length(v_def) - length(replace(v_def, r.alt, ''))) / length(r.alt) <> 1 then
      raise exception 'verlauf-personendaten : % : texte inattendu', r.f using errcode = 'P0001';
    end if;
    execute replace(v_def, r.alt, r.neu);
  end loop;
end
$greffe$;
