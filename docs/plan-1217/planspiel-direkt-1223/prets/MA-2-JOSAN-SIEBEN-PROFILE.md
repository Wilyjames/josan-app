# MA-2 · Josan et la Lage chez les sept profils pas encore joués

**Verdict : les réponses sont bonnes, mais quatre défauts restent (1 à 4 ci-dessous) ; le premier touche aux droits.**
Tête jugée : `c4/app-gesamt-1223` @ **eec79b33092**. Outil : `c4/smart-josan-abnahme-1223` @ d0083966ce1. Clés `josan:zwilling_eins_1223` et `zwilling:nach_planspiel_1223` allumées au banc seulement. Monde inventé. Chiffres : `c4/ma2-josan-sieben-1223` @ 1674b4b58a4, dossier `nachher-eec79b33092-sieben`. Images : `compte4/captures/ma2-josan-sieben/`.

## Les 44 questions, à 360 et 1440
Le verdict de l'outil est le même aux deux largeurs (chez l'Administrator, une question passe de « égal » à « répondu »).

| Profil | Bonnes | Hors de son droit | « nicht gelesen », honnête | Relues à la main |
|---|---|---|---|---|
| Administrator | 38 | 0 | 0 | 6 : quatre écarts Josan / ville, deux phrases que l'outil n'a pas lues |
| Kraftstoff | 20 | 20 | 2 | 2, bonnes |
| Material | 16 | 24 | 2 | 2, bonnes |
| Projektmanager | 15 | 25 | 2 | 2, bonnes |
| Statistiker | 15 | 25 | 2 | 2, bonnes |
| Unterkunft | 19 | 20 | 2 | 3, bonnes |
| Fahrgemeinschaft | 20 | 19 | 2 | 3, bonnes |

« Bonnes » est le verdict de l'outil ; « Wer arbeitet heute? » y est comptée bonne alors que ses « frei » sont faux (défaut 2). Aucune réponse vide. « Hors de son droit » : comparé au menu de chaque profil, pas aux droits du serveur question par question.
Écarts Josan / ville chez l'Administrator, déjà connus : abwesend 3 / 2, unbestätigt 4 / 1, Mindestbestand 3 / 2, Stunden in Gefahr 180 / 112.5.

## Défauts
| # | Fenêtre | Défaut | Comment le rejouer |
|---|---|---|---|
| 1 | **S5** | **La Lage montre un cas que le registre cache à cette personne.** Statistiker, monde neuf : 13 offen. Le QM ou l'Administrator ouvre l'app. Statistiker : 14 offen, « Eine Abweichung ist noch nicht bewertet · Absperrung unvollständig », avec le bouton « Bewerten ». Le bouton ouvre un registre qui affiche « Offen 0 », et Josan répond « keine Abweichung offen ». Vu aussi chez la Fahrgemeinschaft ; l'Unterkunft le montre dans la série. Le cas passe par les faits partagés (`zwilling_fakten_lesen`). À décider : qui a le droit de le voir ; la Lage, le registre et Josan doivent suivre la même règle | profils dans cet ordre, même monde |
| 2 | **S1** | **Piet Entwurf, absent du 20.12. au 24.12., est compté « frei » chez les six profils autres que l'Administrator** : 12 frei au lieu de 11, aussi dans « Wer kann … übernehmen? ». Chez Unterkunft et Fahrgemeinschaft, Josan se contredit : absent dans « Wer ist heute abwesend? », libre dans « Wer arbeitet heute? » | plan-heute, plan-abwesend, z-ersatz |
| 3 | **S2** | **« Was passiert, wenn Joris Fernbach heute ausfällt? » a deux réponses.** Administrator : 15 Std., 2 Schichten jusqu'à dimanche, Ersatz Ida Fantasius « (325 BÜP) ». Les six autres : 82,5 Std., 11 Schichten sur quatre semaines, « für 0 gibt es einen Vorschlag ». Et chez l'Administrator, « Wer kann … 325 BÜP … übernehmen? » dit que personne n'a cette fonction et montre Ida avec 100 SI et 150 SA | z-wenn, z-ersatz |
| 4 | **S1** | **« Welche Aufgaben sind überfällig? » : « gehört nicht zu deinem Bereich »** chez les six profils, alors que « Wie viele Aufgaben sind offen? » leur répond « Deine Aufgaben … Davon 0 überfällig » et qu'ils ont « Meine Aufgaben » | auf-ueber, auf-offen |
| 5 | S1 | « Was jetzt bei dir liegt · 13 offen » chez Statistiker et Fahrgemeinschaft, alors que Josan dit « Keine von dir, du siehst sie nur » : le titre est faux | Lage, auf-meins |
| 6 | S1 | Material : la Lage dit « Du vertrittst heute Fuhrpark » et montre deux TÜV ; Josan répond que le TÜV n'est pas son domaine | fz-tuev |
| 7 | S5 | Administrator : « 100 Sachen, 6 von dir », puis « 95 Sachen, 1 von dir » dans la même session (six cas réunis en une ligne). « Was brennt heute? » : 100 Sachen si on la pose tôt, 7 / 19 cas après les autres questions. Déjà connu chez la Geschäftsführung | profile-360, z-brennt |
| 8 | S1 | Petit : bouton « Zur Lage » dans la Lage même. Il marche, il ouvre le dossier ; son nom trompe | Material |

## La Lage
- 06:30 et 17:30, 360 et 1440 : aucun débordement, aucun « KRANK » dans les réponses de Josan. Images d'ouverture regardées : les sept à 360, trois à 1440.
- **Temps.** L'outil affiche 6 s au lieu de 2 à 3 s clés éteintes (Administrator 4,5 à 5,3 s). Chez le Statistiker, la liste est déjà là à 3,2 s ; ce qui reste jusqu'à 6 s est la ligne « Abgleich mit dem Wochenplan ». Je ne le compte donc pas comme un écran lent. Pas vérifié à l'image chez les autres profils.
- Erreur 404 `admin-accounts` chez l'Administrator : fonction absente du banc.

## Pas fait
Réponses comparées aux droits du serveur une par une ; mode sombre ; vrai téléphone ; clés éteintes pour les questions ; boutons de la Lage touchés un par un (seulement « Bewerten » et « Zur Lage »).
