-- C2-BLOCKADEN, 23.12.2026 : fermer les dossiers ouverts des Abläufe supprimés le 17.12. À jouer par COORD2, migration 20261223143000 posée.
-- 1. Compter, sans rien écrire. Attendu d'après STAU : 28 dossiers environ, « offen_vorher » vers 30. Un autre ordre de grandeur : s'arrêter et me le dire.
select public.zwilling_alte_dossiers_schliessen(false);
-- 2. Fermer (chaque ligne est copiée avant). « offen_nachher » = offen_vorher − dossiers : le Monatsabschluss reste ouvert.
--    À jouer À LA MAIN, une fois le compte de 1 vérifié :
-- select public.zwilling_alte_dossiers_schliessen(true);
-- 3. Contrôle :
-- select art, count(*) from public.zwilling_alte_dossiers_sicherung group by art;
-- Retour (remet ce que personne n'a changé depuis) :
-- select public.zwilling_alte_dossiers_zurueck();
