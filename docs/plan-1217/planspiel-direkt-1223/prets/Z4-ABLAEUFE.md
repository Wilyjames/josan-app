# Z4-ABLAEUFE (ordre 1, partie 4)

**PRÊT, lot 6 (remplace le sha du lot 5)** · `c4/zwilling-neu-ablaeufe-1223` @ f0024149cc99fa52ef9ef04c810d6490704157e1 · base 3ad4ba9ac80 + Z0 + Z5 (eda835ec775) · même clé, éteinte

- **À poser avec** : les migrations de Z5, 20261223210000 comprise. Sans elles, l'écran garde les lectures d'aujourd'hui.
- **Deux lectures au lieu de cinq** : `zwilling_schirm_ablaeufe_lesen`, puis `tagesbericht_ablaeufe_lesen` (les modèles) après l'affichage. Pas encore une seule.
- **« Heute erledigt »** : essayé dans l'app montée, un Ablauf inventé fini aujourd'hui y apparaît. Le « nicht gelesen » du lot 4 a disparu.
- **Essayé** : Geschäftsführung, 412 de large, avec le oui d'une chaîne et son « Rückgängig » rejoués. Les autres largeurs et profils : pas rejoués depuis le lot 5.
- **Mesuré**, page calme, processeur ×4 : 0,6 à 1,0 s, un blocage de 207 ms, les autres sous 200. Parcours complet : 1,5 s, un blocage de 282 ms. Juste après l'arrivée : pas remesuré, voir le lot 5.
- **Tests joués** : écran, socle, chaînes, planspielFassung et Tagesbericht (Abläufe, TagesberichteTeam) : 2647 verts, 1 sauté, 0 rouge. Reste du dépôt non joué.

## Lot 5
**Lot 5 (remplaçait le sha du lot 4)** · `c4/zwilling-neu-ablaeufe-1223` @ 211d0af15d8eb18fb1d0626f0a9627f5ff01523f · base 3ad4ba9ac80 + Z0 + Z5 (d9e0bf87425) · même clé, éteinte

- **Le oui d'une chaîne se donne ici** (`KetteJa.jsx`) : bouton « Ja geben » sur la carte, puis ce qui va se passer, le Ja, le résultat et « Rückgängig ». C'est la main du Planspiel (`plan1222/hand`), rien n'est réécrit.
- **Droits d'aujourd'hui** (`handRecht.js`, les règles de `kettePorten.js`) : sans droit sur ce pas, le bouton dit « Freigabe ansehen » et ouvre « Lage ». À l'écriture, la porte de l'app juge de nouveau.
- **Deux cas restent sur « Lage »** : le pas « plan_ersetzen » (il change le Wochenplan, qui n'est pas chargé ici) et la main de l'app éteinte (`planspiel:plan_konzept_1222` et `planspiel:ville_fristen_1222` toutes deux éteintes ; la seconde est allumée dans les clés H96).
- **Essayé dans l'app montée**, Geschäftsführung, chaîne inventée « Neuer Auftrag » : Ja donné, la tâche part au Projektmanager, les étapes avancent à l'écran, puis tout est retiré par « Rückgängig ». Les autres sortes de chaînes : pas essayées.
- **Tests joués** : écran, socle, main, chaînes, planspielFassung et Tagesbericht (Abläufe, TagesberichteTeam) : 2743 verts, 1 sauté, 1 rouge. Le rouge, `app-kopplung.test.js`, charge toute l'app et dépasse sa limite de temps quand la machine est chargée : rejoué seul, 22/22 en 17 s ; 16 s sur la base 3ad4ba9ac80 sans ce travail.
- **Mesuré** dans le parcours complet, processeur ×4 : 1,6 à 4,9 s juste après l'arrivée, 2,1 s avec le résultat gardé. **Les 2 s ne sont donc pas tenues à tous les coups** ; dans le passage le plus lent, un seul blocage dure 2,3 s. Voir le lot 4 pour ce que montrait le profil.
- Non fait et non essayé : comme au lot 4.

## Lot 4
**Lot 4 (remplaçait le sha du lot 3)** · `c4/zwilling-neu-ablaeufe-1223` @ 81b5c957bc4e97dd53020e72304d5521297ad825 · base c8df5beecde + Z0 (socle ad7ab93f362) + Z5 (d9e0bf87425) fusionnés · même clé, éteinte

- **Une lecture du serveur** (`schirmLesen("ablaeufe")`), le juge reste celui de l'app : même liste qu'avec les lectures d'aujourd'hui (test). Migration absente, partie refusée ou liste coupée : les lectures d'aujourd'hui prennent la suite.
- **Pas encore une seule** : après la liste, quatre lectures restent (`netz_dossier_profil_lesen`, `tagesbericht_ablaeufe_lesen`, `netz_zwilling_verlauf`, `netz_schritt_ende_lesen`). Demandé à Z5 : `laufend.fertig_heute`, `dossier_modell`, `funktionen` ; les trois sont déjà lus par l'écran s'ils arrivent.
- **Dernier résultat gardé** sur l'appareil, montré d'abord avec « Stand von HH:MM Uhr ». Même compte, même profil, même jour ; effacé à la déconnexion avec le miroir de l'app. Rien ne s'écrit depuis ce vieil état.
- **« + Neu »** à côté de « Vorschläge » : le formulaire d'aujourd'hui, ouvert vide, en un clic. Aucun Ablauf enregistré dans l'essai.
- **Bande du Ressort** : une ligne au téléphone, 80 px, seulement avec cet écran ouvert.
- **« Heute erledigt »** en bas de la liste : les Abläufe finis aujourd'hui, qui ne comptent plus dans « Laufend ». Tant que Z5 ne donne pas `fertig_heute`, l'écran dit « nicht gelesen » quand il lit par le serveur.
- **Pour Z1** : `AblaufEinzelnHost` (`ablaeufe/AblaeufeHost.jsx`), props `id`, `heute`, `onSchliessen` : le même détail et « Erledigt melden », sans geste de la Leitung. Testé en rendu, pas monté dans son écran.
- **Le cas « Aufgaben sind überfällig »**, vu dans le Planspiel affiché : étape « Aufgabe als erledigt melden », et « Dran » nomme celui qui porte la tâche (LN-Management dans l'essai). Au lot 3 il nommait l'Einsatzleitung à tort. Sans clé.
- **Essayé dans l'app montée** (PGlite avec les migrations de Z5, Geschäftsführung 360, 390, 1440 ; Administrator 360) : « Erledigt melden » cliqué, l'étape suivante apparaît ; « Weitergeben », « + Neu », « Vorschläge », « Vertretung » et 4 écrans ouverts.
- **Mesuré**, processeur ×4 plus lent. Page calme : 0,6 à 0,9 s, plus long blocage 173 ms. Parcours complet : 1,3 à 1,5 s, avec des blocages de 326 et 394 ms dans deux passages, origine non mesurée.
- **Les 2 s ne sont pas tenues à tous les coups juste après l'arrivée** : 0,5 à 3,0 s selon l'essai, une fois 5,5 s, même avec le résultat gardé. Le profil de ce passage montre l'app qui calcule environ 4 s d'un coup au démarrage (`App.jsx`), pas cet écran.
- **Tests joués** : écran, socle, planspielFassung et Tagesbericht (Abläufe, TagesberichteTeam) : 2526 verts, 1 sauté, 0 rouge. Reste du dépôt non joué.
- **Reste dans le Planspiel** : la maison « Der Zwilling », salle « Störungen », montre encore deux titres techniques (« Browser-Fehler erfassen … Ereignisjournal », « … aus der Zwilling-Bande »). Ils ne passent pas par `ablaufNamen.js` ; source pas trouvée.
- **Pas essayé** : la vraie base, deux appareils en direct, les 11 autres profils.

## Lot 3
**Lot 3 (remplaçait le sha du lot 2)** · `c4/zwilling-neu-ablaeufe-1223` @ e6e433ff8eb96be756a76f27a6de869d41d21ea8 · base c8df5beecde + socle Z0 (`c4/zwilling-neu-socle-1223`) fusionné · même clé, éteinte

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
