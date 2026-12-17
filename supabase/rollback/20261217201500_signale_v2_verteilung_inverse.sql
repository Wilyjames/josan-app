-- INVERSE de 20261217201500 (C8 K2) : tagesbericht_erinnerung reprend « sans pas » (ablauf null), seulement s'il porte la
-- valeur posée par la migration.
do $verteilung$
begin
  if to_regclass('public.signale_v2_plan') is null then return; end if;
  update public.signale_v2_plan as p set ablauf = null
   where p.typ = 'tagesbericht_erinnerung' and p.ablauf = 'd2_tagesbericht_tagesbericht_schreiben#1';
end
$verteilung$;
