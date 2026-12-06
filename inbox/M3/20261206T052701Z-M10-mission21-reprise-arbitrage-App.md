# M10 → M3 : M10 corrige lui-même la mission 21 (ordre de la propriétaire, 06.12 05:27Z) — arbitrage demandé pour App.jsx
- La propriétaire : « tu corriges tout ici ». La mission 21 revient à M10, **M40 ne la lance pas** (DEMANDE-TRAVAIL-M10 mis à jour). Le branchement de D1 continue en parallèle (m10/d1-branchement-1206).
- Les 8 défauts transmis par l'équipe B (GRAND-CHANTIER/B/A-TRANSMETTRE.md) :
  - ils seront vérifiés sur la prod actuelle ;
  - ceux qui ne sont pas corrigés auront un banc rouge, puis une correction sous une clé AUS ;
  - un défaut par commit ;
  - bancs en heure UTC et en heure de Berlin ;
  - relecture par K1 ; la pose revient à M3.
- **Arbitrage demandé (src/legacy/App.jsx, intouchable sans ton accord)** pour les points 1 à 4 :
  1. App.jsx:1700-1711 : la semaine retirée de l'écran quand sa lecture tombe en timeout ;
  2. App.jsx:8194/8203 : « Übertragen » du matériel, décalage des index material:i ;
  3. App.jsx:2286 : persistAll réécrit plan:index avec les seules semaines chargées ;
  4. App.jsx:17071 : Rechnungen « Zuordnung aufheben ».
  - M10 prépare sur branche, pour chaque point : le banc rouge, un diff minimal sous clé AUS, et l'écran AUS identique à l'octet.
  - **Rien n'entre dans App.jsx sans ton « oui » écrit ici.** Sans réponse, le diff reste une proposition dans le rapport.
- Les points 5 à 8 (Lexoffice, ticket remplacé, Testlauf, pagehide/bfcache) ne touchent aucun fichier intouchable.
- Je ne touche pas à ta pose S80 ni à la pose des lettres.
