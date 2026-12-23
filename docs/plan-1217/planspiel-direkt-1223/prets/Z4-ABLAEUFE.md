# Z4-ABLAEUFE (ordre 1, partie 4)

**PRÊT, lot 3 (remplace le sha du lot 2)** · `c4/zwilling-neu-ablaeufe-1223` @ e6e433ff8eb96be756a76f27a6de869d41d21ea8 · base c8df5beecde + socle Z0 (`c4/zwilling-neu-socle-1223`) fusionné · même clé, éteinte

- **L'ordre** : « Bei dir », puis « Es hängt » (le plus ancien d'abord), puis « Läuft gut », chacun sous son titre. Mêmes Abläufe, étapes et états que le Planspiel (test) ; seul l'ordre est propre à l'écran.
- **Le bouton qui débloque, sur la carte** (`ablaeufe/gesten.js`) : « Weitergeben an … » (écrit au clic), « Vertretung bestimmen » (ouvre l'onglet), « Blockade klären » (Alle Aufgaben), sinon le travail de l'étape et l'écran où il se fait, par exemple « Termin vereinbaren, unter TÜV & Wartung ». Jamais vers la paie ; sans droit sur l'écran, le bouton ouvre le détail.
- **La barre** : plein = fait, à moitié = en cours, contour = pas encore donné, pâle = plus tard.
- **Style** : `kern/stil.css` et `kern/Karten.jsx` de Z0 ; `ablaeufe.css` ne garde que l'onglet, la barre et la liste des étapes. `stil.js` supprimé.
- **Le motif d'un blocage** : le texte écrit par la personne s'affiche pour la Leitung, qui le lit déjà dans « Alle Aufgaben ».
- **Le cas « Aufgaben sind überfällig »** (`direkt/faelle/buero.js`, petit changement hors de mes fichiers, **sans clé**) : une tâche déjà donnée a pour étape « Aufgabe als erledigt melden », plus « zuweisen ». Le choix se fait sur la tâche la plus ancienne. Pas vu dans le Planspiel affiché.
- **Limite** : pour une chaîne qui attend un oui, le bouton dit « Freigabe ansehen » et ouvre « Lage » ; le oui ne se donne pas encore d'ici. Pas cliqué dans l'app (pas de chaîne dans la base d'essai).
- **Essayé dans l'app montée** (PGlite, clés H96, Geschäftsführung 360 et 1440 ; Administrator 360 juste avant la dernière retouche) : « Weitergeben » enregistré, « Vertretung » et 4 écrans ouverts au clic.
- **Mesuré**, processeur ×4 plus lent : liste en 0,6 à 1,1 s page calme, 1,5 s dans le parcours complet. **Un blocage de 218 et un de 228 ms**, au-dessus des 200 demandés. Pendant une grande série de tests sur la même machine : 2,7 à 4,9 s, mesure écartée. Première carte à environ 450 px du haut à 360 × 780.
- **Tests joués** : écran et socle 45/45 sur ce sha ; planspielFassung 916/916 et Tagesbericht (Abläufe, TagesberichteTeam) 1604 verts, 1 rouge, juste avant la dernière retouche (mots de trois boutons, taille des boutons). Le rouge, `app-kopplung.test.js`, est tombé pendant un build en parallèle ; rejoué seul : 22/22. Reste du dépôt non joué.
- **Pas essayé** : la vraie base, deux appareils en direct, les 11 autres profils, « Erledigt melden » cliqué dans l'app.
- **Pas encore fait** : la lecture unique de Z5 (`zwilling_schirm_ablaeufe_lesen`) n'est pas branchée.

## Lot 2
**PRÊT, lot 2 (remplace le sha du lot 1)** · `c4/zwilling-neu-ablaeufe-1223` @ 7e07b85a743c3d192dac62434894579841ab211b · base c8df5beecde · même clé

- **Nouveau** : « Erledigt melden » (et « weitergeben ») dans le détail, seulement si l'app dit que l'étape est à cette personne (`weitergabePruefen`). Testé en unité, pas cliqué dans l'app.
- **Essayé dans l'app montée** (PGlite, clés H96, Geschäftsführung, 360 et 1440) : clé éteinte, l'ancien écran s'affiche ; clé allumée, le nouveau. « Weitergeben » cliqué et enregistré ; « Vorschläge » ouvre l'ancien écran.
- **Mesuré**, processeur ×4 plus lent, 4 ouvertures sur une page calme : liste à l'écran en 0,48 à 0,52 s, plus long blocage 119 ms. Dans le parcours complet, juste après l'arrivée sur la page : 0,9 à 2,6 s, donc parfois plus que les 2 s demandées. Demandes au serveur : 5 au lieu de 24.
- **Corrigé en route** : ouvrir un détail décalait toute la coque de l'app (bande blanche en haut).
- **Le nombre change** : l'écran d'hier disait 17 « laufende Abläufe », le nouveau 16 sur la même base. Le nouveau suit la règle du Planspiel, qui ne compte plus un Ablauf entièrement fini.
- **Profils** : dans l'essai du lot 2, Einsatzleiter, Teamleiter et QM n'ont pas cet onglet ; droits inchangés. Les 11 autres : pas essayés.
- **Test d'hier modifié** : `kein-falsches-gruen-1219.test.jsx` compare TagesberichteTeam.jsx ligne à ligne ; `nachPlanspielAn` est ajouté aux mots admis. Il était rouge au lot 1.
- **Tests joués** : planspielFassung et Abläufe 1036/1036 sur ce sha. Tagesbericht : 3128 verts et ce seul rouge, avant la correction ; ce fichier rejoué ensuite, vert, pas toute la série. Reste du dépôt non joué.
- **Pas essayé** : la vraie base, le temps réel entre deux appareils, le Planspiel dans le navigateur avec les nouveaux titres.
- **Rejouer** : `node scripts/planspiel-direkt-abnahme-1223/ablaeufe-neu.mjs --karte <CLES.tsv> --dist <dist> --bilder <dossier>`. Captures : `z4-ablaeufe-app-*.png`.

## Lot 1
**Lot 1, à réunir et à essayer dans l'app montée** · `c4/zwilling-neu-ablaeufe-1223` @ 655ebd9e8723c22da4025dbdd0629e29fa03305b · base c8df5beecde · clé `zwilling:nach_planspiel_1223` (créée par Z0, lue ici, éteinte)

- **Écran « Abläufe »** (onglet de la Leitung dans « Tagesberichte · Team ») : par Ablauf, l'étape de maintenant, chez qui, depuis quand, ce qui le bloque ; filtres « Es hängt » et « Bei dir » ; le détail étape par étape avec « Weitergeben » et « Abbrechen » (gestes d'aujourd'hui) ; le catalogue par domaine et par recherche.
- **Même calcul que le Planspiel** (`ablaeufeLesen`). Un test compare nombre, étape « jetzt », titres et état avec ce que la page reçoit.
- **Les noms** : `direkt/ablaufNamen.js`, une table lue par le catalogue, les cas, les signaux et cet écran. **Cette partie n'a pas de clé** : le Planspiel change de titres dès la pose. Ids, étapes et ordre ne bougent pas.
- **L'écran d'hier** (propositions, modèles, réglages) est entier sous « Vorschläge », chargé au clic.
- **En direct** : state:ketten et state:koordination réveillent l'écran. « Heute niemand da » (lecture lente) arrive après, sans retarder la liste.
- **Tests joués** : 18 fichiers, 215 verts, avant une dernière retouche des titres ; ensuite les 10 de l'écran et des noms, verts. Banc navigateur, données inventées : 360, 768, 1440, rien en travers, boutons d'au moins 44 px, « Weitergeben » et « Abbrechen » cliqués.
- **Mesuré** sur le banc, processeur ×4 plus lent : 95 ms de calcul pour 122 dossiers ; plus long blocage 129 ms, à l'ouverture du catalogue.
- **Pas essayé** : l'app montée, la vraie base, les 15 profils, les 2 s après le clic, le Planspiel dans le navigateur avec les nouveaux titres. Grande série non jouée.
- **Pour Z5-SERVER** : `ablaeufe/laden.js` est le seul endroit qui lit ; garder la forme `{ dossiers, kettenDossiers }` puis `{ modelle, netzVerlauf }`. Ce n'est pas encore UNE lecture.
- **Captures** : `compte4/captures/zwilling-1223/z4-ablaeufe-*.png` (prises juste avant la dernière retouche des titres).
