# C2-VITESSE-SERVEUR, lot 13 : après une Zusage, l'enregistrement n'attend plus une demi-seconde de contrôle

**`c2/conf2-version-schnell-1223` @ ad36f6fc75a** · CONTROLE-OK · indépendant des autres lots · aucune clé, aucun fichier de l'app.

**`20261223654000_conf2_version_schnell_1223`** · `v2_conf2_version_geprueft` : chaque écriture des Zusagen cherche les réponses données sur une version dépassée de la Schicht. Pour chaque réponse, toutes les lignes de toute la semaine étaient parcourues. Maintenant la ligne est cherchée par son bloc, son jour et son rang, et les réponses dépassées sont retirées ensemble.

| Banc PGlite, 1 513 réponses, 2 737 lignes | Avant | Après |
|---|---|---|
| Le contrôle seul | 600 ms | 66 ms |
| **« Speichern » d'une Zusage, tout compris (direction, magasin entier)** | **520 ms** | **143 ms** |

- **Pas mesuré en production.** Le gain n'existe que si les deux clés de ce contrôle sont « an » ; à lire avant : `select value ->> 'fix:v2_erinnerung_version_1219' from app_config where key = 'read_from';` et `select public.v2_erinnerung_sofort_an(), public.v2_erinnerung_version_an();`
- **Même réponse** : 1 200 Zusagen tirées au sort (clés abîmées, semaines effacées, noms de semaine qui se ressemblent, champs vides, types inattendus), ancien et nouveau corps comparés. UTC et Berlin. Quatre erreurs volontaires attrapées. 15 fichiers voisins : 173 verts en Berlin ; en UTC un délai dépassé sous charge, vert rejoué seul.
- Contrôle avant (« true ») : `select md5(replace(prosrc, E'\r', '')) = 'a97eadb09b1ab7db66bf789b6f819472' from pg_proc where proname = 'v2_conf2_version_geprueft';`
- Contrôle après (1) : `select count(*) from pg_proc where prosrc like '%20261223654000%' and proname = 'v2_conf2_version_geprueft';`
- Retour : `supabase/rollback/20261223654000_conf2_version_schnell_1223_inverse.sql`.

## Les autres magasins, au banc (écriture entière, direction)

| Famille | Durée | Pourquoi |
|---|---|---|
| Zusagen (conf2) | 520 ms | le contrôle ci-dessus, 408 ms |
| Stammdaten | 137 à 200 ms | la forme d'ordre est recomposée Teil par Teil, 640 appels |
| Ist-Zeiten | environ 90 ms | rien ne domine |
| Leistungsnachweise | 70 à 90 ms | rien ne domine |
| Verwaltung | environ 70 ms | même cause que les Stammdaten |
| les autres | moins de 60 ms | |

En production, les trois demandes groupées sont `app_state_eigen_schreiben`, `_eintrag` et `_zeile` : la famille écrite n'est pas visible dans le relevé. Que les six écritures à 1,0 s soient des Zusagen est donc une déduction, pas un constat.
