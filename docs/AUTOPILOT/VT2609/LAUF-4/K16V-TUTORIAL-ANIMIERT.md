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

