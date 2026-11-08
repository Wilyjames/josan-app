-- =============================================================================
-- LOT E3 · 6a · STAGING SEULEMENT · ROLLBACK — remet la ligne 2026-08 telle que sauvegardée
-- =============================================================================
begin;
do $$
begin
  if not exists (select 1 from public.audit_e3_monat_2026_08_sicherung where kanal = 'baustelle' and monat = '2026-08') then
    raise exception 'E3-6a rollback : keine Sicherung — nichts geändert';
  end if;
  update public.monatsabschluesse m
     set status = (s.zeile ->> 'status')::public.monat_status,
         erzwungen = (s.zeile ->> 'erzwungen')::boolean,
         notiz = s.zeile ->> 'notiz',
         wiedergeoeffnet_grund = s.zeile ->> 'wiedergeoeffnet_grund',
         wiedergeoeffnet_am = (s.zeile ->> 'wiedergeoeffnet_am')::timestamptz,
         wiedergeoeffnet_von_name = s.zeile ->> 'wiedergeoeffnet_von_name'
    from public.audit_e3_monat_2026_08_sicherung s
   where s.kanal = 'baustelle' and s.monat = '2026-08' and m.kanal = 'baustelle' and m.monat = '2026-08';
  insert into public.monatsabschluss_verlauf (kanal, monat, aktion, akteur_name, akteur, erzwungen, grund, ts)
  values ('baustelle', '2026-08', 'geschlossen', 'Koordination (Audit E3, Rückgängig)', null, true,
          'Rückgängig : Lot E3 6a zurückgenommen, Zustand aus audit_e3_monat_2026_08_sicherung', now());
  perform public.verlauf_schreiben(
    p_aktion => 'lohn_monat_geschlossen', p_domaene => 'lohn', p_akteur_name => 'Koordination (Audit E3, Rückgängig)',
    p_rolle => null, p_ref => '2026-08', p_vorher => 'offen', p_nachher => 'geschlossen',
    p_grund => 'Rückgängig : Lot E3 6a zurückgenommen', p_datei_ids => null, p_details => '{}'::jsonb,
    p_demo => false, p_idempotenz_key => 'audit-e3-6a-staging-2026-08-rueckgaengig');
end $$;
select to_jsonb(m) - 'daten' from public.monatsabschluesse m where m.kanal = 'baustelle' and m.monat = '2026-08';
commit;
-- la table de sauvegarde reste ; à supprimer par décision : drop table public.audit_e3_monat_2026_08_sicherung;
