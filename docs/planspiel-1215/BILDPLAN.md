# Bildplan — die Stadt des Zwillings (Planspiel 1215)

Une seule image : une ville traversée par un chemin de fer. Tout le jumeau y est, au bon endroit, avec la même grammaire partout.
Sources : les 7 inventaires de `inventar/` (code + concept), fusionnés dans `inventar/INVENTAR.md` et `inventar/inventar.json`.

## La grammaire (la même partout)

| Signe | Veut dire |
|---|---|
| lumière dorée qui circule | une heure |
| train | un dossier (Ablauf ou Handlungskette en cours) |
| lumière qui monte vers la tour | un signal |
| éclair bleu | une Störung |
| carte qui vole | une décision envoyée à un profil |
| main dorée | une action que le Zwilling fait lui-même (seulement là où le code le permet) |
| gare qui pulse | le goulot (Engpass) |
| transparence | une valeur estimée (« geschätzt ») |
| pointillé | prévu par le concept, pas encore programmé |
| gris | « nicht gemessen », et la paie (jamais de lien) |
| cadenas | garde-fou, étape irréversible, échéance qu'on ne règle pas |
| petit interrupteur | l'élément est derrière une clé (nom de la clé au clic) |

## Le plan de la ville

1. **Au centre : le Zwilling = des tours jumelles.**
   - La tour « Kompass » (navigateur) et la tour « Netz » (serveur) sont les deux mondes du code.
   - 7 passerelles entre elles = les 7 Anschlüsse. Une passerelle est pleine si elle est programmée, en pointillé sinon (état lu dans le code).
   - 12 fenêtres-lumières = les 12 Fähigkeiten. « Optimieren » est éteinte, en pointillé.
   - En haut, le poste du **Regler** avec 10 fenêtres (ses 10 onglets). Au pied, le tableau du **Leitstand** avec ses 4 tuiles.
   - Une horloge pulse toutes les 15 minutes : le passage du moteur serveur.
2. **Autour des tours : les 7 pavillons des organes, avec tous leurs assistants (184 briques).**
   - **Sinne** : capteurs posés sur les voies.
   - **Vorausschau** : phares en transparence.
   - **Vorschläge** : guichets qui tendent des cartes.
   - **Simulation** : atelier « Probebahnhof ». Les 7 simulateurs encore isolés y sont reliés en pointillé.
   - **Hände** : dépôt des mains dorées.
   - **Gedächtnis** : bibliothèque. Les 7 mémoires non lues y sont en pointillé.
   - **Stimme** : Josan, avec ses cloches.
3. **La grande ligne : la Kette der Stunde, 7 gares.**
   - Les heures circulent en lumières dorées. Les pertes tombent dans un ravin rouge qui se vide dans le bassin de la Lücke.
   - La gare 3 pulse : c'est le goulot.
   - La gare 6 est un coffre gris, cadenassé, sans lien : la paie.
   - La gare 7 est un château d'eau relié au réservoir du LV, en transparence parce qu'il est estimé.
   - Le Soll descend de la tour en câbles dorés jusqu'à chaque quai : le pourcentage, plus un panneau à 6 cases qui dit son rang (Leitung → Startwert).
   - L'Ist porte son horloge de fraîcheur. Le temps mort est un sablier. Le Beobachter allume des lumières fantômes sur les gares 4 à 7.
   - Le 5e maillon s'ouvre en 9 petits quais : les étapes du LN.
4. **Sous la ligne : les 8 Bedingungen.**
   - Ce sont des barrières de passage à niveau sur une voie « 28 Tage », alimentées par 8 lignes venues de leur bâtiment de profil.
   - Les échéances de document (Nachweis, TÜV, Führerschein) ont un cadenas.
5. **Le ciel et les bords :**
   - Les **Störungen** sont un nuage d'où partent des éclairs bleus.
   - La **Vorsteuerung** est un sémaphore avancé qui s'allume avant l'écart.
   - **L'alarme directe** est un trait rouge vers la Geschäftsführung.
6. **Le tableau des départs : les Ausnahmen.**
   - Chacune porte 2 ou 3 billets-options (des lignes du catalogue), et une carte vole vers le profil.
   - Après le choix, la boucle suit l'effet : proposé → en cours → agit ou n'agit pas → fermé.
7. **Les 10 Handlungsketten : des trains-dossiers.**
   - Ils passent les péages, c'est-à-dire les portes existantes de l'app. Un bouton « Ja » à chaque étape.
   - Un cadenas marque une étape irréversible.
8. **Le métro du Josan-Netz :**
   - 17 gares-Funktionen, chacune avec son chef de gare du jour et ses remplaçants en file ;
   - 53 lignes-Abläufe (environ 251 étapes) ;
   - 46 tours de signal, 183 aiguillages (startet / meldet / beendet), 8 starters ;
   - les Aufgaben en caisses ;
   - l'escalade en échelle J+1 → J+5 ;
   - les blocages lisibles à 5 niveaux, avec leurs 4 motifs.
9. **Le quartier des profils :**
   - 15 postes d'aiguillage. Leur taille est leur charge en lignes.
   - Sur le toit, la boucle du profil : Soll, Ist, écart. Un objectif sans mesure est grisé, un objectif sans levier est barré.
   - Sur la façade, les leviers en boutons. La Vertretung part en voie de dérivation.
   - Les Mitarbeiter et les Sakra prennent le tram du terrain. Le Cockpit a son poste.
10. **La gare de triage du Katalog :**
    - 1535 wagons, 11 leviers d'aiguillage (les règles de distribution) ;
    - un cadran d'autonomie à 5 crans sur chaque wagon : « Ja » au niveau 3, main dorée au niveau 4, cadenas sur le Lohn.
11. **Les 9 quartiers des Bereiche, avec les 72 modules (Konzept : 73).** Chaque module porte sa bande Zwilling. Les 67 comportements sont des fenêtres, allumées ou en pointillé.
12. **Le boulevard des phases autour de la ville :**
    - une borne par phase (Netz 28.11 → étapes → concept 13.12 → Q1 à Q6 → corrections du 15.12) ;
    - les 8 étapes du concept ;
    - les points d'audit (pleins, à moitié ou en pointillé) ;
    - les garde-fous aux portes de la ville.
13. **La couche des Schalter** (1019, Konzept : 1017) : ce qui est allumé, et où.

## Les niveaux : zoom à 5 crans (= les 4 vitesses + le détail)

1. **Stadt** — Unternehmen · Monat. La boucle lente est un anneau qui tourne lentement autour de toute la ville.
2. **Viertel / Baustelle** — Projekt · Woche. Une Baustelle et sa Kette, son enveloppe LV.
3. **Gebäude** — Profil / Funktion · Tag. Un bâtiment avec ses quais.
4. **Zugfahrt** — un Ablauf, étape par étape.
5. **Eine Stunde** — une heure dorée et ses 8 feux.

## Le temps, les vues, les scénarios

- **Curseur du temps :** semaine passée · maintenant · 28 jours · rejeu sur 4 semaines (des trains fantômes) · prévision.
- **Vues :** Leitstand · Mein Zwilling · Regler. **Plans :** Die Stunde · Die Organisation · Die Dinge. **Bascule :** Netz / Abhängigkeiten.
- **« Und wenn ? »** pose une ville fantôme sur la vraie, depuis les simulateurs qui existent. Rien n'est recalculé, et pas de « peut-on prendre un Auftrag ».
- **Scénarios animés, minute par minute :**
  - le lundi 05:40 → 05:52 ;
  - le lundi 16:00 → 17:00 ;
  - les 8 propagations ;
  - la cascade d'un Arbeitsunfall (9 Abläufe, 39 étapes).
- **Un clic** allume tout ce qui correspond. Il dit aussi quel écran existant s'ouvre (route et fichier), avec le moteur qui calcule.

## Règles

- Les chiffres viennent de l'Übungswelt (erfunden), calculés par les vrais moteurs.
- Un chiffre absent s'écrit « nicht gemessen », « geschätzt » ou « wird korrigiert (Korrektur n) », jamais un faux 0.
- Aucun nom réel. « Std. », jamais « h ».
- Dans les tuiles : pas de Glied, Totzeit, Lücke, Regelkreis, Engpass, Quelle, Soll, Median ni Beobachter.
- Paie grise sans lien. Clair et sombre, 390 et 1440, aucun débordement.

## Intégration dans l'app (décision REPRISE, 15.12)

- **three.js** : la maquette le charge depuis jsDelivr (r128, version fixe). Dans l'app, ce sera le paquet npm `three`, avec une version épinglée et chargé à la demande par `import()` dans un chunk séparé. **Jamais par CDN en prod.** Le bundle principal ne grossit pas.
- **Vue 2D de secours** (le « Stadtplan ») : la ville vue d'en haut, avec tous les éléments placés par les couches. Elle est cliquable, utilisable au clavier et au toucher, et ouvre le même panneau. Elle s'ouvre seule sans WebGL, sous prefers-reduced-motion et en 390. Un bouton permet de passer en 3D quand c'est possible.
- **La bulle d'explication** s'ouvre au survol, au toucher et au focus clavier.
- **Fluidité** : on vise 60 images/s en 1440. Si la moyenne tombe sous 30 images/s pendant 2 s, les animations s'arrêtent et la scène reste.
- **Le panneau « Öffnet in der App »** (route et composant) et les **chiffres du registre 1215** restent : valeur d'or, ou « wird korrigiert (Korrektur n) ».
