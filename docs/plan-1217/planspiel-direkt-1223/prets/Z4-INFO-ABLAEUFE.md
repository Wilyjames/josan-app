# Z4-INFO-ABLAEUFE — les Abläufe selon INFO-STANDARD (23.12.2026)

Branche `c4/info-ablaeufe-1223` @ 6e3950185fd (réunie avec le lot 21 de Z3). Essayée dans l'app montée, clé allumée : **marche**. **Vitesse mesurée au calme : bonne.** Aucune migration. Même clé, éteinte : `zwilling:nach_planspiel_1223`.

## Ce qui change
- **Carte** : « Sonst » (l'étape qui ne peut pas commencer, chez qui, combien attendent derrière) et « Bis » (la Frist). Détail : « Woher ».
- **En haut** : « 9 von 13 Abläufen hängen, 2 liegen bei dir », puis celui qui attend depuis le plus longtemps, un clic l'ouvre.
- **Une cause = une ligne**, à partir de trois Abläufe : « 4 Abläufe: heute niemand da bei Material und Logistik », avec « Vertretung bestimmen ».
- **Ordre** : à moi, puis Frist passée ou d'aujourd'hui, puis le plus ancien.
- **Catalogue** : par domaine et par Ablauf, ce qui court et ce qui hängt ; de là, un clic ouvre l'Ablauf en cours.
- La conséquence vient des étapes du dossier. Heures et euros perdus : pas dans ces données, donc pas écrits.

## Preuve (§ 6)
1. Les dix Abläufe du jeu d'essai (inventés, pas tirés au sort sur l'écran) : 48 réponses sur 70 avant, 68 après, carte et détail ensemble. « Woher » est seulement au détail. Les deux qui manquent (TÜV : qui, depuis quand) se disent « nicht eingetragen » au détail.
2. Nombre = liste : testé pour la phrase du haut, les lignes groupées et le catalogue.
3. App montée (données inventées, Geschäftsführung, 360, 390, 412, 1440) : aucun débordement en largeur. Joués avec de vrais clics : « Erledigt melden », le oui d'une chaîne puis « Rückgängig », « Neuer Ablauf », « Vertretung bestimmen », quatre boutons « … öffnen ». Le bouton qui débloque est sur la carte : 1 clic depuis la liste ; « Erledigt melden » : 2 clics (carte, bouton).
   Einsatzleitung, Teamleiter et Qualität n'ont pas l'onglet Abläufe, comme aujourd'hui.
   Une erreur 404 dans la console : `admin-accounts`, absente du banc.
4. Images : `docs/plan-1217/compte4/info-ablaeufe-1223/` (360, 390, 1440, détail, sombre).
5. Vitesse, au calme (360, CPU ×4, Geschäftsführung) : l'écran s'ouvre en 0,82 s, le plus long bloc dure 146 à 155 ms.

Tests : écran Abläufe 21 sur 21. Dossier `zwillingNeu` : 249 verts ; `steuerung.test.js` a dépassé 20 s pendant une autre série, à rejouer seul ; `zeigen.test.js` n'a pas démarré (navigateur absent).

## Lot suivant : le nom à la place du numéro (M5)
Branche `c4/ablauf-anlass-1223` @ b82b62f13e0, même clé. L'Anlass d'un Ablauf montre le nom du projet. Pas essayé dans l'app montée avec un projet réellement créé. Pas couverts : la ville du Planspiel et l'ancienne AblaufVerwaltung.
