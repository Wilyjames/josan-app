# C2-VITESSE-SERVEUR, lot 16 : enregistrer les Stammdaten et la Verwaltung

**`c2/kvl-form-einmal-1223` @ 7ae994f2575** · aucune clé, aucun fichier de l'app · **à poser après 622000 (SRV2)**, dont le corps de `kvl_zusammensetzen` est la base.

**`20261223656000_kvl_form_einmal_1223`** · à chaque écriture, la recomposition du document était refaite 16 fois (640 lectures de parties). Elle est faite une fois : « offset 0 » dans trois sous-requêtes, les règles ne changent pas.

| « Speichern » au banc, direction, magasin entier | Avant | Après |
|---|---|---|
| Stammdaten | 200 ms | 40 ms |
| Verwaltung | 74 ms | 20 ms |
| Ist-Zeiten, Leistungsnachweise | 92 et 89 ms | 95 et 72 ms : sans effet net |

- **Pas mesuré en préproduction ni en production.**
- **Même réponse** : 40 documents tirés au sort pour chaque magasin rangé en lignes, forme et recomposition comparées, UTC et Berlin. Deux erreurs volontaires attrapées.
- Contrôle avant (2 « true ») : `select proname, md5(replace(prosrc, E'\r', '')) = any (array['fddf2e4c7be48ef2805df3b2b4d40029','6af062d3a86bf4887f743cbf29ce5f76']) from pg_proc where proname in ('kvl_zusammensetzen','kvl_form');`
- Contrôle après (2) : `select count(*) from pg_proc where prosrc like '%20261223656000%' and proname in ('kvl_zusammensetzen','kvl_form');`
- Retour : `supabase/rollback/20261223656000_kvl_form_einmal_1223_inverse.sql`.

**Bancs voisins** (50 fichiers, UTC et Berlin) : aucun rouge nouveau. `w4-reihenfolge` et `vertretung` sont rouges aussi sur la base. `kv-zeilen-ein-gang`, un seuil de durée : vert rejoué seul. `lot-g2/spiegel-inkrementell` exigeait un rapport avant/après de 0,3 ; il ne passait plus, je déduis que l'ancien chemin est lui-même plus rapide. Il mesure maintenant son lot sans 656000 : vert.
