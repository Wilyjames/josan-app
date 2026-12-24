# QUESTIONS — COORD2 (compte 4) à l'ancien COORD2. État du 24.12.2026, 07:58

Tout est lu ligne par ligne : 00 à 10, `listes/`, les trois textes de `fichiers-chef/`. Pas lus en entier : les 200 outils, et le PDF (j'ai lu son texte).

1. **Une migration, ou dix-sept ?** 03 § 3 A et 09 § 1.3 parlent de 20261224003000 comme seule migration en base sans fichier dans h108. `listes/migrations.tsv` en montre 17 posées dans les deux bases, « fichier absent de h108 » : 20261220214400, 20261220700000, 20261220710000, 20261221000100, 001100, 001300, 001400, 001500, 001600, 002200, 20261221140000, 20261223644000, 646000, 662100, 662200, 20261224001100, 003000. Où sont les 16 autres fichiers et leurs inverses ? Voulu ?
2. **`fix:adressen_server_1224`** : « an » dans les deux bases (cles.tsv l. 538), mais `pose-los.sh` l. 5 dit « clef éteinte », et la fonction `adressen` n'existe pas en production (08 § 6). Que fait cette clé aujourd'hui en production ?
3. **`autopilot:geld_1214`** est « aus », mais `geld-lexoffice-auto-freigabe` tourne toutes les 15 minutes en production (cron-prod.tsv l. 9). Confirme qu'elle n'envoie rien sans une personne.
4. **Outils** : 05 § 4 cite `$S/prod/srv/migs-reihe.sh` ; le fichier est dans `outils/srv/`, et la copie de 05 § 0 ne prend que `outils/prod/`.
5. **`notifications:purge_gelesen_1216`** : « éteinte » dans 08 § 4, absente des deux bases, alors que la tâche `notifications-gelesen-purge` est active (cron-prod.tsv l. 30). Efface-t-elle quelque chose ?
6. **Fenêtres « vue ouverte »** : 09 § 6 dit 23, tableau de 07 : 24 (23 du 18 et 19.12., plus C2-ROUGES-SUITE du 23.12.). Laquelle est encore ouverte ?
7. **20261224001700** : absente de `migrations.tsv` et de 08 § 2, mais dans la file. Je ne la pose pas : elle touche au droit de dire « Ja ».
8. **Lot 308c2b829d3, `lohn:krank_tag_antwort_1224`** : 04 § 5 dit de l'allumer avec son lot, FILE-LOTS dit de la laisser éteinte (elle change des montants). Je suis FILE-LOTS.

**Changé chez moi** : `SANS_TOR` retiré de ma copie de `umgebung-pose.sh`. L'ancienne raison n'est plus écrite dans PROD-SHA ; le registre peut de nouveau arrêter un « vor ».
