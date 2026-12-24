# Écrans neufs ou changés : premium ou pas (ordre du Chef du 24.12., 15:45)

« Ce ne sont que des écrans premium qui doivent être à la production. » Règles : `PREMIUM.md`, et les couleurs, tailles et boîtes de la maison. C'est le Chef qui dit si c'est beau ; ici, on dit ce qui empêche un écran de partir.
Verdicts : **peut partir** · **à refaire** (avec la liste) · **refait** (avec le sha).

## Bureau (CSS-BUERO) : 768, 1024, 1440, 1906, clair et sombre

### « Besserer Plan » : fenêtre « Übernehmen » (FONCTIONS-1, 6f3de539209) — **à refaire**
Image : `images-fonctions-1/05-bester-plan-uebernehmen-1440.png` (1440, app claire ; les autres tailles et le sombre manquent).
1. **La même chose dite trois fois** : le titre, puis « Warum » avec la même phrase mot pour mot. « Warum » doit dire la raison (qui manque, quel jour), ou disparaître ; les 22,5 Std. vont sous le titre.
2. **Le lit compté deux fois** : « Bett fehlt » et « Unterkunft suchen für … » sont la même tâche, puis « Noch offen: … » les redit en une phrase, avec deux points à la fin (« Uhr.. »). Une seule ligne ; la phrase s'en va.
3. **Ordre** : ce que l'app va faire est sous le bord de l'écran, alors que c'est la question posée. D'abord les pas (« 4 von 6 »), ensuite ce qui reste ouvert, une ligne chacun.
4. **Alignement** : l'état (« noch zu bestätigen ») passe sous le texte à la quatrième ligne et reste à droite aux autres. Toujours à droite, le texte se coupe avant.
5. **Deux heures différentes** : « Stand 15:06 » et « Stand 16:06 ». Une seule, en bas.
6. **Tailles** : le texte d'un pas est plus grand que son titre. Titre 15, détail 12,5, texte 14.
7. **Couleur** : fenêtre sombre au bouton blanc dans l'app claire. À vérifier dans les deux thèmes ; bouton plein de la maison.
Bon : un seul bouton plein, il dit le nombre de pas ; « Abbrechen » à côté.

### « Besserer Plan möglich » : carte au-dessus de « Plan senden » (FONCTIONS-1, puis MA-TELEFON) — **pas encore jugé**
L'image à 1440 ne montre que le bas de la carte. On y voit « FEHLT NOCH » en majuscules : à écrire « Fehlt noch ». MA-TELEFON refait l'habillage (`c4/ma-bester-plan-1224`) ; je juge son image.

### Ville calme : panneau de droite, Simulation, Verlauf — **refait**
`c4/buero-stadt-ruhe-1224` : le problème avant le lieu, les cas 2 et 3 sur une ligne, « Alle 19 Fälle » n'est plus sous le bouton à 1024, plus de « Vorschlag keiner » ni de trois zéros, cinq tailles. Images : `captures/ruhe-1224/bureau-tafel-*.jpg`.

### Strategie (Zwilling-Steuerung › Vergleich) — **refait, essais en cours**
`c4/buero-jumeaux-1224` : cinq colonnes serrées → une ligne nom et gain, puis hypothèse, contrôle et boutons sur toute la largeur ; vu à 390, 768, 1024, 1440, 1906, clair et sombre. Et « Alles anhalten » à côté du titre à 1024.

## Telefon (MA-TELEFON) : 360, 390, clair et sombre

## Telefon (MA-TELEFON)
Regardé dans l'app montée, données inventées, à 390 et 360, clair et sombre. Images : captures/premium-1224/ et captures/ruhe-1224/.

| Écran | Lot | Premium ? | Ce qui manquait | État |
|---|---|---|---|---|
| « Besserer Plan möglich », au-dessus de « Plan senden » | FONCTIONS-1, 6f3de539209 | non, tel quel | deux liens soulignés à la place de boutons, « Übernehmen » avant la liste, 💡, tout du même poids | refait : c4/ma-bester-plan-b-1224 @ b4d287022b9, sur 765bc84acb1 ; **oui** avec ce commit. Reste chez FONCTIONS-1 : des pas du lundi 28.12. sont comptés dans la KW 52, et l'essai hf10 est rouge |
| Mein digitaler Zwilling, calme | 577dd7a75c4 | oui | | à poser |
| Ville, calme | 8ee584e7568 | oui | | chez LOTS-VILLE |
| Zwilling-Steuerung, calme | JUMEAU-3, a6e4669f1a1 | en haut oui | les pages d'hier restent ouvertes dessous, 7 000 px (ordre du Chef) | rien à refaire |
<!-- /Telefon -->
