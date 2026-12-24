# Les lots pas encore en production, un par un · 24.12.2026, 11:24

Compté contre la production **h176, 2cb1d990d49**, avec toutes les branches du dépôt : les deux comptes et les anciens lots depuis octobre. Le contenu est comparé ligne par ligne, pas le nom. Fait par l’ancien COORD2.

## 1. Le compte

| 8233 branches | |
|---|---|
| 5285 | en ligne, telles quelles |
| 1059 | en ligne, le même contenu sous un autre numéro |
| 1322 | sans code d’app : pages, essais, outils |
| **567** | **pas entièrement en ligne ; chacune a son verdict dans `BRANCHES.tsv`** |

| Les 567 | |
|---|---|
| 292 | remplacé par une version plus récente |
| 82 | dans la file, un lot après l’autre |
| 64 | rien à elles : tout est déjà en ligne |
| 38 | contenu en entier dans un autre lot |
| 26 | abandonné, avec la raison |
| 17 | en cours chez une fenêtre, pas fini |
| 13 | dans la paie, lots h199 à h201 |
| 11 | repris, en ligne |
| 8 | à ne pas poser |
| 7 | migration déjà en base, il manque seulement le fichier dans le code |
| 5 | attend un mot du Chef |
| 3 | brouillon, page ou réunion d’essai |
| 1 | à joindre au lot du bureau (h195) |

**Rien de fini n’est perdu.** Les derniers doutes ont été relus : la Freigabe pendant une lecture tombée (140ef68bf8d) est faite par 9844c5790fa ; les liens « Direkt zu » ont été retirés sur ordre du Chef le 23.12. à 23:05 (b78faf67951) ; la pièce « Ausgesetzt » était une règle inventée, retirée.

## 2. Ce qui part, dans l’ordre (45 lots)

La file prête pour la chaîne : `outils-coord2/lots/reihe-complete.txt`. h168 est déjà en test. **La file entière a été réunie à blanc à 11:21, lot après lot : 37 entrent sans rien toucher, 2 demandent de régénérer un fichier calculé, 6 ont un conflit, écrit dans leur ligne.**

| Lot | sha | Ce qui change |
|---|---|---|
| h168 | 5d337c8940a | Fuhrpark : « Vorschlag übernehmen » de nouveau sous la liste, comme le 22.12. |
| h182 | 285419308ed | Paie : décompte des heures, deux cas limites (journée payée deux fois, décompte perdu) |
| h161 | b69f9a9ba41 | Kraftstoff au téléphone : les trois longues listes défilent chacune dans leur boîte |
| h143 | ba2ca4afedf | Fuhrpark, « Fahrten je Fahrzeug » : tous les véhicules se lisent de nouveau l'un sous l'autre, au bureau et au téléphone (Z3 ; bâti sur 375269eeb08, h157) |
| h132 | fe28966acf6 | Wochenplan comme le 22.12. : le bouton s'appelle de nouveau « Entwurf zeigen » avec sa phrase d'exemple ; Planungs-Fälle : un bouton par jour visible sans clic ; la tuile « Stunden im Spiel » est de nouveau là, sans mesure elle di Vérifié par A1 avec le bon « avant », à 1440, 390 et 360. |
| h178 | 99f1eb48df2 | Wochenbilanz au téléphone : « Material im Einsatz » et « Auto · Kraftstoff » de nouveau ouverts, comme le 22.12. ; page de 7 040 px au lieu de 30 305 |
| h179 | bc243b80ac3 | Kraftstoff au téléphone : les derniers boutons de chaque feuille sont visibles |
| h174 | 69aebacb263 | Leistungsnachweise › Fehlend : « Kommen noch » est de nouveau ouvert, comme avant le 23.12. |
| h130 | 6bbe5a175eb | Mitarbeiter, sans réseau : un Tankbeleg pas encore parti dit « Beleg wartet auf Netz » au lieu de « wird geprüft », et sous Urlaub, Krank, Gespräch, Vorschuss ou Tausch on lit « Noch auf deinem Telefon » au lieu de « liegt beim Bü |
| h142 | 5f688365560 | Durchführung : « … übereinstimmende gesammelt feststellen » et les contradictions Plan / Ist sont de nouveau au-dessus des Beendete Schichten, au bureau et au téléphone |
| h114 | 8de4f3902e2 | Sakra, « Zeiterfassung — mein Team » : les trois choix Baustelle, Person et Erfasst von sont de nouveau là, comme avant le 23.12. |
| h140 | af59a75ea23 | Leitwerk : Dienste der nächsten 24 Std., Ausfallpunkte et Optionen sont de nouveau là sans ouvrir le Wochenplan, avec ce qui manque (lit, véhicule, matériel) ; les échéances pareilles tiennent sur une ligne et ne poussent plus le  |
| h141 | bd005399450 | Akte d'une Baustelle : ce qui y est relié (Schichten, LN, Aufgaben, Fahrten, Marge) se lit de nouveau sans clic, comme avant le 23.12. |
| h162 | 7b4bff24135 | Projekte : la page d'un projet montre ses LN préparés, avec les mêmes mots et le même nombre que l'onglet « Vorbereitete LN der Projekte », et « Öffnen » y ouvre ce LN. Projektierung : toutes les Schichten sans Sicherungsplan sont |
| h144 | 2a51ae8914f | Material : l’Echtzeit-Übersicht montre de nouveau 200 lignes, 10 au téléphone |
| h169 | ad84d4dd2ae | Bisherige Ansicht au téléphone : la ligne « Echt · Echte Daten · Stand » est de nouveau visible sous Karte et Liste |
| h170 | 2cf5c6d0ef9 | Steuerpult (« Bisherige Ansicht ») : l'Administrator retrouve Einstellen, Motor et Ketten ; aujourd'hui personne ne les voit, car la page attendait la Geschäftsführung et le serveur l'Administrator. Phrase du Chef, 23.12. à 14:53  |
| h158 | a8a670e55b1 | Fichiers : quand le stockage ne répond pas, l'app ouvre le fichier depuis la base après quelques secondes au lieu d'une erreur après 30 s ; un fichier enregistré ne reste plus « en attente » sur l'appareil ; et le J5 de MA-2 (base |
| h160 | db3bdaf21ab | Après une panne, l’app relit tout de suite ; le bureau ne dit plus cinq minutes « nicht gelesen » |
| h181 | 277ef9f04f1 | Après une panne du serveur, « Die Gesamtschleife ist noch nicht gelesen » disparaît avec le reste (10 s au lieu de 93 s dans l'app montée), une seule lecture de plus |
| h167 | b58d90bde5d | Un Urlaub annulé ou raccourci pendant une panne : les jours reviennent seuls sur le compte au retour du serveur, une seule fois **Juste après : clé fix:urlaub_nachholen_1224 = an.** |
| h164 | 82f72c3a898 | QM-Übersicht : les numéros « Aufgabe » de chaque Raum sont revenus, et les « Regeln, die noch keinem Raum zugeordnet sind » se voient de nouveau sans rien déplier |
| h165 | c07ba6afb65 | Tagesberichte, stock de la semaine : les cinq cas les plus pressants se voient tout de suite, « Alle anzeigen » ouvre le reste |
| h154 | 38cef096a40 | Anträge sur tablette : le texte d'une demande n'est plus écrasé à côté du bouton (109 px, maintenant 281) |
| h155 | 83d08122181 | Rien à voir : les mêmes styles, posés plus vite (K11 mesure −20 % sur la Lage, −34 % sur le Plan) ; comparé sur 32 états clair et sombre, 0 différence |
| h145 | 9a893b19cc3 | Le jumeau répond dès le premier cas et dit sur combien de cas il s'appuie ; plus aucun « Zu wenig Daten » à cause d'un minimum inventé (Vorschläge, Lernen, Was wäre, Rücklauf der LN, Erfahrung, Auffälligkeiten, Ville-Prognose) |
| h146 | 3cbf5028f3e | Josan répond à vingt questions de plus, dites comme on parle, pour chacun de quatorze profils du bureau ; ce que l'app ne tient pas, il le dit |
| h116 | ee42844390c | Leistungsnachweis « Annehmen » pendant une panne : la décision part seule au retour du réseau, une deuxième n'efface plus la première. Plus de « von jemand anderem geändert » quand c'est la même personne. Une décision refusée rest |
| h166 | 31d6c349832 | Projekte: Feld « Auftragssumme (netto) », werktags lässt Feiertage aus À la réunion : un seul fichier de papier à régénérer (WORTLAUT-ABDECKUNG.md). |
| h148 | 08acdc77901 | Bureau : quand le serveur refuse une lecture, Fuhrpark, Unterkunft, Projekte, Finanzen, Lohn, QM, Anträge, Kraftstoff, Material et Bestätigungen disent « nicht gelesen » avec « Erneut laden », au lieu de « 0 » ou « alles in Ordnun |
| h118 | 6a7b2a986a2 | Handy: die ersten drei Dinge von « Bei dir » sofort lesbar; Koordination, Radar und Knopf J sagen dieselbe Zahl |
| h171 | 09ff4f9e3d7 | Das Band oben sagt dasselbe wie die Karte À la réunion avec h145 : `ZwillingBefund.jsx`, garder les deux changements (déjà réunis dans dc7258ff8f9, prendre ce fichier de là, pas la branche). |
| h127 | 7dddbe4a723 | Ketten et faits publiés : un papier dont le type n'est plus dans les Stammdaten s'appelle « Dokument » avec sa date, même si son nom paraît anodin ; qui a le droit médical lit le vrai nom **Juste avant : migration 20261224003100 en production.** |
| h125 | 5661b96ba88 | Mitarbeiter : « Tutorial » est revenu dans le menu du portrait et « Ersteinrichtung ansehen » dans le Profil, comme le 22.12. ; et un téléphone réglé sur un autre pays montre la bonne semaine et la bonne fin de Schicht. Contient 9 |
| h126 | 713d76dd742 | Prognose ab der ersten gemessenen Woche **A besoin de 20261224003100 (et de 003000, déjà là).** |
| h149 | 6a2d26dbae1 | Planspiel, Regler : « Rückgängig » remet un objectif standard (le 95 % général, par exemple) ; avant, il effaçait celui d'un profil et ne pouvait pas reprendre le général |
| h150 | f027b20fbf7 | Rien de visible : essais du serveur réparés |
| h183 | 1f0a59207b9 | Rien de visible : quatorze fichiers d’essais réparés À la réunion : deux fichiers d’essais (`_commitsApp1223.js`, `signale.test.js`), garder les deux côtés. |
| h184 | 6626b03a415 | Recherche : la date d’une Entscheidung se lit 22.12.2026 |
| h185 | 0cb30ea50d6 | ORDRE DU CHEF : Kraftstoff, Material, Projekte, Wirtschaft : prévision dès la première valeur **Se heurte à h126 dans `verlaufEhrlichText.js` et `prognoseVerlauf.js` : même fenêtre, Z4 les réunit, ou poser h185 avant h126 et réunir h126.** |
| h188 | a8b3d83c40d | Plan du Mitarbeiter : initiales plus lisibles |
| h190 | 01c22fbd776 | Rien de visible, trois essais réparés |
| h191 | 2b6d7cfb330 | Rien de visible, essais du LAUF 4 |
| h192 | e2c81c747d7 | Stunden sans repli ; sans effet tant que ma:platz_1223 est éteinte À la réunion : une fiche de papier. |
| h193 | 05436c62443 | Sans effet tant que seite:ein_block_1224 est éteinte À la réunion avec h171 : une ligne d’App.jsx. Sans effet aujourd’hui, donc en dernier. |

## 3. Retenus : ce qui manque pour chacun (15 lots)

| Lot | sha | Ce qui change | Ce qui le libère |
|---|---|---|---|
| h180 | 740abb6dc00 | Mitarbeiter, Heute : l'ordre du 22.12. est de nouveau en haut ; « Als Nächstes » et « Morgen » viennent juste après « Noch offen » | MA-1 revérifie l’ordre avec le bon « avant » |
| h135 | be91c3880f6 | Stammdaten au bureau : entières comme le 22.12., les cartes neuves tout en bas, « Planung nach Vertrag » à sa place du 22.12. ; au téléphone : une ligne par rubrique, Mitarbeiter ouverte, « Alle öffnen » ; toutes les personnes dan | S2 revérifie avec le bon « avant », puis clé stammdaten:wie_vorher_1224 = an |
| h163 | 488ada20abf | Téléphone : les filtres du LN-Postfach, toutes les sections des Stammdaten et des Dokumente, la semaine des Leistungsnachweise et les listes courtes d'Unterkunft, Fahrgemeinschaft, QM et Anträge se voient de nouveau sans clic | CSS-TELEFON donne un nouveau sha, sans les Stammdaten ni la part Dokumente |
| h147 | c457ba53f02 | Entscheidungen, « Übernehmen » : à deux en même temps, une seule décision compte et l'autre voit laquelle et par qui ; après une panne, le reste nomme chaque pas ouvert, « Plan senden » compris ; ce qui est déjà en place compte co | Z3 compare onze fichiers rouges et joue les parties 7 et 8 |
| h186 | 1df6f530741 | ORDRE DU CHEF : prévision dès la première semaine close | poser d’abord la migration 20261224003600, test puis production |
| h187 | d14d4b60956 | L’Administrator règle à partir de combien de cas le Zwilling agit plus seul | poser d’abord la migration 20261224003800, puis clé zwilling:schwellen_admin_1224 = an |
| h189 | 7065af8b6c0 | Josan à la voix, une journée sur la route | régler le conflit dans AssistentFrage.jsx |
| h194 | e312c99f89b | Anträge ne se fige plus (remplace h119) | Z1 compare six essais rouges à la production |
| h195 | 155e0d809b7 | Bureau : Kosten, Lohn-Monat, Zwilling-Steuerung, Wochenplan, Stammdaten sans boîtes (remplace h115 et h138) | CSS-BUERO y joint 2caac606744 et joue les essais |
| h196 | 7c1ea8d38cb | Zahlen-Cockpit ouvert à sa place (remplace h131) | essais après la réunion S5 et Z0 |
| h197 | 7b48407b725 | Krank et Schicht le même jour : une journée n’est payée qu’une fois | ABNAHME-2 joue cinq cas à l’écran, puis clé lohn:krank_tag_antwort_1224 = an |
| h198 | 6bb58787d4c | LN d’Offenbach : bouton « Uhrzeit aus dem Wochenplan · Übernehmen » | LOTS-RESTES joue l’essai large et l’app une fois, puis il passe DEVANT TOUS les autres |
| h199 | 40f84e9d7cc | Paie, lot 1 | A6 y réunit 285419308ed, 2280ed5fffa et 083a8cbc9ce, refait les registres ; migration 20261224003500 |
| h200 | 011c41a5d6b | Paie, lot 2 : congés et passage d’année | après h199 ; migration 20261224003700 ; en production AVANT LE 31.12. |
| h201 | c8f1a8fa0f4 | Paie, lot 3 | après h200 |

Ne plus poser : c597a0bc2b8 (h115) et 6d5b7a96da7 (h138), remplacés par h195 ; e35d3479aac (h119), remplacé par h194 ; fd414232aea (h131), remplacé par h196 ; bbe13972203 (h113), plus nécessaire depuis que `css:info_unten_1223` est éteinte.

## 4. Commencés, pas finis : la fenêtre du même nom continue

| sha | branche | état |
|---|---|---|
| 458643840dc | `c4/h98-dispo-tag-2-1224` | (A1) : Disposition, à moitié |
| 81a9fba88fc | `c4/cles-avis-1224` | (A4) : quatre clés réparées, deux essais rouges à comparer à h176 |
| 1589e9bfa6f | `c4/lohn-ablage-monat-1224` | (A5) : hauteur du mois et dépôt du mois fermé, un conflit listenBox1224.js |
| 5d2131c95bf | `c4/paie-leitstand-1224` | (A6) : Leitstand, jamais essayé, ne pas poser |
| 99c936af9c2 | `c4/paie-ecrans-1224` | (A6) : écrans de la paie, attend une relecture |
| b4806b14fc5 | `c4/blatt-fuss-1224` | (CSS-TELEFON) : boutons finaux, aucun essai |
| b9e6c305d6d | `c4/std-ueberall-1224` | (K7) : « Std. », trois rouges, ne pas poser |
| 08abcb18b83 | `c4/seite-app-1223` | (LOTS-VILLE) : la ville, migrations 003300 et 003400 |
| af9da22b783 | `c4/ma-fahrt-wartet-1224` | (MA-1) : la phrase ne change pas à l’écran, ne pas poser |
| 6a2d617c2dd | `c4/paie-nummer-1224` | (MA-2) : aucun essai n’a tourné |
| 92ea98bc854 | `c4/ma3-beleg-sicher-1224` | (MA-3) : Tankbeleg gardé sur le téléphone |
| af8899afe1f | `c4/ma-schlange-1224` | (MA-TELEFON) : code fini, deux fichiers rouges à comparer |
| eca8218e693 | `c4/projekte-warte-1224` | (P1) : « Wird gespeichert … », pas vu à l’écran |
| d7948e463eb | `c4/s1-panne-suche-1224` | (S1) : recherche en panne, outils seulement |
| 2da0253ddf4 | `c4/s2-panne-1224` | (S2) : une source en panne à la fois |
| e71aaeb83e5 | `c4/z0-stadt-oben-1224` | (Z0) : la ville d’abord au téléphone, un essai pas lancé |
| 0435e57e58a | `c4/h98-erste-oeffnung-app-1224` | (Z1) : la ville plus vite, ne pas poser |

## 5. Deux travaux prêts qui ne sont pas des branches

1. **La compression des fichiers, `perf:brotli_1221`** : programmée, essayée et contrôlée depuis le 22.12., jamais allumée, et personne n’a écrit pourquoi. Gestes exacts : `CLES-PAS-ALLUMEES.md`, partie 1.
2. **Onze migrations déjà en production, sans leur fichier dans le code** (partie 6). Un lot pour SRV2 : rien de visible, mais une base neuve serait fausse sans elles.

## 5 bis. Le serveur : trouvé à 11:23

| Quoi | État | Geste |
|---|---|---|
| **La cloche « Kraftstoff über der Wochenschätzung »** | **morte en production : la clé `kraftstoff:alarm_server` est allumée, donc l’écran se tait (`VerbrauchWoche.jsx`, l. 252) ; mais la fonction du serveur qui devait la poser, `ks-schaetz-waechter`, n’a jamais été mise en ligne, et aucune horloge ne l’appelle. Compté : 0 cloche de ce genre en production** | **tout de suite : retirer la clé `kraftstoff:alarm_server`, l’écran pose de nouveau la cloche. Ou poser la fonction `ks-schaetz-waechter` et son horloge, puis garder la clé** |
| La fonction `kartenlink` | la version du 24.12. est en test, pas en production. Celle de production envoie encore le nom « josan » aux services de cartes ; la neuve envoie un nom neutre | la poser en production. Elle était liée par erreur à la migration 20261224000100, abandonnée |
| La fonction `adressen` | en test seulement, essai abandonné : `fix:adressen_server_1224` marche sans elle | l’enlever du test |
| `assistent-ki`, `backfill` | seul un commentaire ou un numéro a changé | rien |
| `konfig`, `notify`, `push-dispatch` | posées le 23.12. à 13:37 | rien |
| 68 tâches de fond | toutes en marche ; les huit qui manquent par le nom sont remplacées par `signale-v2` | rien |

## 6. Les migrations

Prochain numéro libre : **20261224003900**. Production : 1 865 au registre, test : 1 875, fichiers dans h176 : 1 845.

| Migrations | État | Quoi faire |
|---|---|---|
| 20261224003100 | en test | en production juste avant h127 |
| 20261224003600 · 003800 | écrites | juste avant h186 · h187 |
| 20261224003500 · 003700 | écrites | avec la paie, lot 1 · lot 2 |
| 20261224003300 · 003400 | écrites | avec la ville (LOTS-VILLE) |
| 20261223644000 (07ce2752562), 646000, 662100, 662200 ; 20261224001100, 001200 (edef1252ab8), 001400 (5bcc6f88bf5), 001500 (835f7297cc9), 001600 (2215d928926), 001900 (89c4c6b47db), 003000 | **en production, sans fichier dans h176** | SRV2 ramène les onze fichiers ; fca45b4af5b en porte une partie |
| 20261219506321 | ses trois colonnes existent dans les deux bases, la ligne du registre manque | rien ne presse |
| 20261223520400, 540100 | écrites | **restent dehors, on ne les pose pas** (COORD, 24.12., 21:43) : elles touchent des droits et l'argent |
| 20261223550000, 637000, 664000 ; 20261224001700, 003200 | écrites | **attendent un mot du Chef** : elles touchent des droits ou l’argent |
| 20261223150700, 160000, 160100, 160200, 420000, 540200, 630000, 666000, 674000, 684000, 20261223030000 ; 20261222121000, 126000, 181000 ; 20261224000100, 001300, 001800 | remplacées ou annulées | **jamais** |
| 20261223550002 · 20261224000700 · 009900 | anciens numéros | remplacés par 003500 · 003300 · 003700 |
| 20261220700100 à 700600, 20261223030100, 631100 | pour une base neuve seulement | SRV2 |
| 20261217201700 · 20261219630000 | jamais jugées avant aujourd’hui | la première rappelle son Tagesbericht à la Lohnbuchhaltung, la seconde change un droit : ne pas les poser |
| 20261026220000, 20261104030800, 20261119200000, 20261122060000 | en test seulement | rien à faire |

## 7. Ce qui attend un mot du Chef

e3a244494f6 (001700, « Ja » à un ordre) · e2158bba1a0 (003200, la cloche et les papiers médicaux) · 4db4ce33b8c (637000 et 664000, fichiers) · ef5bead0580 (550000). Il a dit : les droits restent comme ils sont. Ne pas poser.

## 8. Refaire ce compte

`outils-coord2/inventaire/` : `jemals.mjs` (toutes les branches contre la production), `liste.mjs` (le verdict), `enthalten.py` (contre les lots ouverts), `branches.py` et `lots.py` (ces deux pages). Une fois par jour, et chaque fois que le Chef demande si rien n’est oublié. Environ trois minutes.
