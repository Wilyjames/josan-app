-- =============================================================================
-- LOT E4 · 1 · NEU-SRV-01 · ROLLBACK — remet quelle_key = 'verlauf' sur les lignes sauvegardées
-- =============================================================================
begin;
do $$
declare v_n int;
begin
  if to_regclass('public.audit_e4_verlauf_zukunft') is null then
    raise exception 'E4-1 rollback : keine Sicherung — nichts geändert';
  end if;
  update public.event_log l set quelle_key = s.zeile ->> 'quelle_key'
    from public.audit_e4_verlauf_zukunft s
   where s.event_id = l.id and s.am = l.am and l.quelle_key = 'verlauf_zukunft_archiv';
  get diagnostics v_n = row_count;
  perform public.verlauf_schreiben(
    p_aktion => 'verlauf_zukunft_zurueck', p_domaene => 'system', p_akteur_name => 'Koordination (Audit E4, Rückgängig)',
    p_rolle => null, p_ref => 'NEU-SRV-01', p_vorher => 'archiviert', p_nachher => v_n::text || ' Zeilen wieder im Verlauf',
    p_grund => 'Rückgängig : Lot E4 1 zurückgenommen', p_datei_ids => null, p_details => '{}'::jsonb,
    p_demo => false, p_idempotenz_key => 'audit-e4-1-verlauf-zukunft-rueckgaengig');
end $$;
select count(*) as wieder_im_verlauf from public.event_log l join public.audit_e4_verlauf_zukunft s on s.event_id = l.id and s.am = l.am
 where l.quelle_key = 'verlauf';
commit;
-- la table de sauvegarde reste ; à supprimer par décision : drop table public.audit_e4_verlauf_zukunft;
