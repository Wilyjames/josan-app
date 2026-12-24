select to_char(am, 'YYYY-MM') mois, count(*) copies_en_trop, pg_size_pretty(sum(laenge)) text
  from (select am, laenge, row_number() over (partition by sha256, name, typ order by am, key) r from public.app_state_datei_kopf where key like 'file:%' and sha256 is not null) x
 where r > 1 group by 1 order by 1