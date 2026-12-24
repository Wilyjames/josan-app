-- Retour de 20261224013250 (JUMEAU-3). D'ABORD éteindre unterkunft:papierkorb_1224 : sinon supprimer une Unterkunft serait refusé.
-- Ce qui est dans la corbeille y reste, lisible comme avant.
delete from public.app_state_schreibmatrix where grundschluessel = 'state:unterkunft_papierkorb' and bereich = 'unterkunft';
