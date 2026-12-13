-- INVERSE de 20261213110000_audit_fix_arbzg_gesperrt (Z1, 13.12.2026) : remet le corps de 20261113432680
-- (an et aus permis). N'efface rien, ne change aucune clé.

create or replace function public.arbzg_regelung_setzen(p_an boolean)
returns jsonb
language plpgsql security definer
set search_path = public, pg_temp
as $$
declare
  v_vorher text;
  v_nachher text;
begin
  if not coalesce(public.hat_recht('sonder.arbzg_regelung'), false) then
    raise exception 'Die Arbeitszeitregelung kann nur die Geschäftsführung umschalten (sonder.arbzg_regelung).' using errcode = '42501';
  end if;
  if p_an is null then
    raise exception 'Arbeitszeitregelung: an oder aus angeben.' using errcode = '22023';
  end if;
  v_nachher := case when p_an then 'an' else 'aus' end;
  select case when c.value ->> 'planung:arbzg_streng' = 'an' then 'an' else 'aus' end
    into v_vorher
    from public.app_config c where c.key = 'read_from';
  v_vorher := coalesce(v_vorher, 'aus');

  insert into public.app_config as c (key, value, geaendert_von, geaendert_am)
  values ('read_from', jsonb_build_object('planung:arbzg_streng', v_nachher), auth.uid(), now())
  on conflict (key) do update
     set value = (case when jsonb_typeof(c.value) = 'object' then c.value else '{}'::jsonb end)
                 || jsonb_build_object('planung:arbzg_streng', v_nachher),
         geaendert_von = auth.uid(),
         geaendert_am = now();

  perform public.verlauf_anhaengen(jsonb_build_array(jsonb_build_object(
    'id', 'arbzg-regelung-' || replace(gen_random_uuid()::text, '-', ''),
    'domaene', 'system',
    'aktion', 'arbzg_regelung',
    'ref', 'planung:arbzg_streng',
    'vorher', v_vorher,
    'nachher', v_nachher,
    'grund', 'Arbeitszeitregelung (ArbZG-Prüfung) ' || v_nachher)));

  return jsonb_build_object('an', p_an, 'vorher', v_vorher, 'nachher', v_nachher);
end $$;
revoke all on function public.arbzg_regelung_setzen(boolean) from public, anon;
grant execute on function public.arbzg_regelung_setzen(boolean) to authenticated;
