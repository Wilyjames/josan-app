# C2-VITESSE-SERVEUR, lot 17 : les Dokumente d'un Mitarbeiter ne relisent plus tout le plan

**`c2/dok-kaesten-index-1223` @ f7cfd7cbae9** · indépendant · aucune clé, aucun fichier de l'app.

**`20261223657000_dokumente_kaesten_index_1223`** · `dokumente_ma_koepfe_lesen` (534 ms en production, 2 appels par heure) décodait chaque semaine du plan pour savoir où la personne est planifiée. L'index des cellules (`app_state_ma_zellen`, tenu à chaque écriture du plan) répond, pour chaque semaine dont il a exactement la version ; sinon la semaine est décodée comme avant.

| Banc, 26 semaines | Avant | Après |
|---|---|---|
| Recherche des Kästen | 650 à 800 ms | 25 ms ; 240 ms si l'index est vide |
| `dokumente_ma_koepfe_lesen` | 685 à 750 ms | 70 à 140 ms |

- **Pas mesuré en préproduction ni en production.** L'index n'est tenu que si la clé est « an » ; à lire avant : `select value ->> 'ma_wochen_index' from app_config where key = 'read_from';`
- **Même réponse** : 260 états du plan tirés au sort (index à jour, en retard, vide ; plan abîmé ; Kennung, nom, les deux ou rien), UTC et Berlin. Quatre erreurs volontaires attrapées.
- Contrôle avant (« true ») : `select md5(replace(prosrc, E'\r', '')) = '573e379e772bf1295cfd99bf78f0c493' from pg_proc where proname = 'dokumente_ma_kaesten';`
- Contrôle après (1) : `select count(*) from pg_proc where prosrc like '%20261223657000%' and proname = 'dokumente_ma_kaesten';`
- Retour : `supabase/rollback/20261223657000_dokumente_kaesten_index_1223_inverse.sql`.

**Bancs voisins** (17 fichiers, UTC et Berlin) : deux seuils de durée dépassés sous charge, un par passe, dans deux bancs différents ; les deux verts rejoués seuls.
