-- 20261224010900, retour : l'ouverture envoie de nouveau chaque copie. L'app neuve le supporte (« gleich_ohne » est alors ignoré).
-- Les écarts déjà notés dans kv_lese_abweichungen restent : ce sont des constats.
do $z1$
declare
  v_oid oid := to_regprocedure('public.oeffnung_buendel_lesen(jsonb)');
  v_def text;
  n_1 text := $b$        if z -> 'gleich_ohne' = 'true'::jsonb then erg := public.oeffnung_wochen_kopie_1224(k); else   -- 20261224010900
$b$;
  n_2 text := $b$        end if;   -- 20261224010900
$b$;
begin
  if v_oid is null then return; end if;
  v_def := pg_catalog.pg_get_functiondef(v_oid);
  if position('20261224010900' in v_def) = 0 then return; end if;
  execute replace(replace(v_def, n_1, ''), n_2, '');
end
$z1$;
drop function if exists public.oeffnung_wochen_kopie_1224(text[]);
drop table if exists public.oeffnung_woche_gleich_1224;
do $klasse$
begin
  if to_regclass('public.tabellen_klassen') is not null then delete from public.tabellen_klassen where tabelle = 'oeffnung_woche_gleich_1224'; end if;
end
$klasse$;
