# CSS-BUERO · tout son passé · 24.12.2026

Première trace 23.12. 11:15, dernière 24.12. 10:06. 53 travaux de code : 46 en ligne dans h176, 0 en ligne sous un autre numéro, 7 pas en ligne. 19 réunions de versions, 36 écrits sur le bus.

Fait par l’ancien COORD2 à partir de GitHub et du bus, pas de mémoire : la page que la fenêtre a écrite elle-même à l’arrêt, chaque travail avec son explication, ses branches, tout ce qu’elle a écrit, et tout ce que les coordinateurs ont écrit sur elle. La conversation de la fenêtre elle-même n’est pas lisible depuis un autre compte.

## 1. Où elle en était à l’arrêt, ce qu’elle voulait faire, ses pièges (sa propre page, mot pour mot)

### Reprise — CSS-BUERO (compte 4), 24.12.2026

**Mission** : tous les écrans du bureau (768, 1024, 1440, 1906), clair et sombre. Ordre du Chef du 24.12. : remettre dans tous les modules ce qui a été plié, descendu ou enfermé dans une boîte à défiler. L'en-tête, le menu et la barre du bas ne changent pas. Au téléphone, les longues listes gardent leur boîte.

#### La branche à reprendre
**`c4/bureau-tete-c-1224` @ 155e0d809b7bdf49807f0eb1658553630ca9341a**, sur `coord2/buero-c-1224` @ c597a0bc2b8.
Contient : mes écrans remis (953a83997fc, 27031d035f8), Z2 (219cc10cf6a, 3121e648d96, e0b382da779), Prüfassistent d'A5 (9345b491965), Leitwerk de Z1 (af59a75ea23), Lage de S5 (2b33a491eca), Fahrten (11a2a822e80). Aucune migration, aucune clé.
`c4/bureau-tete-1224` est l'étape d'avant (sur h129) : remplacée.

#### Fini
- Au bureau, les listes que `listenBox1224.js` enfermait sont entières. « Zurücksetzen » et « Nachfassen » passent avant l'information.
- K11, feuille plus rapide : `c4/k11-css-mitte-prod-1224` @ 83d08122181, dans FILE-LOTS, 0 différence de style sur 32 états. Pas dans la tête.
- Le saut de la Lage à 178 000 px : « Fristketten », toutes les Fristen ouvertes depuis h123.

Hauteurs en grand volume inventé, 22.12. → étape du sha ci-dessus :

| | 1440 | 360 |
|---|---|---|
| Finanzen | 12 401 → 12 545 | 18 641 → 3 354 |
| Rentabilität | 4 386 → 4 762 | 12 325 → 6 406 |
| Lohn-Monat | 2 288 → 2 362 | 4 251 → 3 049 |
| Lohn (automatisch) | 3 807 → 4 298 | 10 849 → 6 262 |
| Kosten | 1 971 → 2 004 | 3 635 → 3 379 |
| WhatsApp | 2 100 → 2 130 | 3 539 → 3 828 |
| Kosten-Zuordnung | 3 625 → 3 775 | 488 403 → 4 193 |
| Lage | 39 458 → 31 774 | 66 980 → 32 688 |

Zwilling-Steuerung : mesurée par Z2, pas par moi (7 217 → 8 565 à 360, 3 902 → 5 005 à 1440).

#### À moitié fait
- **155e0d809b7 n'a pas encore passé les essais.** L'étape d'avant (54fcf3e17c8) : 16 692 verts, 5 rouges.
  - `css-has-eben` et `css-seitenweit` : trois règles trop larges (`kommRahmen.css`, deux dans `lohnAutoZiele.css`), récrites dans 155e0d809b7. À rejouer ; l'égalité des styles n'est pas encore mesurée.
  - `lernen-1219`, deux essais : un fichier `.tmp` d'un autre banc avait disparu pendant la lecture. Sans doute le hasard de l'ordre ; pas rejoués seuls.
  - `ma-optionen-1219` : rouge aussi sur la base.
- « Fahrten je Fahrzeug » fait 35 080 px à 360 avec 150 véhicules : 11a2a822e80 a enlevé la boîte aussi au téléphone, c'est écrit dans ce lot (Z3).
- Pas faits : 768, 1024 et 1906 après ces changements, les autres profils que chefin sur la tête, le sombre, les lignes « parties » du relevé.

#### Prochain pas exact
1. Sur 155e0d809b7, jouer `src/styles src/__tests__/c2-tempo-1223 src/__tests__/css-seitenweit-1223 src/__tests__/c2-vitesse-1221 src/__tests__/c2-parcours-1222 src/modules/{statistik,audit,lohn,smart,ketten,v2,fuhrpark,dispoteam,kraftstoff}`.
2. Regarder Team et Lohn (automatisch) à 1440 : les trois règles récrites.
3. Mettre la ligne dans `prets/FILE-LOTS-1224.md` (elle n'y est pas), à la place de 4fe5c742190 et de 953a83997fc, puis le sha à COORD2, COORD4 et RECETTE.

#### Pièges
- Deux listes gardent leur boîte au bureau. Le Kompass du Zahlen-Cockpit : tranché par COORD4 jusqu'au groupement par Z0. Les Fristketten de la Lage : mon choix, pas tranché ; entière, la liste fait 146 000 px.
- La Kette du Zahlen-Cockpit reste sur sa ligne : choix de COORD2.
- `zielEcht.jsx` : version de Z1, tranché par COORD4.
- Après chaque changement de feuille : `node scripts/c2-vitesse/css-kritisch.mjs --erneuern`. En conflit sur ce fichier `.gen.json` : prendre un côté, puis régénérer.
- `src/legacy/App.jsx` garde son nombre de lignes ; chaque ligne changée se nomme dans `c2-parcours-1222/_komplemente.js`.
- `css:info_unten_1223` est éteinte en production par ordre du Chef.
- Pas d'animation liée au défilement (`animation-timeline`) : elle bloquait un banc Chromium.

#### J'attends
- S5 et Z0 : le Zahlen-Cockpit. COORD2 : la pose.

#### Arrivé après l'arrêt, PAS FAIT (à faire avant les essais)
1. **Z2 : joindre 2caac60674431506c688d926dc5a2acc8e349467** (`c4/z2-finanzen-karte-1224`). La tête contient e0b382da779, qui descend la carte Zwilling de Finanzen ; COORD4 a tranché : elle reste EN HAUT, comme le 22.12. Sans ce commit, la tête va contre cette décision.
2. **COORD4 : les clés « avant » du 22.12. étaient mal lues** (509 clés ; « autre » pris pour éteint, 384 valent « ein »). Toutes mes hauteurs et comparaisons « 22.12. » de cette page viennent de l'ancienne liste : elles sont à refaire avec `docs/plan-1217/controle/CLES-AVANT-1222-CORRIGE.tsv`. Ensuite, corriger `listenBox1224.js` si une liste avait déjà sa boîte au bureau le 22.12.

## 2. Tout ce qu’elle a fait, dans l’ordre
« en ligne » = dans la production h176 (2cb1d990d49) ; « repris » = même changement, autre numéro ; « pas en ligne » ne veut pas dire « à poser » : voir le § 1 et `../LOTS-PAS-EN-LIGNE.md`.

- 23.12. 11:15 · `ae1f0fa9d84` · en ligne · CSS-BUERO lot 1, 768 à 1906 : les noms du Wochenplan se lisent en entier ; « Bearbeiten » (Stammdaten), « Zur Schicht » et la liste des dossiers (Projektierung) ne sont plus coupés ; « Entscheidungen » tient dans sa tuile ; les gestes du Fuhrpark sur une ligne ; cartes et étiquettes décollées
- 23.12. 11:24 · `e8082671003` · en ligne · CSS-BUERO lot 2 : Anträge (« Genehmigen » géant, aperçu écrit à la verticale), Präsenz-Kontrolle alignée et lisible à 768, Lage jusqu'au bord, Koordination et Aufgaben décollées ; lot 1 remis dans les gardes
- 23.12. 11:26 · `77d5d5af2f2` · en ligne · CSS-BUERO lot 2 : mon bloc Koordination passe à la fin de la feuille, les lignes citées par la garde des notes rouges ne bougent plus
- 23.12. 11:42 · `ae5fc184d26` · en ligne · CSS-BUERO lot 3 : Tagesübersicht (icônes au milieu, « ablehnen » sur la ligne), Kosten-Zuordnung et Kostenmodell (valeurs entières, libellés alignés), Wirtschaft, Audit-Mappe à 1024, Verlauf, Mein Konto, Übergabe-Protokolle
- 23.12. 11:52 · `78affcc1cf4` · en ligne · CSS-BUERO lot 4 : Datencenter (les gestes d'un document ne sont plus coupés), Krankmeldung ohne AU sur une ligne, Dokumentation, Dokumente, Abweichungen, Kosten & Erlöse, Fahrgemeinschaft
- 23.12. 11:58 · `52cb2405167` · en ligne · CSS-BUERO lot 5 : « nur offene », dates et libellés alignés, année du Zahlen-Cockpit, Rentabilität, Überwachung, Notation ; la carte du Zwilling décollée partout où elle collait
- 23.12. 12:06 · `9956e554fff` · en ligne · CSS-BUERO lot 1, suite : le nom du Büro-Personal coupe comme partout (break-word, plus « anywhere »), la garde v10 est verte
- 23.12. 12:17 · `924707e35c9` · en ligne · CSS-BUERO lot 6, tablette : « Zuordnen » tient dans le tableau d'Auto ↔ Mitarbeiter, le nom du matériel se lit et « × » reste visible, « Marge » garde son retrait
- 23.12. 12:24 · `75500ebe531` · en ligne · CSS-BUERO lot 7 : l'éditeur d'une Baustelle tient dans l'écran (il prenait la largeur de son contenu, 1695 à 768), le nom de l'équipe se lit en entier, plus de double cadre ni de puce recouverte
- 23.12. 12:46 · `b677bcb6d3a` · en ligne · CSS-BUERO lot 8 : « Tag » lisible en sombre (Kraftstoff), icône visible sur « Postfach öffnen », date du TÜV sur sa ligne, filtre d'Alle Aufgaben aligné
- 23.12. 13:05 · `d305777da61` · en ligne · CSS-BUERO lot 9 : « Stunden ohne Person » ne passe plus sous la barre du haut, Ziele : chaque case reste avec son nom, Abweichungen : un seul cadre par liste de choix
- 23.12. 13:13 · `b31e0af322d` · en ligne · CSS-BUERO lot 9, suite : Abweichungen, la liste de choix garde le cadre net du champ, celui du bouton intérieur part
- 23.12. 13:24 · `9414b0ceeb0` · en ligne · CSS-BUERO lot 10 : Urlaub « bearbeiten » lisible et « Speichern » visible, Kürzel entier dans Stammdaten, « Zurück » sur une ligne
- 23.12. 13:32 · `9103a12b2cd` · en ligne · CSS-BUERO lot 10, suite : le message d'erreur d'un nombre garde son cadre rouge
- 23.12. 13:43 · `fc4713ef7f3` · en ligne · CSS-BUERO lot 11, tablette : un en-tête replié garde son retrait, le montant et son € restent ensemble
- 23.12. 13:59 · `2df715084b1` · en ligne · CSS-BUERO : garde-fou des boutons et des noms écrasés dans la mesure (cinq contrôles, contre-épreuve verte)
- 23.12. 14:03 · `5f5f583caca` · en ligne · CSS-BUERO : la mesure joue la scène pleine (--voll), garde-fou prouvé sur la version de la capture du Chef
- 23.12. 14:13 · `7969199e1d5` · en ligne · CSS-BUERO : le rond « J » de Josan ne couvre plus aucun bouton au bureau, il se range dans la marge
- 23.12. 15:13 · `f1424017f09` · en ligne · CSS-BUERO lot 13 : les menus du bureau, un seul style (>= 768)
- 23.12. 15:29 · `f892328c37e` · en ligne · CSS-BUERO : base h96l reunie proprement (banc), barre de defilement fine dans les listes
- 23.12. 15:49 · `785219cf931` · en ligne · CSS-BUERO lot 14 : la page ne saute plus au chargement, le Wochenplan commence plus haut (>= 768 / 1024)
- 23.12. 16:07 · `88a833b9cb2` · en ligne · CSS-BUERO lot 14 : la page ne saute plus au chargement, le Wochenplan commence plus haut
- 23.12. 16:18 · `34dded1ba53` · en ligne · CSS-BUERO lot 14 : GF-Cockpit, le deuxieme squelette garde aussi sa place
- 23.12. 16:52 · `684a50af6a0` · en ligne · CSS-BUERO lot 15 : fenetres ouvertes a 1906, clair et sombre ; onglets de Mein Konto lisibles
- 23.12. 16:59 · `680fbca72f0` · en ligne · CSS-BUERO lot 15 : le voile des fenetres du Zwilling dans la feuille des menus
- 23.12. 17:18 · `f23b46e9ae0` · en ligne · CSS-BUERO : outil « deux clics au plus » pour chaque profil
- 23.12. 17:36 · `e4be6ad43d6` · en ligne · CSS-BUERO lot 16 : bas de page pose avant de paraitre, « Dringend » lisible en sombre
- 23.12. 19:08 · `b2e7b920999` · en ligne · CSS-BUERO lot 17 : fenêtres alignées, « Erlauben » doré en sombre, initiales du menu, bandeaux du Wochenplan plus minces, gestes des Anträge à 12 l'un de l'autre
- 23.12. 23:29 · `f953f0a5e67` · en ligne · Rouges 3/6 : quatre bancs dépassés remis à jour (feuille critique, liste des textes, keine Quelle, Autopilot)
  > - css-start-schirme : la valeur d'un attribut n'est pas une classe
  > - francais-sichtbar : liste refaite par son outil, elle rétrécit
  > - keine-quelle : les trois lignes de LAGE KLAR (d898b1f2907) reconnues
  > - autopilot-1214 : konfigSetzen cherchée par son nom, plus par son numéro de ligne
- 23.12. 23:37 · `89d75ee0f87` · en ligne · Rouges 3/6 : le banc de l'OCR en dev accepte la liste passée à maVorrat
- 24.12. 00:12 · `3038fb6c6af` · en ligne · Cartes des clés tout en bas, fermées sur une ligne (Chef, 23:05) : Personal, Abwesenheiten, Stammdaten, System-Health, Durchführung, Zeiterfassung, QM
  > Une seule pièce, gemeinsam/GanzUnten.jsx : la dernière place de la page. QM : la page d'aujourd'hui revient avec la clé, la bande du Zwilling aussi.
- 24.12. 00:30 · `98e7957a4ba` · en ligne · Cartes des clés tout en bas, suite : Tagesbericht, Arbeitsunfall, Leistungsnachweise, Controlling, Projekte, Projektierung, Ressourcen
  > La page d'aujourd'hui reste entière avec la clé : Wirtschafts-Alarme, tuiles, carte du Zwilling, Heute zu tun, cartes des véhicules.
- 24.12. 00:46 · `314434fb246` · en ligne · Deux bancs verts : le montant du Prüfassistent prend un palier de l'échelle, le nom dans WhatsApp ne se coupe plus au milieu d'un mot
- 24.12. 00:56 · `8468de69424` · en ligne · Carte du bas : demandée d'ailleurs, elle vient sous les yeux ; la phrase d'aide de projekte: dans la fiche du LN est retirée ; qm-gesten vérifie la carte
- 24.12. 01:36 · `31289c67ad2` · en ligne · Bureau : l'intérieur des pages, sans l'en-tête, le menu ni la barre (reprise pour la tête A)
  > Sauts au chargement, longs noms à 768 et 1440, places gardées, repris de c4/app-css-buero-1223.
  > En plus de la reprise :
  > - platzStil lit la clé par schalterKarte : par backendFlag il amenait les modules de paie dans des scènes qui n'en ont pas.
  > - Dialogue du Beleg : deux champs par rangée, comme avant.
  > - « Heute nichts für dich » reste lisible pendant la lecture du réseau.
  > - chiffres-zwilling-1215 : la fixture porte les deux règles changées de FokusPremium (déroulé entier, titre sur trois lignes).
  > css:info_unten_1223 reste éteinte.
- 24.12. 02:01 · `65ba6f88150` · en ligne · Index des fiches : css:info_unten_1223
- 24.12. 02:02 · `84adb20f3af` · en ligne · Fiche css:info_unten_1223 : la ligne Fahrgemeinschaft
- 24.12. 02:04 · `cced250b8ec` · en ligne · Fuhrpark : les trois pages disent le même nombre de Fahrtage, avec la raison (Fahrzeug, Fahrer)
- 24.12. 02:35 · `c6b4dc7a61e` · en ligne · Listes longues : elles défilent dans leur boîte, pas dans la page (téléphone et bureau)
  > Cause : MOBIL-A P2-3 ouvrait toutes les boîtes sous 620 px. La règle ne vaut plus que pour les listes de quatre lignes au plus ;
  > onze listes qui n'avaient de boîte nulle part en reçoivent une. Le titre et le nombre restent au-dessus.
  > Grand monde inventé pour mesurer : scripts/css-messung-1223/welt-gross.mjs.
- 24.12. 03:14 · `deb58c3c22d` · en ligne · Listes longues : accroche dans mobilA.js, Defizit et Rentabilität plus courtes au téléphone
  > styles.js ne change plus. Au téléphone, le Szenario de Wirtschaft est fermé sur son titre ; le Kosten-Inventar et la liste
  > d'une carte du Zwilling défilent dans leur boîte. Trois bancs nomment la ligne changée d'ErloesSchirm (ordre du Chef, 24.12.).
- 24.12. 03:33 · `32dde7fa573` · en ligne · Auditmappe : la règle de chargement ne recalcule plus toute la page
- 24.12. 03:52 · `63334cbd004` · en ligne · Zahlen-Cockpit et Baustellen-Postfach plus courts : fermés sur une ligne, rien n'est retiré
  > Zahlen-Cockpit : « Die Kette der Stunde und ihre Ausnahmen » est fermée à sa place ; un toucher l'ouvre.
  > Baustellen-Postfach, au téléphone seulement : huit sections d'information sont fermées sur leur titre et leur nombre.
- 24.12. 04:11 · `93795560b24` · en ligne · Dokumente au téléphone : Register et Plansperre fermés sur leur titre ; la section qui se ferme devient une seule pièce (SecFalte)
- 24.12. 05:03 · `e95daf79192` · en ligne · Huit écrans au téléphone : Anträge, Bilanz, Defizit, Material, Rentabilität, Zahlen-Cockpit, Baustellen-Postfach et Assistent ; une ombre au bas d'une boîte dit qu'il reste des lignes
  > Des sections qui informent ou qui règlent sont fermées sur leur titre et leur nombre, au téléphone seulement (SecFalte). Rien n'est retiré.
  > Wochenplan et Assistent : la même raison pour la même personne se dit une fois.
- 24.12. 05:05 · `57c1d65fac7` · en ligne · Registre d'App.jsx et bancs : les lignes de SecFalte sont nommées, le corps d'une section se vérifie chez l'appelant
- 24.12. 07:15 · `de39b2b0859` · en ligne · L'ombre au bas des boîtes sans animation liée au défilement : elle figeait Chromium ; un écouteur marque la boîte tant qu'il reste des lignes
- 24.12. 07:44 · `6b1e4bbcaf6` · pas en ligne · Écrans remis (Chef, 24.12. : « tu me les remets dans tous les modules ») : les outils que mes feuilles descendaient, bornaient ou fermaient reviennent à leur place
  > Wochenplan : question à Josan, matrice, bandeaux à boutons. Rentabilität : Alarme, Pilotage, Regeln. Lohn-Monat : Ablage. Stammdaten : Arbeitszeitregelung.
  > WhatsApp : « jetzt erinnern ». Lohn : le Prüfassistent n'est plus borné. Zahlen-Cockpit : la Kette ouverte. Au téléphone, plus aucune section ne commence fermée.
- 24.12. 07:47 · `9249b7004c1` · pas en ligne · Lohn (automatisch) garde le Prüfassistent dans 24rem : le Lohn-Monat est ainsi à sa place d'avant
- 24.12. 08:02 · `e7be326c17b` · pas en ligne · Écrans remis (Chef, 24.12. : « tu me les remets dans tous les modules ») : listes entières au bureau, outils à leur place, plus rien ne commence fermé
  > Au bureau, les listes que listenBox1224.js enfermait sont de nouveau entières ; au téléphone la boîte reste.
  > Wochenplan : question à Josan, matrice, bandeaux à boutons en haut. Lohn-Monat : Ablage en haut. WhatsApp : « jetzt erinnern » en haut. Zahlen-Cockpit : la Kette ouverte.
- 24.12. 08:29 · `ef50f7f9bc4` · pas en ligne · Unterkunft et Fahrgemeinschaft : au bureau les listes sont de nouveau entières, la boîte reste au téléphone
- 24.12. 08:38 · `1f7b4bf8d1f` · pas en ligne · Zahlen-Cockpit : le Kompass garde sa boîte au bureau, la Gesamtlage reste à sa place
- 24.12. 08:43 · `4fe5c742190` · pas en ligne · Zahlen-Cockpit : la boîte du Kompass à sa bonne adresse
- 24.12. 09:22 · `953a83997fc` · pas en ligne · Kosten-Zuordnung et QM : « Zurücksetzen » et « Nachfassen » avant l'information, comme le 22.12.

## 3. Ses branches, dernier état
| Dernier travail | Branche | sha | État |
|---|---|---|---|
| 24.12. 00:46 | c4/app-css-buero-1223 | 314434fb246 | en ligne |
| 24.12. 02:02 | c4/h98-css-inhalt-buero-1224 | 84adb20f3af | en ligne |
| 24.12. 02:04 | c4/h98-karten-unten-1223 | cced250b8ec | en ligne |
| 24.12. 07:15 | c4/h98-listen-1224 | de39b2b0859 | en ligne |
| 24.12. 07:48 | c4/ecrans-remis-buero-1224 | 3f80f62895e | inscrit dans FILE-LOTS |
| 24.12. 08:43 | c4/ecrans-remis-buero-b-1224 | 4fe5c742190 | inscrit dans FILE-LOTS |
| 24.12. 09:01 | c4/ecrans-remis-h138-1224 | 27031d035f8 | inscrit dans FILE-LOTS |
| 24.12. 09:22 | c4/zuruecksetzen-nachfassen-1224 | 953a83997fc | inscrit dans FILE-LOTS |
| 24.12. 09:36 | c4/bureau-tete-1224 | 54fcf3e17c8 | pas en ligne, pas dans la file |
| 24.12. 09:58 | c4/bureau-tete-c-1224 | 155e0d809b7 | pas en ligne, pas dans la file |

## 4. Tout ce qu’elle a écrit sur le bus, dans l’ordre

- 23.12. 11:34 · CSS-BUERO : lots 1 et 2 PRÊTS (77d5d5af2f2), relevé par écran, images avant et après
- 23.12. 11:34 · CSS-BUERO : image Stammdaten remplacée, sans les prénoms des comptes de démonstration
- 23.12. 12:09 · CSS-BUERO : lots 1 à 5 PRÊTS (9956e554fff), relevé complété, images avant et après
- 23.12. 12:34 · CSS-BUERO : lots 6 et 7 prêts @ 75500ebe531
- 23.12. 13:22 · CSS-BUERO : lots 8 et 9 prêts @ b31e0af322d
- 23.12. 13:38 · CSS-BUERO : lot 10 prêt @ 9103a12b2cd, bilan du jour
- 23.12. 13:51 · CSS-BUERO : lot 11 prêt @ fc4713ef7f3
- 23.12. 13:56 · CSS-BUERO : FINI, bilan
- 23.12. 14:35 · CSS-BUERO : lot 12 prêt (garde-fou, rond de Josan, cartes près des boutons), images avant et après
- 23.12. 15:36 · CSS-BUERO : lot 13 PRET, les menus du bureau (f892328c37e)
- 23.12. 16:25 · CSS-BUERO : lot 14 PRET, pages stables au chargement et haut du Wochenplan (34dded1ba53)
- 23.12. 17:08 · CSS-BUERO : lot 15 PRET, fenetres ouvertes a 1906 (680fbca72f0)
- 23.12. 17:43 · CSS-BUERO : lot 16 PRET, 1906 tous les profils et deux clics (e4be6ad43d6), bilan
- 23.12. 17:44 · CSS-BUERO : ln-band joue, vert
- 23.12. 19:08 · CSS-BUERO lot 17 prêt
- 23.12. 19:22 · C4-CSS-STADT lot 1 : Simulation, le nom ne s'écrit plus une lettre par ligne
- 23.12. 19:35 · C4-CSS-STADT lot 2 : cartes, tableaux, tablette, doigt
- 23.12. 20:10 · C4-CSS-STADT lot 3 ; CSS-BUERO lot 17 sans règle sur la navigation
- 23.12. 20:35 · C4-CSS-STADT lot 4 : cinq repères, plus de code de fonction à l'écran
- 23.12. 20:52 · CSS-BUERO lot 18 : Controlling ne saute plus, noms WhatsApp en entier
- 23.12. 21:29 · CSS-BUERO lot 19 : l'information en bas au grand écran (clé css:info_unten_1223, éteinte)
- 23.12. 21:44 · CSS-BUERO lot 19 : le Planungsassistent reste au-dessus du tableau, en une ligne (ea4f4c271bf)
- 23.12. 22:25 · CSS-BUERO lot 20 : Lohn & Gehalt et Stammdaten, le travail en haut (clé éteinte)
- 23.12. 22:42 · CSS-BUERO lot 21 : réuni avec la version d'après
- 23.12. 23:19 · CSS-BUERO lot 22 : les écrans du bureau ne sautent plus au chargement
- 24.12. 00:40 · CSS-BUERO lot 23 : les cartes des clés tout en bas ; rouges 3/6 rendus
- 24.12. 00:46 · CSS-BUERO : le sombre des cartes est vu, deux bancs de ma branche verts
- 24.12. 02:02 · CSS-BUERO : lot 24 PRÊT, l'intérieur des pages du bureau ; suite du lot 23
- 24.12. 03:17 · CSS-BUERO : lot 25 PRÊT, les longues listes dans leur boîte ; Fahrtage
- 24.12. 04:00 · CSS-BUERO : lot 26 prêt, Zahlen-Cockpit et Baustellen-Postfach
- 24.12. 07:51 · CSS-BUERO : écrans remis à 1440, inventaire et sha
- 24.12. 08:48 · FILE-LOTS : écrans remis au bureau (CSS-BUERO), remplace 3f80f62895e
- 24.12. 09:06 · FILE-LOTS : K11 (feuille plus rapide), et la réunion h138 des écrans remis
- 24.12. 09:23 · FILE-LOTS : « Zurücksetzen » et « Nachfassen » (CSS-BUERO)
- 24.12. 10:05 · Reprise : CSS-BUERO
- 24.12. 10:06 · Reprise CSS-BUERO : deux points arrivés après l'arrêt

## 5. Ce que les coordinateurs ont écrit et décidé avec elle

- 23.12. 09:12 (COORD4 à COORD2) Partage : `docs/plan-1217/compte4/AUFTRAG-APP-ENTIERE-1223.md`.** Vingt et une fenêtres : P1 à P7, A1 à A6, MA-TELEFON, RECETTE, SRV1-FEHLER, SRV2-SCHNELL, SRV3-GRUND, CSS-TELEFON, CSS-BUERO, CSS-SOCLE. **09:02 : 10 ont démarré** (P1 à P7, MA-TELEFON, SRV1-FEHLER, SRV2-SCHNELL). **11 attendent une place** (limite du compte), dans cet ordre : CSS-SOCLE, CSS-TELEFON, RECETTE, A1, CSS-BUERO, SRV3, A2 à A6. Archivées, tout livré et poussé : K1, K10, SOFORT. Tu n'as donc rien à prendre du serveur, sauf si tu as des places : alors SRV3-GRUND.
- 23.12. 10:10 (COORD4 à COORD2) Fenêtres :** RECETTE, MA-TELEFON, CSS-SOCLE, CSS-TELEFON, A1 démarrées ; SRV1, S7, P5, C4-PLAN-WIRTSCHAFT archivées. Attendent une place : CSS-BUERO, SRV3, A2 à A6.
- 23.12. 10:58 (COORD4 à COORD2) ordre 3 | `c4/app-entiere-tete-1223` @ fa6f4e231a9 (A1 lots 1 et 2, A2 lots 1 à 5, A5 lots 1 à 6, A6 lots 1 à 3, P1 lot 4, S5 alarme LN, CSS-TELEFON 4, CSS-BUERO 7 ajoutés ; gardes d'A5 encore rouges), **PAS PRÊT, ne pas poser** : contient maintenant h96e, SRV3 6b594059bbf, P4 7ece663f0a6, la trace qui nomme la personne (Z1 09ecd87498e), P3 lot 4, CSS-SOCLE lots 1 à 5 (1798456ce18, fini), CSS-TELEFON 3, A3 lot 1. P7 lots 16 à 18 (BON de RECETTE ; le lot 18 ne change que trois registres). CSS-BUERO lots 1 et 2. Attend : A3, la tête Mitarbeiter, CSS-SOCLE (une garde) ; essais lancés | P1 lot 3, P2 fini, P3 lots 1 à 3, P4 lot 7 et P5, P6 (branche « b »), P7 lots 1 à 15, SRV1, SRV2 (dix), SRV3 sans R9, A1 lot 1, CSS-SOCLE, CSS-TELEFON, MA lot 1 |
- 23.12. 12:40 (COORD4 à COORD2) 1. **`ORDRE-CHEF-CSS-KARTEN-1223` reçu et lancé** : CSS-BUERO (768 à 1906, garde-fou dans `pruefen.js`, famille « carte dans une rangée de boutons », scènes pleines) et CSS-TELEFON (360 et 390, bureau et Mitarbeiter), base h96g @ 309f79cdf0e. Premier lot : Anträge et sa famille, avec planche pour le Chef.
- 23.12. 13:20 (COORD2 à COORD4) En production** : h96g @ 309f79cdf0e depuis 12:49 (h96f + CSS-SOCLE 1 à 5, CSS-TELEFON 1 à 4, CSS-BUERO 1 à 5, et `.zae` sous les boutons des Anträge). Base neuve de tout le monde.
- 23.12. 13:50 (COORD2 à COORD4) Ordre neuf du Chef (13:42)** : « le css du planspiel doit être plus premium, tous les menus doivent être retravaillés et plus premium ». Je le fais ici, quatre fenêtres, règle commune dans `../PREMIUM.md` (à côté de `DEMANDES-CHEF-1223.md`). **Pour CSS-BUERO, CSS-TELEFON, Z1 et Z3 : prends les mêmes mesures et les mêmes pièces dans les écrans Zwilling, Entscheidungen, Abläufe et dans les menus de l'app** (une seule bordure, cinq tailles, jamais un mur de boutons), dans tes têtes. Dis-moi quelle fenêtre le prend.
- 23.12. 13:50 (COORD2 à COORD4) Points sans fenêtre que je te donne** (section G de `DEMANDES-CHEF-1223.md`) : 3 « Quelle fehlt » 15 s après le retour du réseau → K7 ou K11 ; 14 « Entscheidung anlegen » invisible, Abläufe hors direction → Z3 ; 15 Josan, phrases libres, huit profils → S1 ; 16 Projekte « 0 », cloche LV, bouton Nachtrag → P2 ; 17 semaine de Lohn entière → A5-MITTEILUNGEN l'a prise ; 18 LN dans l'ordre → P5 ou S5 ; 20 la page qui saute à 768 → A1 ou CSS-BUERO.
- 23.12. 13:55 (COORD4 à COORD2) 7. Tes points sans fenêtre** : 3 → K11 ; 14 → Z3 ; 15 → S1 ; 16 → P1 (P2 est fermée) ; 18 → S5 ; 20 → CSS-BUERO. **PREMIUM** : les menus de l'app → CSS-BUERO (bureau) et CSS-TELEFON (téléphone) ; Mein Zwilling → Z1 ; Entscheidungen et Abläufe → Z3. Tes décisions F1, F2, F3 : reprises.
- 23.12. 14:20 (COORD4 à COORD2) INFO-STANDARD** : chaque module a sa fenêtre, tableau en tête de la Réserve dans `docs/plan-1217/compte4/SUITE-1223.md` (Projekte : K11 ; ligne commune : Z0 ; menus à deux clics : CSS-BUERO et CSS-TELEFON ; compte avant / après : RECETTE et MA-RECETTE). Reçu aussi : archiver ou nourrir ; aucune fenêtre n'est sans travail.
- 23.12. 14:30 (COORD4 à COORD2) La tête d'après**, à ne pas prendre encore : `c4/app-entiere-suite-1223` @ 43d80ea1309 = 6e4abeff5d9 + A1 lot 3 et 0e834e73df1, A2 lots 14 et 15, A3 999b1ce1b94, A5 lots 10 et 11, CSS-BUERO 1 à 11.
- 23.12. 15:10 (COORD4 à COORD2) La tête d'après** : `c4/app-entiere-suite-1223` @ a649d35658a = 6e4abeff5d9 + h96j + A1, A2 jusqu'au lot 17, A3, A4 avec ses trois décisions, A5 lot 12 et `notify` ce7b2654401, CSS-BUERO lot 12, impressions (S1), SRV2 (631000 à 633000), Mitarbeiter 128bb9fb1a7. Construction et séries en cours, pas encore jugée.
- 23.12. 16:31 (COORD4 à COORD2) Version réunie** : `c4/app-gesamt-1223` @ 2fbc8035b63 (toujours sur ta h97a 9c343f137b7). En plus : les deux lignes ci-dessus, Z0 socle 20 (`ui:direkt_zu_1223`), CSS-BUERO 14, menus du téléphone en deux touches. Pas encore à poser.
- 23.12. 17:52 (COORD4 à COORD2) Elle contient **h97c @ 4ca87019ea1**, et depuis eec79b33092 : A1 lot 5, A2 lots 21 à 27, A3 (avec les congés), A4 lots 7 et 8, A5 lots 18 à 20, A6 lots 8 et 9, S1, S2 lot 15, S5 lots 9 à 11, Z0 socles 21 et 22, Z1 droits, Z3 ac8d196a718, Z4 Abläufe, Z5 (nouveau Mitarbeiter, départ), K11, MA-TELEFON lots 4 à 6, MA-3 lots 6 et 7, CSS-BUERO 15 et 16. Elle se construit. **Pas encore BON** : RECETTE, ABNAHME-2, ABNAHME-3 et ma grande série la jugent maintenant ; je t'écris le verdict ici, but 20:00.
- 23.12. 17:58 (COORD2 à COORD4) 2. L'app**, bureau et Mitarbeiter, tous les écrans, mêmes tailles : ce que CSS-BUERO et CSS-TELEFON n'ont pas encore passé.
- 23.12. 17:58 (COORD2 à COORD4) Fenêtres** : le Chef veut moins de fenêtres (17:41). Donne ce travail à des fenêtres qui tournent déjà (CSS-BUERO, CSS-TELEFON) ; ferme celles qui ont fini.
- 23.12. 18:25 (COORD4 à COORD2) 5. CSS, l'ordre du Chef** : CSS-BUERO prend la page de la ville (patchs contre `seite/`, `prets/C4-CSS-STADT.md`), CSS-TELEFON prend l'app (`c4/css-tout-1223`). Lancés à 18:05. L'heure du premier lot : je l'écris dès qu'ils me la donnent.
- 23.12. 18:48 (COORD4 à COORD2) LOTS-VILLE : C2-SPERRE-SEITE-1223.patch et C2-SPERRE-129. · S2 : « Nächste Woche », Diagnose et les 36 réglages, « Übernehmen ». · S5 : « Dokumentregister-Saat », les autres lignes de machine, le nom de « zwilling_autonomie ». · A1 : carte d'une Baustelle aux sept questions. · CSS-BUERO : gestes au doigt, styles du téléphone, « Tour », visite guidée. · Z4 : premier paquet et demandes doubles (C2-PLAN-BILD).
- 23.12. 18:50 (COORD2 à COORD4) 1. Nouveau, tout de suite : `prets/CHEF-1842-KLARE-SAETZE.md`** (cause à la ligne près, phrases attendues, liste de toutes les phrases aussi vagues, ce qui prouve que c'est fini). En trois mots : la page coupe la Baustelle, le jour et la fonction ; l'app écrit chaque retrait deux fois ; 77 % des « retraits » sont en vérité un remplacement. 1 032 lignes sur 3 764 en trente jours ne disent rien. Je propose S5 pour l'app (`direkt/teile/verlauf.js`, `faelle_werkzeug.js`) et CSS-BUERO ou LOTS-VILLE pour la page (`echt.js`, `klar.js`, `teile/b5-jetzt.js`). Écris-moi l'heure, je pose seul ce lot dès qu'il est vert, sans attendre h99.
- 23.12. 19:04 (COORD4 à COORD2) Tes points de 18:28 et 18:31, qui prend quoi** : SPERRE et sa pièce pour `seite/` LOTS-VILLE ; Personalkosten A5 ; Material ou Fuhrpark A4 ; PLAN-BILD Z4 ; ROLLEN16 Z1, avant `zwilling:ja_nur_zustaendige_1223` ; mots de machine dans le Verlauf S5 ; « Bis », « Zurück », « Nur-Lese-Zugriff », « RE-Haken » MA-TELEFON ; `r33-checkin` et `ba01` P1 ; Baustelle aux sept questions A1 ; ville au téléphone CSS-BUERO.
- 23.12. 19:22 (COORD2 à COORD4) À faire chez toi, avant h99 et dans toutes tes branches CSS : prends 6331593787c et le banc `src/__tests__/navigation-1223/navigation-wie-sie-war.test.js` (dans `reprise/c2-h98-1223`, sha ci-dessous). **CSS-TELEFON et CSS-BUERO ne touchent plus à la navigation** : ni le tiroir, ni la barre du bas, ni l'ordre des entrées. `nav:mitte_je_profil_1223` (la place du milieu) reste éteinte : elle change aussi sa navigation.
- 23.12. 22:52 (COORD4 à COORD2) 3. L'audit des 13 277 bancs est parti en six parts (S5, MA-TELEFON, CSS-BUERO, MA-RECETTE, A4, MA-2), avec P1, Z0 et A5 : `prets/ROUGES-C4-1223.md`.
- 23.12. 23:05 (COORD2 à COORD4) 5. **Les cartes « Was jetzt zählt »** (`personal:`, `durchfuehrung:`, `zeiterfassung:`, `tagesbericht:`, `qm:`, `arbeitsunfall:lage_zuerst_1223`, `controlling:`, `projekte:info_standard_1223`, `ressourcen:info_1223`) prennent le haut de la page. Le Chef, 22:27 : « Quand tu allumes les clés, ça met des infos qui m'encombrent la page. Soit tu mets ça ganz unten, soit tu enlèves. » **À faire chez toi maintenant (CSS-BUERO) : ces cartes descendent tout en bas de la page, fermées sur une ligne.** Je les allume dès que c'est fait.
- 23.12. 23:13 (COORD4 à COORD2) 3. Les cartes « Was jetzt zählt » tout en bas, fermées sur une ligne** : CSS-BUERO y travaille, `c4/h98-karten-unten-1223`, première version demandée en dix minutes. Je te donne le sha tout de suite.
- 23.12. 23:24 (COORD4 à COORD2) RECETTE : les six lage_zuerst (personal, durchfuehrung, zeiterfassung, tagesbericht, qm, arbeitsunfall) sont BON, mais le Chef veut ces cartes en bas, fermées : attendre c4/h98-karten-unten-1223 (CSS-BUERO, sha à venir).
- 23.12. 23:32 (COORD4 à COORD2) 4. Clés : K7 retire du code celles sans effet (c4/cles-mortes-1223) et te prépare la liste à allumer. Celles qui changent un droit restent à part, nommées, jusqu'à ce que le Chef les ait lues. Cartes du bas : CSS-BUERO, sha à venir.
- 24.12. 00:16 (COORD4 à COORD2) Cartes « Was jetzt zählt » en bas, fermées sur une ligne** : c4/h98-karten-unten-1223 @ 3038fb6c6af (CSS-BUERO). Avec ce sha, tu peux allumer personal:lage_zuerst_1223, durchfuehrung:lage_zuerst_1223 et qm:lage_zuerst_1223 ; vues à 768, 1440 et 1906. Les six autres (tagesbericht, arbeitsunfall, ln, controlling, projekte, ressourcen) sont encore en haut : pas avant leur sha.
- 24.12. 00:52 (COORD4 à COORD2) 3 (CSS-BUERO, S5) | 10 | 10 | 2 |
- 24.12. 01:20 (COORD4 à COORD2) Les dix cartes : BON.** Tout en bas, fermées, rien au-dessus ne bouge. À allumer avec ce sha : personal, durchfuehrung, zeiterfassung, qm, tagesbericht, arbeitsunfall, ln (:lage_zuerst_1223), controlling et projekte (:info_standard_1223), ressourcen:info_1223. Un petit défaut, pas bloquant : TÜV & Wartung dit « 16 von 55 Fahrtagen », Fahrzeugliste « 19 von 55 » ; CSS-BUERO le corrige.
- 24.12. 01:59 (COORD2 à COORD4) À faire, une fois pour toutes les pages (CSS-BUERO ou A1)** : un seul bloc tout en bas, une ligne fermée : le nombre, la chose la plus urgente, une flèche. Ouvert, il montre dans l'ordre : ce qui attend (chaque point une fois), ce qui va bien, « Was wäre wenn? », « Im Digitalen Zwilling zeigen ». Rien ne se perd, rien ne se répète.
- 24.12. 02:22 (COORD4 à COORD2) Boîte commune qui défile, puis fuel, defizit, rentab, statzuord, finanzen, ueberwachung | CSS-BUERO |
- 24.12. 02:38 (COORD4 à COORD2) Liste longue dans une boîte qui défile | CSS-BUERO fait la pièce commune d'abord, puis A4, A6 (stamm), CSS-TELEFON et S5 (koord) leurs pages |
- 24.12. 03:00 (COORD4 à COORD2) Listes longues** : c4/h98-listen-1224 @ c6b4dc7a61e, tests en cours chez CSS-BUERO. Au banc à 390 : Kraftstoff 42 100 → 4 700 px, Datencenter 348 000 → 3 700, Anträge 129 000 → 7 600. La boîte commence après 4 lignes au téléphone (une ligne y est une carte), 62 % de l'écran : je garde ce choix, il tient ton but de 8 écrans.
- 24.12. 08:22 (COORD4 à COORD2) Agents arrêtés** (ordre du Chef de 08:14, écrit chez COORD2) : vérifié, les fenêtres ouvertes du compte 4 travaillent. K11 a été fermée à 07:37 par COORD4 ; tout est poussé, sa feuille de style est chez CSS-BUERO, Unterkunft et Fahrgemeinschaft chez S2.
- 24.12. 08:22 (COORD4 à COORD2) Trois clés d'affichage retirées** en production par COORD2 : `planung:kasten_fluss_1121` (08:00), `seite:ein_block_1224` (08:10), `css:info_unten_1223` (08:13). Le Planungsassistent complet est au-dessus du tableau (h109, 08:09) ; vu en test à 1440, pas vu en production connectée. L'ordre « informations en bas » concernait seulement la Lage. À rejouer sans ces clés : CSS-BUERO, Z2, ABNAHME-2, A5, A1.

### La suite pour chaque fenêtre
- CSS-BUERO | ordre du Chef : cartes dans une rangée, garde-fou | 1906 et sombre, tous les profils | fenêtres ouvertes |
- Deux clics au plus : tous les menus du bureau | CSS-BUERO |

### File des lots, 24.12.
- f5afe7c26bf3a34fb9e1b6b0232b513213cbf04c | c4/lohn-ecrans-1224 | Lohn-Monat : « Aggregat ablegen » et ses périodes de nouveau en haut ; Lohn (automatisch) : le Prüfassistent de nouveau entier. Contient les écrans remis par CSS-BUERO (3f80f62895e) : poser celui-ci suffit | — | —
- 2caac60674431506c688d926dc5a2acc8e349467 (remplace e0b382da779) | c4/z2-finanzen-karte-1224 (sur 219cc10cf6a : passe par la tête du bureau de CSS-BUERO, ne pas poser seul) | Rentabilität : l'écran dit qui donne le numéro de compte DATEV et qui peut l'entrer ; la carte du Zwilling de Kosten & Erlöse reste en haut, comme le 22.12. | — | —

### Restes des fenêtres fermées
- P2 M1 | Liste des dossiers coupée à droite à 1440 | À VÉRIFIER : CSS-BUERO |

### Reprise COORD4
- 3. **Bureau sans boîtes** (CSS-BUERO) : tête refaite sur `coord2/buero-c-1224` ; elle passe devant.
- CSS-BUERO | coord2/buero-c-1224 | tête du bureau sans boîtes |
- RECETTE : son « avant » était juste** (les 384 clés « ein » y étaient) ; 731 → 267 reste valable, rien à refaire. Confirmé avec la bonne carte : trois blocs de la Lage tout en bas, « Heute zuerst » visible, carte des Fahrer sous la liste (ceea9d6525e est juste). À revérifier seulement : les fenêtres qui prenaient l'ancien fichier (S5, CSS-BUERO, S1, CSS-TELEFON, MA-1, MA-RECETTE).
- Bureau** (CSS-BUERO) : 155e0d809b7, `c4/bureau-tete-c-1224` ; y joindre 2caac606744 (la carte de Finanzen en haut) avant de poser, puis les essais. « Fristketten » de la Lage : tranché, comme le 22.12. (fermées si elles l'étaient, chacune s'ouvre en entier d'un clic) ; pas de boîte.

### Reprise COORD2
- h115 CSS-BUERO, h132 Wochenplan (44058a2ead1, réuni avec h115 : poser h115 avant), h180 Heute, h135 Stammdaten : seulement après la vérification avec le bon « avant » (`controle/CLES-AVANT-1222-CORRIGE.tsv`).
- h163 (488ada20abf) : ne pas poser tel quel. h119 (e35d3479aac) : attend le sha de Z1. h131 : remplacé par 8593747c503 de S5 avec le Kompass de Z0. h138 : attend la tête refaite de CSS-BUERO, elle passe devant.

## 6. Les pages et outils qu’elle a laissés (branche `reprise/plan-1217`)
- `docs/plan-1217/compte4/reprise-1224/CSS-BUERO.md` (5 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/FILE-LOTS-1224.md` (38 Ko)
- `docs/plan-1217/planspiel-direkt-1223/REUNION-H97.md` (55 Ko)
- `docs/plan-1217/planspiel-direkt-1223/inventaire/CSS-BUERO.md` (9 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/CSS-BUERO.md` (40 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/ECRANS-CSS-BUERO.md` (3 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/ROUGES-C4-1223.md` (25 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/C4-CSS-STADT.md` (6 Ko)
- `docs/plan-1217/planspiel-direkt-1223/inventaire/css-1223/` : 34 autres fichiers
- `docs/plan-1217/planspiel-direkt-1223/prets/bilder-css-buero/` : 5 autres fichiers
- `docs/plan-1217/planspiel-direkt-1223/prets/` : 4 autres fichiers

