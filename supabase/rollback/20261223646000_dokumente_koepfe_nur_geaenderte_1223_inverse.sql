-- RETOUR de 20261223646000 : les lignes ajoutées sont retirées, puis la fonction interne. Rejouable. Aucune donnée.
do $c2$
begin
  if exists (select 1 from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.dokumente_kopf_stand_folgen()') and position('20261223646000' in p.prosrc) > 0) then
    execute replace(pg_catalog.pg_get_functiondef(to_regprocedure('public.dokumente_kopf_stand_folgen()')), $v$  -- 20261223646000 : le stand décrit la valeur d'avant, fiche par fiche → seules les fiches changées sont recalculées
  if tg_op = 'UPDATE' and v_s.key is not null and v_s.gueltig and v_s.je_fiche and v_s.eindeutig is true and v_s.version = old.version
     and v_s.am is not distinct from old.updated_at and old.value is not null and v_s.laenge = octet_length(old.value)
     and public.dokumente_kopf_stand_nachfuehren_1223(new.key, old.value, new.value, new.version, new.updated_at) then
    return null;
  end if;
$v$, '');
  end if;
end
$c2$;
drop function if exists public.dokumente_kopf_stand_nachfuehren_1223(text, text, text, bigint, timestamptz);
