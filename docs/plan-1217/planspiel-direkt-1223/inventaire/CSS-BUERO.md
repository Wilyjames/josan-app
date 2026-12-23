# CSS-BUERO · relevé par écran, 768 / 1024 / 1440 / 1906

Mesure : `scripts/css-messung-1223/messen.mjs` (app montée, monde inventé). Profils : Geschäftsführung, sauf Fuhrpark (Fuhrpark), Projekte (Projektmanager), Koordination (Teamleiter).

| Écran | Trouvé | État |
|---|---|---|
| Wochenplan | noms coupés à 768, 1024, 1440 ; « Filter » sur deux lignes ; matériel coupé | corrigé ; un matériel très long reste sur deux lignes à 768 |
| Tagesbericht / Zwilling | « Entscheidungen » sort de sa tuile à 1440 | corrigé ; les zéros gris du tableau restent pâles (contraste 3,17) |
| Personal (Stammdaten) | « Bearbeiten » coupé ; champs collés à leur titre | corrigé |
| Fuhrpark | gestes sur deux lignes | corrigé |
| Projekte | cartes collées | corrigé |
| Projektierung | « Zur Schicht » hors de l'écran à 768 ; liste des dossiers trop large ; cases vides | corrigé |
| Anträge | « Genehmigen » géant, aperçu à la verticale | corrigé ; note « Auswirkungen » un peu pâle (3,96) |
| Durchführung | Präsenz-Kontrolle illisible à 768, colonnes décalées | corrigé |
| Lage | bandeau trop court, place du J comptée deux fois | corrigé ; « Schön, dass du da bist. » un peu pâle (4,14) |
| Koordination, Aufgaben | cartes collées, repère de lieu décroché | corrigé ; un titre très long s'arrête à deux lignes (texte entier au survol) |

## Chez d'autres
- **A1** : « noch keine Rechnung zu den A-Nummern dieser Woche » a un gris écrit en dur (`#8894A2`, `App.jsx` vers 11210), contraste 2,89. `App.jsx` est gardé par comparaison, je n'y touche pas.
- **A1** : à l'ordinateur, le tableau du Wochenplan commence environ 2000 plus bas que le haut de la page.
- **CSS-SOCLE** : la page saute encore au chargement à 768 : Aufgaben 0,95, Koordination 0,78, Durchführung 0,23.

## Reste à faire
Tous les autres écrans du bureau, les autres profils, les fenêtres ouvertes, le sombre à toutes les largeurs. Prochains, d'après la mesure commune : Auditmappe, Cockpit, Entscheidungen, Fahrzeug-Protokoll, Mein Konto, Showroom, Quartal, Statistik, Verlauf.
`ui:responsive_gesamt` reste éteinte : pas étudiée ici.
