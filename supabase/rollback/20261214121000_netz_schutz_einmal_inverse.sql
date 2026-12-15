-- =============================================================================
-- INVERSE de 20261214121000_netz_schutz_einmal.sql — l'enveloppe retirée, le noyau (corps de 20261204200300, intact) rendu à son nom
-- public.netz_motor_schutz(text, int, text). SEULEMENT si l'enveloppe ET le noyau sont en place ; sinon NOTICE et rien.
-- Aucune donnée touchée. Jamais joué d'office.
-- =============================================================================
do $g$
begin
  if to_regprocedure('public.schutz_urteil_kern_1214(text,integer,text)') is null
     or coalesce((select md5(p.prosrc) from pg_proc p where p.oid = to_regprocedure('public.schutz_urteil_kern_1214(text,integer,text)')), '') <> '06f428a26ac959fa6271d967346ac7b2'
     or coalesce((select strpos(p.prosrc, 'schutz_urteil_kern_1214') from pg_proc p where p.oid = to_regprocedure('public.netz_motor_schutz(text,integer,text)')), 0) = 0 then
    raise notice 'inverse 20261214121000 : enveloppe ou noyau absent — rien rendu';
    return;
  end if;
  execute $w$drop function public.netz_motor_schutz(text, integer, text)$w$;
  execute $w$alter function public.schutz_urteil_kern_1214(text, integer, text) rename to netz_motor_schutz$w$;
end
$g$;
