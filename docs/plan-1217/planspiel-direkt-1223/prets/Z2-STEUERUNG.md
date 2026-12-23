# Z2-STEUERUNG · Zwilling-Steuerung
EN COURS · lot 2 · c4/zwilling-neu-steuerung-1223 @ 1aeb3d60d42 · base c8df5beecde + socle Z0 @ ad7ab93f362 · clé `zwilling:nach_planspiel_1223`, éteinte = App.jsx charge la page d'hier

## Ce qui se voit
- En tête : l'état, aujourd'hui en une phrase, « Alles anhalten ». « Wieder starten wie vorher » ne relève que ce que ce bouton a arrêté.
- « Was er allein darf » : dix Bereiche, une phrase chacun. Au choix d'un niveau 0 à 4 : combien de cas de la semaine auraient changé, avant « Übernehmen ». Chaque Ablauf se règle aussi seul.
- « Heute passiert » et « Zuletzt umgestellt », avec « Rückgängig ». Les pages d'hier restent entières, un clic plus loin.

## Une seule vérité
Niveaux : `pupitreLesen`. Effet : la Probe du pupitre. Écriture : `pultPorten`. Phrases : `STUFEN_TEXT`. Noms : ceux de la page du Planspiel, comparés par un test. Niveau 0 d'un Bereich = le vrai Stopp.

## Limites
- **Lecture unique** : branchée sur `zwilling_schirm_steuerung_lesen` (Z5) ; il lui manque la partie `pult`, demandée. Sans elle : les lectures d'aujourd'hui ; la semaine est « nicht gelesen » si la liste des 200 derniers ne remonte pas à lundi.
- Un Ablauf qui ne fait que signaler ne laisse pas de cas : son nombre est dit « nicht gelesen ».
- Projekte, Geld, Bewertung : pas de niveau de Bereich, comme au pupitre ; Stopp et Abläufe un par un.
- La raison n'est demandée que pour un Ablauf : la porte d'un Bereich n'en garde aucune.
- En direct : le signal « zwilling » ne couvre pas les tables des niveaux et du Stopp ; sinon relu chaque minute.

## Tests
- Dossier `zwillingNeu/steuerung` : 27/27, eslint propre.
- **App montée**, clés de prod H96, base inventée, vrais clics, 360 et 1440 : 26/26 (`scripts/zwilling-neu-1223/steuerung.mjs`). Effet : « 9 von 14 Fällen » sur des ordres écrits dans la base ; Übernehmen, Rückgängig (rend « wie überall » exactement), Alles anhalten (10 Bereiche), Wieder starten : relus dans la base.
- Rouges aussi sur la base : `regler-1213-schirm` « AUS : aucune carte », `verw-c-sondes`, `r355-css-kommentare` ⑧, `waechter-bank-parameter` ①.
- Rouges du socle Z0 (dit à Z0 pour le bouton) : `q9-textes-garde` ② (tailles de `kern/stil.css` hors de l'échelle), `audit-gesten` ① (`kern/Karten.jsx`).

## Vitesse, pas encore atteinte
App au calme, processeur ×4, 360 : contenu en 2,7 à 3,2 s, avec une prise à 8,6 s ; cible 2 s. `netz_zwilling_verlauf` en retient 0,6 à 1,4 s : la partie `pult` l'enlève. Ouvert juste après la connexion : 14,6 s, l'app charge encore. Essai retiré : lancer la lecture au chargement du programme (plus lent, 3 prises sur 3).

## Pas joué
La vraie base, la partie `pult` de Z5, un réglage fait dans le Planspiel et vu ici sans recharger, le Rückgängig d'un vrai Auftrag, 768 dans l'app montée, les 15 profils, la suite entière.
Captures : `compte4/captures/zwilling-1223/steuerung-*` (1 à 4 : app montée ; 5 et 6 : scène).
