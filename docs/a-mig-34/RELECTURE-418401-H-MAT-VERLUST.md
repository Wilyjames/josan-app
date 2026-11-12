# 20261112418401 H-MAT-VERLUST (m1/ba-05-mat-verlust-1112 @5f180ef696) — A.mig, 12.11.2026 : OUI

- **Pose et rejeu ×2, PG16**, sur prod 33a ET sur prod 33a + FILE-34 (q34d) : rc 0, rejeu diff 0. Catalogue : 1 fonction neuve (DEFINER, search_path figé), rien d'autre.
- **Droits** :
  - anon : permission denied (vérifié) ;
  - session MA ou sans droit d'écrire state:material : 42501 (vérifié, comme authenticated) ;
  - aucun droit existant n'est retiré ;
  - écriture sous verrou (for update) de state:material.
- **AUS** (`read_from["material:verlust_nachtraeglich"]` ≠ "an") : 42501 avant toute lecture de l'état. Le client retombe sur le chemin d'aujourd'hui.
- **Données** : rien d'existant n'est réécrit. La perte va dans un tiroir neuf `verlusteNachtraeglich`, bewegungen n'est pas touchée, et la date vient du serveur.
- **Côté MA** : la projection « material » (eigen_spec) et la règle d'écriture MA (rest : gleich) laissent ce tiroir hors de sa portée.
- **Bancs h-mat-verlust** : 13/13.
- **Remarque** : la borne « so viel ist nicht im Lager » ne déduit pas le Verbrauch soldé. Elle est donc au plus aussi large que l'écran (déclaré dans le fichier). Non bloquant.
