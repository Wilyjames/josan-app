# K16V · Le tutoriel animé, sans vidéo : la mécanique, les ancres, la carte des 34 modules

12.10.2026, LAUF 4, lot K16V, branche `lauf4-k16v-video` (partie de `origin/v2-socle` 9ca2f1ef2). Document de concept : rien d'autre n'est produit, aucun fichier du lot K16 (`TUTORIAL-*`, `KONZEPT-TUTORIAL-*`) ni de `scripts/handbuch/` n'est touché — ils sont LUS, et cités. Ce document remplace le `K16V-VIDEO-KONZEPT.md` prévu au départ du lot : il n'a jamais été créé, il n'y a donc qu'un seul fichier.

## 0 L'ordre qui fait foi

Ordre de Wilfrid (12.10.2026), mot pour mot :

« A chaque module il doit avoir un tutoriel interactif..avec des animations...bref moderne..voire video..bref un bon truck moderne »

Puis, le même jour, transmis par la fenêtre de coordination, l'ordre qui ANNULE la piste vidéo de ce lot :

« non pas de video pour le tutoriel ca va trop peser... ca va prendre de l espace pour rien...le tutoriel doit etre interactif..et pedagogique..directement lier au modul et a l ecran... il doit etre animé..mais pas de video... »

Ce qui en sort : AUCUN fichier vidéo (ni mp4, ni webm, ni gif lourd), ni production ni concept de production. Les animations sont du CODE — transitions et keyframes CSS, petits gestes JS — jouées SUR L'ÉCRAN RÉEL du module, pas dans un lecteur. Chaque module a son tutoriel, accroché aux ancres réelles de son écran (`data-anker`), déclenché depuis l'écran lui-même, pas à pas, la main guidée vers le vrai bouton.

## 1 Ce qui existe, mesuré dans le code

### 1.1 Le moteur Tutorial du socle fait déjà l'essentiel

Mesuré sur `origin/v2-socle` 9ca2f1ef2, en relisant le registre réel (script jetable sur `src/lib/tutorial/kapitel/index.js`) : **82 chapitres, 34 modules, 16 profils, 271 ancres distinctes** — les mêmes comptes que l'inventaire du lot K16 (`TUTORIAL-INVENTAR.json`, lu sur `origin/lauf4-k16-tutorial`, non modifié).

Le lecteur (`TutorialSpieler.jsx`, 18 ko) joue déjà sur l'écran réel, dans le monde d'exercice (`lib/tutorial/welt.js` : mode démonstration, rien n'est écrit, chaque chapitre repart d'un rechargement) :

- le **voile en quatre panneaux** autour de l'élément, qui seul reste clair (TutorialSpieler.jsx:251) ;
- le **halo** qui pulse autour de l'ancre (`tut-puls`, 1,6 s, styles.js:16623) et le **doigt** qui pulse sur le geste (`tut-tipp` / `tut-wisch`, styles.js:16624) ;
- l'élément est trouvé par son `data-anker` — le même nom que les recettes d'écran — et **suivi** toutes les 200 ms (défilement, volets) ; absent plus de 6 s, le chapitre le dit au lieu d'attendre sans fin ;
- « **Zeig es mir** » fait le geste pour de vrai, lentement : le toucher clique l'élément, l'écriture tape le `beispiel` lettre à lettre (55 ms par lettre), le wisch fait défiler — jamais de signature à la place de quelqu'un ;
- « **Ich probiere es** » retire la vitre (`tut-vitre`) et la **preuve** (`beweis` : `anker_da`, clic) constate le geste réussi — « Genau so. » ;
- la **voix** (`vorlesen`) lit la phrase si la personne l'a demandée ; la carte porte les points d'étape (`tut-punkte`) et « x / y » ;
- la fin du chapitre pose **merke** et **fehler** ;
- `prefers-reduced-motion` coupe déjà halo et doigt (styles.js:16626).

Le registre (17 fichiers sous `kapitel/`, 110 ko de données pures) porte pour chaque chapitre `{ id, profil, modul, sicht, schritte, merke, fehler }`, chaque pas `{ anker, geste, satz, beweis?, beispiel? }`. Règle de la maison : un chapitre vit sur UNE vue. La progression vit par appareil (`josan:tutorial:fortschritt`), les identifiants sont stables.

Ce qui passe encore par la page : l'ouverture (onglet « Tutorial » du menu, bouton 🎓 du Mitarbeiter, `TutorialStart.jsx`), et l'invitation de la première fois (`josan:tutorial:angeboten`, seulement sur josan-cockpit.de ou `?tutorial=auto`, TutorialHost.jsx:50). Le lot K16 (lu, pas touché) remplace cette page par une **amorce par écran** sous drapeau fermé (`josan:tutorial:integriert`) et livre les cartes dérivées vue → chapitres et module → chapitres (`sichtRegister.js`).

### 1.2 L'inventaire pédagogique hors du moteur

La chaîne du Handbuch (`scripts/handbuch/`, lue, pas touchée) reste la réserve de matière pédagogique : l'Einführung Mitarbeiter en trois langues (installation point par point, les six onglets, cinq rappels), les seize Unterweisungen (ce qu'un homme DOIT faire, les délais, les questions), les notices par profil. Quand un module voudra un chapitre de plus, le vocabulaire et l'ordre des gestes y sont déjà écrits et validés.

Les fichiers nommés dans l'ordre de départ du lot (`scripts/handbuch/video-*`, `docs/KONZEPT-VIDEO-MITARBEITER-2026-10-08.md`, le film « Eine Woche mit Josan ») n'existent dans AUCUNE branche de ce dépôt (mesuré sur les 177 branches distantes) : d'après les Wortlaut 486, 491 et 493, la chaîne du film vit dans l'arbre séparé `josan-video` sur la machine de Wilfrid, et le Wortlaut 491 interdit que ses mp4 entrent dans le dépôt. L'annulation de la vidéo (§0) clôt la question pour ce lot : la matière des scènes par module est le REGISTRE, pas le film.

## 2 La mécanique d'animation retenue : du code, poids ~0

Principe : **aucun actif binaire**. Tout est transitions et keyframes CSS dans `styles.js` plus quelques lignes dans le lecteur ; aucune dépendance neuve (même règle que K16 §3). Le moteur entier pèse aujourd'hui 35 ko de source (lecteur, hôte, page, session) + 110 ko de données de chapitres — déjà dans le paquet ; les ajouts ci-dessous sont des dizaines de lignes, pas des mégaoctets. C'est exactement « ça ne doit pas peser » : un mp4 d'une minute pèse plusieurs Mo, l'ensemble des animations ci-dessous pèse moins qu'une seule capture d'écran.

Ce qui s'ajoute au lecteur existant, chaque point mesurable à l'écran :

1. **Le halo GLISSE** d'une ancre à la suivante (transition CSS `left/top/width/height`, ~320 ms, ease-out) au lieu de se démonter et se remonter ; les quatre panneaux du voile reçoivent la même transition, le trou de lumière VOYAGE donc d'un élément à l'autre. Le lecteur pose déjà ces rectangles en styles inline (TutorialSpieler.jsx:253-258) : il suffit que les nœuds survivent au changement d'étape pour que la transition CSS joue.
2. **Le curseur fantôme** : le doigt existant (`tut-finger`) ne se téléporte plus, il VOYAGE de la carte vers l'élément (transition `transform` sur le même nœud), puis pulse sur place comme aujourd'hui. Pendant « Zeig es mir », il accompagne le geste réel (le clic, la frappe) — la main guidée vers le vrai bouton.
3. **La phrase se déroule** : au changement d'étape, la carte garde sa place et la phrase entre en fondu-translation courte (~200 ms) ; les points d'étape (`tut-punkte`) et « x / y » reçoivent une transition, la progression se VOIT avancer.
4. **Le surlignage de lecture** : pour un pas `lesen`, un balayage doux (gradient en `background-position`, une fois, ~600 ms) traverse la zone éclairée — l'œil est conduit, rien ne clignote en boucle.
5. **L'amorce respire** : le déclencheur 🎓 du module (celui de K16) pulse UNE fois au premier passage (§4), et sa feuille locale s'ouvre en dépliement (hauteur en transition), chapitre par chapitre.
6. **`prefers-reduced-motion`** : la garde existante (styles.js:16626) s'étend à chaque transition neuve — tout redevient instantané, rien ne pulse, rien ne voyage. C'est déjà la règle de la maison (garde globale, styles.js:1917).

Interdits tenus : pas de lecteur vidéo, pas de GIF, pas de Lottie ni de bibliothèque d'animation, pas d'images par étape. L'écran animé EST l'écran du module, avec ses vraies données d'exercice.

## 3 L'accrochage aux ancres, module par module

Le contrat d'accrochage existe et ne change pas : `data-anker`, les mêmes noms que les recettes d'écran et les Drehbücher. Le lecteur cherche l'ancre, attend la page (6 s au plus), suit l'élément, et la preuve (`anker_da`) constate qu'un volet s'est bien ouvert. Les **271 ancres** que les 82 chapitres visent sont dans la carte du §6 ; les bancs du lot K16 prouvent qu'aucun chapitre ne vise une vue hors inventaire.

Le tutoriel D'UN MODULE est la suite ordonnée de ses chapitres, chacun joué sur SA vue (`sicht`). La carte module → chapitres ne se rédige pas à la main : elle se DÉRIVE du registre à la course — c'est précisément ce que livre `sichtRegister.js` du lot K16 (phase 1). Ce concept n'ajoute aucun champ au registre et ne réécrit aucun texte : la matière des 82 chapitres est déjà traduite en six langues et au banc.

Quand un pas d'un chapitre enchaîne deux ancres de la même vue (ex. `wochenplan.karte` → `wochenplan.besetzung`), le glissement du halo (§2.1) EST l'animation du module : l'œil suit le chemin réel du geste sur l'écran réel. Aucune scène n'est à écrire en plus de ce que le registre porte.

## 4 Le déclenchement : premier passage, bouton d'aide, reprise

1. **Le bouton d'aide** : l'amorce par écran du lot K16 (le 🎓 discret, drapeau `josan:tutorial:integriert` fermé par défaut) est L'entrée du tutoriel animé. Ce lot n'en invente pas une seconde : il nomme celle-là. La feuille locale montre les chapitres de la vue, leur module, l'état de chacun (offen, gesehen), et « Diese Seite erklären » en premier geste.
2. **Le premier passage** : l'invitation d'aujourd'hui (une feuille surgie, une fois par appareil, `josan:tutorial:angeboten`) est remplacée par un signe plus discret — le 🎓 du module pulse UNE fois (CSS, coupé par `prefers-reduced-motion`) la première fois qu'un écran au tutoriel non vu s'ouvre. Rien ne surgit, rien ne bloque ; la clé `angeboten` existante mémorise que le signe a été fait. (Réponse proposée à la question ouverte n°5 de K16.)
3. **La reprise** : la progression `josan:tutorial:fortschritt` (par chapitre : `gesehen`, `zuletzt`) reste telle quelle ; la feuille du module propose d'abord le premier chapitre non vu, et « Noch einmal » rejoue n'importe lequel — chaque chapitre repart d'un monde d'exercice neuf, donc se rejoue sans trace.

Invariant conservé, en toutes lettres : « Übungsmodus: Beispieldaten, nichts wird gespeichert. » — le tutoriel animé n'écrit jamais rien d'autre que la progression.

## 5 La progression pédagogique, par profil

- **Dans un chapitre** : les gestes montent en exigence — `lesen` (le balayage conduit l'œil), puis `tippen`/`schreiben` avec « Zeig es mir » (le tutoriel fait le geste, lentement) puis « Ich probiere es » (la personne le fait, la preuve le constate). La fin pose « Das merkst du dir » et « Häufige Fehler ». Un chapitre dure 1 à 3 minutes (champ `minuten`, borné au banc).
- **Dans un module** : l'ordre du registre est l'ordre du métier — lire l'écran avant d'y agir (ex. Wochenplan : lire le raster, lire une carte, lire la besetzung, PUIS ouvrir la Schicht).
- **Dans un profil** : `kapitelFuer(profil)` = ses chapitres propres + les communs du bureau (Kompass, Josan-Assistent), dans l'ordre métier du profil. L'anneau « x / y gesehen » du profil vit dans la feuille locale du module (une ligne qui ouvre la liste des modules du profil — réponse proposée à la question ouverte n°2 de K16). Master et Chefin gardent la vue des seize profils (Wortlaut 360) : question n°3 de K16, tranchée par la coordination, pas ici.

