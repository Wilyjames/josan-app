-- =============================================================================
-- LOT E3 · 6b · STAGING SEULEMENT · ROLLBACK — miroir Stammdaten éteint, lignes restaurées
-- =============================================================================
-- ① le miroir s'éteint (clé retirée de kv_spiegel, comme avant) ;
-- ② chaque ligne mitarbeiter que l'alignement a changée reprend TOUTES ses
--    colonnes de la sauvegarde (sauf id ; colonnes générées exclues) ;
-- ③ trace Verlauf.
-- =============================================================================
begin;
do $$
declare v_cols text; v_n int;
begin
  if to_regclass('public.audit_e3_mitarbeiter_sicherung') is null then
    raise exception 'E3-6b rollback : keine Sicherung — nichts geändert';
  end if;
  -- ①
  update public.app_config set value = value - 'stammdaten' where key = 'kv_spiegel';
  -- ②
  select string_agg(format('%I = r.%I', c.column_name, c.column_name), ', ' order by c.ordinal_position) into v_cols
    from information_schema.columns c
   where c.table_schema = 'public' and c.table_name = 'mitarbeiter' and c.column_name <> 'id'
     and c.is_generated = 'NEVER' and c.is_updatable = 'YES';
  execute format(
    'update public.mitarbeiter m set %s
       from public.audit_e3_mitarbeiter_sicherung s,
            lateral jsonb_populate_record(null::public.mitarbeiter, s.zeile) r
      where m.id = s.id and to_jsonb(m) is distinct from s.zeile', v_cols);
  get diagnostics v_n = row_count;
  -- ③
  perform public.verlauf_schreiben(
    p_aktion => 'kv_spiegel_angeglichen', p_domaene => 'stammdaten', p_akteur_name => 'Koordination (Audit E3, Rückgängig)',
    p_rolle => null, p_ref => 'kv_spiegel:stammdaten', p_vorher => 'an', p_nachher => 'aus',
    p_grund => 'Rückgängig : Lot E3 6b zurückgenommen, Zeilen aus audit_e3_mitarbeiter_sicherung',
    p_datei_ids => null, p_details => jsonb_build_object('zeilen_zurueck', v_n),
    p_demo => false, p_idempotenz_key => 'audit-e3-6b-staging-stammdaten-rueckgaengig');
  raise notice 'E3-6b rollback : % Zeilen zurückgesetzt', v_n;
end $$;
select jsonb_build_object('spiegel_an', public.kv_spiegel_an('stammdaten'), 'paritaet', public.kvs_stammdaten_paritaet());
commit;
-- la table de sauvegarde reste ; à supprimer par décision : drop table public.audit_e3_mitarbeiter_sicherung;
