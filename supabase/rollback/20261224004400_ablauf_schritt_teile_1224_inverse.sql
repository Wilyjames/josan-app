-- Inverse de 20261224004400_ablauf_schritt_teile_1224 : zwilling_netz_spiegeln retrouve le corps de 20261224004300, au caractère près.
-- À jouer AVANT l'inverse de 20261224004300. Les faits posés pour des pas à parties se ferment au prochain passage de la fonction. Rejouable.
do $mig$
declare
  d text := pg_get_functiondef('public.zwilling_netz_spiegeln()'::regprocedure);
  a1 constant text := 'v_t := v_tmap -> (''kette:'' || (v_d ->> ''id'') || '':folge_'' || v_nr);';
  n1 constant text := a1 || '
      -- JUMEAU-2 1224 teile : la partie ouverte la plus pressée tient lieu de tâche
      if v_t is null and jsonb_typeof(v_s -> ''teile'') = ''array'' then
        select t.value into v_t from jsonb_array_elements(v_todos) t(value)
         where jsonb_typeof(t.value) = ''object''
           and left(t.value ->> ''id'', length(''kette:'' || (v_d ->> ''id'') || '':folge_'' || v_nr || '':teil_'')) = ''kette:'' || (v_d ->> ''id'') || '':folge_'' || v_nr || '':teil_''
           and coalesce(t.value ->> ''status'', '''') not in (''erledigt'', ''geprueft'', ''storniert'', ''verworfen'')
         order by coalesce(nullif(t.value ->> ''deadline'', ''''), ''9999''), t.value ->> ''id'' limit 1;
      end if;';
  a2 constant text := 'where z.id = v_id and z.inhaber is distinct from x.inh;';
  n2 constant text := 'where z.id = v_id and z.inhaber is distinct from x.inh and jsonb_typeof(v_s -> ''teile'') is distinct from ''array'';
      -- JUMEAU-2 1224 teile : les titulaires d''un pas à parties sont les profils des parties encore ouvertes
      if jsonb_typeof(v_s -> ''teile'') = ''array'' then
        update public.zwilling_fakten z set inhaber = w.inh
          from (select coalesce(array_agg(distinct t.value ->> ''besitzerRolle''), ''{}''::text[]) as inh
                  from jsonb_array_elements(v_todos) t(value)
                 where jsonb_typeof(t.value) = ''object''
                   and left(t.value ->> ''id'', length(''kette:'' || (v_d ->> ''id'') || '':folge_'' || v_nr)) = ''kette:'' || (v_d ->> ''id'') || '':folge_'' || v_nr
                   and (t.value ->> ''id'') ~ ('':folge_'' || v_nr || ''(:teil_[0-9]+)?$'')
                   and coalesce(t.value ->> ''status'', '''') not in (''erledigt'', ''geprueft'', ''storniert'', ''verworfen'')
                   and (t.value ->> ''besitzerRolle'') = any (public.zwilling_buero_profile())) w
         where z.id = v_id and z.inhaber is distinct from w.inh;
      end if;';
begin
  if position('JUMEAU-2 1224 teile' in d) = 0 then return; end if;
  if position(n1 in d) = 0 or position(n2 in d) = 0 then raise exception 'JUMEAU-2 1224 teile inverse : bloc introuvable' using errcode = 'P0001'; end if;
  execute replace(replace(d, n1, a1), n2, a2);
end
$mig$;
