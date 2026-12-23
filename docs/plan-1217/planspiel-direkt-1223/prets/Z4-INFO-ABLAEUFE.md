# Z4-INFO-ABLAEUFE — les Abläufe selon INFO-STANDARD (23.12.2026)

Branche `c4/info-ablaeufe-1223` @ 4272ec9faf2, base `c4/zwilling-smart-tete-1223` @ c3b02919a46. **PAS PRÊT : pas encore essayé dans l'app montée, ouverture pas mesurée.** Aucune migration. Même clé, éteinte : `zwilling:nach_planspiel_1223`.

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
3. Clics : pas encore comptés.
4. Images 390, 1440 et sombre regardées sur le banc, pas déposées ici.
5. Vitesse : pas encore mesurée.

Tests : écran Abläufe 20 sur 20. Dossier `zwillingNeu` : 249 verts ; `steuerung.test.js` a dépassé 20 s pendant une autre série, à rejouer seul ; `zeigen.test.js` n'a pas démarré (navigateur absent).
