-- Levee des 16 marques du geste kaskade. ATTENDU, ecrit AVANT : 16 lignes.
-- Borne par `aufgehoben_am is null` ET `geste = 'kaskade'` : une marque posee
-- entre l arbitrage et l execution ne sera pas emportee.
-- Si RETURNING rend autre chose que 16 : ne rien rejouer, rapporter l ecart.
update public.divergenz_marken
   set aufgehoben_am  = now(),
       aufgehoben_von = 'd2, sur procuration de le propriétaire du 25.10',
       aufhebung_grund = 'Defaut unique : FK baustellen_loeschungen_baustelle_id_fkey, impossible par construction sur un journal de suppression (101/101 orphelines = etat normal). Retiree par migration 20261022220000, posee aux deux mondes le 22.10, posterieure a la derniere marque. Cascade reussie 2 fois depuis (derniere le 25.10 01:26). Si une marque portait une autre intention (quelle=null partout), la re-poser via divergenz_setzen. Arbitrage d2 du 25.10 sur procuration de le propriétaire.'
 where aufgehoben_am is null
   and geste = 'kaskade'
 returning id;
