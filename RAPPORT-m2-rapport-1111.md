# RAPPORT m2/rapport-1111 — M2.rapport, poste n°50

Fichier tenu : RAPPORT-CAMPAGNE-1111.md (racine). Aucun fichier de l'app touché, aucun banc joué, aucune base lue.

## Fait
- 11.11 03:55Z : version 1. Sources : coord/uebergabe @57158a0f67, coord/bus-1111 @236bd0bf2d, m2/v01-1111 @0a7254fa5c, RAPPORT m2/chef-preuves, m2/chef-profils-a, m2/s-chantier.
- Tableau des compteurs envoyé à M2 et au chef à chaque mise à jour.

- 11.11 09:08Z : version 2 (serveur, profils, preuves 75 parcours, trains d'après etat/A.md 08:44Z). Réveil de 04:27Z reçu à 09:06Z (comptes arrêtés par la limite d'usage).

## Méthode
Les lignes « Fautes » de groupe-1..7.md sont classées par script (domaine = premier mot-clé de la case domaine ; état = premier mot de la case état). Unité = ligne, pas faute (dit dans le rapport).

## POINT D'ARRÊT
11.11 19:20Z — version 15 (32b en prod ; 37 rouges ; pas de compteur d'A).
11.11 18:40Z — version 14 par M2.rapport-2 (relève de M2.rapport, docs/RELEVE-rapport-1111.md). 32b code pas en prod ; compteur d'A absent ; 27 rouges en prod [DÉDUIT].
11.11 18:09Z — version 13.1 (31q ; ZÉRO ROUGE ; Z1 = banc daté ; compteur 9 [DÉDUIT]). Final = 32b en prod ET compteur rouges à 0 publié par A. M2 réveille. Chef : M2.chef-serveur. Leçon : relire tout registre/jetons.md (tableau ET journal) après un fetch neuf.
- Pour reprendre : (1) rejeu du delta des preuves sur b8f4157fed, express 30b, train 31 ; (2) relire les branches m2/* : s-droits, s-flotte, p-tl-c, p-lohn-f, p-verw-l sans RAPPORT à 09:09Z ; 086–100 sans compte ; (3) donner un état aux 75 fautes des profils (aujourd'hui [INCONNU]) ; (4) lire les RAPPORT m1/* et a/*.
- Outil de comptage : un script relit les tableaux « Fautes » de groupe-1..7.md (domaine = premier mot-clé de la case domaine ; état = premier mot de la case état). Le script n'est pas dans le dépôt ; la règle est écrite ici et dans §1 du rapport.
