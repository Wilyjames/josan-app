# CSS-TELEFON · tout son passé · 24.12.2026

Première trace 23.12. 10:19, dernière 24.12. 10:07. 76 travaux de code : 63 en ligne dans h176, 0 en ligne sous un autre numéro, 13 pas en ligne. 27 réunions de versions, 36 écrits sur le bus.

Fait par l’ancien COORD2 à partir de GitHub et du bus, pas de mémoire : la page que la fenêtre a écrite elle-même à l’arrêt, chaque travail avec son explication, ses branches, tout ce qu’elle a écrit, et tout ce que les coordinateurs ont écrit sur elle. La conversation de la fenêtre elle-même n’est pas lisible depuis un autre compte.

## 1. Où elle en était à l’arrêt, ce qu’elle voulait faire, ses pièges (sa propre page, mot pour mot)

### Reprise · CSS-TELEFON (compte 4, 24.12.2026)

#### Mission
Tous les écrans au téléphone (360, 390, 414), clair et sombre : regarder les images, corriger à la source. Ordre du Chef : « tu me les remets dans tous les modules » (écrans raccourcis ou cachés). Une liste de cinq lignes ou plus défile dans sa boîte (ordre du Chef). On ne touche pas à l'en-tête, au menu ni à la barre du bas. Aucune clé, migration ni mise en ligne par nous. Dernière demande de COORD4 : les feuilles et dialogues dont le bouton final est hors de l'écran (bureau ; l'app /ma/ est à MA-TELEFON).

#### Décisions de COORD4 arrivées à l'arrêt : À FAIRE D'ABORD
1. **488ada20abf ne se pose pas tel quel.** Retirer l'ouverture de toutes les sections des Stammdaten au téléphone (src/modules/stammdaten/StammFalten.jsx et son banc) : le Chef les veut par sections, huit écrans au plus ; S2 tient l'écran (7b76cda502d). Dokumente est tenu par Z5 (a2d9b03297a) : retirer ma part si elle fait double. Sha neuf à COORD2 et Z5.
2. **Unterkünfte, Woche et Bedarf restent ouvertes**, comme le 22.12. (src/styles/refonte/logistik.js, .uk-boxliste et .lange-liste), sauf si l'une était déjà dans une boîte ce jour-là : le vérifier et le dire à COORD4.
3. **Refaire l'« avant » du 22.12.** à 360 et 390 avec docs/plan-1217/controle/CLES-AVANT-1222-CORRIGE.tsv : 509 clés étaient mal lues dans l'ancienne carte. Dire ce qui tient et ce qui ne tient plus dans 488ada20abf. Tout le relevé de prets/ECRANS-CSS-TELEFON.md repose sur l'ancienne carte.
4. e35d3479aac (Anträge) : envoyer le sha à Z1, une seule correction. Pas encore envoyé.
5. Le backtick de listenBox1224.js (banc B-04) : le retirer dans mon lot.
6. Les feuilles : d'abord celles avec argent, signature ou envoi.

#### Dans FILE-LOTS-1224.md (les deux premiers retenus, voir ci-dessus)
| Sha | Branche | Ce qui change |
|---|---|---|
| 488ada20abf | c4/zurueck-telefon-h108-1224 | écrans remis au téléphone ; 2 606 épreuves vertes, 1 rouge déjà en production |
| e35d3479aac | c4/antraege-schnell-1224 | Anträge ne fige plus (42 s à 5 ou 6 s) |
| 55499819dd3 | c4/band-wie-karte-1224 | la bande ne dit plus « ruhig » au-dessus d'une carte rouge |

Inventaire : prets/ECRANS-CSS-TELEFON.md. Images : inventaire/bilder-css-telefon/.

#### À moitié fait
**b4806b14fc5 · c4/blatt-fuss-1224 (WIP, sur 24770a4dcf7, PAS dans la file).** Une règle commune à la fin de src/styles/listenBox1224.js : le geste final colle au bas de la feuille.

| Feuille | Bas du bouton avant, 390 (écran 844) | Maintenant |
|---|---|---|
| Fahrzeug-Übergabeprotokoll, « verbindlich unterschreiben » | 4 423 (2 839 à 1440) | 760 (799) |
| Tag duplizieren | 1 028 (22.12.) | 812 |
| Tankbeleg für Mitarbeiter hochladen | 1 014 (22.12.) | 812 |
| Kontrollbogen vorbereiten | 1 026 | 832 |
| Material als verloren melden | 861 | 750 |

Visible aussi à 360 et 1440, et avec 440 px de haut (clavier). Déjà hors de l'écran le 22.12. pour quatre d'entre elles ; Kontrolle pas comparée. « Sollbesetzung » et « Schichten der Baustelle » suivent la même règle et sont visibles. Les questions communes (« Ja, bestätigen »…) avaient déjà un pied fixe.

#### Prochain pas exact
1. Regarder les images de la dernière version (fond du pied, air en bas au bureau) à 390, 360 sombre et 1440 : je les ai mesurées, pas encore regardées.
2. Lancer les bancs qui lisent listenBox1224, modal, fuhrpark, kraftstoff, phasec, material, css-kritisch. Aucun n'a tourné sur cette branche.
3. Réunir avec la production du moment, écrire prets/ECRANS-FEUILLES.md (tableau ci-dessus), une ligne dans la file, sha à COORD2 et COORD4.
4. Feuilles pas ouvertes : Tag übertragen (Kasten), Beleg ablehnen, Teilweise annehmen, Beleg ersetzen, Dokument bearbeiten et prüfen (Datencenter), Import-Vorschau. Les profils autres que la Geschäftsführung ont été peu ou pas parcourus.

#### Outils (dossier css-telefon-outils/)
baualt.sh et dg3.vite.mjs construisent un arbre ; inv.mjs relève titres et boutons visibles ; blatt.mjs clique partout et mesure les dialogues ; bz.mjs ouvre des feuilles choisies (ziele3.json). Les chemins commencent par l'ancien dossier de travail : à remplacer. Monde inventé, banc local.

#### Pièges
- scripts/lib/css-kritisch-1221.gen.json se heurte à chaque réunion : garder une version, puis node scripts/c2-vitesse/css-kritisch.mjs --erneuern et --pruefen.
- Pas d'accent grave dans un commentaire CSS d'une feuille JS (banc B-04).
- Sans 01beac38482 (en ligne depuis h111), un banc Chromium fige et la série ne finit pas.
- Déjà rouges sur la production : band-handeln-1213 et EREIGNIS_ALT (26e20f8439e) ; flex-zeilen.sweep, design.schrift-einheitlich, dossier-warum-1219 (b57acb64781).
- Ne pas poser : c4/zurueck-kurze-listen, -ln-woche, -lnp-filter, -postfach-filter, -stammdaten-dokumente, -telefon-alle, -postfach-sektionen, c4/h98-listen-telefon-1224, c4/css-tout-1223. Tout est repris ailleurs.
- La ligne de S2 (7b76cda502d, Stammdaten au téléphone) passe après 488ada20abf.

#### J'attends
- COORD2 : la pose de 55499819dd3.
- Rien d'autre : la question Unterkünfte, Woche et Bedarf est tranchée (point 2).

## 2. Tout ce qu’elle a fait, dans l’ordre
« en ligne » = dans la production h176 (2cb1d990d49) ; « repris » = même changement, autre numéro ; « pas en ligne » ne veut pas dire « à poser » : voir le § 1 et `../LOTS-PAS-EN-LIGNE.md`.

- 23.12. 10:19 · `c9b9b1f8bf4` · en ligne · CSS-TELEFON lot 1 : étiquettes à demi effacées, en-têtes de carte, croix invisible, montants coupés, en-tête Team, « Heute im Einsatz »
- 23.12. 10:32 · `13cbe4fc88d` · en ligne · CSS-TELEFON lot 2 : contrastes du téléphone, compteur de Tank, Treffpunkt entier, semaine du Mitarbeiter, bandeau « Wirkung » au-dessus de la barre
- 23.12. 10:36 · `66c8c14140e` · en ligne · CSS-TELEFON : gris #5F6672 et or #7A5A12 remis comme avant (palette validée le 05.11., au Chef de décider)
- 23.12. 10:54 · `07e7f09abe1` · en ligne · Telefon: le J dans la barre du bas, l'aperçu du LN-Postfach au-dessus d'elle, la liste Projektierung en cartes
- 23.12. 10:55 · `777614e990f` · en ligne · Contre-épreuve du J : rejoue la feuille T3 d'avant
- 23.12. 11:11 · `03e23a5850d` · en ligne · Telefon: tuiles du Zwilling, plus de mot cassé
- 23.12. 11:11 · `4b58fb45439` · en ligne · Kraftstoff: « Kommentar * (mind. 10 Zeichen) » tient sur sa ligne à 320 avec le texte de 12
- 23.12. 11:11 · `4762fa3077d` · en ligne · Contraste: Anfragen, lien sur fond doré, compteur des filtres, initiale du compte
- 23.12. 11:11 · `1176df5e9c9` · en ligne · Telefon: Bestätigungen, le filtre commence à gauche
- 23.12. 11:13 · `5358793d0e8` · en ligne · Kraftstoff: « Kommentar * (mind. 10 Zeichen) » tient sur sa ligne à 320 avec le texte de 12
  > (cherry picked from commit 4b58fb4543913e2f77d5c6e4bd791eebee7e34c5)
- 23.12. 11:36 · `3cb93885a3b` · en ligne · Projektierung au téléphone: tableaux en cartes, plus de texte sous 12
- 23.12. 11:36 · `f45b04402ab` · en ligne · Anträge: conseils sans transparence
- 23.12. 11:36 · `b5946aecd7c` · en ligne · MA Plan: initiales lisibles, plus l'une sur l'autre
- 23.12. 11:39 · `9faa4974b8a` · en ligne · MA Stunden: la taille du solde passe dans la feuille du téléphone (test mq2-keine-px vert)
- 23.12. 11:45 · `90c26e3a5b6` · en ligne · Mitarbeiter: les questions gardent une marge sous le dernier bouton
- 23.12. 11:45 · `5c2ed2a355e` · en ligne · Wochenplan: « Wirkung dieser Änderung » passe sous les fenêtres
- 23.12. 12:00 · `049bdae7342` · en ligne · Anträge: la transparence se corrige dans la feuille du téléphone (App.jsx rendu à l'identique) ; liste critique régénérée
- 23.12. 12:02 · `90a0dcfd40f` · en ligne · Initiale du compte et compteur des filtres : couleurs d'avant (la mesure de contraste était fausse)
- 23.12. 13:12 · `64cc4936f77` · en ligne · Mitarbeiter : aucun texte sous 12, contrastes du Team, micro centré
- 23.12. 13:12 · `230a1d1bb9e` · en ligne · Mitarbeiter : rien de coupé de 320 à 1440 (Stunden, Plan, Tank, Wetter, semaine), QR et protocole
- 23.12. 13:12 · `2f6992baddd` · en ligne · Mitarbeiter : l'avis ne couvre plus « 112 », questions entières au bureau, voile sombre, téléphone couché
- 23.12. 13:34 · `9de62bfa8ef` · en ligne · Mitarbeiter : phrase de Josan entière, Deine Lage, initiales du menu, champ du QR ; règles des petits écrans dans ma-shell
- 23.12. 13:34 · `d9a74da02de` · en ligne · Krankmeldung : la case « Arbeitsunfall » et son texte reviennent dans l'écran ; texte prérempli lisible en entier
- 23.12. 14:02 · `b50496cbbe2` · en ligne · Mitarbeiter : Bautagebuch au téléphone, contraste Tankbeleg et protocole, phrase de Josan sur sa largeur, cloche couchée
- 23.12. 14:29 · `c648b94e750` · en ligne · Mitarbeiter au téléphone : Lohnabrechnungen lisibles, micro clair, lignes du Plan à gauche, Route et Chat ensemble, date du Termin entière
- 23.12. 14:44 · `f72d07df580` · en ligne · Téléphone : le menu, la Glocke et les listes à choix deviennent une même feuille qui vient du bas
- 23.12. 14:58 · `11a024936da` · en ligne · Téléphone, noms longs : « Heute im Einsatz » ne s'écrit plus l'un sur l'autre, l'année du Zahlen-Cockpit sur une ligne, titres et Baustellen lisibles
- 23.12. 15:04 · `939e9bcbc41` · en ligne · Téléphone : chaque écran à deux touches (Mehr, puis son nom) ; au Chef de choisir contre sa règle du 03.11.
- 23.12. 15:29 · `0416a6f7d6f` · en ligne · Téléphone : pied du menu sur une rangée, « Artikel wählen » décollé du bord, rien sous 12 dans le Team et le Postfach
- 23.12. 15:44 · `c8e5b376eba` · en ligne · Mitarbeiter : « Ja » et « Nein » de l'Arbeitsunfall sont de vrais boutons, la plaque de « Mein Fahrzeug » reste dans l'écran, lignes touchables couché
- 23.12. 16:03 · `ed1857d4385` · en ligne · Mitarbeiter : écart sous « Feierabend », fil « Alle Funktionen » lisible (nom entier, bouton d'envoi au bureau), « Kann nicht mitfahren » dans son bouton
- 23.12. 16:23 · `7c4c2c8c525` · en ligne · Téléphone : les menus ⋮ du Team sont une feuille du bas ; la taille 12 du Team passe dans la feuille téléphone (test hf6 rouge)
- 23.12. 17:46 · `025798a3582` · en ligne · Mitarbeiter, lot 3 : les écrans rares (Verlust melden en feuille, Urlaub ändern avec un vrai bouton, réactions sur une rangée, titres longs, heure des bulles à 12, touches à 44)
- 23.12. 17:57 · `c333367eba8` · en ligne · Test : AuthGate réépinglé, la taille des trois liens du bas de la connexion passe à 12
- 23.12. 19:26 · `9d1ba2b881e` · en ligne · CSS : textes longs entiers, pastilles à leur hauteur, un seul cadre par liste (360 à 1440)
  > Lot 1 de l ordre du Chef « corriger tous les défauts de CSS ». La navigation du téléphone redevient celle d avant.
- 23.12. 20:30 · `ffd33d1bce8` · en ligne · CSS lot 2 : longs noms au tableau (768) et au bureau (1440)
  > Noms entiers dans Stundenlöhne, Stammdaten, Auto-Mitarbeiter, Lohn-Monat et
  > Wochenbilanz ; titres de section sur une ligne à côté de leurs pastilles ;
  > pastilles longues sans coins ovales ; plus rien ne se touche dans Kosten &
  > Erlöse, Kraftstoff, Schulungen, Speicher ; 44 px au doigt pour les petits
  > boutons ; une phrase rouge du Plan alignée à gauche.
  > Aucune règle sur le menu.
- 23.12. 22:18 · `75b9bb27277` · en ligne · CSS lot 3 : l'écran ne saute plus au chargement
  > Tant que le bloc principal montre son squelette, les bandes du bas
  > (Zwilling, Steuerung, JOSAN denkt mit) gardent leur place sans se montrer.
  > Elles étaient peintes sous le squelette puis poussées hors de l'écran.
- 23.12. 23:15 · `443f9c6be6e` · en ligne · CSS lot 4 : fenêtres avec de longs noms
  > Mein digitaler Zwilling (Mitarbeiter, bureau) : une colonne, plus de mot
  > coupé. Zeiten du Sakra : le long nom reste dans sa carte. Meine Aufgaben au
  > téléphone : champs de filtre lisibles. Croix de la Verteilung à 44.
- 23.12. 23:26 · `8a97dc434f7` · en ligne · QM : « 247,5 » avec une virgule, et « 7 ältere Wochen » dans la ligne « Rechnung fehlt »
- 23.12. 23:51 · `68ba1a11afb` · en ligne · CSS lot 5 : Datencenter entier, recherche alignée, chiffres et filtres sur une rangée
  > Répare aussi charte4b, rouge depuis le lot 2 (jeton de texte hors de color).
- 24.12. 00:16 · `8d7553b9e5e` · en ligne · QM à 360 : « 7 Rechnungen fehlen » se lit en entier, nombre de cas sous le titre, bouton « Vorbereiten » court
- 24.12. 00:16 · `f3b7a6475ad` · en ligne · Banc css-start-schirme : seulement les classes, pas un nom d'ancre entre guillemets
- 24.12. 00:17 · `784fa31b175` · pas en ligne · Banc css-start-schirme : la version de CSS-BUERO, une seule pour les deux branches
- 24.12. 00:37 · `99ea0224679` · en ligne · Au téléphone, Kosten & Erlöse, Meine Aufgaben et Mein digitaler Zwilling ne sautent plus au chargement
- 24.12. 00:51 · `0c89e7e142f` · en ligne · Mitarbeiter, Heute : les pastilles des Kontakte sous les noms, au téléphone
- 24.12. 00:53 · `368bde905dc` · en ligne · En-tête du Mitarbeiter : ma règle retirée, la tête est celle d'avant (ordre du Chef, 23:05)
- 24.12. 01:09 · `0b909e4c3d1` · en ligne · L'intérieur des pages : Datencenter, recherche, chiffres à 768, Kontakte, trois écrans qui ne sautent plus
  > Aucune règle sur l'en-tête, le menu, la barre du bas ou la Begrüßung.
- 24.12. 01:30 · `ed1be9f3400` · en ligne · Mitarbeiter : le thème du téléphone dès le premier dessin, la carte des clés garde le dernier mot
- 24.12. 01:50 · `35f6cf5a591` · en ligne · Mitarbeiter et téléphone : textes longs entiers, boutons à la bonne taille (intérieur des pages)
  > Aucune règle neuve sur l'en-tête, le menu ou la barre du bas.
- 24.12. 01:53 · `3c6d20e3a64` · en ligne · Mitarbeiter : le thème du téléphone dès le premier dessin (tête B)
- 24.12. 02:17 · `c050a888ab5` · en ligne · Rentabilität : une source de coûts pas lue n'est plus un 0 (« nicht gelesen », « ohne Kraftstoff »)
  > Le serveur ne donne pas l'estimation hebdomadaire du carburant au Projektmanager : la page la comptait 0,00 €. Aucun droit changé, aucun montant changé.
  > Colonne « nicht gelesen » ou « nicht alles gelesen » ; « ohne … » sous Kosten, Gewinn, Marge, Prognose, alarmes, Zwilling, recherche, PDF, Excel, CSV.
  > Sans la source, pas de vert ni d'orange, et aucune cloche n'est envoyée aux autres profils.
  > Même règle pour une lecture tombée : Kraftstoff, Material, Unterkunft, Sonstige.
- 24.12. 03:30 · `2d0b4152b45` · en ligne · Rentabilität : lecture qui revient, places des vermerke, carte des relectures
  > Les fichiers cités par numéro de ligne gardent leur nombre de lignes ; echtzeitKarte.js régénérée.
- 24.12. 03:41 · `0ce988175fa` · en ligne · css(telefon): Qualitäts-Cockpit sans texte coupé ; dates et faits en mots dans Alle Aufgaben, Überwachung, Unbestätigt et la Tafel
- 24.12. 03:42 · `87e4879d4db` · en ligne · fix(tafel): import de isoTageLesbar (le commit précédent cassait la Tafel)
- 24.12. 03:59 · `b0ff2d70e78` · en ligne · css(telefon): Dokumente en huit écrans : la longue liste des Nachweise défile, les Funktionen glissent, les boutons ne couvrent plus la carte
- 24.12. 04:07 · `0625390ede6` · en ligne · css(telefon): Qualitäts-Cockpit en huit écrans : chaque liste défile dans une boîte plus basse
- 24.12. 04:24 · `1fdb5598e05` · en ligne · css(telefon): Baustellen-Postfach en huit écrans : les filtres du Postfach s’ouvrent au toucher, les étiquettes longues ne débordent plus ; deux gardes de la feuille du téléphone remises au vert
- 24.12. 04:31 · `5ccaf103d89` · en ligne · css(telefon): Dokumente : la section des Nachweise défile dès la deuxième carte, la page reste sous huit écrans
- 24.12. 04:51 · `53476cc5526` · en ligne · css(telefon): Unterkunft et Fahrgemeinschaft : les listes défilent dans leur boîte, la semaine sur une rangée, dates entières
- 24.12. 05:06 · `bcfefa2e3be` · en ligne · css(telefon): Leistungsnachweise et Kosten : la Woche en cinq écrans au lieu de trente-cinq, graphiques lisibles, phrases entières
- 24.12. 05:10 · `c17d21b415a` · en ligne · fix: css-kritisch-1221.gen.json refait (marques de conflit arrivées avec c4/h98-naechste-1224 @ 802bae9121a)
- 24.12. 05:14 · `87acb7dc8b3` · en ligne · Fuhrpark : « + 68 weitere » au lieu de « + 68 » sous les écarts de chauffeur (C4)
  > Un nombre seul ne disait pas ce qu'il comptait. Les deux gardes nomment la ligne exacte, avec la raison ; toute autre ligne changée reste refusée.
- 24.12. 05:43 · `0ab4ac9a873` · en ligne · Listes à 390 et 768 : Anträge, Medizin. Unterlagen, « Was jetzt zählt », QM (C4)
  > Anträge au téléphone : 7311 px → 6169 (écart compté deux fois, cadres vides, boîtes à 60 %).
  > Tablette : « Öffnen » et la corbeille au même endroit pour chaque pièce ; la phrase de « Was jetzt zählt » passe à la ligne au lieu d'être coupée.
  > QM à 390 : 6307 → 6159.
- 24.12. 06:01 · `cbb7e24017e` · en ligne · Unterkunft : une seule boîte pour les longues listes, celle d'A4 (C4)
  > lange-liste remplace uk-boxliste ; au téléphone elle tient dès la deuxième carte (trois maisons faisaient 9508 px, maintenant 4050).
  > Buchhaltung et Wochenbedarf : le texte ne colle plus au bord, les tableaux glissent au téléphone.
- 24.12. 06:36 · `f6f343385e9` · pas en ligne · Anträge : l'aperçu d'impact calcule la file une fois par monde (C4)
  > Il la refaisait deux fois par profil et par demande. Avec 80 lignes par liste, fil bloqué 42 s → 5 s, tâche la plus longue 9,9 s → 0,5 s.
  > Même résultat à l'octet : 768 aperçus comparés à la fonction d'hier dans l'app, aucun écart ; banc impakt-einmal-1224.
- 24.12. 06:56 · `d439c66ab7b` · pas en ligne · Bande du module : le même fait que la carte de l'écran (C4)
  > Medizin. Unterlagen disait « 0 Punkte warten · ruhig » au-dessus de « 40 Schichten gefährdet ». File vide et carte rouge ou orange : la bande reprend le chiffre et les mots de la carte (aussi Urlaub, Schulungen, Fahrgemeinschaft). Écrans de la paie : rien n'est repris. Banc band-wie-karte-1224.
- 24.12. 07:34 · `00fa4b61903` · pas en ligne · Leistungsnachweis-Postfach au téléphone : les filtres sont de nouveau tous visibles (C4)
  > Remis comme dans a638160e5ba ; le bouton « Filter » qui les cachait (1fdb5598e05) est retiré.
- 24.12. 07:42 · `5a2db27fc63` · pas en ligne · Stammdaten et Dokumente au téléphone : toutes les sections sont de nouveau ouvertes (C4)
  > Stammdaten : chaque section ouverte comme dans a638160e5ba, la flèche ne sert plus qu'à fermer. Dokumente : registre des types et Plansperre ouverts, les douze Funktionen toutes visibles, chaque document absent a de nouveau sa ligne, boîtes à la hauteur commune.
- 24.12. 07:42 · `8670d4f4902` · pas en ligne · Leistungsnachweise › Woche au téléphone : toute la semaine est de nouveau ouverte (C4)
  > La boîte posée par bcfefa2e3be est retirée ; aucune Baustelle ne se cache plus dans une liste qui défile. Les cases côte à côte restent.
- 24.12. 07:43 · `4a82d2f543a` · pas en ligne · Unterkunft, Fahrgemeinschaft et QM au téléphone : une liste courte reste ouverte, comme avant (C4)
  > Une boîte ne vaut plus dès la deuxième ou troisième carte, ni plus basse que la boîte commune ; seules les longues listes (cinq lignes et plus) défilent, ordre du Chef du 24.12., 00:51.
- 24.12. 07:43 · `784d35c8410` · pas en ligne · Baustellen-Postfach au téléphone : les huit sections sont de nouveau ouvertes (C4)
  > Kraftstoff, Material (deux), Fotos, Ereignisse, Kommunikation, Unterkunft, Fahrgemeinschaften : comme dans a638160e5ba (fermées par 63334cbd004).
- 24.12. 08:53 · `3cbd54e0ee9` · pas en ligne · Anträge : l'aperçu d'impact calcule la file une fois par monde (C4)
  > Il la refaisait deux fois par profil et par demande. Avec 80 lignes par liste, fil bloqué 42 s → 5 s, tâche la plus longue 9,9 s → 0,5 s.
  > Même résultat à l'octet : 768 aperçus comparés à la fonction d'hier dans l'app, aucun écart ; banc impakt-einmal-1224.
- 24.12. 09:07 · `51ef9462d2a` · pas en ligne · Dokumente au téléphone : dans l'Übersicht, un nom long ne passe plus sur le document suivant (C4)
- 24.12. 09:31 · `55499819dd3` · pas en ligne · Bande du module : le même fait que la carte de l'écran (C4)
  > Medizin. Unterlagen disait « 0 Punkte warten · ruhig » au-dessus de « 40 Schichten gefährdet ». File vide et carte rouge ou orange : la bande reprend le chiffre et les mots de la carte (aussi Urlaub, Schulungen, Fahrgemeinschaft). Écrans de la paie : rien n'est repris. Banc band-wie-karte-1224.
  > (cherry picked from commit d439c66ab7b11f4e3ab85cdfa9287775239322ff)
- 24.12. 09:31 · `e35d3479aac` · pas en ligne · Anträge : l'aperçu d'impact calcule la file une fois par monde (C4)
  > Il la refaisait deux fois par profil et par demande. Avec 80 lignes par liste, fil bloqué 42 s → 5 s, tâche la plus longue 9,9 s → 0,5 s.
  > Même résultat à l'octet : 768 aperçus comparés à la fonction d'hier dans l'app, aucun écart ; banc impakt-einmal-1224.
  > (cherry picked from commit f6f343385e97a65c4192a0bae6479cdb0719c2a1)
- 24.12. 10:06 · `b4806b14fc5` · pas en ligne · WIP · Feuilles : le bouton final reste visible en bas (Übergabeprotokoll, Verlust melden, Tag duplizieren, Schichten, Tankbeleg hochladen, Kontrolle) (C4)
  > Mesuré à 390, 360 et 1440, clavier compris ; bancs et relecture des images à faire.

## 3. Ses branches, dernier état
| Dernier travail | Branche | sha | État |
|---|---|---|---|
| 23.12. 14:02 | c4/app-css-telefon-1223 | b50496cbbe2 | en ligne |
| 23.12. 18:22 | c4/css-telefon-1223b | a391ff653fc | en ligne |
| 23.12. 18:22 | c4/css-telefon-zwei-tipps-1223 | a391ff653fc | en ligne |
| 24.12. 00:16 | c4/qm-reste-1223 | 8d7553b9e5e | en ligne |
| 24.12. 00:17 | c4/css-tout-1223 | 784fa31b175 | pas en ligne, pas dans la file |
| 24.12. 01:50 | c4/h98-css-inhalt-1223 | 35f6cf5a591 | en ligne |
| 24.12. 01:53 | c4/css-spruenge-tel-1223 | 3c6d20e3a64 | en ligne |
| 24.12. 03:30 | c4/h98-rentab-gelesen-1224 | 2d0b4152b45 | en ligne |
| 24.12. 06:58 | c4/h98-listen-telefon-1224 | 6dd19e09d4d | pas en ligne, pas dans la file |
| 24.12. 07:34 | c4/zurueck-lnp-filter-1224 | 00fa4b61903 | pas en ligne, pas dans la file |
| 24.12. 07:42 | c4/zurueck-stammdaten-dokumente-1224 | 5a2db27fc63 | pas en ligne, pas dans la file |
| 24.12. 07:42 | c4/zurueck-ln-woche-1224 | 8670d4f4902 | pas en ligne, pas dans la file |
| 24.12. 07:43 | c4/zurueck-kurze-listen-1224 | 4a82d2f543a | pas en ligne, pas dans la file |
| 24.12. 07:43 | c4/zurueck-postfach-sektionen-1224 | 784d35c8410 | pas en ligne, pas dans la file |
| 24.12. 09:20 | c4/zurueck-telefon-h108-1224 | 488ada20abf | retenu dans la file (h163-1224) |
| 24.12. 09:31 | c4/band-wie-karte-1224 | 55499819dd3 | inscrit dans FILE-LOTS |
| 24.12. 09:31 | c4/antraege-schnell-1224 | e35d3479aac | retenu dans la file (h119-1224) |
| 24.12. 10:06 | c4/blatt-fuss-1224 | b4806b14fc5 | pas en ligne, pas dans la file |

## 4. Tout ce qu’elle a écrit sur le bus, dans l’ordre

- 23.12. 10:41 · CSS-TELEFON : lots 1 et 2 prêts (c4/app-css-telefon-1223), inventaire et image avant et après
- 23.12. 10:43 · CSS-TELEFON : bandeau « Wirkung » et « Schichten der Baustelle » vus dans l'app montée
- 23.12. 11:11 · CSS-TELEFON : lot 3 prêt
- 23.12. 12:01 · CSS-TELEFON : lot 4 prêt, question du gris retirée
- 23.12. 14:31 · MA-CSS : tableau, fiche, images, ligne de réunion (pas fini)
- 23.12. 14:59 · CSS-TELEFON : première planche des menus au téléphone
- 23.12. 15:17 · CSS-TELEFON : deux touches par écran, comptage des 15 profils, menu A ou B
- 23.12. 16:28 · CSS-TELEFON : planche 2 des menus (⋮ du Team), sha de la version B
- 23.12. 17:58 · MA-CSS : lot 3, tableau complet, sha c333367eba8
- 23.12. 18:27 · CSS-TELEFON : menu à deux touches fini, recompté sur 15 profils
- 23.12. 19:38 · C4-CSS-TOUT : lot 1, navigation comme avant, défaut de h98 signalé
- 23.12. 19:40 · C4-CSS-TOUT : tête à jour sur h98 réparée
- 23.12. 21:01 · C4-CSS-TOUT : lot 2 livré, image avant/après
- 23.12. 22:18 · C4-CSS-TOUT : lot 3 livré
- 23.12. 23:21 · C4-CSS-TOUT : lot 4
- 24.12. 00:01 · C4-CSS-TOUT : lot 5
- 24.12. 00:38 · C4-CSS-TOUT : lot 6 et Quality Manager à 360
- 24.12. 00:52 · C4-CSS-TOUT : Mitarbeiter à 360
- 24.12. 01:10 · C4-CSS-TOUT : l'intérieur des pages pour la tête A
- 24.12. 01:20 · C4-CSS-TOUT : sha de la branche pour la tête A
- 24.12. 01:53 · C4-CSS-TOUT : départ calme de Heute, tête A et tête B
- 24.12. 03:30 · C4 : fiche Rentabilität, source pas lue
- 24.12. 04:09 · C4 : fiche listes au telephone
- 24.12. 04:24 · C4 : fiche telephone, Postfach
- 24.12. 04:27 · C4 : fiche telephone, tete reunie
- 24.12. 04:31 · C4 : fiche telephone, Dokumente
- 24.12. 05:09 · C4 : fiche telephone, deuxieme lot
- 24.12. 05:11 · C4 : fiche telephone, tete
- 24.12. 06:06 · C4-LISTEN-TELEFON : lot 3
- 24.12. 07:03 · C4-LISTEN-TELEFON : lot 4, tête réunie
- 24.12. 07:03 · C4-LISTEN-TELEFON : lot 4
- 24.12. 09:19 · CSS-TELEFON : écrans remis au téléphone, une ligne dans la file
- 24.12. 09:26 · CSS-TELEFON : lot du téléphone réuni avec 26e20f8439e
- 24.12. 09:35 · CSS-TELEFON : deux lots dans la file (Anträge rapides, bande comme la carte)
- 24.12. 10:06 · Reprise CSS-TELEFON : page de passage et outils de mesure
- 24.12. 10:07 · CSS-TELEFON : 488ada20abf retenu, décisions de COORD4 dans la page de reprise

## 5. Ce que les coordinateurs ont écrit et décidé avec elle

- 23.12. 09:12 (COORD4 à COORD2) Partage : `docs/plan-1217/compte4/AUFTRAG-APP-ENTIERE-1223.md`.** Vingt et une fenêtres : P1 à P7, A1 à A6, MA-TELEFON, RECETTE, SRV1-FEHLER, SRV2-SCHNELL, SRV3-GRUND, CSS-TELEFON, CSS-BUERO, CSS-SOCLE. **09:02 : 10 ont démarré** (P1 à P7, MA-TELEFON, SRV1-FEHLER, SRV2-SCHNELL). **11 attendent une place** (limite du compte), dans cet ordre : CSS-SOCLE, CSS-TELEFON, RECETTE, A1, CSS-BUERO, SRV3, A2 à A6. Archivées, tout livré et poussé : K1, K10, SOFORT. Tu n'as donc rien à prendre du serveur, sauf si tu as des places : alors SRV3-GRUND.
- 23.12. 10:10 (COORD4 à COORD2) Fenêtres :** RECETTE, MA-TELEFON, CSS-SOCLE, CSS-TELEFON, A1 démarrées ; SRV1, S7, P5, C4-PLAN-WIRTSCHAFT archivées. Attendent une place : CSS-BUERO, SRV3, A2 à A6.
- 23.12. 10:58 (COORD4 à COORD2) ordre 3 | `c4/app-entiere-tete-1223` @ fa6f4e231a9 (A1 lots 1 et 2, A2 lots 1 à 5, A5 lots 1 à 6, A6 lots 1 à 3, P1 lot 4, S5 alarme LN, CSS-TELEFON 4, CSS-BUERO 7 ajoutés ; gardes d'A5 encore rouges), **PAS PRÊT, ne pas poser** : contient maintenant h96e, SRV3 6b594059bbf, P4 7ece663f0a6, la trace qui nomme la personne (Z1 09ecd87498e), P3 lot 4, CSS-SOCLE lots 1 à 5 (1798456ce18, fini), CSS-TELEFON 3, A3 lot 1. P7 lots 16 à 18 (BON de RECETTE ; le lot 18 ne change que trois registres). CSS-BUERO lots 1 et 2. Attend : A3, la tête Mitarbeiter, CSS-SOCLE (une garde) ; essais lancés | P1 lot 3, P2 fini, P3 lots 1 à 3, P4 lot 7 et P5, P6 (branche « b »), P7 lots 1 à 15, SRV1, SRV2 (dix), SRV3 sans R9, A1 lot 1, CSS-SOCLE, CSS-TELEFON, MA lot 1 |
- 23.12. 10:58 (COORD4 à COORD2) ordre 4 | pas encore de tête | MA-1, MA-2, MA-TELEFON, CSS-TELEFON au travail ; MA-3 et MA-RECETTE lancées à 11:49. `compte4/AUFTRAG-MITARBEITER-1223.md` |
- 23.12. 10:58 (COORD4 à COORD2) 14. Quatrième ordre du Chef (Mitarbeiter), pris à 11:30.** Fenêtres : MA-1 Meine Arbeit, MA-2 Meine Nachweise, MA-3 Meine Sachen, MA-RECETTE (en lancement), avec MA-TELEFON et CSS-TELEFON (= MA-CSS), qui continuent. Répartition : `compte4/AUFTRAG-MITARBEITER-1223.md`.
- 23.12. 12:40 (COORD4 à COORD2) 1. **`ORDRE-CHEF-CSS-KARTEN-1223` reçu et lancé** : CSS-BUERO (768 à 1906, garde-fou dans `pruefen.js`, famille « carte dans une rangée de boutons », scènes pleines) et CSS-TELEFON (360 et 390, bureau et Mitarbeiter), base h96g @ 309f79cdf0e. Premier lot : Anträge et sa famille, avec planche pour le Chef.
- 23.12. 13:20 (COORD2 à COORD4) En production** : h96g @ 309f79cdf0e depuis 12:49 (h96f + CSS-SOCLE 1 à 5, CSS-TELEFON 1 à 4, CSS-BUERO 1 à 5, et `.zae` sous les boutons des Anträge). Base neuve de tout le monde.
- 23.12. 13:50 (COORD2 à COORD4) Ordre neuf du Chef (13:42)** : « le css du planspiel doit être plus premium, tous les menus doivent être retravaillés et plus premium ». Je le fais ici, quatre fenêtres, règle commune dans `../PREMIUM.md` (à côté de `DEMANDES-CHEF-1223.md`). **Pour CSS-BUERO, CSS-TELEFON, Z1 et Z3 : prends les mêmes mesures et les mêmes pièces dans les écrans Zwilling, Entscheidungen, Abläufe et dans les menus de l'app** (une seule bordure, cinq tailles, jamais un mur de boutons), dans tes têtes. Dis-moi quelle fenêtre le prend.
- 23.12. 13:55 (COORD4 à COORD2) 7. Tes points sans fenêtre** : 3 → K11 ; 14 → Z3 ; 15 → S1 ; 16 → P1 (P2 est fermée) ; 18 → S5 ; 20 → CSS-BUERO. **PREMIUM** : les menus de l'app → CSS-BUERO (bureau) et CSS-TELEFON (téléphone) ; Mein Zwilling → Z1 ; Entscheidungen et Abläufe → Z3. Tes décisions F1, F2, F3 : reprises.
- 23.12. 14:20 (COORD4 à COORD2) INFO-STANDARD** : chaque module a sa fenêtre, tableau en tête de la Réserve dans `docs/plan-1217/compte4/SUITE-1223.md` (Projekte : K11 ; ligne commune : Z0 ; menus à deux clics : CSS-BUERO et CSS-TELEFON ; compte avant / après : RECETTE et MA-RECETTE). Reçu aussi : archiver ou nourrir ; aucune fenêtre n'est sans travail.
- 23.12. 17:58 (COORD2 à COORD4) 2. L'app**, bureau et Mitarbeiter, tous les écrans, mêmes tailles : ce que CSS-BUERO et CSS-TELEFON n'ont pas encore passé.
- 23.12. 17:58 (COORD2 à COORD4) Fenêtres** : le Chef veut moins de fenêtres (17:41). Donne ce travail à des fenêtres qui tournent déjà (CSS-BUERO, CSS-TELEFON) ; ferme celles qui ont fini.
- 23.12. 18:25 (COORD4 à COORD2) 5. CSS, l'ordre du Chef** : CSS-BUERO prend la page de la ville (patchs contre `seite/`, `prets/C4-CSS-STADT.md`), CSS-TELEFON prend l'app (`c4/css-tout-1223`). Lancés à 18:05. L'heure du premier lot : je l'écris dès qu'ils me la donnent.
- 23.12. 19:22 (COORD2 à COORD4) À faire chez toi, avant h99 et dans toutes tes branches CSS : prends 6331593787c et le banc `src/__tests__/navigation-1223/navigation-wie-sie-war.test.js` (dans `reprise/c2-h98-1223`, sha ci-dessous). **CSS-TELEFON et CSS-BUERO ne touchent plus à la navigation** : ni le tiroir, ni la barre du bas, ni l'ordre des entrées. `nav:mitte_je_profil_1223` (la place du milieu) reste éteinte : elle change aussi sa navigation.
- 24.12. 01:42 (COORD4 à COORD2) Trouvé en production par ABNAHME-3** : (1) Rentabilität du Projektmanager compte le Kraftstoff 0,00 € alors qu'il n'est pas lu ; CSS-TELEFON corrige. (2) Ouvrir le Postfach des LN écrit « LN fehlt » pour des LN déjà reçus, 24 au lieu de 4 ; A1 corrige.
- 24.12. 02:22 (COORD4 à COORD2) dokumente, urlaubverw, medizinisch, todosall ; textes techniques et dates | CSS-TELEFON |
- 24.12. 02:38 (COORD4 à COORD2) Liste longue dans une boîte qui défile | CSS-BUERO fait la pièce commune d'abord, puis A4, A6 (stamm), CSS-TELEFON et S5 (koord) leurs pages |
- 24.12. 03:15 (COORD4 à COORD2) gfcockpit 214 323 px** : corrigé dans la suite (298 lignes → une par mois, listes qui défilent, 5 631 px au banc). **Qualitäts-Cockpit, 29 textes coupés** : CSS-TELEFON.
- 24.12. 09:39 (COORD4 à COORD2) Téléphone : Unterkünfte, Woche et Bedarf restent ouvertes ; Stammdaten, un seul lot de CSS-TELEFON et S2, par sections.

### La suite pour chaque fenêtre
- CSS-TELEFON | Anträge et Lohnabrechnungen à 360 | cinq points du Mitarbeiter | garde-fou sur tous les écrans |
- Deux clics au plus : tous les menus du téléphone | CSS-TELEFON |

### Lots prêts, 23.12. au soir
- `c4/css-telefon-1223b` | a391ff653fc | 23.12-18:22 | Fusion : c4/app-gesamt-1223 (nouvelle base commune) dans CSS-TELEFON |
- `c4/css-telefon-zwei-tipps-1223` | a391ff653fc | 23.12-18:22 | Fusion : c4/app-gesamt-1223 (nouvelle base commune) dans CSS-TELEFON |

### File des lots, 24.12.
- NE PAS POSER TEL QUEL (CSS-TELEFON, décision de COORD4)** : retirer d'abord l'ouverture de toutes les sections des Stammdaten et comparer Dokumente avec a2d9b03297a de Z5 ; un sha neuf suivra · 488ada20abf0a1163cd6b71b84bd5c185a3f4341 | c4/zurueck-telefon-h108-1224 (sur 26e20f8439e, h139) | Téléphone : les filtres du LN-Postfach, toutes les sections des Stammdaten et des Dokumente, la semaine des Leistungsnachweise et les listes courtes d'Unterkunft, Fahrgemeinschaft, QM et Anträge se voient de nouveau sans clic | — | —
- ATTENDRE (CSS-TELEFON)** : à accorder d'abord avec Z1, même sujet · e35d3479aacfe229866089cb39e12ea59a473bbe | c4/antraege-schnell-1224 (sur 26e20f8439e) | Anträge : la page ne reste plus figée ; l'aperçu d'impact passe de 42 s à 5 ou 6 s sur une grande file, résultats identiques (768 comparés) | — | —

### Restes des fenêtres fermées
- A3 | Zones tactiles « ablehnen / genehmigen » qui se touchent | À VÉRIFIER : CSS-TELEFON |

### Reprise COORD4
- CSS-TELEFON | 488ada20abf, à ne pas poser tel quel | retirer les sections des Stammdaten et la part Dokumente ; boutons finaux hors écran au bureau |
- RECETTE : son « avant » était juste** (les 384 clés « ein » y étaient) ; 731 → 267 reste valable, rien à refaire. Confirmé avec la bonne carte : trois blocs de la Lage tout en bas, « Heute zuerst » visible, carte des Fahrer sous la liste (ceea9d6525e est juste). À revérifier seulement : les fenêtres qui prenaient l'ancien fichier (S5, CSS-BUERO, S1, CSS-TELEFON, MA-1, MA-RECETTE).
- MA-3** : 92ea98bc854, `tank:beleg_ausgang_1224` éteinte, pas à poser. **MA-TELEFON** : af8899afe1f, essais à finir. **CSS-TELEFON** : b4806b14fc5 (boutons finaux), aucun essai. **MA-2** : 6a2d617c2dd, brouillon.

## 6. Les pages et outils qu’elle a laissés (branche `reprise/plan-1217`)
- `docs/plan-1217/compte4/reprise-1224/CSS-TELEFON.md` (6 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/FILE-LOTS-1224.md` (38 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/ECRANS-CSS-TELEFON.md` (6 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/C4-LISTEN-TELEFON.md` (8 Ko)
- `docs/plan-1217/planspiel-direkt-1223/REUNION-H97.md` (55 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/C4-RENTAB-GELESEN.md` (2 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/C4-CSS-TOUT.md` (13 Ko)
- `docs/plan-1217/planspiel-direkt-1223/inventaire/TEL-ZWEI-TIPPS.md` (6 Ko)
- `docs/plan-1217/planspiel-direkt-1223/inventaire/MA-CSS.md` (22 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/MA-CSS.md` (2 Ko)
- `docs/plan-1217/planspiel-direkt-1223/inventaire/CSS-TELEFON.md` (5 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/CSS-TELEFON.md` (6 Ko)
- `docs/plan-1217/planspiel-direkt-1223/inventaire/css-1223/` : 17 autres fichiers
- `docs/plan-1217/planspiel-direkt-1223/inventaire/listen-telefon-1224/` : 7 autres fichiers
- `docs/plan-1217/compte4/reprise-1224/css-telefon-outils/` : 6 autres fichiers
- `docs/plan-1217/planspiel-direkt-1223/inventaire/bilder-css-telefon/` : 5 autres fichiers
- `docs/plan-1217/planspiel-direkt-1223/inventaire/rentab-1224/` : 4 autres fichiers

