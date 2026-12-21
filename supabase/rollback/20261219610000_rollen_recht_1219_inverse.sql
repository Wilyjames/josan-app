-- ============================================================
--  Inverse de 20261219610000_rollen_recht_1219 : les trois droits nommés quittent role_permissions et le catalogue.
--  Le client retombe sur la liste du code (rechtOderStandard : droit inconnu → standard), clé AN comme AUS.
--  À jouer seulement si la clé fix:rollen_recht_1219 est AUS ou si les porteurs n'ont pas été changés à l'écran.
-- ============================================================
delete from public.role_permissions
 where permission in ('sonder.v2_betraege_sehen', 'sonder.v2_auftrag_aenderung_sehen', 'sonder.v2_gruende_alle_sehen');
delete from public.rechte_katalog
 where recht in ('sonder.v2_betraege_sehen', 'sonder.v2_auftrag_aenderung_sehen', 'sonder.v2_gruende_alle_sehen');
