-- RETOUR ARRIÈRE HF3 (20261120130000) — prêt, NON joué. Pas de DELETE, pas de DROP.
-- ① la garde du réglage redevient sonder.vollzugriff seule (bloc ① de 20261120094200, mot pour mot)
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
  if not coalesce(public.hat_recht('sonder.vollzugriff'), false) then
    raise exception 'Planung nach Vertrag: nur Administrator und Geschäftsführung können das einstellen (sonder.vollzugriff).' using errcode = '42501';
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
  'HF 20.11 : Planung nach Vertrag — schreibt NUR read_from[planung:vertrag_kontingent_sperre_1119] (an/weg) und [planung:vertrag_kontingent_toleranz_1120] (0–100/weg), Recht sonder.vollzugriff, Eintrag im Verlauf. AUS (planung:vertrag_kontingent_durchgehend_1120): nichts.';

-- ② le champ h/Woche n'est plus ouvert par le droit Freigabe
update public.app_state_feldprojektion
   set form = form #- '{teile,mitarbeiter,element,dann,teile,planKontingentH}'
                   #- '{teile,mitarbeiter,element,andernfalls,teile,planKontingentH}'
 where grundschluessel = 'app:stammdaten';
update public.app_state_feldgruppe set rechte = '{}', oeffnet = false
 where grundschluessel = 'app:stammdaten' and gruppe = 'plan_kontingent';
-- ③ l'application : redeploy de b9d78f2dfa (wt-hf2 : node_modules -> wt-pose, deploy:staging puis deploy)
