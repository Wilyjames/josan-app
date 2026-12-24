# Écrans des Leistungsnachweise : avant, aujourd'hui, remis (LOTS-RESTES, 24.12.2026)

App montée, même monde inventé (4 projets Büro). Avant : a638160e5ba, clés du 22.12. Aujourd'hui : e693a0bb127, clés du 22.12. plus celles de COMPTE-CLES-1224.
Inventaire : profil Chefin à 1440. L'endroit des LN préparés : aussi LN-Management à 1440 et Chefin à 390.

| Écran | Avant | Aujourd'hui | Cause | Remis |
|---|---|---|---|---|
| LN préparés par projet Büro | Archiv › Postfach › Projekte, 3 clics ; 10 LN « Vorbereitet » | même place, 3 clics ; 2 « Vorbereitet », 8 « Ausgefüllt » | mot changé par b797267b28a (23.12.) ; la place sous « Archiv » date d'avant le 22.12. | **c4/h98-ln-vorbereitet-1224 @ 4fb394e9b20** : onglet « Vorbereitete LN der Projekte » sous « Zu prüfen », 1 clic ; le mot « Vorbereitet » revient ; l'ancien chemin reste |
| Zu prüfen | là | là | | |
| Fehlend | jours à venir ouverts dans la liste, avec « Sakra anschreiben » | jours à venir repliés sous « Kommen noch » | S5, 23.12. : un jour pas encore travaillé ne manque pas | rouvert : c4/h110-ln-kommen-offen-1224 @ 69aebacb263 |
| Abrechnung (RE setzen, Rechnungen, Tankbelege) | là | là ; la Baustelle de la facture est proposée d'elle-même | | |
| Woche (Präsenz, Vorbereitung, Ausgabe · Rückgabe) | là | là | | |
| Archiv (8 onglets) | là | là | | |
| Archiv › Postfach, la liste (Teamleiter et LN-Management, 1440 ; relevé de MA-RECETTE) | entière, page de 6 171 | dans une boîte, page de 1 947 | listenBox1224.js, 24.12. | **c4/h98-ln-liste-ganz-1224 @ e769ea9a080** (sur b57acb64781) : entière au bureau, page de 5 032 ; la boîte reste au téléphone |
| La même liste, le contenu | 32 lignes | 22 | postfachAdapter.js, S5, 23.12. : un jour refusé marquait toute la semaine comme refusée | rien à remettre : les 10 lignes de moins sont 5 jours acceptés, montrés à tort comme refusés et manquants |
| Postfach, les filtres au téléphone | visibles | derrière « Filter » | 1fdb5598e05 | déjà fait par C4, 00fa4b61903 |
| Bande « LN fehlt › » en bas | là | remplacée par une autre phrase de Josan | règle de la Lage, pas du module | |
| Projekte, la liste | là | là, avec « Lage der Projekte » en plus | | |

Pas regardé : le détail d'un projet (P1), les autres profils, 390 hors de l'endroit des LN préparés, les écrans du 21.12. et du 14.12.
Comparaison faite sur les titres, onglets, boutons et colonnes visibles ; pas sur chaque texte.

## Les quatre projets d'Offenbach (24.12., 09:00, app montée, LN inventés, 1440 et 390)
| Endroit | 12. et 22.12. | b57acb64781 | Commit | Remis par |
|---|---|---|---|---|
| Woche › LNW-Vorbereitung (« Pflichtangaben nachtragen ») | les quatre, nommés, « Dokument öffnen » | trois encore là (Arbeitszeit manque), Marktplatz tombé (« Sakra » seul) | b797267b28a, 23.12. 10:05 (« Sakra » n'est plus un manque d'un LN Büro) | c4/h110-lnw-vorbereitung-1224 @ 9adadf8e733 |
| Archiv › Postfach › Projekte | « Vorbereitet · zu ergänzen » | « Ausgefüllt · zur Unterschrift » | le même | h110 (« Vorbereitet · zur Unterschrift ») et l'onglet sous « Zu prüfen » |
Le Postfach est sous « Archiv » depuis 7118fbabdfc (03.12., clé ln:struktur_1203, allumée le 03.12. vers 21:36).
LN sans lnProjekt : ils n'ont jamais quitté ces deux endroits. Les versions du 14. et du 21.12. ne sont pas comparées en entier. Images : bilder-LOTS-RESTES.

Corrigé le 24.12., 09:40 : trois des quatre LN (Arbeitszeit manquante) étaient restés dans « Pflichtangaben nachtragen » ; seul Marktplatz en était tombé. La carte neuve montre les quatre.
Lots suivants : 66ae8682fd8 (l'heure de « Bearbeiten » ferme le manque), 90d9dd37c00 (liens « → Wochenplan », étiquettes). Heures payées : 811 tables et clés comparées avant et après la saisie, ni plan, ni Ist, ni Lohn ne changent.

24.12., heure du Wochenplan (369099f699f) : joué dans l'app, données inventées, Chefin, 1440 et 390, clés de production : heure prise, rendue, reprise, une ligne prise, signature du bureau, libération ; après la libération, plus aucun geste du plan. Essais : 5155 verts sur 486 fichiers, 2 gardes de texte rouges, mises à jour et revertes. Images : bilder-LOTS-RESTES/plan-neu-*.jpg.

## Du LN préparé à « Akzeptiert » (24.12., 12:00, app montée, données inventées, 1440 et 390)
| Pas | Résultat |
|---|---|
| Bureau : heure, signature, « Zur Unterschrift senden » | marche |
| Sakra, Heute › Zur Unterschrift › « Bauüberwacher unterschreiben lassen » | marche, au doigt (390) : le nom est déjà là, « Fertig », état « unterschrieben » |
| Bureau, « Vorbereitete LN der Projekte » | le LN signé tombait dans la partie repliée : visible maintenant (1771faa644f) |
| « Annehmen » | caché derrière « … » (déjà le 22.12.) : visible maintenant ; avant d'accepter, l'app nomme ce qui manque (Blockschrift sur papier), « Trotzdem annehmen » |
| « Archivieren » | gris tant que la semaine n'est pas close, avec le motif : inchangé |
Rouges aussi sur la production seule : aud-d11-kraftstoff-leitstand, audit-knopf-ohne-grund, band-handeln-1213.

## De « Akzeptiert » à « RE gesetzt » (24.12., 12:10, 1440 et 390)
- Un LN accepté par document sort de « Fehlend », entre dans « Abrechnung › RE setzen », et « RE setzen ✓ » le range sous « Erledigt ». Mon doute de 12:00 (le 15.12. annoncé manquant) venait de mon LN inventé, qui portait de faux numéros de Schicht : pas un défaut de l'app.
- Vrai défaut trouvé en le vérifiant : « Zeile aufnehmen » ne rangeait pas la Schicht de la ligne. Réparé, b553a9053b0 ; « Rückgängig » la retire. 2963 essais verts.

## Tout le module LN, 22.12. contre maintenant (24.12., 12:20)
Avant : a638160e5ba avec CLES-AVANT-1222-CORRIGE. Maintenant : h176 plus nos trois lots, clés de production. 15 onglets. À 1440 : Chefin, LN-Management, Qualitätsmanagement, Teamleiter. À 390 : Chefin, LN-Management, Teamleiter. Einsatzleiter, Projektmanager et Verwaltung n'ont pas le module dans le banc, avant non plus. Compté : titres, boutons et champs visibles, boutons hors de l'écran, boîtes neuves.
| Écart | Cause | Suite |
|---|---|---|
| « Akzeptieren » d'une carte entière gris tant que chaque fichier n'a pas été ouvert | clé `ln:box_datei_zuerst_1223`, A2, 23.12., tranchée par COORD4, pas une règle du Chef | éteindre la clé ; prouvé : un clic suffit, le jour refusé reste refusé (515bb0c4c38 ne dépend pas de la clé) |
| Archiv › Postfach à 390 : filtres derrière « Filter » | 1fdb5598e05 | remis : 989cac77b1b, douze champs visibles à 390, comme avant |
| Longues listes dans une boîte à 390 | ordre du Chef, 24.12. | rien |
| Rechnungen à 1440 : une table dans une boîte neuve de 558 px (`table-scroll ts-karten`) | listes du bureau | chez CSS-BUERO (« bureau sans boîtes ») |
| Qualitätsmanagement : « LN anfordern », « Aus Datencenter zuordnen » partis | 75d1e1b860a : le serveur les refusait | rien, droits inchangés |
| « LN anfordern » devenu « Erneut erinnern » ; une carte déjà vérifiée passée sous « Erledigt » | état juste | rien |
| LNW-Vorbereitung : puces « Alle, Sakra, Funktionscode » absentes | dans l'essai, les seuls LN incomplets sont ceux des projets, maintenant dans leur carte | rien |
Aucun bouton hors de l'écran, aucune page trop large.

## Kaiserlei : six nuits (20:00 à 06:00) au Wochenplan, pas au LN (24.12.)
Images : `bilder-LOTS-RESTES/kaiserlei-sechs-naechte-1440.jpg` et `-390.jpg` (noms inventés).
Rejoué dans l'application, à 1440 et à 390 : 6 clics, 6 nuits au LN avec leur Schicht, une feuille de plus, « Rückgängig » rend le LN d'avant.

### Les gestes
1. Menu « Leistungsnachweise », puis « Woche », puis « LNW-Vorbereitung ».
2. En haut, « Vorbereitete Leistungsnachweise der Projekte », carte « Kaiserlei ».
3. Avec 691b117f3c4 : « Alle übernehmen », un seul clic pour toute la carte (heures, Schichten, lignes). Sinon : sous « Plan seither geändert », chaque ligne « neu im Wochenplan: 20:00–06:00 » : bouton « Zeile aufnehmen ». Une fois par personne, 6 clics.
4. Une erreur ? « Rückgängig » sur la même ligne.
5. À faire avant la signature et avant « Zur Unterschrift senden » : après, les boutons n'existent plus.

La ligne peut dire autre chose, selon ce que le LN porte déjà. Le nombre de clics reste le même, un par ligne :
| La ligne dit | Bouton | Lot nécessaire |
|---|---|---|
| « neu im Wochenplan: 20:00–06:00 » | Zeile aufnehmen | b553a9053b0 |
| « hier 22:00–06:00 · im Wochenplan 20:00–06:00 » | Übernehmen | a292993343e, sinon la Schicht reste « Fehlend » |
| « 20:00–06:00 · im Wochenplan jetzt in einer anderen Schicht » | Übernehmen | a292993343e |

Laquelle : lignes 401 à 405 de `LN-OFFENBACH-lecture.sql`, essayée sur le banc dans les trois cas.

## « Alle übernehmen » (24.12., 13:10)
Images : `alle-uebernehmen-1440.jpg`, `-390.jpg` (noms inventés). Un clic : 1 heure et 8 lignes prises, 6 nuits couvertes, une feuille de plus ; « Alle rückgängig » rend le LN d'avant. Le LN est le même qu'avec les boutons un par un, en une seule écriture. Une ligne refusée est laissée et dite.
Boutons : tous sur la même colonne et de la même largeur, à 1440 et à 390.

## LN d'un projet « Infrago Büro », Kunde sans LNW-Typ
Avant : modèle LNW-FWD, « LNW-Typ des Kunden bestätigen », « keine Datei hinterlegt ». Maintenant : modèle InfraGO, numéro T-2026-0001, prêt à signer, et le Postfach mène au document. La fiche et le nom du Kunde passent avant le projet. Un LN déjà né en FWD attend « Nach Plan aktualisieren », puis garde son numéro.
