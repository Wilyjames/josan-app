-- Retour de 20261224003400_kontrolle_vorbereiten_1224.sql : la part disparaît, le jugement de state:dokumente est celui d'avant.
delete from public.app_state_teilrecht where grundschluessel = 'state:dokumente' and bereich = 'kontrolle_vorbereiten';
