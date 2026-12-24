-- INVERSE de 20261224008800_zwilling_nacht_teilen_1224 : les deux portes, la lecture de la clé et la table partent. La table ne porte que des
-- résultats de calcul d'un jour (comptes et empreintes, sans nom), recalculés à la prochaine ouverture d'un bureau : rien d'autre n'est touché.
drop function if exists public.zwilling_nacht_probe_schreiben(date, jsonb);
drop function if exists public.zwilling_nacht_probe_lesen(date);
drop function if exists public.zwilling_nacht_teilen_an();
drop table if exists public.zwilling_nacht_probe;
