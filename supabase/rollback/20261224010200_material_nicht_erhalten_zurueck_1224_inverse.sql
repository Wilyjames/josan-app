-- Inverse de 20261224010200 (MA-3, 24.12.2026) : rend la règle de 20261111429310 pour les annonces du Mitarbeiter (neuves seulement). Aucune donnée touchée.
update public.app_state_ma_schreibregel
   set regel = jsonb_set(regel, '{teile,nichtErhalten,ein}', '{"form":"liste","nur_neu":true,"kein_weg":true,"eigen":"name:gemeldetVon||name:person"}')
 where muster = 'state:material' and regel #> '{teile,nichtErhalten,ein}' ? 'eigen_regel';
