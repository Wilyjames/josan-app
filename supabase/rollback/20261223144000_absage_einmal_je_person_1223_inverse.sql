-- Inverse de 20261223144000 : la copie reprend l'identifiant …:sv2:<profil>. Aucune donnée touchée.
do $c2$
declare
  v_oid oid := to_regprocedure('public.signale_v2_vor_einfuegen()');
  v_neu text := $a$v_quelle || ':sv2:' || v_prof, new.absender_id,$a$;
  v_alt text := $n$case when right(new.quelle_id, length(v_an) + 1) = ':' || v_an then left(new.quelle_id, -length(v_an)) || 'dispo:' || v_prof else v_quelle || ':sv2:' || v_prof end, new.absender_id,   -- 20261223144000$n$;
begin
  if not exists (select 1 from pg_catalog.pg_proc p where p.oid = v_oid and position(v_alt in p.prosrc) > 0) then return; end if;
  execute replace(pg_catalog.pg_get_functiondef(v_oid), v_alt, v_neu);
end
$c2$;
