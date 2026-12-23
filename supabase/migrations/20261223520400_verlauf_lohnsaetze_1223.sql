-- =============================================================================
-- 20261223520400 · A3-PERSONAL (23.12.2026) — LES LOHNSÄTZE DANS LE VERLAUF : LE DROIT D'AUJOURD'HUI Y VAUT AUSSI.
-- ÉCRITE SEULEMENT : COORD2 la pose. Décision de COORD4 du 23.12.2026 (inventaire/A3-VERLAUF-WER-LIEST.md, question 1).
--
-- POURQUOI. Lire les Lohnsätze demande lohn.saetze_lesen. Le Verlauf montrait pourtant l'ancien et le nouveau taux des réglages
--   communs (Zuschläge, VMA, Lohn-Einstellungen, Nachweis-Sätze, Ausgangswert des Funktions-Zusatzes) à qui lit le journal :
--   mesuré, Teamleitung et QM, qui n'ont pas ce droit.
-- QUOI. Sans ce droit, la ligne reste (quoi, qui, quand, quelle règle, motif) ; l'ancien et le nouveau taux deviennent « — », dans les
--   details et dans la Richtigstellung d'une telle ligne aussi. La lecture directe de event_log ne rend plus ces lignes, comme pour les
--   Stundenlöhne ; l'écran Verlauf passe par les portes, qui utilisent ces masques.
-- DROITS : aucun changé, ni ajouté ni retiré. DONNÉES : aucune lue, écrite ni effacée. SANS CLÉ : c'est un droit existant, appliqué.
-- RESTE : le motif (grund) est un texte libre et reste lisible ; les vieilles tranches KV du journal ne sont pas filtrées.
-- ORDRE : libre avec 20261223520300 et 20261223624000. verlauf_seite ne change pas, donc 20261223633000 garde son chemin rapide.
-- INVERSE : supabase/rollback/20261223520400_verlauf_lohnsaetze_1223_inverse.sql. REJOUABLE.
-- BANC : src/__tests__/antraege-motiv-1117/verlauf-saetze-1223-pglite.test.js
-- =============================================================================

-- ① une ligne qui porte un taux commun, ou la Richtigstellung d'une telle ligne (les vieux noms avec espace ou trait d'union compris)
create or replace function public.verlauf_satz_zeile(p_aktion text, p_payload jsonb)
returns boolean
language sql
immutable
as $$
  select translate(lower(coalesce(case when p_aktion = 'eintrag_richtiggestellt'
                                       then public.verlauf_korrigierte_aktion(p_aktion, p_payload) else p_aktion end, '')), ' -', '__') in (
    'lohn_einstellung_gesetzt', 'lohn_konfig_geaendert', 'lohn_regel_geaendert', 'vma_regel_geaendert',
    'zuschlag_regel_geaendert', 'zuschlag_regel_hinzugefuegt', 'zuschlag_regel_geloescht',
    'nachweis_satz_geaendert', 'funktions_zusatz_ausgangswert_geaendert')
$$;
revoke all on function public.verlauf_satz_zeile(text, jsonb) from public, anon;
grant execute on function public.verlauf_satz_zeile(text, jsonb) to authenticated, service_role;

-- ② cachée à cette session ? Le droit n'est lu que pour une ligne concernée.
create or replace function public.verlauf_satz_verdeckt(p_aktion text, p_payload jsonb)
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
begin
  if not public.verlauf_satz_zeile(p_aktion, p_payload) then return false; end if;
  return not public.app_state_lese_recht('lohn.saetze_lesen');
end
$$;
revoke all on function public.verlauf_satz_verdeckt(text, jsonb) from public, anon;
grant execute on function public.verlauf_satz_verdeckt(text, jsonb) to authenticated, service_role;

-- ③ les details : seuls les champs qui nomment la règle restent, tout autre champ dit « — » (un champ futur est donc caché, pas montré)
create or replace function public.verlauf_satz_details(p jsonb)
returns jsonb
language sql
immutable
as $$
  select case
    when p is null or jsonb_typeof(p) = 'null' then p
    when jsonb_typeof(p) <> 'object' then to_jsonb('—'::text)
    else (select coalesce(jsonb_object_agg(k, case
             when jsonb_typeof(v) = 'null'
               or k in ('schluessel', 'gueltigAb', 'rolle', 'regel', 'regeln', 'feld', 'modus', 'lohnart', 'einheit', 'funktion',
                        'art', 'korrigiert', 'korrigierteAktion', 'aktion', 'domaene', 'akteur', 'ts', 'id') then v
             when k = 'vorher' and jsonb_typeof(v) = 'object' then
               (select coalesce(jsonb_object_agg(k2, case when jsonb_typeof(v2) = 'null'
                         or k2 in ('aktion', 'domaene', 'akteur', 'rolle', 'ts', 'id') then v2 else to_jsonb('—'::text) end), '{}'::jsonb)
                  from jsonb_each(v) w(k2, v2))
             else to_jsonb('—'::text) end), '{}'::jsonb)
            from jsonb_each(p) e(k, v)) end
$$;
revoke all on function public.verlauf_satz_details(jsonb) from public, anon;
grant execute on function public.verlauf_satz_details(jsonb) to authenticated, service_role;

-- ④ la greffe : les deux masques et la lecture directe ; le reste du texte ne bouge pas
do $greffe$
declare
  r     record;
  v_def text;
begin
  for r in select * from (values
      ('public.verlauf_wert_maske(text,text,jsonb,boolean,text)', '    when p_euro then p_wert',
       E'    when p_euro then (case when p_wert is not null and public.verlauf_satz_verdeckt(p_aktion, p_payload) then ''—'' else p_wert end)\n    when p_wert is not null and public.verlauf_satz_verdeckt(p_aktion, p_payload) then ''—'''),
      ('public.verlauf_details_maske(text,jsonb,boolean)', '    when p_euro then p_payload -> ''details''',
       E'    when p_euro then (case when public.verlauf_satz_verdeckt(p_aktion, p_payload) then public.verlauf_satz_details(p_payload -> ''details'') else p_payload -> ''details'' end)\n    when public.verlauf_satz_verdeckt(p_aktion, p_payload) then public.verlauf_satz_details(p_payload -> ''details'')'),
      ('public.verlauf_direkt_verdeckt(text,jsonb)', 'select ((public.verlauf_lohnsatz_zeile(p_aktion, p_payload)',
       'select public.verlauf_satz_verdeckt(p_aktion, p_payload) or ((public.verlauf_lohnsatz_zeile(p_aktion, p_payload)')) x(f, alt, neu) loop
    if to_regprocedure(r.f) is null then raise exception 'verlauf-lohnsaetze : % introuvable', r.f using errcode = 'P0001'; end if;
    v_def := replace(pg_get_functiondef(to_regprocedure(r.f)), r.neu, r.alt);   -- rejeu : on repart du texte d'avant
    if (length(v_def) - length(replace(v_def, r.alt, ''))) / length(r.alt) <> 1 then
      raise exception 'verlauf-lohnsaetze : % : texte inattendu', r.f using errcode = 'P0001';
    end if;
    execute replace(v_def, r.alt, r.neu);
  end loop;
end
$greffe$;
