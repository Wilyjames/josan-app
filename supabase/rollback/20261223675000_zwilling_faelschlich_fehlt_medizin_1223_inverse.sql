-- Umkehr von 20261223675000 : genau die Fakten, die sie geschlossen hat und die seither niemand geändert hat, gehen wieder auf, mit ihren Meldern ; dann die Tabelle. Zweimal spielbar.
do $do$
declare v_n int;
begin
  if to_regclass('public.zwilling_fakt_bereinigt_675') is null then return; end if;
  update public.zwilling_fakten z set offen = true, geschlossen_am = null, ende = null, melder = b.melder
    from public.zwilling_fakt_bereinigt_675 b where b.fakt_id = z.id and not z.offen and z.geschlossen_am = b.am;
  get diagnostics v_n = row_count;
  raise notice '675000 zurück : % wieder offen', v_n;
  if to_regclass('public.tabellen_klassen') is not null then delete from public.tabellen_klassen where tabelle = 'zwilling_fakt_bereinigt_675'; end if;
end
$do$;
drop table if exists public.zwilling_fakt_bereinigt_675;
