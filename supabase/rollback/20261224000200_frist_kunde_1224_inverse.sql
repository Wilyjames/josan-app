-- INVERSE de 20261224000200_frist_kunde_1224 : les deux ajouts sortent du corps, le reste (garde de 661000 comprise) ne bouge pas. Les Fristen de
-- client restent en base, inactives ; la contrainte d'hier vaut pour toute ligne neuve (not valid : les lignes gardées ne la font pas échouer). Rejouable.
do $do$
declare
  v_def text := pg_get_functiondef('public.zwilling_frist_setzen(text,text,text,text,numeric,text,text)'::regprocedure);
begin
  if position($r$, 'kunde')$r$ in v_def) > 0 then
    v_def := replace(v_def, $r$p_portee not in ('firma', 'projekt', 'profil', 'kunde')
     or (p_portee = 'kunde' and (length(v_ref) > 200 or (p_wert is not null and coalesce((select c.value ->> 'fix:frist_kunde_1222' from public.app_config c where c.key = 'read_from'), '') <> 'an')))$r$, $r$p_portee not in ('firma', 'projekt', 'profil')$r$);
    v_def := replace(v_def, $r$  if p_portee = 'kunde' and p_wert is not null then return jsonb_build_object('wert', p_wert, 'einheit', p_einheit, 'herkunft', 'leitung', 'portee', 'kunde', 'portee_ref', v_ref, 'geaendert_am', now()); end if;
$r$, '');
    execute v_def;
  end if;
end
$do$;
update public.zwilling_frist set aktiv = false where portee = 'kunde' and aktiv;
alter table public.zwilling_frist drop constraint if exists zwilling_frist_portee_check;
alter table public.zwilling_frist add constraint zwilling_frist_portee_check check (portee in ('firma', 'projekt', 'profil')) not valid;
