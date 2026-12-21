-- =============================================================================
-- HOTFIX 3 · 20.11.2026 (ordre écrit du propriétaire, 20.11 ~12:40Z) —
-- PLANUNG NACH VERTRAG : L'EINSATZLEITUNG PILOTE DE A À Z.
--
-- « Hotfix Planung nach Vertrag : le Einsatzleiter doit pouvoir steuern cette
--   nouvelle fonction de A à Z. »
--
-- AUCUN DROIT NEUF. Le droit EXISTANT sonder.vertrag_kontingent_freigabe
-- (« Wochenkontingent überschreiten freigeben », semé par 20261119142000 :
-- administrator, einsatzleiter, geschaeftsfuehrung) ouvre désormais aussi :
--
--  ① LE RÉGLAGE : vertrag_kontingent_regelung_setzen (Sperre, Toleranz).
--    Avant (20261120094200) : sonder.vollzugriff seul. Maintenant :
--    sonder.vollzugriff OU sonder.vertrag_kontingent_freigabe. Personne ne
--    perd rien. Le corps est celui de 094200, mot pour mot, sauf la garde de
--    droit et son message. Toujours : AUS (clé durchgehend) = rien.
--  ② LE CHAMP « h/Woche ohne Vertrag » (app:stammdaten, mitarbeiter[].
--    planKontingentH) : un groupe de champs NEUF « plan_kontingent »
--    (rechte {sonder.vertrag_kontingent_freigabe}, oeffnet = true, comme
--    vertragsstunden pour le Lohn). La projection l'ajoute À CE SEUL CHAMP,
--    dans les deux branches de l'élément mitarbeiter (bureau / chantier) :
--    {"g": [<groupes d'aujourd'hui>, "plan_kontingent"]}. Qui écrivait ce
--    champ écrit toujours. L'Einsatzleitung n'écrit RIEN d'autre de la fiche :
--    tout autre champ changé est projeté sur l'ancien (moteur R3.2, inchangé).
--    Ajouter ou retirer un Mitarbeiter : inchangé (règles neu/weg).
--
-- NICHT GEÄNDERT : aucune autre fonction, aucune policy, role_permissions
-- intact, aucun DROP, aucun DELETE.
-- REJOUABLE : create or replace ; insert … on conflict do nothing ; la
-- projection n'est touchée que si le champ n'a pas déjà « plan_kontingent ».
-- ROLLBACK :
--   ① rejouer le bloc ① de 20261120094200 (garde sonder.vollzugriff seule) ;
--   ② update public.app_state_feldprojektion
--        set form = form #- '{teile,mitarbeiter,element,dann,teile,planKontingentH}'
--                        #- '{teile,mitarbeiter,element,andernfalls,teile,planKontingentH}'
--      where grundschluessel = 'app:stammdaten';
--      update public.app_state_feldgruppe set rechte = '{}', oeffnet = false
--      where grundschluessel = 'app:stammdaten' and gruppe = 'plan_kontingent';
--      (la ligne vide n'ouvre plus rien ; pas de DELETE en prod)
-- Banc : src/__tests__/t42-sql/hf-kontingent-einsatzleitung-pglite.test.js
-- =============================================================================

-- ① le réglage -------------------------------------------------------------------
create or replace function public.vertrag_kontingent_regelung_setzen(p_schluessel text, p_wert text)
returns jsonb
language plpgsql security definer
set search_path = public, pg_temp
as $$
declare
  v_vorher text;
  v_nachher text;
  v_wert text := nullif(btrim(coalesce(p_wert, '')), '');
begin
  if not coalesce((select c.value ->> 'planung:vertrag_kontingent_durchgehend_1120' = 'an' from public.app_config c where c.key = 'read_from'), false) then return null; end if;
  if not (coalesce(public.hat_recht('sonder.vollzugriff'), false)
          or coalesce(public.hat_recht('sonder.vertrag_kontingent_freigabe'), false)) then
    raise exception 'Planung nach Vertrag: dazu fehlt das Recht „Wochenkontingent überschreiten freigeben“ (sonder.vertrag_kontingent_freigabe).' using errcode = '42501';
  end if;
  if p_schluessel is distinct from 'planung:vertrag_kontingent_sperre_1119'
     and p_schluessel is distinct from 'planung:vertrag_kontingent_toleranz_1120' then
    raise exception 'Planung nach Vertrag: diese Einstellung gibt es nicht (%).', coalesce(p_schluessel, 'null') using errcode = '22023';
  end if;
  if p_schluessel = 'planung:vertrag_kontingent_sperre_1119' then
    if v_wert is not null and v_wert not in ('an', 'aus') then
      raise exception 'Sperre: an oder aus angeben.' using errcode = '22023';
    end if;
    v_nachher := case when v_wert = 'an' then 'an' else null end;
  else
    if v_wert is not null and (v_wert !~ '^[0-9]{1,3}$' or v_wert::integer > 100) then
      raise exception 'Toleranz: eine ganze Zahl von 0 bis 100 angeben.' using errcode = '22023';
    end if;
    v_nachher := case when v_wert is null then null else (v_wert::integer)::text end;
  end if;

  select c.value ->> p_schluessel into v_vorher from public.app_config c where c.key = 'read_from';

  insert into public.app_config as c (key, value, geaendert_von, geaendert_am)
  values ('read_from', case when v_nachher is null then '{}'::jsonb else jsonb_build_object(p_schluessel, v_nachher) end, auth.uid(), now())
  on conflict (key) do update
     set value = case when v_nachher is null
                      then (case when jsonb_typeof(c.value) = 'object' then c.value else '{}'::jsonb end) - p_schluessel
                      else (case when jsonb_typeof(c.value) = 'object' then c.value else '{}'::jsonb end)
                           || jsonb_build_object(p_schluessel, v_nachher) end,
         geaendert_von = auth.uid(),
         geaendert_am = now();

  perform public.verlauf_anhaengen(jsonb_build_array(jsonb_build_object(
    'id', 'vertrag-kontingent-regelung-' || replace(gen_random_uuid()::text, '-', ''),
    'domaene', 'system',
    'aktion', 'vertrag_kontingent_regelung',
    'ref', p_schluessel,
    'vorher', v_vorher,
    'nachher', v_nachher,
    'grund', 'Planung nach Vertrag: ' || p_schluessel || ' = ' || coalesce(v_nachher, '(Standard)'))));

  return jsonb_build_object('schluessel', p_schluessel, 'vorher', v_vorher, 'nachher', v_nachher);
end $$;
revoke all on function public.vertrag_kontingent_regelung_setzen(text, text) from public, anon;
grant execute on function public.vertrag_kontingent_regelung_setzen(text, text) to authenticated;
comment on function public.vertrag_kontingent_regelung_setzen(text, text) is
  'HF 20.11 (HF3) : Planung nach Vertrag — schreibt NUR read_from[planung:vertrag_kontingent_sperre_1119] (an/weg) und [planung:vertrag_kontingent_toleranz_1120] (0–100/weg), Recht sonder.vollzugriff ODER sonder.vertrag_kontingent_freigabe, Eintrag im Verlauf. AUS (planung:vertrag_kontingent_durchgehend_1120): nichts.';

-- ② le champ h/Woche ohne Vertrag --------------------------------------------------
do $hf3$
declare
  v_form jsonb;
  v_ast  text;
  v_r    jsonb;
  v_g    jsonb;
  v_gs   jsonb;
begin
  if to_regclass('public.app_state_feldprojektion') is null or to_regclass('public.app_state_feldgruppe') is null then
    raise notice 'hf3 : projection des champs absente, rien n est pose';
    return;
  end if;

  insert into public.app_state_feldgruppe (grundschluessel, gruppe, bereiche, rechte, oeffnet, notiz)
  values ('app:stammdaten', 'plan_kontingent', '{}', '{sonder.vertrag_kontingent_freigabe}', true,
          'HF3 20.11 : mitarbeiter[].planKontingentH (h/Woche ohne Vertrag) — Recht Wochenkontingent überschreiten freigeben')
  on conflict do nothing;

  select f.form into v_form from public.app_state_feldprojektion f where f.grundschluessel = 'app:stammdaten';
  if v_form is null or jsonb_typeof(v_form #> '{teile,mitarbeiter,element}') <> 'object' then
    raise notice 'hf3 : app:stammdaten sans element mitarbeiter, projection laissee';
    return;
  end if;

  foreach v_ast in array array['dann', 'andernfalls'] loop
    if jsonb_typeof(v_form #> array['teile', 'mitarbeiter', 'element', v_ast, 'teile']) <> 'object' then
      raise notice 'hf3 : branche % sans teile, laissee', v_ast;
      continue;
    end if;
    v_r := v_form #> array['teile', 'mitarbeiter', 'element', v_ast, 'teile', 'planKontingentH'];
    if v_r is not null and (jsonb_typeof(v_r) <> 'object' or (v_r - 'g') <> '{}'::jsonb or v_r -> 'g' is null) then
      raise notice 'hf3 : planKontingentH (%) a une regle non simple (%), laissee', v_ast, v_r;
      continue;
    end if;
    v_g := coalesce(v_r -> 'g', v_form #> array['teile', 'mitarbeiter', 'element', v_ast, 'rest', 'g'], '"-"'::jsonb);
    v_gs := case when jsonb_typeof(v_g) = 'array' then v_g else jsonb_build_array(v_g) end;
    if v_gs ? 'plan_kontingent' then continue; end if;
    v_gs := (select coalesce(jsonb_agg(x), '[]'::jsonb) from jsonb_array_elements(v_gs) x where x <> '"-"'::jsonb)
            || '["plan_kontingent"]'::jsonb;
    v_form := jsonb_set(v_form, array['teile', 'mitarbeiter', 'element', v_ast, 'teile', 'planKontingentH'], jsonb_build_object('g', v_gs), true);
  end loop;

  update public.app_state_feldprojektion set form = v_form
   where grundschluessel = 'app:stammdaten' and form is distinct from v_form;
end
$hf3$;
