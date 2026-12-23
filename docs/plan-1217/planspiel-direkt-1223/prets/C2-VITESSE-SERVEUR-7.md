# C2-VITESSE-SERVEUR, lot 7 : la tâche des fichiers orphelins ne relit que le neuf

**`c2/waisen-nur-neues-1223` @ c2d42df4cc3** · posé sur `c2/serveur-eins-1223` · CONTROLE-OK · aucune clé, aucun fichier de l'app · à poser en préproduction ; bancs voisins en UTC : 59 fichiers, 6 rouges, les mêmes que sur la base. Berlin en cours.

**`20261223647000_waisen_nur_neues_1223`** · Pourquoi 8 s : chaque heure, `app_state_datei_waisen_berechnen` relit toute `app_state` (202 Mo de texte, dont les 41 sauvegardes) et les colonnes de fichier de toutes les tables, pour retrouver presque toujours la même réponse. Plus les sauvegardes grossissent, plus elle est lente. Elle garde maintenant, par fichier, où il est cité, ou qu'il ne l'est nulle part. Au passage suivant, elle ne relit que les lignes écrites depuis.

| PostgreSQL 16, 175 Mo inventés, 165 fichiers dont 44 orphelins | Durée |
|---|---|
| Avant, chaque heure | 1 950 à 3 040 ms |
| Après, premier passage (lecture entière) | 2 570 ms |
| **Après, passages suivants** | **110 à 145 ms** |
| Après, un nouveau fichier que rien ne cite : une lecture entière, une seule fois | 1 690 ms |

- **En production, attendu et non mesuré :** le premier passage reste vers 8 s, les suivants nettement sous 1 s.
- **Mêmes marques, même retour :** 40 suites d'écritures tirées au sort, comparées à l'ancien corps après chacune : références posées, déplacées, retirées, table refaite sur le disque, colonne ajoutée, clés pièges. UTC et Berlin verts.
- **Avec de vraies transactions simultanées** (PostgreSQL 16, quatre écrivains, sous-transactions, 1 200 passages) : aucune différence.
- Une table interne de plus, `waisen_suche_1223` : fermée à tous les profils, elle ne contient que des identifiants de fichiers. La vider ne coûte qu'un passage entier.
- **Remplace 70dfcd928ad**, à ne pas poser : la table interne n'avait pas sa classe dans `tabellen_klassen`, ce que la garde de la remise à zéro refuse. Deux bancs voisins l'ont trouvé ; corrigé.
- Contrôle avant (« true ») : `select md5(replace(prosrc, E'\r', '')) = 'd5ec983c101b5d496ad804e095349abd' from pg_proc where proname = 'app_state_datei_waisen_berechnen';`
- Contrôle après (« true ») : `select prosrc like '%20261223647000%' from pg_proc where proname = 'app_state_datei_waisen_berechnen';`
- À comparer en préproduction : le retour de deux passages de suite ; seul le deuxième montre le gain. Les nombres `geprueft`, `markiert` et `markiert_ohne_autor` doivent être ceux du dernier passage d'avant, sauf fichier écrit entre-temps.
- Retour : `supabase/rollback/20261223647000_waisen_nur_neues_1223_inverse.sql`.
