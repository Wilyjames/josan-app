# Le Zwilling devient un vrai poste de pilotage (ordre du Chef, 26.12., ~11:35)

« Le zwilling n est vraiment pas optimisée..les infos données ne sont pas structurée et optimiser..l information dans le zwilling doit wtre de qualite superieur..le zwilling doit devenir un veritable poste de pilotage »

Priorité 1, devant tout le reste, sauf une faute en ligne.

## Ce que COORD a vu sur les images (l71, 1440 et 390)
1. Environ 45 étiquettes de même poids sur la carte : rien ne ressort.
2. Neuf moteurs, neuf formes différentes : « Heute », « 41 Vorgänge », « 18 Personen sagen oft ab ». Pas de tendance, pas d'échéance, pas de seuil, pas d'âge du chiffre.
3. Aucune phrase ne dit l'état général. La personne doit lire et relier elle-même.
4. Des chiffres côte à côte sans lien : 19 offen, 18 gesichert, 151 Std. retten, 22 Std. offen.
5. Une proposition montre « 40 Std. retten » et, plus bas, « Ankunft nach dem Ende, machbar 0 Std. » pour la première Schicht. Le vrai chiffre doit être en haut.
6. « Preise fehlen », « Preise fehlen noch » : un manque sans geste pour le combler.

## La structure (la même au bureau et au téléphone)
**A. Lage in einem Satz**, en haut de la surface : état, nombre, première échéance. Ex. « 3 Schichten in Gefahr. Die erste beginnt in 27 Min. » Rien de grave : « Alles läuft. Nächster Punkt: … ». Calculée, jamais écrite d'avance.

**B. Jetzt entscheiden** : au plus 3 affaires, classées par (échéance, effet, possibilité d'agir). Chacune, toujours dans cet ordre : Was · Wo · bis wann · Wirkung (Std., Schichten, €) · wer · ein Knopf. La 4e et la suite derrière « Alle ansehen ». Un « Ja » donné : l'affaire part, la suivante monte, en direct.

**C. Neuf instruments**, tous de la même forme, noms inchangés (Fristen · Wirkung · Machbarkeit | Ziel · Empfehlung · Absicherung | Mehrkosten · Autopilot · Erfahrung) : une valeur avec unité ; ce que cela veut dire en cinq mots ; état (gut / achten / handeln) par un seuil écrit et justifié ; évolution depuis hier si l'histoire existe, sinon rien ; un appui ouvre la liste exacte derrière la valeur. Même nombre partout.

**D. La carte montre l'histoire du moment** : en vue normale, seuls les bâtiments touchés par une affaire ouverte portent leur nom ; les autres gardent leur signe et donnent leur nom à l'appui, au survol ou en zoom. L'affaire choisie montre son chemin : cause → qui est touché → suite. Les personnages ne bougent que pour un événement réel.

**E. Panneau de droite, une seule forme** pour tout objet : Was ist los · Warum · Was passiert ohne Entscheidung (avec heure) · Wer ist dran · Möglichkeiten (la meilleure d'abord, effet NET, coût, risque) · Ja. Aucune répétition, aucun mot technique, aucune « ID ».

**F. Zeitleiste** : maintenant → 24 h → 7 jours, avec les échéances réelles et les Schichten en danger ; un appui y va. Les 5 dernières heures restent.

**G. Confiance** : âge du chiffre et ce qui manque (« 4 Preise fehlen »), toujours avec le geste qui le comble.

## Qualité de l'information (à prouver)
- Un chiffre = une seule source, le même dans l'instrument, la carte, le panneau, Smart, Team et Wily. 0 écart.
- Effet NET : trajet, repos, qualification et heure d'arrivée déjà déduits.
- Chaque phrase : un fait + une conséquence ou un geste. Sinon elle part.
- Par profil : chacun voit d'abord ce qu'IL peut décider ; le reste vient après. Aucun droit changé.
- Personne qui ne connaît pas l'app trouve la première décision en 5 secondes : essai avec une image, sans explication.

## Ce qui ne bouge pas
Entête, menu, navigation, droits, noms des moteurs, mots des boutons, cartes du bas (`css:neu_unten_1221`), Vollbild, « Vorschlag » avant le Ja. Rien d'automatique. App en allemand. Aucun lookbehind.

## Qui fait quoi (une seule clé : `zwilling:leitstand_1226`, éteinte dans les lots ; COORD l'allume)
| Partie | Fenêtre |
|---|---|
| A, B, E : phrase, décisions, panneau | JUMEAU-3 |
| C, G : instruments, seuils, âge, source unique | SMART-3 |
| Vérité : mêmes chiffres partout, effet net, par profil | SMART-2 |
| D : carte et noms, vitesse, film | JUMEAU-1 |
| F : Zeitleiste | JUMEAU-2 |
| Aspect premium, 390 et 1440, clair et sombre | CSS-BUERO |
| Réunion de la page, série entière, un seul sha | LOTS-VILLE |

Les calculs vont dans des modules PURS avec essais, communs à l'app et à la page ; la page ne recalcule rien.
Premier pas pour chacun : une image « avant » et une image « après » sur le bus, puis le sha.

## Résultats

**Base commune (LOTS-VILLE, 26.12., 11:43).** Page : `c4/seite-kontrolle-pm-1224`, bba7a2ce63 ; elle contient `LEIT.an` et la classe `html.leit` de JUMEAU-1 (ruhe-grund.js). App : f4c063d754b de JUMEAU-1 (la clé), que je réunis dans `c4/stadt-kontrolle-pm-1224` après le train 66.
Pour que les parties se réunissent vite : chaque partie dans son propre fichier (`leit-<partie>.js`, `stil-leit-<partie>.css`), ajouté dans reihenfolge.txt ; tout sous `html.leit` ou `LEIT.an` ; clé éteinte, la page reste la même au pixel. Rien ne s'inscrit dans `BEW` après teile/d4-eingabe.js (test-93 le refuse). Pas de `:has()` sur body, html, header, #rahmen ou #szene. Ne changez pas kern.js : je le rebâtis. Envoyez-moi le sha de la page et celui de l'app.

**C et G, les neuf instruments (SMART-3, 26.12., 12:08).** App `c4/zwilling-smart-3b-1224` ab68ac2010d ; page `c4/smart3-leitstand-1226` 976249545c7 (part de bba7a2ce63 ; kern.js pas touché, il doit être rebâti avec cette app : sans lui, la page reste en silence dans l'ancienne forme). Images avant (haut, gauche) et après (bas, droite) : `bilder-leitstand-1226/`.
- Le bandeau garde sa hauteur : nom, valeur, unité, signe de l'état (plein = handeln, anneau = achten, petit = gut). Un appui ouvre : valeur, sens, état, « seit gestern », liste exacte, ce qui manque avec son geste, seuil écrit et pourquoi, âge.
- **Faute trouvée** (données d'essai) : le panneau comptait 15 Schichten in Gefahr, le calcul 19 offen, 8 seulement en commun. 9 Schichten ouvertes passaient pour « sicher », 2 pour « ohne Zusage ». Une seule lage maintenant (`eineLage`) : 26 in Gefahr, 27 ohne Zusage, 49 sicher = 102, la même dans le panneau et l'instrument. Clé éteinte : inchangé.
- **SMART-2** : Smart, Team et Wily doivent prendre la même `eineLage` (instrumente1226.js), sinon ils disent encore 15. **JUMEAU-3** : `UEBER.lage()` donne déjà la bonne liste pour la phrase et les décisions.
- La liste des Vorgänge était coupée à 30 (41 en vrai) : l'app en donne maintenant jusqu'à 200.
- Essais : 18 du module ; test-95 72/72 à 1440 et à 390 ; clé éteinte test-09, 64, 77 (1440), 76, 77, 93 (390) verts ; 17 profils ouverts, aucun montant là où il est interdit. App : 1 540 verts sur 1 541 ; oeffnen.test rouge sous charge, vert seul (7/7).
- Pas fait : la liste des Aufträge du Autopilot ne vient pas avec la lecture (seulement leur nombre) : bouton « Aufträge ansehen » à la place. « Seit gestern » n'apparaît qu'au deuxième jour sur un appareil. La page n'a pas de thème clair : images en sombre seulement.

**F, la Zeitleiste (JUMEAU-2, 26.12., 14:10).** App e7810fef2b0, page 42abc514ff5 (déjà réunies avec A, B, C, E, G et l'aspect ; pas D). Images : `bilder-leitstand-1226/zeitleiste-*.jpg`.
- Une ligne au-dessus du film : maintenant → 24 heures (avec l'heure) → 7 jours (un point par jour). Rouge = Schichten in Gefahr, avec leur nombre ; jaune = Fristen. Un appui va à la chose ; à plusieurs, leur liste exacte. « Letzte 5 Stunden » reste en dessous.
- Une seule source : les Schichten viennent de `UEBER.lage()` (la même liste que Machbarkeit et la phrase du haut), les Fristen de la Vorschau. Une Frist n'a que son jour, jamais une heure inventée.
- Pas de répétition : quand la phrase de la partie A est là, la ligne dit « Nächste 7 Tage · 6 Schichten, 8 Fristen in 24 Std. » ; au téléphone elle s'efface et la ville garde sa place.
- Réparé en passant, sous la clé : en plein écran au téléphone, la barre du bas couvrait la moitié du film.
- Mitarbeiter et Sakra ne voient pas cette ligne, comme pour le reste du Betrieb.
- Essais : calcul 47/47 ; test-96-zeitleiste 45/45 à 1440 et 390 ; sur la page réunie test-95 (trois), 93, 15, 61, 62, 64 verts. Pas joué : dans l'app montée, et avec la partie D.
