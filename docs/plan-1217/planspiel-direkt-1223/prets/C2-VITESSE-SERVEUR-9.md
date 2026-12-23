# C2-VITESSE-SERVEUR, lot 9 : le tick de cinq minutes ne relit plus tout le plan quand rien n'a changé

**`c2/waechter-gemerkt-1223` @ 7010c1af5ee** · posé sur le lot 7 · CONTROLE-OK · aucune clé, aucun fichier de l'app · à poser en préproduction ; bancs voisins (77 fichiers) en cours.

**`20261223648000_waechter_rechnung_gemerkt_1223`** · `waechter_uhr_ticken` refaisait toutes les 5 minutes, jour et nuit, deux calculs sur le plan : le matériel à rendre (452 ms en préproduction) et le besoin de logements (73 ms). Presque toujours pour la même réponse.

1. Chaque calcul garde son dernier résultat, avec l'état exact de ce qu'il lit. Rien n'a bougé : le résultat gardé sert.
2. Quand il faut recalculer, c'est plus court : chaque nom et chaque titre est normalisé une fois, les semaines ne sont plus recopiées une à une.

| Banc PGlite, 26 semaines, 83 Mitarbeiter | Avant | Après, rien n'a changé | Après, une semaine changée |
|---|---|---|---|
| Matériel à rendre | 190 à 245 ms | 3 à 6 ms | 82 ms |
| Besoin de logements | 200 à 290 ms | 12 à 22 ms | 172 ms |
| **Le tick entier** | **412 ms** | **50 à 61 ms** | non mesuré seul ; environ 300 ms en additionnant |

- **Pas mesuré en production.** Avec les durées de préproduction (COORD2, 16:27), les autres étapes font environ 240 ms : le tick calme devrait passer sous 300 ms. À vérifier.
- **Même réponse** : 320 changements tirés au sort (plan, personnel, matériel, logements, clés, JSON abîmé, cloches retirées ou effacées, l'heure juste avant et juste après chaque échéance), ancien et nouveau corps comparés à chaque pas : mêmes retours, mêmes cloches. UTC. Trois erreurs volontaires dans la migration sont attrapées.
- Poser, retirer et comparer les cloches se fait à chaque passage, comme avant. Un calcul complet a lieu chaque heure, quoi qu'il arrive.
- Une table interne de plus, `waechter_rechnung_1223` : fermée à tous les profils, deux lignes. Elle porte des textes de cloches (noms de Baustellen, de matériel) : classe « betrieb », donc vidée avec les données lors d'une remise à zéro.
- Contrôle avant (4 lignes « true ») : `select proname, md5(replace(prosrc, E'\\r', '')) = any (array['ada9d0bdabc0a84e9f6cc4788080a8ff','1ab8a4bc0f6b3251af770a20d1deb1d3','0605dfd9b23d6ae9473e25ca6225b524','dc3c8431eb640d7dc61284f17de94728']) from pg_proc where proname in ('uk_bedarf_fuehren','material_rueckgabe_fuehren','_uk_bedarf_soll_kreis','_mat_rg_soll');`
- Contrôle après (4) : `select count(*) from pg_proc where prosrc like '%20261223648000%' and proname in ('uk_bedarf_fuehren','material_rueckgabe_fuehren','_uk_bedarf_soll_kreis','_mat_rg_soll');`
- À comparer en préproduction : la durée du deuxième tick après la pose, et `letzte_zahlen` de `waechter_uhr` (mêmes nombres qu'avant).
- Retour : `supabase/rollback/20261223648000_waechter_rechnung_gemerkt_1223_inverse.sql`.
