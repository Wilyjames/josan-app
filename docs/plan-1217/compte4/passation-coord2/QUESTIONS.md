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

## Vérifié et corrigé par moi (24.12., 08:05, ordre du Chef : corriger ce qui est faux quand c'est prouvé)
- **1, migrations** : 17 et non une. 14 fichiers retrouvés dans d'autres branches ou dans `docs/`, souvent sous un ancien numéro (20261220700100 à 700600). **Reste pour l'ancien COORD2** : où est le texte de 20261220214400 (`concept_v2_vier_daten_basis_1220` ; est-ce 20261222130100 ?), 20261220710000 (`v2_sicht_baustelle_1220`) et 20261221140000 (`v2_erinnerungen_zurueckgezogen_l8`) ?
- **2, `fix:adressen_server_1224`** : allumée à raison. Elle va avec 20261224000500, posée. C'est la phrase « clef éteinte » de `pose-los.sh` qui était fausse : corrigée chez moi.
- **3, `geld-lexoffice-auto-freigabe`** : lue en production. Avec `autopilot:geld_1214` = aus, la fonction s'arrête à la première ligne ; rien ne part.
- **4, outils** : tous les chemins remplacés, `migs-reihe.sh` copié là où 05 § 4 l'attend.
- **5, `notifications-gelesen-purge`** : clé absente = la fonction rend « an: false » et n'efface rien.
- **`planung:kasten_fluss_1121`** retirée à 08:00:26 en staging et 08:00:28 en production (ordre du Chef de 07:54, puis « tranche » dans ma fenêtre). Contrôle en staging à 1440 : position normale, pas de défilement intérieur, 506 sur 506 px visibles. En production : valeur relue, écran pas regardé (pas de compte test). Retour : value || '{"planung:kasten_fluss_1121":"an"}'.
