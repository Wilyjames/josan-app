# Un mot, un nombre · JUMEAU-1 · 24.12.2026

Demande : comparer tous les nombres de même nom entre les onglets de la ville, et avec la Lage du bureau, sur le même monde.
Monde : le banc (tout est inventé), Geschäftsführung, jeudi 24.12. au soir. Les nombres sont lus **à l'écran**, jamais dans le code.

L'épreuve reste :
- `seite/abnahme/test-64-gleiche-zahlen.mjs` : la ville contre elle-même (exemple de la série) ;
- `seite/abnahme/gleiche-zahlen-lage.mjs <app> <app bâtie> [clés]` : la ville contre la Lage et le Wochenplan, 40 secondes ; sort en erreur au premier écart.

## Les écarts trouvés

| Nombre | Endroit 1 | Endroit 2 | Le calcul juste | Corrigé où |
|---|---|---|---|---|
| offen ab jetzt | Woche 60 | Vom Ziel her, Geht es auf?, Bester Plan 67,5 | 67,5 : une place demandée et sans nom compte ses heures | app d953ed3fe08 |
| Stunden der Woche | Woche 435 | Geht es auf? 442,5 | 442,5 : même cause | app d953ed3fe08 |
| zu retten | Woche 0 | Bester Plan 22,5 | 22,5 : le plan entier, pas cas par cas | page, LOTS-VILLE d330f33537b |
| bleibt offen | Woche 60 | Bester Plan 45 | 45 = 67,5 moins 22,5 | page, LOTS-VILLE d330f33537b |
| offen, schon vorbei | Woche 120 | Geht es auf? 157,5 | 37,5 : une équipe qui a travaillé n'est plus « ouverte », et une Zusage qui manque n'est pas « ouvert » | app 69c5711050f, page 5e1e2331fd1 |
| besetzt | Geht es auf? 217,5 | le reste de la semaine donne 337,5 | 337,5 : les heures déjà travaillées sont tenues | page 5e1e2331fd1 |
| Offen (en haut à gauche, « Geht es auf? ») | 225 | partout ailleurs 67,5 | 67,5, et la case dit « Offen ab jetzt » | page 5e1e2331fd1 |
| gearbeitet, seit Montag | Woche 150 | Lage « Durchgeführt » 225 | 225 : personne par personne, avec la règle de la Lage (constat, Ist-Zeit, présence ou Leistungsnachweis) | app d953ed3fe08 et 34b4e8174c0 |
| heute untergebracht | aperçu 6 | maison Unterkunft 7 | 7 : la personne dont le séjour n'est pas confirmé a aussi un lit | page 0e24e11cd8e |
| Bedarf an Betten | aperçu « – » | maison 6 | 6 | page 0e24e11cd8e |
| Fahrzeuge | aperçu « 4 von 10 » | le Fuhrpark a 8 véhicules | 4 sur 8 : un Führerschein et une remarque étaient comptés comme véhicules | page 0e24e11cd8e |

## Après
18 nombres comparés, 18 égaux. Avec la Lage : gearbeitet 225 = 225, geplant 322,5 = 322,5, Bestätigt 53,3 manquent = 53,3.

## Autres mots, pas des écarts
- Stunden der Woche : ville 442,5, Wochenplan 435. La ville compte aussi la place sans nom.
- Lage « beauftragt » 450 : avec les équipes annulées.

## Encore ouvert
1. **In Gefahr** : en haut « In Gefahr ab jetzt 112,5 Std., 5 Schichten » à côté de « KW 52 », mais une des cinq est lundi 28.12. Jusqu'à dimanche : 90 Std., 4 Schichten. Le nombre est juste, la case ne dit pas jusqu'à quand. → LOTS-VILLE (texte).
2. **Beispielhausen Bf, vendredi** : la ville dit « offen » (une personne absente, TÜV passé). La Lage écrit en haut que cette équipe « gilt nicht als besetzt », et plus bas « zu bestätigen ». → JUMEAU-2 (Lage).

Images : `bilder-J1-NG/J1-59-{woche,betrieb,geht-es-auf}-{vorher,nachher}.png`.

# Suite : Einsatzleitung, avec la Lage et le Wochenplan (24.12., 20:50)

Même épreuve, même monde : `DROLE=einsatzleiter node abnahme/gleiche-zahlen-lage.mjs …`.

| Nombre | Endroit 1 | Endroit 2 | Le calcul juste | Corrigé où |
|---|---|---|---|---|
| Schichten bestätigt | Lage 52/58 | Wochenplan 375 Std. = 50 fois 7,5 | 50/58 : une personne absente n'a pas « bestätigt » | app c9f910360d9 |
| Personen heute | ville 11 | Lage 10 | 10 : la onzième est malade | page 2a921a818fb |
| Abwesend heute | ville 2 | demandes accordées 3 | 3 : la même personne, encore dans le plan | page 2a921a818fb |
| Noch nicht abgerechnet | ville 0 | Geschäftsführung 13 | ce profil ne reçoit pas ces cas : « nicht gelesen », jamais 0 | page 2a921a818fb |
| Leute bestätigt | Wochenplan 397,5 pendant 1,5 seconde | puis 375 | 375 : pas de nombre avant d'avoir lu les messages « Kann nicht » | donné à A1 (App.jsx) |

Après : 17 nombres comparés en Einsatzleitung, 17 égaux ; Geschäftsführung 21 sur 21. Les autres nombres ne sont pas montrés aux deux endroits pour ce profil (l'épreuve le dit).

# Suite : Verwaltung, Fuhrpark, Material, et le téléphone (24.12., 21:20)

Chaque profil contre SON écran d'origine : `DROLE=verwaltung|fuhrpark|material BREITE=1440|390 node abnahme/gleiche-zahlen-lage.mjs …`. « Disposition » n'est pas un profil de l'app : c'est le domaine de l'Einsatzleitung, déjà fait.

| Profil | Nombre | Ville | Écran d'origine | Résultat |
|---|---|---|---|---|
| Verwaltung | Anträge warten | 3 | Anträge : 2 ouverts + 1 échange | égal |
| Verwaltung | Heute abwesend | 3 | Abwesenheiten 3 | égal |
| Verwaltung | Nachweise abgelaufen oder bald | 3 | Dokumente & Befähigungen 3 | égal |
| Fuhrpark | Fahrzeuge heute | 4, mais deux fausses voitures | Auto ↔ Mitarbeiter 4 | corrigé : les quatre qui roulent vraiment |
| Fuhrpark | Frist oder Mangel | 2 | TÜV & Wartung 2 | égal |
| Fuhrpark | Werkstatt | 1 | TÜV & Wartung 1 | égal |
| Material | Unter Minimum | 3 | Material 3 | égal |
| Material | Fehlt einer Baustelle | 2 | Material 2 | égal |

## Trouvé et corrigé en chemin (page 35bc466b774)
1. « Fahrzeuge unterwegs » comptait les voitures qui ont un chauffeur et pas de Frist. Deux qui roulent aujourd'hui manquaient, deux qui ne roulent pas y étaient. Maintenant : celles que le plan fait rouler aujourd'hui, et le titre est « Fahrzeuge heute ».
2. Fuhrpark, « 4 Fahrzeuge warten : Versicherung, TÜV oder Werkstatt ». C'était faux : il manque la signature. Maintenant « Übernahme nicht unterschrieben ».
3. Material, « 3 Artikel warten : Ausgabe aus dem Lager fehlt ». C'était faux : le stock est sous le minimum. Maintenant « Bestand ist zu klein ».
4. Profil Material, « Noch offen im Lager » disait toujours 0. Maintenant toutes les choses ouvertes de la maison.
5. « bei 1 steht kein Haus dabei » alors que le lit existe (faute de mon lot d'avant) : corrigé.

## Pas des écarts
- Lage Verwaltung « Anträge entscheiden 1 » : ce que ce profil peut décider lui-même ; la ville montre les 3 qui attendent.
- Unterkunft « offen » 8 lits pour la KW 52, ville 6 : deux séjours sont déjà passés (Modellingen, lundi à mercredi) ; la maison le dit.

## Résultat par profil et par largeur (nombres montrés aux deux endroits)
| Profil | 1440 | 390 |
|---|---|---|
| Geschäftsführung | 21 sur 21 (à 20:30) | 19 sur 19 |
| Einsatzleitung | 17 sur 17 (à 20:50) | 16 sur 16 |
| Verwaltung | 19 sur 19 | 19 sur 19 |
| Fuhrpark | 19 sur 19 | 19 sur 19 |
| Material | 18 sur 18 | 18 sur 18 |

Images : `bilder-J1-NG/J1-62-{1440,390}-{betrieb,fuhrpark,material}-{vorher,nachher}.png`.

# Suite : Mitarbeiter et Teamleiter au téléphone, avec le Lohn-Monat (24.12., 21:55)

Monde inventé, 390 px. Quatre personnes : équipe de jour, équipe de nuit, semaine courte, malade.

| Personne | Heute (KW 52) | Plan | Stunden, décembre | Lohn-Monat, décembre | Résultat |
|---|---|---|---|---|---|
| Enno (jour) | 5 Schichten | 5, 37:30 | 18, 144:00, dont minimum +9:00 | 18, 135:00 + Aufstockung (9 h) | égal |
| Arvid (nuit) | 4 Schichten | 4, 30:00 | 14, 112:00, dont minimum +7:00 | 14, 105:00 + Aufstockung, Nachtzuschlag 14 fois | égal |
| Sverre (semaine courte) | 2 Schichten | 2, 15:00 | 10, 80:00, dont minimum +5:00 | 10, 75:00 + Aufstockung | égal |
| Dario (malade dès mercredi) | 5 Schichten, « Nächste Schicht : Fr. » | 5, 37:30, dont 3 « abwesend » | avant : 120:00 avec jeudi ; après : 112:00 | avant : 15 avec jeudi ; après : 14 | ÉCARTS, voir dessous |

Les Zuschläge ne sont pas affichés au Mitarbeiter ni au Teamleiter ; seul le Lohn les voit. Rien à comparer là.

## Écarts
1. **Lage, « Schichten bestätigt »** : 53/58 avant qu'un planificateur ouvre le Wochenplan, 50/58 après. Corrigé par moi : la Lage lit l'absence dans les Anträge (app 8a9b71fa904). Vu sur une base neuve : 50/58 tout de suite (Einsatzleitung, Teamleiter, Geschäftsführung).
2. **Même cause au Wochenplan** (397:30 puis 375:00) : corrigé par moi (app 8a9b71fa904), 375:00 dès l'ouverture, à 390 et à 1440. Il reste un éclair « 0/15 · 0:00 Std. » au tout premier chargement, avant que les réponses soient lues : la pastille est dans App.jsx → A1.
3. **Même cause aux heures et au Lohn** : tant que personne n'a ouvert le Wochenplan, le jour de maladie de jeudi compte comme travaillé (Stunden 8:00, Lohn 15 jours au lieu de 14, en plus des 3 jours « Krank »). La marque « Abwesenheit, Zuweisung prüfen » est écrite par l'écran du Wochenplan. Sur le banc, l'absence est posée directement en base ; je n'ai pas éprouvé si l'accord d'une demande dans l'app écrit déjà cette marque. → fenêtre du Lohn, avec A1.
4. **Heute du Mitarbeiter malade** : la carte du haut dit « Nächste Schicht: Fr., 07:00 », alors que la personne est malade jusqu'à dimanche ; le jumeau, juste dessous, dit bien lundi 28.12. « Diese Woche » compte aussi 5 Schichten. Image `bilder-J1-NG/J1-64-dario-heute.png` → fenêtre du téléphone (`src/modules/ma-design/MaHeute.jsx`).

# Suite : les Schichten sans personne et sans fonction (24.12., 22:35)

Le monde du banc n'en avait pas, l'épreuve ne pouvait donc pas voir l'écart de la production. Nouveau monde inventé : `seite/abnahme/welt-ohne-funktion.mjs` (trois Schichten vides, une annulée). Pour rejouer : `WELT=abnahme/welt-ohne-funktion.mjs JOSAN_APP=<app> node abnahme/gleiche-zahlen-lage.mjs …`.

| Nombre | Avant | Après |
|---|---|---|
| offen, Woche en chargeant | 94,5 Std. | 67,5 Std. |
| offen, Bester Plan, Geht es auf?, Vom Ziel her | 67,5 Std. | 67,5 Std. |
| Stunden der Woche | 469,5 et 442,5 | 442,5 partout |
| les trois Schichten vides | nommées dans aucun plan | « Nicht mitgerechnet: 3 Schichten ohne Person und ohne Funktion » (Woche : 27 Std. à une personne chacune) |
| gearbeitet, ville contre Lage | 225 et 225 | 225 et 225 |

Résultat : 19 nombres sur 19 égaux ; deux ne se comparent pas pour ce profil, comme avant.

# Suite : « Start » de Wily contre les écrans (24.12., 23:40)

App `c4/jumeau1-1224` sur zug39-stand-2258, monde inventé, clés `josan:wily_plattform_1224` et `josan:wily_startseite_1224` allumées au banc, le soir et le matin (10:00). « Écran » = la page que la carte ouvre.

| Profil | Carte de « Start » | Écran | Résultat |
|---|---|---|---|
| les quatre | Bei dir | la phrase de la Lage, au même instant (Geschäftsführung 38 et 38, Einsatzleitung 19 et 19, Fuhrpark 7 et 7, Lohn 5 et 5) | égal |
| Geschäftsführung (matin) | Heute im Einsatz : 10 | Lage : 10 Leute ; ville : 10 heute | égal |
| Geschäftsführung, Einsatzleitung (soir) | Morgen im Einsatz : 7 | Wochenplan de vendredi : 8 inscrits, 1 absent | égal |
| Geschäftsführung, Einsatzleitung | Nächste 72 Stunden : 1, et 4 avec trois Schichten sans fonction | Wochenplan : Fr 2, Sa 1, So 1 Posten offen | égal |
| Einsatzleitung (matin) | Beginn in 24 Stunden : 2 nicht bestätigt | Lage : « Bestätigungen nachfassen », 2 Leute | égal |
| Fuhrpark | Führerscheine : 1 läuft ab | Führerscheine : « 1 läuft bald ab » | égal |
| Fuhrpark | Fahrzeuge : 2 Schichten ohne passendes Fahrzeug | Auto ↔ Mitarbeiter : « Punkte warten 2 » | égal |
| Fuhrpark (soir) | Übergabe-Protokolle : 6 fehlen | Übergabe-Protokolle : « Fahrer laut Fuhrpark ≠ letztes Protokoll (6) » | égal |
| Lohn | Tankbelege : 2 fehlen | Kraftstoff : « 2 Tankbelege FEHLEN » ; ville : 2 | égal |
| Lohn | Durchführung : 16 | Durchführung : 14 cette semaine, plus 2 de la semaine d'avant | égal ; la carte dit maintenant « 7 Tage » |

Écarts corrigés à la source (app d75dea8c832) :
1. la bande sous « Start » : « in deiner Lage wartet etwas » comptait 75 cas ; maintenant 21, comme la Lage ;
2. « Alle zeigen (107) » sous « 41 Sachen », dans « Heute » et dans la Lage : le bouton ne montre un nombre que si c'est celui de la phrase ; « Mein Überblick » aussi ;
3. « Heute » dit la phrase de la Lage, au lieu de « 41 Zeilen, 173 Fälle » ;
4. au Lohn, rien n'est à lui : « Dir selbst ist nichts zugeteilt. Du siehst 7 Sachen mit » dans « Heute » et dans la Lage, comme sur « Start ».

Pas comparés : la ville dit « Fälle », « Start » dit « Sachen ». Ce sont deux comptes (un Fall réunit plusieurs Sachen, et la ville n'y met pas tout) ; les mots sont différents, je n'y ai pas touché.

Épingles de la scène : les 15 des quatre profils ouvertes une par une, chacune montre autant de lignes que son nombre.
