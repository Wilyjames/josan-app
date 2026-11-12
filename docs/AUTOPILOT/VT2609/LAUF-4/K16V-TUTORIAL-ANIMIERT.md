# K16V · Le tutoriel animé, sans vidéo : la mécanique, les ancres, la carte des 34 modules

12.10.2026, LAUF 4, lot K16V, branche `lauf4-k16v-video` (partie de `origin/v2-socle` 9ca2f1ef2). Document de concept : rien d'autre n'est produit, aucun fichier du lot K16 (`TUTORIAL-*`, `KONZEPT-TUTORIAL-*`) ni de `scripts/handbuch/` n'est touché — ils sont LUS, et cités. Ce document remplace le `K16V-VIDEO-KONZEPT.md` prévu au départ du lot : il n'a jamais été créé, il n'y a donc qu'un seul fichier.

## 0 L'ordre qui fait foi

Ordre de le propriétaire (12.10.2026), mot pour mot :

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

Les fichiers nommés dans l'ordre de départ du lot (`scripts/handbuch/video-*`, `docs/KONZEPT-VIDEO-MITARBEITER-2026-10-08.md`, le film « Eine Woche mit Josan ») n'existent dans AUCUNE branche de ce dépôt (mesuré sur les 177 branches distantes) : d'après les Wortlaut 486, 491 et 493, la chaîne du film vit dans l'arbre séparé `josan-video` sur la machine de le propriétaire, et le Wortlaut 491 interdit que ses mp4 entrent dans le dépôt. L'annulation de la vidéo (§0) clôt la question pour ce lot : la matière des scènes par module est le REGISTRE, pas le film.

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

## 6 La carte : module → scènes → ancres

Dressée depuis le registre réel (82 scènes = 82 chapitres, 34 modules, 271 ancres ; `familie.* (n)` = n ancres de cette famille ; une ancre seule est nommée en entier). C'est la carte que le lot K16 branche : chaque ligne est jouable aujourd'hui par le lecteur existant, et animée demain par la mécanique du §2 sans rien lui ajouter.

| Module | Scène (chapitre, dans l'ordre du registre) | Profil | Écran | Pas | Min | Ancres |
|---|---|---|---|---|---|---|
| Heute | `ma-heute` · Meine Schicht heute | mitarbeiter | `heute` | 7 | 2 | sakra-mappe-* (7) |
|  | `ma-einweisung-nachweis` · Einweisung und Leistungsnachweis in der Mappe | mitarbeiter | `heute` | 5 | 2 | sakra-mappe-* (5) |
| Plan | `ma-plan` · Mein Plan und meine Bestätigung | mitarbeiter | `plan` | 3 | 2 | ma-plan-naechste, bestaetigung.* (2) |
| Profil | `ma-verfuegbarkeit` · Meine Verfügbarkeit | mitarbeiter | `profil` | 2 | 1 | ma-verfuegbarkeit |
|  | `ma-benachrichtigungen` · Benachrichtigungen einschalten | mitarbeiter | `profil` | 2 | 1 | ma-profil.benachrichtigungen, push.aktivieren |
| Stunden | `ma-stunden` · Meine Stunden | mitarbeiter | `stunden` | 2 | 1 | ma-stunden-kopf |
|  | `lohn-stunden-pruefen` · Die Stunden des Monats prüfen | lohn | `lohnmonat` | 7 | 3 | lm-volet-zeit, ze-kopf-* (2), ze-filter, ze-kasten, ze-chip-* (3) |
| Anträge | `ma-antraege` · Anträge und Tankbeleg | mitarbeiter | `antr` | 2 | 2 | ma-antrag-* (2) |
| Material | `ma-material` · Mein Material | mitarbeiter | `material` | 2 | 1 | ma-material-scan |
|  | `ma-material-vor-der-schicht` · Mein Material vor der Schicht | mitarbeiter | `heute` | 5 | 2 | sakra-mappe-* (5) |
|  | `mat-woche` · Sehen, was diese Woche das Lager verlässt | material | `material` | 5 | 2 | mat-volet-woche, mat.* (4) |
|  | `mat-bestand-radar` · Bestand und Radar lesen | material | `material` | 4 | 2 | mat-volet-bestand, mat.* (3) |
|  | `mat-verbrauch` · Die Lage mit dem Verbrauch buchen | material | `material` | 7 | 3 | mat-volet-verbrauch, mlv-schicht-wahl, mlv-kopf, mlv-tbl, mlv-verbrauch-tbl, mlv-neu, mlv-storno-vorschau |
| Wochenplan | `el-wochenplan` · Den Wochenplan lesen | einsatzleiter | `plan` | 5 | 2 | wochenplan.* (4) |
|  | `el-wochenplan-zeilen` · Baustellen in Zeilen planen | einsatzleiter | `plan` | 4 | 2 | wochenplan.* (3) |
| Planungsassistent | `el-planungsassistent` · Einen Posten mit dem Planungsassistenten besetzen | einsatzleiter | `plan` | 4 | 3 | planung.* (3) |
| Checkliste | `el-checkliste` · Checkliste und Leistungsnachweis vorbereiten | einsatzleiter | `plan` | 7 | 3 | wochenplan.* (2), schicht-detail.phasec.checkliste, checkliste.* (5) |
| Kompass | `einsatzleiter-kompass` · Dein Kompass: was heute auf dich wartet | einsatzleiter | `unbest` | 7 | 2 | kompass, kompass-anzahl, kompass-aufgabe-* (5) |
|  | `teamleiter-kompass` · Dein Kompass: was heute auf dich wartet | teamleiter | `koord` | 7 | 2 | kompass, kompass-anzahl, kompass-aufgabe-* (5) |
|  | `gf-entscheiden` · Entscheiden, was bei dir liegt | chefin | `gfcockpit` | 7 | 3 | kompass-gfcockpit, kompass-aufgabe-* (4), gf.* (2) |
|  | `chefin-kompass` · Dein Kompass: was heute auf dich wartet | chefin | `gfcockpit` | 7 | 2 | kompass, kompass-anzahl, kompass-aufgabe-* (5) |
|  | `lohn-kompass` · Dein Kompass: was heute auf dich wartet | lohn | `lohnauto` | 7 | 2 | kompass, kompass-anzahl, kompass-aufgabe-* (5) |
|  | `verwaltung-kompass` · Dein Kompass: was heute auf dich wartet | verwaltung | `dokumente` | 7 | 2 | kompass, kompass-anzahl, kompass-aufgabe-* (5) |
|  | `material-kompass` · Dein Kompass: was heute auf dich wartet | material | `material` | 7 | 2 | kompass, kompass-anzahl, kompass-aufgabe-* (5) |
|  | `fuhrpark-kompass` · Dein Kompass: was heute auf dich wartet | fuhrpark | `fzliste` | 7 | 2 | kompass, kompass-anzahl, kompass-aufgabe-* (5) |
|  | `unterkunft-kompass` · Dein Kompass: was heute auf dich wartet | unterkunft | `unterkunft` | 7 | 2 | kompass, kompass-anzahl, kompass-aufgabe-* (5) |
|  | `fahrgemeinschaft-kompass` · Dein Kompass: was heute auf dich wartet | fahrgemeinschaft | `fahrgemeinschaft` | 7 | 2 | kompass, kompass-anzahl, kompass-aufgabe-* (5) |
|  | `lnb-kompass` · Dein Kompass: was heute auf dich wartet | lnb | `ln` | 7 | 2 | kompass, kompass-anzahl, kompass-aufgabe-* (5) |
|  | `qm-kompass` · Dein Kompass: was heute auf dich wartet | qm | `postfach` | 7 | 2 | kompass, kompass-anzahl, kompass-aufgabe-* (5) |
|  | `master-kompass` · Dein Kompass: was heute auf dich wartet | master | `gfcockpit` | 7 | 2 | kompass, kompass-anzahl, kompass-aufgabe-* (5) |
| Josan-Assistent | `einsatzleiter-assistent` · Den Josan-Assistent fragen | einsatzleiter | `assistent` | 6 | 2 | assistent.* (6) |
|  | `teamleiter-assistent` · Den Josan-Assistent fragen | teamleiter | `assistent` | 6 | 2 | assistent.* (6) |
|  | `chefin-assistent` · Den Josan-Assistent fragen | chefin | `assistent` | 6 | 2 | assistent.* (6) |
|  | `lohn-assistent` · Den Josan-Assistent fragen | lohn | `assistent` | 6 | 2 | assistent.* (6) |
|  | `verwaltung-assistent` · Den Josan-Assistent fragen | verwaltung | `assistent` | 6 | 2 | assistent.* (6) |
|  | `material-assistent` · Den Josan-Assistent fragen | material | `assistent` | 6 | 2 | assistent.* (6) |
|  | `fuhrpark-assistent` · Den Josan-Assistent fragen | fuhrpark | `assistent` | 6 | 2 | assistent.* (6) |
|  | `kraftstoff-assistent` · Den Josan-Assistent fragen | kraftstoff | `assistent` | 6 | 2 | assistent.* (6) |
|  | `unterkunft-assistent` · Den Josan-Assistent fragen | unterkunft | `assistent` | 6 | 2 | assistent.* (6) |
|  | `fahrgemeinschaft-assistent` · Den Josan-Assistent fragen | fahrgemeinschaft | `assistent` | 6 | 2 | assistent.* (6) |
|  | `statistiker-assistent` · Den Josan-Assistent fragen | statistiker | `assistent` | 6 | 2 | assistent.* (6) |
|  | `lnb-assistent` · Den Josan-Assistent fragen | lnb | `assistent` | 6 | 2 | assistent.* (6) |
|  | `projektmanager-assistent` · Den Josan-Assistent fragen | projektmanager | `assistent` | 6 | 2 | assistent.* (6) |
|  | `qm-assistent` · Den Josan-Assistent fragen | qm | `assistent` | 6 | 2 | assistent.* (6) |
|  | `master-assistent` · Den Josan-Assistent fragen | master | `assistent` | 6 | 2 | assistent.* (6) |
| Durchführung | `tl-durchfuehrung-pruefen` · Anwesenheit und Durchführung prüfen | teamleiter | `durchfuehrung` | 7 | 3 | df-volet-board, df.* (7) |
|  | `tl-abweichungen-lesen` · Lesen, was anders war | teamleiter | `durchfuehrung` | 4 | 2 | df-volet-board, df.* (4) |
| Leistungsnachweis | `tl-lnw-vorbereiten` · Den Leistungsnachweis vorbereiten | teamleiter | `ln` | 5 | 2 | ln.lnw-vorbereitung, lnw.* (2), lnwv.* (2) |
|  | `lnb-vorbereiten-freigeben` · Vorbereiten, freigeben, korrigieren | lnb | `ln` | 7 | 3 | ln-volet-postfach, ln-postfach, ln-postfach.* (6) |
| Cockpit | `gf-stand-des-hauses` · Den Stand des Hauses lesen | chefin | `gfcockpit` | 5 | 2 | gf.* (4), kompass-gfcockpit |
| Berichte | `gf-bericht-lesen` · Einen Bericht lesen und beantworten | chefin | `gfcockpit` | 7 | 2 | gf.* (2), bericht-leser-* (6) |
| Lohn | `lohn-abweichung-klaeren` · Eine Abweichung klären und abrechnen | lohn | `lohnmonat` | 7 | 3 | lm-volet-zeit, ze-kopf, ze-chip-abweichung, ze-abr-* (6) |
| Monat | `lohn-monat-abschliessen` · Den Monat abschließen | lohn | `lohnmonat` | 4 | 2 | lm-volet-zeit, ze-kopf, ze-klaerung, ze-abschluss-* (2) |
| Nachweise | `vw-wer-ist-planbar` · Sehen, wer nicht planbar ist, und warum | verwaltung | `dokumente` | 6 | 3 | verwaltung.* (5), vorschau.verwaltung |
| Akte | `vw-nachweis-erfassen` · Einen Nachweis erfassen | verwaltung | `dokumente` | 5 | 2 | verwaltung.* (5) |
| Kontrolle | `vw-nachweis-pruefen` · Einen Nachweis prüfen | verwaltung | `dokumente` | 4 | 2 | verwaltung.* (3), vorschau.verwaltung |
| Fuhrpark | `fp-fahrzeuge` · Die Fahrzeuge führen | fuhrpark | `fzliste` | 4 | 2 | fp.* (4) |
|  | `fp-protokolle` · Übergabe und Rückgabe protokollieren | fuhrpark | `fzprotokoll` | 4 | 2 | fp.* (4) |
|  | `fp-fristen` · Die Fristen im Blick behalten | fuhrpark | `fzwartung` | 2 | 2 | fp.* (2) |
| Kraftstoff | `kf-anfrage-entscheiden` · Über eine Tankgeld-Anfrage entscheiden | kraftstoff | `fuel` | 7 | 3 | kraftstoff.* (7) |
|  | `kf-belege` · Belege zuordnen und prüfen | kraftstoff | `fuel` | 6 | 2 | kraftstoff.* (6) |
|  | `kf-salden` · Den Saldo jedes Mitarbeiters lesen | kraftstoff | `fuel` | 5 | 2 | kraftstoff.* (5) |
| Unterkunft | `uk-wer-braucht-ein-bett` · Sehen, wer ein Bett braucht | unterkunft | `unterkunft` | 7 | 3 | unterkunft.seg-entscheidung, unterkunft-entscheidung.* (7) |
|  | `uk-entscheiden-und-begruenden` · Entscheiden und den Grund nennen | unterkunft | `unterkunft` | 6 | 3 | unterkunft-entscheidung.* (6) |
|  | `uk-automatische-pruefung` · Die automatische Prüfung lesen | unterkunft | `unterkunft` | 4 | 2 | unterkunft-entscheidung.* (4) |
| Fahrgemeinschaft | `fg-abfahrten` · Die Abfahrten des Tages lesen | fahrgemeinschaft | `fahrgemeinschaft` | 5 | 2 | fg.* (6) |
|  | `fg-auto-bestaetigen` · Ein Auto zusammenstellen und bestätigen | fahrgemeinschaft | `fahrgemeinschaft` | 5 | 2 | fg.* (6) |
|  | `fg-nach-planaenderung` · Nach einer Planänderung nachjustieren | fahrgemeinschaft | `fahrgemeinschaft` | 3 | 2 | fg.* (3) |
| Wirtschaft | `st-wirtschaft` · Kosten und Erlös einer Baustelle lesen | statistiker | `defizit` | 5 | 2 | wirtschaft.* (6) |
|  | `st-beitraege` · Den Abstand durch Beiträge erklären | statistiker | `defizit` | 4 | 3 | wirtschaft.* (4) |
|  | `st-reihen` · Vergleichen und die Reihe im Tabellenblatt lesen | statistiker | `defizit` | 6 | 3 | wirtschaft.* (7) |
| Postfach | `lnb-postfach-lesen` · Das Postfach der Leistungsnachweise lesen | lnb | `ln` | 7 | 3 | ln-volet-postfach, ln-postfach, ln-postfach.* (6) |
|  | `lnb-scan-zuordnen` · Einen Scan zuordnen | lnb | `ln` | 7 | 2 | ln-volet-postfach, ln-postfach, ln-postfach.* (7) |
| Projekte | `pm-projekt-lesen` · Ein Projekt lesen | projektmanager | `projekte` | 5 | 2 | projekte.* (6) |
|  | `pm-nachtrag` · Einen Nachtrag stellen | projektmanager | `projekte` | 6 | 2 | projekte.* (7) |
| Machbarkeit | `pm-machbarkeit` · Die Machbarkeit prüfen | projektmanager | `projekte` | 7 | 3 | projekte.projekt, machbarkeit.* (7) |
| Abweichungen | `qm-abweichung` · Eine Abweichung von der Meldung bis zum Abschluss | qm | `abweichungen` | 6 | 3 | nk.* (5) |
| QM-Freigabe | `qm-freigabe` · Eine Vorlage freigeben | qm | `postfach` | 6 | 2 | bau-postfach.kontrolle, kontrolle.* (5) |
| Audit | `qm-audit` · Ein Audit vorbereiten | qm | `postfach` | 7 | 3 | bau-postfach.akte, akte.* (6) |
| Konten | `adm-konten-rechte` · Konten und Rechte verwalten | master | `stamm` | 2 | 2 | stammdaten.* (2) |
| System-Health | `adm-system-health` · System-Health lesen | master | `diagnose` | 3 | 2 | dg.* (3) |
| Verlauf | `adm-verlauf` · Den Verlauf lesen | master | `verlauf` | 5 | 2 | verlauf.* (5) |

## 7 Ce que ça remplace, et ce qui manque (sans le coder)

**Ce que ça remplace.** La page Tutorial (liste de tous les chapitres du profil) disparaît en phase 2 de K16 ; pour chaque module, ses lignes du tableau ci-dessus REMPLACENT sa part de la page : les mêmes chapitres, atteints depuis l'écran du module, l'état et la reprise dans la feuille locale. Le lecteur, le registre, le monde d'exercice, la progression et le bandeau `TutorialLeiste` restent — c'est le chemin d'ouverture qui change, pas la matière.

**Ce qui manque, nommé sans être codé :**

1. Les transitions du §2 dans `styles.js` (glissement du halo et du voile, voyage du doigt, fondu de la phrase, balayage de lecture, dépliement de la feuille) et les quelques lignes du lecteur pour que les nœuds du voile survivent au changement d'étape — étiquetées, bancs de rendu à l'appui, garde reduced-motion étendue.
2. L'amorce par écran et les cartes dérivées : le lot K16 les livre (phase 1, sous drapeau). Ce lot n'y touche pas.
3. Le signe du premier passage (§4.2) : une classe CSS et la lecture de la clé `angeboten` existante.
4. La section vidéo du concept K16 (§6 de `KONZEPT-TUTORIAL-INTEGRIERT-2026-10-12.md` : emplacement `video` par module, piste screencast, sa question ouverte n°4) est DÉPASSÉE par l'ordre du 12.10 (§0) : pas de vidéo, le champ reste `null` et aucun emplacement ne se montre. À constater par la coordination dans le document de K16 — pas par ce lot, qui ne touche pas ses fichiers.
5. Rien d'autre : aucune dépendance, aucun actif, aucune clé i18n neuve (les textes des 82 chapitres sont déjà traduits et au banc des six langues).
