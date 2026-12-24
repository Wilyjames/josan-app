# CSS-BUERO · écrans du bureau, 768 à 1906

## PRÊT, écrans remis : `c4/ecrans-remis-buero-1224` @ 3f80f62895e
Base : `c4/planungsassistent-oben-1224` @ e23292700f3. Aucune clé, aucune migration. Le détail : `prets/ECRANS-CSS-BUERO.md`. Remplace les fermetures des lots 26 et 27.
**Tests** : 61 fichiers visés, puis les 6 rouges du fichier généré rejoués verts. Reste rouge : `ma-optionen-1219` (rouge aussi sur la base 27ec79023e6). Suite entière pas jouée.

## PRÊT, lot 26 (Zahlen-Cockpit et Baustellen-Postfach plus courts) : `c4/h98-listen-1224` @ e30e8ca0805
Base : `c4/h98-naechste-1224` @ d50031850de. Aucune clé, aucune migration, aucun calcul touché.

- **Zahlen-Cockpit** (`GfKette.jsx`) : « Die Kette der Stunde und ihre Ausnahmen » est fermée sur une ligne ; un toucher l'ouvre. Au téléphone et au bureau.
- **Baustellen-Postfach** (`BaustellenPostfach.jsx`), au téléphone seulement (620 et moins) : huit sections d'information sont fermées sur leur titre, avec leur nombre quand il existe : Kraftstoff, Material, Material vor Ort, Fotos, Ereignisse, Kommunikation, Unterkunft, Fahrgemeinschaften. Rien n'est retiré.
- **`langeTexte1223.js`** (32dde7fa573) : ma règle de la Auditmappe ne vise plus toute la page ; ma ligne rouge de `css-seitenweit` est partie.

Hauteurs dans le grand monde inventé, avec les clés de `registre/stand-prod.json` :

| | avant (naechste) | après |
|---|---|---|
| Zahlen-Cockpit, 360 | 18 786 | 6 619 |
| Zahlen-Cockpit, 1440 | 12 603 | 4 009 |
| Baustellen-Postfach, 360 | 10 078 | 6 959 |
| Lage, 360 (Chef et Master) | 1 888 pour le Master | 1 888 |

**But de 6 240 px** : pas atteint pour ces deux pages, il manque environ un demi-écran et un écran.
**Lage** : les 35 000 et 50 427 px venaient d'une ancienne table de clés. Avec les clés de la production, elle tient en 2,4 écrans (Teamleiter 2 351, Einsatzleiter 2 284). Rien changé.
**Tests** : 497 fichiers sur ce sha, 5 551 verts, 1 rouge : `css-seitenweit`, pour une ligne de `telPremium/t3-zentrale.css` (CSS-TELEFON). Les cinq bancs de la fin de `styles.js` (lot1, r311, r35, 474, 507) sont verts. **Pas joué** : la suite entière sur ce sha ; un vrai téléphone.
Image : `bilder-css-buero/kurz-1224.jpg`.

## PRÊT, lot 25 (une liste défile dans sa boîte, pas dans la page) : `c4/h98-listen-1224` @ deb58c3c22d
Base : production `ffbd151726d`. Aucune clé, aucune migration, aucun calcul touché.

**Cause** : `styles/mobilA.js` P2-3 (30.11., « un seul défilement au téléphone ») ouvrait toutes les boîtes sous 620 px. L'ordre du 24.12. la remplace pour les longues listes.
**La pièce** : `src/styles/listenBox1224.js`. `.kf-liste`, `.table-scroll` et `.tbl-wrap` défilent d'eux-mêmes au-delà de 4 lignes. Pour une autre liste : la classe `lange-liste` (elle existait). 62 % de l'écran ; au bout, le doigt passe à la page ; l'impression sort tout. Le titre, le nombre et la recherche restent au-dessus.
**Écart avec le plan de COORD2** : 4 lignes au lieu de 12, parce qu'une ligne est une carte de 300 à 900 px au téléphone.

Mesuré dans un grand monde inventé (`scripts/css-messung-1223/welt-gross.mjs`, environ 120 lignes par liste ; ce ne sont pas les hauteurs de la production) :

| À 390 | avant | après | | À 390 | avant | après |
|---|---|---|---|---|---|---|
| Datencenter | 348 043 | 3 721 | | Fahrzeugliste | 46 818 | 3 834 |
| Kosten-Zuordnung | 302 721 | 6 233, puis 4 108 (360) | | Kraftstoff | 42 116 | 4 661 |
| Stammdaten | 144 136 | 18 821 | | Urlaub | 37 982 | 4 776 |
| Anträge | 129 019 | 7 556 | | Fahrgemeinschaft | 32 677 | 4 638 |
| Auto ↔ Mitarbeiter | 126 599 | 6 429 | | Defizit | 28 360 | 7 176 (360) |
| Abweichungen | 82 114 | 1 653 | | Überwachung | 27 509 | 3 791 |
| Fahrten je Fahrzeug | 77 478 | 3 441 | | Kosten & Erlöse | 18 647 | 3 329 (360) |
| Projekte | 50 203 | 2 985 | | Rentabilität | 13 031 | 6 363 (360) |

À 1440 : Abweichungen 31 196 → 1 410, Fahrten 26 306 → 2 812, Projekte 17 369 → 2 212, Kosten & Erlöse 12 589 → 2 359, Defizit 11 714 → 5 810.
**But de 8 écrans (6 240 px à 360 × 780)**, mes six pages : Kraftstoff, Kosten-Zuordnung, Kosten & Erlöse, Überwachung : atteint. Rentabilität : 8,2 écrans. Defizit : 9,2 écrans, des sections différentes, plus de longue liste.
**Restent hautes chez d'autres** : Lage 35 481, GF-Cockpit 23 480, Stammdaten 18 821 (A6), Baustellen-Postfach 10 250, Dokumente 8 078, Anträge 7 556, Wochenplan 7 471, Assistent 7 192 : beaucoup de sections, pas une longue liste ouverte.
**Change aussi** : au téléphone, le calculateur « Szenario » de Wirtschaft est fermé sur son titre ; un toucher l'ouvre.
**En-tête, menu, barre** : chaque élément comparé avant et après sur 4 pages, à 360 et 1440, clair et sombre : identiques.
**Tests** : 1 740 fichiers au premier état (c6b4dc7a61e), 18 915 verts. Onze rouges venaient de moi, tous corrigés, dont trois bancs qui nommaient l'ancienne règle « la liste entière » et portent maintenant l'ordre du Chef. Sur deb58c3c22d : 452 fichiers, 4 425 verts, 1 rouge (`r33-lohnkosten-ablage-je-rolle-pglite` : la migration 20261223658000 ne trouve pas sa ligne), rouge aussi sur la production. Treize autres rouges du premier passage sont sur la production aussi. **Pas joué** : la suite entière sur deb58c3c22d ; un vrai téléphone.
Image : `bilder-css-buero/listen-1224.jpg`.

## Fahrtage : `c4/h98-karten-unten-1223` @ cced250b8ec
Fahrzeugliste, TÜV & Wartung et Führerschein disent le même nombre, d'une seule fonction (`fahrtageSatz`), avec la raison : Fahrzeug, Fahrer, ou les deux. 1 263 verts. Pas encore en production, comme 8468de69424.

## PRÊT, lot 24 (l'intérieur des pages du bureau, pour la tête A) : `c4/h98-css-inhalt-buero-1224` @ 84adb20f3af
Base : `c4/h98-konto-1223` @ 7b6a26c8463, réunie. Aucune clé allumée, aucune migration, aucun calcul touché. Repris de `c4/app-css-buero-1223`, sans l'en-tête, le menu ni la barre, et sans les feuilles du téléphone.

**Sauts au chargement**, clés d'aujourd'hui (avant → après ; 0 = rien ne bouge)

| Écran | 768 | 1440 | 1906 |
|---|---|---|---|
| Rentabilität | 0,89 → 0,00 | 0,57 → 0,00 | 0,48 → 0,00 |
| Kosten & Erlöse | 0,48 → 0,00 | 0,26 → 0,01 | 0,17 → 0,04 |
| Mein digitaler Zwilling | 0,54 → 0,05 | 0,37 → 0,00 | 0,46 → 0,00 |
| Unterkunft | 0,52 → 0,05 | 0,47 → 0,03 | 0,43 → 0,07 |
| Durchführung | 0,52 → 0,05 | 0,23 → 0,10 | 0,37 → 0,14 |
| Material | 0,15 → 0,05 | 0,16 → 0,01 | 0,15 → 0,01 |

**Noms longs en entier** : Tagesübersicht, WhatsApp, Chats, Assistent. Alarme de Rentabilität : une ligne par alarme dès 1024, le nom entier est dans la phrase à côté.
**En-tête, menu, barre** : place, taille et couleurs de chaque élément comparées avant et après : 4 pages à 4 largeurs en clair et sombre, 8 en clair, 7 en sombre à 1024 et 1440. Identiques, sauf une pastille de nombre du menu qui dépend de l'ordre d'ouverture du banc : elle apparaît et manque aussi sans mes feuilles. Le menu ouvert à 768 n'a pas été photographié.
**Corrigé en route, vu par les bancs** : un import amenait des modules de paie dans des écrans qui n'en ont pas ; le dialogue du Beleg garde deux champs par rangée ; « Heute nichts für dich » reste lisible pendant la lecture. La branche `c4/app-css-buero-1223` a encore ces trois défauts : prendre ce lot-ci.
**Banc mis à jour** : la fixture de `chiffres-zwilling-1215` porte les deux règles changées de FokusPremium.
**Clé éteinte dans le lot** : `css:info_unten_1223` (fiche dans docs/schalter), rien ne change sans elle.
**Tests** : 713 fichiers avant la réunion de la base, puis 802 fichiers après : 8 696 verts, 4 rouges. Un venait de moi (index des fiches), corrigé, 846 verts rejoués. Restent `band-handeln-1213` et `plan-abgelehnt-zurueck-1223` (2), rouges aussi sur la base. **Pas joué** : la suite entière, les gestes du planspiel.
Image : `bilder-css-buero/inhalt-1224.jpg` (à gauche avant, à droite après ; monde inventé).

## Suite du lot 23 : `c4/h98-karten-unten-1223` @ 8468de69424
La phrase d'aide de `projekte:` est enlevée. Une carte demandée depuis un autre endroit s'ouvre et vient à l'écran. `qm-gesten.mjs` ouvre la carte avant le clic : vert à 1440 et 360. Les dix cartes n'ajoutent aucun saut sur 17 écrans à 768, 1440 et 1906. 259 fichiers de tests, 1 893 verts.

## PRÊT, lot 23 (les cartes des clés tout en bas, ordre du Chef de 23:05) : `c4/h98-karten-unten-1223` @ f93b62e2b54
Base : `c4/h98-konto-1223` @ 9b38214723a, réunie. Aucune clé neuve, aucune migration, aucun calcul touché.

Une seule pièce, `src/modules/gemeinsam/GanzUnten.jsx` : la carte est après tout le reste, même après « Josan denkt mit », fermée sur une ligne ; un clic l'ouvre. Clé éteinte : la page d'aujourd'hui.

| Clé | Ce qui est en bas | Ce qui revient ou reste comme aujourd'hui |
|---|---|---|
| `personal:` | Dokumente, Medizinisch, Schulungen, PSA, Urlaub, Abwesenheiten, Stammdaten, System-Health | tout le reste |
| `durchfuehrung:`, `zeiterfassung:`, `tagesbericht:`, `arbeitsunfall:`, `ln:` | leur carte | tout le reste |
| `qm:` | « Läuft alles so, wie es soll? », aussi dans « Mein digitaler Zwilling » du QM | les nombres du haut, les phases, les espaces, la bande du Zwilling, « Was jetzt bei dir liegt » |
| `controlling:` | la carte, et les phrases de Kosten-Inventar et Kosten-Zuordnung | « Wirtschafts-Alarme » et toutes les tuiles |
| `projekte:` | « Lage der Projekte », « Lage der Projektierung » | la carte du Zwilling et « Heute zu tun » |
| `ressourcen:` | la version riche de chaque carte du Zwilling, l'état des voitures, la liste par personne sans Unterkunft | les cartes du Zwilling, les cartes des voitures, les listes |

**Reste sur place** : avec `projekte:`, une phrase d'aide dans la fiche d'un Leistungsnachweis sans heures (« Dieser Nachweis nennt keine Stunden … »). Ce n'est pas une carte de la page.
**Vu à l'écran**, clés allumées : à 1440 toutes ces cartes, sauf Zeiterfassung (même pièce que Durchführung) ; à 768 et 1906 Durchführung, Abwesenheiten, QM-Übersicht, Personal et System-Health ; à 390 Durchführung, Projekte et Unterkunft. En sombre, cartes ouvertes : Durchführung, QM-Übersicht, Projekte, Leistungsnachweise, Fahrzeugliste et Rentabilität à 1440 ; Durchführung, QM-Übersicht, Projekte, Fahrzeugliste et Unterkunft à 390.
**Tests** : 761 fichiers, 10 572 verts, 4 rouges, les mêmes sur 9b38214723a : `gesten-und-lesungen` (A7), `regles-ecran-app-1219`, `train11`, `band-handeln-1213`. **Pas joué** : la suite entière, `scripts/planspiel-direkt-1223/qm-gesten.mjs` (il doit maintenant ouvrir la carte d'abord).
Images : `bilder-css-buero/karten-unten-1.jpg`, `karten-unten-2.jpg` (monde inventé).

## Suite du lot 22 : `c4/app-css-buero-1223` @ 314434fb246
Repart de `c4/css-spruenge-tel-1223` @ 99ea0224679 (CSS-TELEFON, qui contient b9c19b9046b). En plus, deux bancs que ma branche avait rougis sont verts : `design.schrift-einheitlich` (un 21 px hors de l'échelle, maintenant `--fs-2xl`) et `v10.ein-wort-bricht-nicht` (les noms de la liste WhatsApp ne peuvent plus être coupés au milieu d'un mot ; ils se lisent en entier à 768 et 1050).

## PRÊT, lot 22 (ce qui saute encore au chargement) : `c4/app-css-buero-1223` @ b9c19b9046b (contient les lots 1 à 21)
Base : `c4/next-tout-1223` @ f21b0020aca. Aucune clé de plus, aucune migration, aucun calcul touché. Tous les écrans du bureau de la Geschäftsführung mesurés (66), scène pleine, à 768, 1440 et 1906, `css:info_unten_1223` éteinte.

| Écran | 768 avant → après | 1440 | 1906 |
|---|---|---|---|
| Kosten & Erlöse | 0,54 → 0,02 | 0,29 → 0,00 | 0,18 → 0,03 |
| Mein digitaler Zwilling | 0,54 → 0,05 | 0,37 → moins de 0,05 | 0,47 → moins de 0,05 |
| Unterkunft | 0,52 → 0,05 | 0,47 → moins de 0,05 | 0,43 → 0,07 |
| Durchführung | 0,52 → 0,05 | 0,23 → 0,10 | 0,36 → 0,14 |
| Lage | 0,20 → moins de 0,05 | 0,12 → moins de 0,05 | 0,20 → moins de 0,05 |
| Material | 0,15 → moins de 0,1 | 0,16 → moins de 0,1 | 0,15 → moins de 0,1 |
| WhatsApp | 0,15 → moins de 0,1 | 0,16 → 0,10 | 0,15 → 0,09 |
| Wirtschaft | moins de 0,05 | moins de 0,05 | moins de 0,05 |

**Comment** : la carte du Zwilling de Kosten & Erlöse et de WhatsApp a sa place gardée pendant la lecture (`ZvhPlatz.jsx`) ; si elle ne vient pas, la place se rend après huit secondes. Pour les autres écrans, ce qui suit attend plus bas tant que la lecture court. Avec `css:info_unten_1223` allumée, la carte « neu · V2 » de Fahrgemeinschaft passe sous les propositions.

**Encore 0,1 ou plus, avec la cause**
- Assistent 0,33 (768 : 0,76) : la page descend seule jusqu'au champ de saisie à l'ouverture. C'est le choix de l'écran, pas de la feuille : à Smart de dire.
- Lohn (automatisch) 0,15 (1906 : 0,27) : le Prüfassistent trouve un point de plus après coup, sa phrase prend une ligne. Clé allumée : 0,02.
- Wochenplan 0,12 (1906 : 0,27) : les bandeaux arrivent un par un au-dessus du tableau.
- Tagesberichte · Team 0,12 (768 : 0,33) : l'en-tête est posé une image après l'écran.
- Abweichungen 0,16 (768 : 0,21) : l'écran est court, la bande du bas remonte. Notation 0,19 et Aufgaben 0,12 à 768, Fahrgemeinschaft 0,16 à 768 (0,00 à 1440 clé allumée), Datencenter 0,12 à 1906.
- Environ 0,10 sur les écrans à semaine (Durchführung, WhatsApp, Bestätigungen, Notation, Wochenbilanz) : l'en-tête passe d'une à deux lignes en venant d'un écran sans semaine. Navigation, je n'y touche pas.

**Tests** : 102 fichiers, 1391 verts, 6 rouges, les mêmes sur 7a288d54bcb : `chiffres-zwilling-1215` (cinq), `libellen-1218`. `AppZwilling.jsx` et `f5bAppHosts.js`, figés, ne sont pas touchés. **Pas joué** : la suite entière, Safari, un vrai écran.

## PRÊT, lot 21 (réunion avec la version d'après) : `c4/app-css-buero-1223` @ 7a288d54bcb (contient les lots 1 à 20)
Base : `c4/next-tout-1223` @ f21b0020aca, qui contient déjà le lot 20. En plus : WhatsApp à 1024, « bestätigt » passait sous « Tag zurücknehmen », il se lit en entier. CSS critique refait. Aucune clé de plus, aucune migration.
**Tests** : 58 fichiers sur la première réunion (aff0a2baf50), puis 10 fichiers sur l'état final. Cinq rouges, les mêmes sur aff0a2baf50 sans mes lignes : `agenten-szenario-doppelrolle` ①, `n447`, `n2-faden`, `hint-err-warn-paie` (deux). Planungsassistent et liens « Weiter unten » réessayés dans l'app montée. **Pas joué** : la suite entière, Safari, un vrai écran.

## PRÊT, lot 20 (Lohn & Gehalt, Stammdaten) : `c4/app-css-buero-1223` @ 1938f3ba2f1 (contient les lots 1 à 19 ; remplace ea4f4c271bf)
Base : `c4/app-gesamt-1223` @ 1c4424d65ad, fusionnée sans conflit. Même clé, **éteinte** : `css:info_unten_1223`. Aucune migration. Affichage seulement : aucun calcul de paie touché.

Scène pleine, début du travail depuis le haut de la page :

| Écran | 1024 éteinte → allumée | 1440 | 1906 |
|---|---|---|---|
| Lohn (automatisch), le mois | plus de 1980 → 857 | 2001 → 768 | 1559 → 722 |
| Lohn-Monat, la liste | 587 → 393 | 468 → 290 | 460 → 282 |
| Stammdaten, les fiches | 500 → 196 | 445 → 141 | 445 → 141 |

**Clé allumée**
1. Lohn (automatisch) : le Prüfassistent garde sa place, en haut, dans un cadre qui défile. Le mois commence dessous.
2. Lohn-Monat : « Lohnkosten für die Statistik » passe sous la liste. Stammdaten : « Arbeitszeitregelung an / aus » passe sous les fiches.
3. Stundenlöhne : l'ordre ne change pas, parce que ses textes disent « Ausgangswert oben » et « unten ». Un lien « Weiter unten » mène aux taux par Mitarbeiter.
4. **Correction du lot 19** : dans Rentabilität, l'avis « Rechnungen ohne DATEV-Konto, nicht in der Datei » reste sous les boutons d'export. ea4f4c271bf le descendait : **ne pas allumer la clé avec ea4f4c271bf**.

**Sans clé**
5. Au chargement, 1440 : Lohn-Monat sautait de 0,32, maintenant 0,00 ; Lohn (automatisch) 0,60 → 0,15 (0,02 clé allumée).

**Laissés exprès** : Speicher (sa carte avertit que « Dateien freigeben » efface pour de bon ; un avertissement ne passe pas sous le bouton qui efface). Datencenter (sa carte du Zwilling est déjà sous la liste ; celle-ci commence à 679, après la recherche et les filtres). Lohnabrechnungen, Wochenbilanz, Notation, Verlauf : déjà bons.
**Images** (en haut éteinte, en bas allumée) : `buero-lohn-1440-avant-apres.jpg` ; celles du lot 19 sont refaites. Stammdaten : pas d'image, l'écran montre des noms de clients.
**Tests** : la liste élargie du lot, 383 fichiers joués, plus 30 fichiers sur l'état final. Six rouges à la fin, tous aussi sur la base : `seiten-abdeckung`, `agenten-szenario-doppelrolle` ①, `n447`, `n2-faden`, `hint-err-warn-paie` (deux). `lohn-monat-survol-kontrast-1280` a été rouge une fois dans la grande série, puis vert sur la base et sur l'état final.
**Pas joué** : la suite entière, Safari, un vrai écran, un lecteur d'écran.

## PRÊT, lot 19 (l'information en bas, au grand écran) : `c4/app-css-buero-1223` @ ea4f4c271bf (contient les lots 1 à 18 ; remplace a799a2fa987)
Base : `c4/app-gesamt-1223` @ f5824bffbae. **Une clé neuve, éteinte : `css:info_unten_1223`**, sans migration (fiche `docs/schalter/css-info-unten-1223.md`). Menu, navigation, téléphone et impression ne changent pas.

Scène pleine (noms longs, beaucoup de données). Où commence le travail, mesuré depuis le haut de la page, le pire d'abord :

| Écran | 1024 éteinte → allumée | 1440 | 1906 |
|---|---|---|---|
| Rentabilität (la carte du tableau) | plus de 1980 → 447 | 1899 → 348 | 1717 → 348 |
| Wochenplan (le tableau) | 1891 → 768 | 1542 → 580 | 1377 → 520 |
| Wirtschaft | 1094 → 308 | 825 → 209 | 707 → 209 |
| Kosten & Erlöse | 1099 → 370 | 825 → 209 | 669 → 209 |
| Baustellen-Postfach | 1027 → 240 | 796 → 141 | 640 → 141 |

Mots sur le premier écran à 1440 : Rentabilität 543 → 200, Wirtschaft 293 → 186, Kosten & Erlöse 366 → 215, Postfach 245 → 184. Wochenplan 184 → 246 : ce sont les mots du plan lui-même.
Déjà bons, laissés : Wochen-Übersicht, Projekte, Projektierung, Kostenmodell, Monat. Kosten-Zuordnung garde l'inventaire en tête (ordre du Chef du 25.07.).

**Clé allumée**
1. Ces cinq écrans commencent par le travail ; ce qui informe est dessous, entier, avec les mêmes boutons. Au Wochenplan restent en haut : la barre, le Planungsassistent, « Plan senden », un avertissement, un mode en cours.
2. Une ligne « Weiter unten: … » (Wochenplan, Rentabilität) mène à ce qui est descendu. Les six liens essayés arrivent au bon endroit.
3. WhatsApp à 768 : la carte « jetzt erinnern » arrivait en retard et poussait la liste (0,16). Elle passe sous la liste : 0,03. **Clé éteinte, le saut reste** : sans changer l'ordre, je ne sais pas d'avance si la carte viendra.

**Sans clé**
4. Rentabilität : dans les alarmes, le nom prenait quatre lignes ; il en prend une (il est en entier dans la phrase à côté). « Sortierung » ne touche plus le bord à 1024.
5. Kosten & Erlöse à 1024 : un mot long ne dépasse plus de sa case.

**Tranché par COORD4** : le Planungsassistent reste au-dessus du tableau. Il tient sur une ligne, « Woche vorschlagen » et « Öffnen (10) » ; « Öffnen » le montre à sa place, « Schließen » le referme, « Woche vorschlagen » l'ouvre seul. Essayé dans l'app montée.
**Images** (en haut éteinte, en bas allumée) : `buero-info-unten-1024-avant-apres.jpg`, `-1440-`, `-1906-`.
**Tests** : 255 fichiers, 3727 verts, 5 rouges, les cinq aussi sur la base (`agenten-szenario-doppelrolle` ①, `n2-faden`, `a1-wochenplan-lot2`, `hint-err-warn-paie` deux). Après les retouches : 24 fichiers de styles, 539 verts, les deux mêmes rouges de `hint-err-warn-paie` ; puis, pour le Planungsassistent, 29 fichiers, 259 verts.
**Pas joué** : la suite entière, Safari, un vrai écran, un lecteur d'écran (l'ordre lu et la touche Tab restent ceux d'avant).

## PRÊT, lot 18 (Controlling ne saute plus, WhatsApp) : `c4/app-css-buero-1223` @ b3fe9d72945 (contient les lots 1 à 17)
Base : `c4/app-gesamt-1223` @ 83ebbf8eac0, fusionnée sans conflit. `controlling.js`, `kommunikation.js`. Aucune clé, aucune migration. CSS critique renouvelé. Navigation : rien.

1. **Rentabilität, Kosten-Zuordnung, Kostenmodell, Wirtschaft** : la page sautait de 0,15 (1440), 0,21 (768) et 0,13 (1906) au chargement ; maintenant 0,00 pour les quatre. Même cause, une seule règle.
2. **WhatsApp** : dans la liste, les noms longs étaient coupés ; ils se lisent en entier. La liste est plus large sur grand écran, le nom passe à la ligne sinon.
3. **Kommunikation d'A5, clé `komm:reiter_sichtbar_1223` allumée au banc seulement**, regardée à 1440 et 1906, clair mesuré et sombre mesuré : les sept onglets restent au-dessus de Team, rien n'est coupé ni recouvert. À savoir : la bande est tout en haut dans Team (plein écran) et sous l'en-tête sur les autres onglets.

**Image** : `buero-whatsapp-namen-1906-avant-apres.jpg`.
**Tests** : 214 fichiers, 3411 verts, 4 rouges, les 4 aussi sur la base sans mes lignes : `agenten-szenario-doppelrolle` ①, `a1-wochenplan-lot2` « + Woche », `hint-err-warn-paie` (deux).
**Pas joué** : la suite entière, Safari, un vrai écran.

## PRÊT, lot 17 (fenêtres des autres profils, gestes des Anträge) : `c4/app-css-buero-1223` @ 9dd0f065cac (contient les lots 1 à 16)
Base : `c4/app-gesamt-1223` @ dd285ea2ae1. Aucune clé, aucune migration. CSS critique renouvelé.

1. **Anträge, « → ablehnen », « → stornieren », « → offen »** : mesuré au doigt à 360, 390 et 768, les zones ne se recouvrent pas dans cette base, mais n'étaient séparées que de 6. Il y a maintenant 12.
2. **Fenêtres des 13 autres profils à 1906** : 3404 vues mesurées, clair et sombre ; toutes les formes différentes regardées. Deux défauts, corrigés : le contenu était décalé de 6 par rapport au titre ; « Erlauben » était blanc en sombre, il est doré.
3. Menu de gauche : **rien**. Ordre du Chef de 19:17, la navigation reste comme elle était. Ma règle des initiales est retirée ; elles restent blanches sur l'or en sombre (à lui de dire).
4. Wochenplan : les bandeaux restent à leur place, plus minces. Le tableau commence à 1542 (1440) et 1377 (1906).
5. Un champ d'heure vide a la même hauteur que la date.
6. Kommunikation à deux clics : réglé par la clé d'A5 (`komm:reiter_sichtbar_1223`), ma question du lot 16 tombe. **Pas encore regardé** clé allumée.

**Image** : `buero-erlauben-1906-avant-apres.jpg`.
**Tests**, sur trois états du lot à quelques lignes de CSS près : 235 fichiers (3169 verts), puis 84 et 32 fichiers voisins, puis 9 après la dernière règle. **Dix rouges, tous rouges aussi sur la base sans mes lignes ; un venait de mon lot 14 (`css-start-schirme-1222`), il est corrigé. Restent neuf** : `replis-statique`, `n301`, `p0.design-premium` (100 `!important` pour 99 permis), `zwilling-d2-1218`, `concept-reste-1213-rest`, `hint-err-warn-paie` (deux), `css-seitenweit` (`druck1223.js` et `t3-zentrale.css`), `a1-wochenplan-lot2`.
**Pas joué** : la suite entière, Safari, un vrai écran.

## PRÊT, lot 16 (1906 chez tous les profils, deux clics) : `c4/app-css-buero-1223` @ e4be6ad43d6 (contient les lots 1 à 15)
Base : h96l @ a265c4b333c. `menues.js`, `kommRahmen.css`, un outil (`scripts/css-messung-1223/klicks.mjs`). Aucune clé, aucune migration.

1. **1906, tous les profils, clair et sombre** : 1104 vues mesurées. Aucun bouton étiré par une carte, aucun bouton sous le rond de Josan.
2. Anfragen en sombre : « Dringend » et « 2 dringend » étaient illisibles (contraste 1,54 et 1,37). Corrigé.
3. Le bas de page (bande du Zwilling, pilotage, Josan) attend 0,7 s et paraît une fois la page posée. Rentabilität 0,33 → 0,13, Auditmappe 0,24 → 0.
4. **Deux clics au plus**, compté pour les 15 profils depuis leur écran d'arrivée (menu, puis onglet) :

| Profils | Pas à deux clics |
|---|---|
| Material, Fuhrpark, LN-Büro, Statistik, Projektmanager, Kraftstoff, Lohn, QM | rien |
| Unterkunft, Fahrgemeinschaft | Abwesenheiten |
| Verwaltung | Anträge, Abwesenheiten |
| Administrator, Geschäftsführung, Teamleiter, Einsatzleitung | WhatsApp, Bestätigungen, Durchführung, Anträge, Abwesenheiten |

   Une seule cause : « Kommunikation » ouvre Team en plein écran, menu caché. Il faut « Zurück », puis l'onglet : trois clics.
   **Question au Chef** : deux de ses ordres se contredisent. Le 11.11., Team s'ouvre en plein écran, menu caché. Aujourd'hui, deux clics au plus. Proposition : garder le plein écran et mettre ces écrans en petits liens à côté de « Zurück ». Rien n'est changé sans son oui.

**Image** : `buero-dringend-1906-avant-apres.jpg`.
**Tests** sur ce sha : 235 fichiers, 3176 verts, 0 rouge. Écartés, rouges aussi sur h96l sans mes lots : `audit-schirm-rendu`, `neu-unten-1221`, `app-kopplung`, `mz-1218`, `stufe-v1`. `ln-band-chromium`, joué à part : vert.
**Pas joué** : la suite entière, Safari, un vrai écran.

## PRÊT, lot 15 (fenêtres ouvertes, 1906, clair et sombre) : `c4/app-css-buero-1223` @ 680fbca72f0 (contient les lots 1 à 14)
Base : h96l @ a265c4b333c. `menues.js`, `josanStil.js` (Fuhrpark), une couleur dans `EntlastenFalte.jsx`. Aucune clé, aucune migration.

**Mesuré** : chaque écran de la Chefin à 1906, jusqu'à six fenêtres par écran, 263 fenêtres par thème. **Regardé** : les 63 fenêtres différentes en clair, 30 des 39 fenêtres propres aux écrans en sombre.

1. **Une faute de mon lot 13, corrigée** : « Mein Zugang », « Benachrichtigungen », « Team & Rollen » dans Mein Konto étaient presque invisibles en clair (contraste 1,50). **Ne pas poser le lot 13 sans le lot 15.**
2. Zwilling, « Verteilung » et « Steuerung » en sombre : le voile derrière la fenêtre était gris clair. Il est sombre.
3. « Material als verloren melden » : les dates sont sous leur libellé, comme les autres champs. La règle vaut pour chaque fenêtre.
4. Un bouton long d'une question (« Alle Zuordnungen zurücksetzen ») ne se coupe plus en deux.
5. Übergabeprotokoll en sombre : plus de cadres blancs. « FAVORITEN » à gauche se lit ; un favori long passe sur deux lignes.

**Image** : `buero-fenster-1906-avant-apres.jpg`.
**Tests** : 206 fichiers, 2925 verts, 1 dépassement de 20 s sous charge (`farbe-premium-1213`) : rejoué seul, vert. Écartés, rouges aussi sur h96l sans mes lots : les quatre du lot 14 et `stufe-v1`.
**Pas joué** : la suite entière, Safari, un vrai écran, les fenêtres des autres profils à 1906.

## PRÊT, lot 14 (pages qui sautent, haut du Wochenplan) : `c4/app-css-buero-1223` @ 34dded1ba53 (contient les lots 1 à 13)
Base : h96l @ a265c4b333c. Trois feuilles : `dispo.js`, `koordination.js`, `qm.js`. Aucune clé, aucune migration, aucun code d'écran.

1. **Les pages ne sautent plus au chargement** (dès 768). Mesure du navigateur, 0 = rien ne bouge, au-delà de 0,1 on le voit :

| Écran | 768 avant → après | 1440 | 1906 |
|---|---|---|---|
| Koordination (Lage) | 0,85 → 0 | 0,64 → 0 | 0,36 → 0 |
| GF-Cockpit | 0,59 → 0 | 0,52 → 0 | 0,05 → 0 |
| Projekte | 0,45 → 0,07 | 0,29 → 0,04 | 0,12 → 0,03 |
| Aufgaben | 0,33 → 0 | sous 0,05 → 0 | sous 0,05 → 0 |
| Auditmappe | 0,58 → 0,06 | 0,35 → 0,07 | 0,20 → 0,11 |

   Ce qui se charge garde un écran de place, comme `.skel-lade` le fait déjà. GF-Cockpit : la carte « Ressourcen » tombait tout en haut après coup ; elle est maintenant avec les autres cartes du Zwilling, sous le métier.
2. **Le Wochenplan commence plus haut** (dès 1024) : tableau à 1615 au lieu de 2014 (1440), 1449 au lieu de 1969 (1906), 1974 au lieu de 2317 (1024). Les bandeaux restent dans l'ordre voulu par le Chef ; les petits se mettent à deux ou quatre par ligne. L'assistant au repos est plus court : le vendredi et « Frei geworden » se voient en faisant défiler sa liste.

**Question au Chef** : pour aller plus loin, il faudrait mettre Matrix, Reihenfolge, Optimierbar, Unterkunft, Plan/Ist et Zwilling **sous** le tableau. Ses ordres ont fixé leur place, donc je n'y touche pas sans son oui.

**Images** : `buero-wochenplan-1440-avant-apres.jpg`, `buero-wochenplan-1906-avant-apres.jpg`.
**Tests** sur ce sha : 162 fichiers, 2455 verts. Écartés de cette liste, rouges aussi sur h96l sans mes lots : `audit-schirm-rendu`, `neu-unten-1221`, `app-kopplung`, `mz-1218` (`App.jsx` a changé, leur empreinte non ; et un faux module de test incomplet).
**Pas réglé** : Mein digitaler Zwilling à 768 (0,26), Wochenplan à 1906 (0,09 à 0,24 selon l'essai).
**Pas joué** : la suite entière, Safari, un vrai écran.

## PRÊT, lot 13 (les menus du bureau) : `c4/app-css-buero-1223` @ f892328c37e (contient les lots 1 à 12)
Base : `reprise/c2-h96l-1223` @ a265c4b333c, réunie dans ma branche. Un conflit dans `scripts/planspiel-abnahme-1222/bank.mjs`, résolu : les deux côtés gardés. Aucune migration, aucune clé, aucune donnée.
Une feuille neuve, `src/styles/refonte/menues.js`, à partir de 768 seulement. **La forme change, aucune fonction ni aucun texte n'est ôté.** Au Chef de dire si c'est beau.

1. **Listes de choix**, partout : arrondi 18, lignes de 44, choix sur fond doux avec la coche à droite, barre de défilement fine.
2. **Cloche** : plus de carte dans la carte ; Heute, Woche, Monat, Alle dans une seule bande.
3. **Fenêtres** : titre clair, plus de bandeau marine. **Recherche** : une liste, plus une boîte par ligne. **Questions** : même forme.
4. **Barre du haut** : icônes sans cadre. **Onglets** : l'ouvert a un fond doux et un trait doré. **Menu de gauche** et tiroir à 768 : même forme.
5. Vus en chemin, en sombre : « Stunden ohne Person » restait blanche sous un texte clair (contraste 1,21) ; sous-titre du Fuhrpark à 3,36. Corrigés (`personal.js`, `josanStil.js`).

**Images** (`inventaire/css-1223/`) : `buero-menus-1440-avant-apres.jpg`, `buero-menus-1906-avant-apres.jpg`, `buero-menus-1906-sombre.jpg`.
**Tests** sur ce sha : 114 fichiers de feuilles et de menus, 1700 verts, 0 rouge (`n301` est vert depuis h96l). Avant la réunion avec h96l : 288 fichiers, 4460 verts, seul `n301` rouge.
**Regardé** : 1440 et 1906 en clair et en sombre, 768 en clair, tiroir de 768 dans les deux. Fenêtres : environ 103 par thème à 1440, pas toutes.
**Pas joué** : la suite entière, Safari, un vrai écran.
**Pas touché** : les menus propres de la Kommunikation et le tiroir de Josan (domaine S).

## PRÊT, lot 12 : `c4/app-css-buero-1223` @ 44a20b88474 (contient les lots 1 à 11)
Base : `reprise/c2-h96i-1223` @ 7bed6130f5b, réunie dans ma branche. Aucune migration, aucune clé, aucune donnée.
**Du code cette fois, pas seulement des feuilles** : `src/lib/smart/josanPlatz.js` (neuf), `JosanKnopf.jsx` (trois lignes), une règle de place dans quatre cartes du Zwilling, et le banc (`bank.mjs`, `woche.mjs`).

1. **Garde-fou** (`scripts/css-messung-1223/`) : bouton plus haut que son texte et deux lignes, texte de bouton hors de vue, mot écrit lettre par lettre, nom sous 10 signes, rond « J » sur un bouton. Option `--voll` : la scène pleine, tout inventé. **Preuve** : sur h96f il voit la capture du Chef à 768, 1024, 1440 et 1906 ; après correction il ne la voit plus.
2. **Le rond « J » ne couvre plus un bouton** (dès 768). S'il y a quelque chose à toucher à sa place, il devient petit et se range dans la marge ; sinon rien ne change. Fenêtre ouverte : il ne bouge pas. Téléphone et app du Mitarbeiter : rien ne change.
3. **Une carte près de boutons** : le même défaut existait dans Fahrgemeinschaft, « Fahrt bearbeiten » : carte de 162 de large et 532 de haut. Corrigé dans la carte elle-même, donc partout où elle est posée dans une grille. Anträge : la Vorschau ouverte prend la moitié de la ligne, la liste ne la coupe plus. Bestätigungen, « Rückmeldung erfassen » : pareil.
4. Vus en chemin : Lage à 1024, « Sicherungsposten » s'écrivait sur huit lignes ; Unterkunft, noms coupés à la moitié et lien en bleu du navigateur ; Wochenplan, « Frei geworden » à 768.

**Images** (`inventaire/css-1223/`) : `buero-antraege-offen-1906`, `buero-fahrt-bearbeiten-1440`, `buero-rond-josan-1440` (`-avant-apres.jpg`).
**Tests** : 86 fichiers voisins, 1884 verts, 1 rouge : `n301`, « un seul portail ». Il réclame une ligne pour `planspielFassung/stopp/StoppEmpfang.jsx`, arrivé avec h96i ; pas à moi.
**Regardé, scène pleine** : Anträge, Fahrt bearbeiten, Bestätigungen à 1440 et 1906 en clair, 768 et 1440 en sombre. Unterkunft Bedarf et Baustelle ouverte en clair seulement.
**Pas joué** : la suite entière, Safari, un vrai écran. Garde-fou, tous les profils du bureau sur tous les écrans à 1440 en clair, **fini** : 552 vues, aucun bouton étiré ni couvert ; reste au Wochenplan quelques noms de 9 signes sur deux lignes. À 768, 1024 et 1906 : chaque écran une fois.

## Lots 1 à 11 (dans le lot 12) : `c4/app-css-buero-1223` @ fc4713ef7f3
**Prendre ce sha, plus 77d5d5af2f2** : il corrige un rouge du lot 1 que ma première liste de tests ne contenait pas (`v10.ein-wort-bricht-nicht-in-der-mitte`).
Base : `c4/app-css-socle-1223` @ 7614daafc8d (contient `reprise/c2-h96-tete-1223` @ 3ad4ba9ac80). **À réunir après CSS-SOCLE.**
Aucune migration, aucune clé, aucune donnée, aucun code d'écran : des feuilles seulement, des lignes ajoutées, rien d'enlevé.

**Lot 1, visible (sans clé : défauts certains)**
1. Wochenplan : les noms se lisent en entier. À 1440 on lisait « Linus Tan… », « Dario … ». Les cartes gardent toutes la même taille (204 de haut au lieu de 176 à 1440).
2. Projektierung : « Zur Schicht » était hors de l'écran à 768 ; la liste des dossiers tient à 1440 ; à 1024 elle glisse, ses boutons restent visibles.
3. Stammdaten : « Bearbeiten » n'est plus coupé.
4. Digitaler Zwilling, 1440 : « Entscheidungen » tient dans sa tuile.
5. Fuhrpark : « Verbunden », « Bearbeiten » et « Löschen » sur une ligne. Projekte : cartes décollées.

**Lot 2, visible (sans clé)**
1. Anträge : « Genehmigen » faisait 306 de haut et l'aperçu s'écrivait une lettre par ligne. L'aperçu a sa ligne sous les boutons.
2. Durchführung, Präsenz-Kontrolle : à 768 les heures étaient coupées (« 07:0 ») et l'état passait sous les boutons. Tout se lit ; au-dessus de 1200, titres et lignes sont sur les mêmes colonnes.
3. Lage : le bandeau va jusqu'au bord ; la place du bouton J n'est plus réservée deux fois.
4. Koordination, Meine Aufgaben : cartes et notes décollées, le lieu et son repère sur une ligne.

**Lot 3, visible (sans clé)** : Tagesübersicht (icônes au milieu, « ablehnen » à côté de « bestätigen »), Kosten-Zuordnung et Kostenmodell (valeur choisie entière, libellés alignés), Wirtschaft (champ « Frist » avec son cadre, textes pâles lisibles), Audit-Mappe (tableau entier à 1024), Verlauf, Mein Konto, Übergabe-Protokolle.

**Lot 4, visible (sans clé)** : Datencenter (les gestes d'un document étaient coupés à droite à 1440), Abwesenheiten (« Krankmeldung ohne AU » tombait mot par mot), Dokumentation, Dokumente & Befähigungen, Abweichungen, Kosten & Erlöse, Fahrgemeinschaft.

**Lot 5, visible (sans clé)** : Auto ↔ Mitarbeiter, Fahrten, Kosten, Zahlen-Cockpit, Rentabilität, Überwachung, Notation ; la carte du Zwilling ne colle plus à la carte du dessus, partout où je l'ai vue coller.

**Lot 6, visible (sans clé), tablette** : « Zuordnen » tient dans le tableau d'Auto ↔ Mitarbeiter à 768 ; le nom et le lieu du matériel se lisent et « × » reste visible ; « Marge » garde son retrait.

**Lot 7, visible (sans clé)** : l'éditeur d'une Baustelle (Wochenplan, clic sur une carte) prenait la largeur de son contenu : 1695 dans un écran de 768. Sa droite était coupée, à 1024 aussi. Il tient à toutes les largeurs. Dans son tableau : nom entier, un seul cadre autour de la fonction, avis de contrat en petit texte, puce de l'Unterkunft plus recouverte. À 768 et 1024 les deux tableaux glissent encore un peu dans leur cadre.

**Lot 8, visible (sans clé)** : Kraftstoff en sombre, « Tag » était illisible (texte clair sur or) ; Fahrzeugpostfach en sombre, l'icône de « Postfach öffnen » se voit ; TÜV & Wartung, la date reste sur sa ligne ; Alle Aufgaben, les champs du filtre ont la même hauteur.

**Lot 9, visible (sans clé)** : « Stunden ohne Person » (Zeiterfassung) avait son titre et « Schließen » cachés sous la barre du haut, à 768 et à 1440 ; Ziele, « Weitere Empfänger » : cases et noms se mélangeaient, chaque case est maintenant avec son nom ; Abweichungen, les listes de choix avaient deux cadres.

**Lot 10, visible (sans clé)** : Urlaub, « bearbeiten » : l'avis « laut Register » recouvrait le champ « Genommen », tout se lit, et « Speichern » reste visible à 768 ; Stammdaten, Kombinationen : le Kürzel se lit en entier à 768 ; Material-QR : « Zurück » sur une ligne.

**Lot 11, visible (sans clé), tablette** : ce qui passe à la ligne dans l'en-tête d'une carte garde le retrait du titre (Bestätigungen, Auto ↔ Mitarbeiter, Material-QR) ; Lohn (automatisch) : le montant et son « € » restent ensemble.

**Images avant et après** (`inventaire/css-1223/`) : `buero-urlaub-bearbeiten-1440`, `buero-stunden-ohne-person-768`, `buero-editeur-baustelle-768`, `buero-wochenplan-1440`, `buero-stammdaten-1440`, `buero-zwilling-1440`, `buero-projektierung-768`, `buero-antraege-1440`, `buero-praesenz-768`, `buero-tagesuebersicht-1440`, `buero-kostenmodell-1440`, `buero-auditmappe-1024`, `buero-datencenter-1440`, `buero-au-fehlt-1440`, `buero-rentab-1440` (`-avant-apres.jpg`), et `buero-projektierung-liste-1440-apres.jpg` (deux dossiers inventés, posés à la main dans la page).

**Tests joués** : 214 fichiers voisins, 3850 verts, 2 rouges. L'un venait de moi (lot 1) : corrigé, puis rejoué avec ses voisins, 251 verts. L'autre est déjà rouge sur la base : `kraftstoff/kommentar-label-chromium`, « ablehnen, seul 320×800 » (téléphone, pas à moi). eslint propre.
**Lots 6 et 7** : 273 fichiers, 4652 verts, 1 rouge : le même `kommentar-label-chromium`, corrigé chez CSS-SOCLE (5358793d0e8), absent de ma base. Réunion à blanc avec CSS-SOCLE @ 1798456ce18 et avec CSS-TELEFON @ fe950c9cab1 : aucun conflit (chacune seule, pas les trois ensemble).
**Lots 8 et 9** : 300 fichiers, 4982 verts, 3 rouges. Un est le même `kommentar-label-chromium`. Deux venaient de moi (`contrastes-coordinateur`, cadre des champs QM) : corrigés, puis rejoués avec leurs voisins, 276 fichiers, 3576 verts.
**Lot 10** : 5356 verts, 13 rouges : le même `kommentar-label-chromium`, et 12 dans `hint-rot-urlaub-zahlfeld-chromium` (ma règle ôtait le cadre rouge du message d'erreur). Corrigé, puis les 99 fichiers voisins rejoués : 1460 verts, seul reste `kommentar-label-chromium`.
**État final (lots 1 à 11)** : 328 fichiers, 5368 verts, 1 rouge, toujours `kommentar-label-chromium`.
**Pas joués** : la suite entière ; 34 bancs de navigateur de ma liste, que le dépôt tient hors suite (`serveur-ausschluss-1219.json`) ; Safari ; un vrai écran.
**Regardé** : tous les écrans du bureau en clair à 1440, chacun chez un seul profil. 768 et 1024 : tous mesurés et regardés (haut de page), en clair. Sombre : tous mesurés à 768, 1024 et 1440, tous regardés à 1440. Fenêtres et formulaires ouverts : 35 écrans, quelques fenêtres chacun, à 768 et 1440 en clair ; pas toutes les fenêtres de l'app. Tous les écrans de tous les profils : mesurés à 1440 en clair ; sombre à 1906 : les 37 écrans qui manquaient, mesurés et regardés. Détail : `inventaire/CSS-BUERO.md`.

**Erreur de ma part, réparée** : la première image `buero-stammdaten-1440` (commit précédent du bus) montrait trois prénoms des comptes de démonstration de l'app. Elle est remplacée. L'ancienne reste dans l'historique du bus : je ne réécris pas l'historique. À savoir pour toutes les fenêtres : l'écran Stammdaten du banc montre ces comptes ; ne pas publier cette partie.
