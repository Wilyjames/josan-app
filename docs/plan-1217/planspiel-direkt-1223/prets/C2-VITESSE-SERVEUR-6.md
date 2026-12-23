# C2-VITESSE-SERVEUR, lot 6 : écrire un document ne refait plus toutes les en-têtes

**`c2/dokumente-schreiben-1223` @ 1bf2e7dc95c** · même branche que le lot 5, une migration de plus · CONTROLE-OK · aucune clé, aucun fichier de l'app · à poser en préproduction **après 645000** ; bancs voisins en cours.

**`20261223646000_dokumente_koepfe_nur_geaenderte_1223`** · Quand la liste des documents est écrite en entier, la base refaisait l'en-tête de toutes les fiches. Elle compare maintenant l'ancienne liste à la nouvelle et ne refait que les fiches changées. Au moindre doute (identifiant absent ou en double, texte illisible, fiches déplacées d'une façon qu'elle ne sait pas suivre), elle refait tout, comme hier.

| Au banc, 1 109 fiches, avec 645000 déjà posée | Avant | Après |
|---|---|---|
| Écrire la liste entière, une fiche changée | environ 700 ms | environ 355 ms |
| Retirer un document (`dokumente_entfernen`) | environ 1 050 ms | 830 à 1 080 ms : gain faible ou nul |

- **Ce qui ne s'améliore pas :** au retrait, les fiches placées après celle qui part changent de rang, et la base doit réécrire leur ligne.
- **Même résultat :** trois suites de plus de 160 écritures tirées au sort, jouées avec l'ancienne et la nouvelle fonction ; mêmes lignes, même état et même trace des retraits après chaque écriture. Une en-tête refaite au lieu de 200. Retour exact. UTC et Berlin.
- Contrôle après (« true ») : `select count(*) = 1 from pg_proc where proname = 'dokumente_kopf_stand_nachfuehren_1223';`
- La migration vérifie elle-même le corps attendu des deux fonctions qu'elle lit ; s'il est différent, elle avertit et ne change rien.
- Retour : `supabase/rollback/20261223646000_dokumente_koepfe_nur_geaenderte_1223_inverse.sql`.
- **Non mesuré en production :** W2 (`besoins/documents-ecriture-1223-LECTURE.sql`) donnerait le temps réel avant et après.
