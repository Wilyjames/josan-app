-- =============================================================================
-- T45.5 · 19.11.2026 — GESCHÄFTSFÜHRUNG : OUTILS DE PILOTAGE PAR ABTEILUNG.
-- LE DROIT DE VOIR LA « STEUERUNG » D'UNE ABTEILUNG EN TÊTE DE SES MENUS.
--
-- Fichier ÉCRIT SEULEMENT : non posé en staging ni en prod par ce lot.
-- Sans lui, l'écran juge le droit avec le standard du code (rechteKatalog.js,
-- SONDERRECHTE_HINTER_SCHALTER ; lecteur darfGfSteuerung, rechtOderStandard) ;
-- avec lui, le droit entre au catalogue serveur et devient réglable dans
-- l'éditeur des droits (montré seulement sous la clé AN).
--
--  ① LE DROIT : sonder.gf_abteilung_steuerung (catalogue, standard
--    ['chefin'], jamais retirable au master). Semé UNE fois à
--    geschaeftsfuehrung (chefin) seulement. Aucun droit retiré.
--  ② AUCUNE porte serveur : la Steuerungsleiste lit seulement (aucune
--    écriture) ; elle ne se monte que sous la clé read_from
--    gf:abteilung_steuerung_1119 = "an" (AUS par défaut).
--
-- Rejouable : on conflict, semis au PREMIER passage.
-- AUS reste AUS : poser la migration ne change aucune clé.
-- ROLLBACK (jamais joué) :
--   delete from public.role_permissions where permission = 'sonder.gf_abteilung_steuerung';
--   delete from public.rechte_katalog where recht = 'sonder.gf_abteilung_steuerung';
-- Bancs : src/modules/koordination/__tests__/t45-5-gf-abteilung-steuerung.test.jsx ;
--         src/__tests__/w4/w4-rechte-einheit-pglite.test.js (saatFehlt).
-- =============================================================================
do $do$
declare
  v_erster boolean := true;
begin
  if to_regclass('public.rechte_katalog') is not null then
    v_erster := not exists (select 1 from public.rechte_katalog where recht = 'sonder.gf_abteilung_steuerung');
    insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung, standard, unentziehbar) values
      ('sonder.gf_abteilung_steuerung', 'sonder', 'Rechte', 'Steuerung je Abteilung (Geschäftsführung)',
       'Sieht oben in jedem Menü einer Abteilung (außer Disposition und Kommunikation) deren Lage, Aufgaben, Ziele und Berichte. Nur lesen. Wirkt erst mit dem Schalter gf:abteilung_steuerung_1119.',
       array['chefin']::text[], array['master']::text[])
    on conflict (recht) do nothing;
  end if;
  if v_erster and to_regclass('public.role_permissions') is not null then
    insert into public.role_permissions (rolle, permission) values
      ('geschaeftsfuehrung', 'sonder.gf_abteilung_steuerung')
    on conflict do nothing;
  end if;
end
$do$;
