-- =============================================================================
-- HOTFIX 19.11.2026 (ordre du propriétaire) — PLANUNG NACH VERTRAG :
-- LE DROIT DE DÉBLOQUER UN MITARBEITER POUR UNE SEMAINE.
--
-- Fichier ÉCRIT SEULEMENT : non posé en staging ni en prod par ce hotfix.
-- Sans lui, l'écran juge le droit avec le standard du code (rechteKatalog.js) ;
-- avec lui, le droit entre au catalogue serveur et devient réglable dans
-- l'éditeur des droits.
--
--  ① LE DROIT : sonder.vertrag_kontingent_freigabe (catalogue, standard
--    ['master','chefin','einsatzleiter'], jamais retirable au master). Semé UNE
--    fois à administrator (master), geschaeftsfuehrung (chefin) et
--    einsatzleiter. Aucun droit retiré.
--  ② AUCUNE porte serveur : le blocage au-delà de +15 % (clé read_from
--    planung:vertrag_kontingent_sperre_1119, AUS) est jugé à l'écran
--    seulement — c'est la limite assumée du hotfix.
--
-- Rejouable : on conflict, semis au PREMIER passage.
-- AUS reste AUS : poser la migration ne change aucune clé.
-- ROLLBACK : delete from public.role_permissions where permission = 'sonder.vertrag_kontingent_freigabe';
--            delete from public.rechte_katalog where recht = 'sonder.vertrag_kontingent_freigabe';
-- Bancs : src/lib/planung/__tests__/vertrags-kontingent-1119.test.js ;
--         src/__tests__/w4/w4-rechte-einheit-pglite.test.js (saatFehlt).
-- =============================================================================
do $do$
declare
  v_erster boolean := true;
begin
  if to_regclass('public.rechte_katalog') is not null then
    v_erster := not exists (select 1 from public.rechte_katalog where recht = 'sonder.vertrag_kontingent_freigabe');
    insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung, standard, unentziehbar) values
      ('sonder.vertrag_kontingent_freigabe', 'sonder', 'Planung', 'Wochenkontingent überschreiten freigeben',
       'Gibt einen Mitarbeiter für eine Woche frei, wenn seine geplanten Stunden mehr als 15 % über dem Wochenkontingent seines Vertrags liegen und die Sperre an ist. Die Freigabe wird im Verlauf festgehalten (wer, wann, Woche, Mitarbeiter). Wirkt nur im Bildschirm.',
       array['master', 'chefin', 'einsatzleiter']::text[], array['master']::text[])
    on conflict (recht) do nothing;
  end if;
  if v_erster and to_regclass('public.role_permissions') is not null then
    insert into public.role_permissions (rolle, permission) values
      ('administrator', 'sonder.vertrag_kontingent_freigabe'),
      ('geschaeftsfuehrung', 'sonder.vertrag_kontingent_freigabe'),
      ('einsatzleiter', 'sonder.vertrag_kontingent_freigabe')
    on conflict do nothing;
  end if;
end
$do$;
