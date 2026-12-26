# Écrans neufs ou changés : premium ou pas (ordre du Chef du 24.12., 15:45)

« Ce ne sont que des écrans premium qui doivent être à la production. » Règles : `PREMIUM.md`, et les couleurs, tailles et boîtes de la maison. C'est le Chef qui dit si c'est beau ; ici, on dit ce qui empêche un écran de partir.
Verdicts : **peut partir** · **à refaire** (avec la liste) · **refait** (avec le sha).

## Bureau (CSS-BUERO) : 768, 1024, 1440, 1906, clair et sombre

| Écran | Avis (bureau) | À poser avec lui |
|---|---|---|
| Carte « Bester Plan » au-dessus de « Plan senden » (5f92d6ed473) | **oui** | la fenêtre « Übernehmen » refaite : 85b01834586eac0188c6f53baf296f7499a8b8bc, `c4/buero-uebernehmen-1224` (claire dans l'app claire, états à droite, rien répété, « Ja » et « Abbrechen » toujours visibles) |
| « Neue Baustelle: ab wann » (39c76953f64) | **oui, avec** | 9834e3bd924fc1ed2d4d08322e37abe18dac458b, `c4/buero-karte-baustelle-1224` (réglages − et +, la date en titre, trois jours pareils ne se répètent plus) |
| Page calme : Zwilling-Steuerung et Vergleich (train 27, clé allumée) | **oui** | rien |
| Page calme : Mein Überblick (train 27, clé allumée) | **oui** | petit reste pour JUMEAU-2 : « Alle zeigen (22) » à côté de « 40 Zeilen », dire de quoi 22 est le compte |
| Ville calme | **oui pour la page de** 5c2077789bcf2e1d08738a6f569728e65b381ee9 | la page du train 27 n'est pas encore la ville calme : clé allumée, elle reste celle d'aujourd'hui (112 boutons, 300 mots). Ne pas l'annoncer avant que LOTS-VILLE l'ait bâtie |

Images : `captures/ruhe-1224/bureau-avis-zug27.jpg`, `bureau-uebernehmen.jpg`, `bureau-neue-baustelle.jpg`, `bureau-tafel-1440.jpg`.

### « Besserer Plan » : fenêtre « Übernehmen » (FONCTIONS-1, 6f3de539209) — **à refaire**
Image : `images-fonctions-1/05-bester-plan-uebernehmen-1440.png` (1440, app claire ; les autres tailles et le sombre manquent).
1. **La même chose dite trois fois** : le titre, puis « Warum » avec la même phrase mot pour mot. « Warum » doit dire la raison (qui manque, quel jour), ou disparaître ; les 22,5 Std. vont sous le titre.
2. **Le lit compté deux fois** : « Bett fehlt » et « Unterkunft suchen für … » sont la même tâche, puis « Noch offen: … » les redit en une phrase, avec deux points à la fin (« Uhr.. »). Une seule ligne ; la phrase s'en va.
3. **Ordre** : ce que l'app va faire est sous le bord de l'écran, alors que c'est la question posée. D'abord les pas (« 4 von 6 »), ensuite ce qui reste ouvert, une ligne chacun.
4. **Alignement** : l'état (« noch zu bestätigen ») passe sous le texte à la quatrième ligne et reste à droite aux autres. Toujours à droite, le texte se coupe avant.
5. **Deux heures différentes** : « Stand 15:06 » et « Stand 16:06 ». Une seule, en bas.
6. **Tailles** : le texte d'un pas est plus grand que son titre. Titre 15, détail 12,5, texte 14.
7. **Couleur** : fenêtre sombre au bouton blanc dans l'app claire. À vérifier dans les deux thèmes ; bouton plein de la maison.
Bon : un seul bouton plein, il dit le nombre de pas ; « Abbrechen » à côté.

### « Besserer Plan möglich » : carte au-dessus de « Plan senden » (FONCTIONS-1, puis MA-TELEFON) — **pas encore jugé**
L'image à 1440 ne montre que le bas de la carte. On y voit « FEHLT NOCH » en majuscules : à écrire « Fehlt noch ». MA-TELEFON refait l'habillage (`c4/ma-bester-plan-1224`) ; je juge son image.

### Ville calme : panneau de droite, Simulation, Verlauf — **refait**
`c4/buero-stadt-ruhe-1224` : le problème avant le lieu, les cas 2 et 3 sur une ligne, « Alle 19 Fälle » n'est plus sous le bouton à 1024, plus de « Vorschlag keiner » ni de trois zéros, cinq tailles. Images : `captures/ruhe-1224/bureau-tafel-*.jpg`.

### Strategie (Zwilling-Steuerung › Vergleich) — **refait, essais en cours**
`c4/buero-jumeaux-1224` : cinq colonnes serrées → une ligne nom et gain, puis hypothèse, contrôle et boutons sur toute la largeur ; vu à 390, 768, 1024, 1440, 1906, clair et sombre. Et « Alles anhalten » à côté du titre à 1024.

## Telefon (MA-TELEFON)
Regardé en images dans l'app montée, données inventées. Images : captures/premium-1224/ et captures/ruhe-1224/.
**Passage complet** sur zug23 et zug25 : les 68 écrans de la Geschäftsführung à 390, clair et sombre, et à 360 ; onze écrans de l'app du Mitarbeiter à 390, clair et sombre, en partie à 360. Ce qui n'était pas premium est refait ci-dessous ; le reste peut partir. Ensuite : 60 sous-onglets et 8 fenêtres de la Geschäftsführung (390, clair et sombre), puis les treize autres profils du bureau (390, clair et sombre). Pas regardé : un vrai téléphone, Safari.

| Écran | Lot | Premium ? | Ce qui manquait | État |
|---|---|---|---|---|
| « Besserer Plan möglich », au-dessus de « Plan senden » | FONCTIONS-1, 5f92d6ed473 | **oui**, à 390 clair et sombre | un mot : « +22,5 Std. besetzt » | peut partir ; feuille « Übernehmen » : **oui** aussi (0430a689888, puis a02c45d045d), 390 et 360, clair et sombre |
| « Ab wann geht ein ganzes Team? » | JUMEAU-3, abe0723764d, puis 1d46a88b613 | **oui** | ronds au trait du navigateur | refait : trait de la maison, « − » gris à zéro |
| Fahrgemeinschaft, « echte Daten » | c4/ma-premium-telefon-1224 @ f20d38b26cf | non | un bloc de texte gras | refait : un chiffre, une note, une ligne par proposition |
| Heute du Mitarbeiter | idem | non | « Stand » et « Aus deinem echten Plan » en pastilles criardes | refait : texte calme |
| Verlauf | idem | non | police de machine, auteur en pastille | refait |
| « Warum? » des lignes du Zwilling | idem | non | le mot se mettait n'importe où dans la ligne | refait : toujours dessous, au même bord |
| Zahlen-Cockpit et avertissements | idem | non | surface manquante, bouton tantôt à gauche, tantôt à droite | refait |
| Lohn, recherche | idem | non | champ étroit | refait : toute la largeur |
| Material, « Materialprüfung vor Einsatz » | idem | non | à 360 la date était coupée (« AB 2… ») | refait : « fehlt 3 Stück · Probeheim Strecke · ab 24.12. » |
| Rentabilität, pastille « Status » | idem | non | pastille étirée à 44 px | refait : 24 px à voir, 44 px à toucher |
| Mein digitaler Zwilling, calme | 577dd7a75c4 | oui | | dans zug26 |
| Ville, calme | 8ee584e7568 | oui | | chez LOTS-VILLE |
| Zwilling-Steuerung, calme | JUMEAU-3, a6e4669f1a1 | en haut oui | les pages d'hier restent ouvertes dessous, 7 000 px (ordre du Chef) | rien à refaire |
| Wily, bureau au téléphone et Mitarbeiter | c4/ma-wily-telefon-1224 @ 8c82df28105 | non | deux cadres, onglets sur deux lignes, 36 faits aussi gras, « Ja » peu visible, propositions en escalier | refait |
| Wily, le micro (`josan:stimme_geraet_1224`) | c4/ma-tasten-telefon-1224 @ 1d46a88b613 | non | « Ich höre zu » avant d'écouter ; pour cent dans le champ ; l'accord disait que la voix part ailleurs | refait, joué avec le vrai moteur (52 MB) |
| Les suites avant un geste (`zwilling:folgen_vor_geste_1224`) | idem | non | la boîte coupait la réponse, boutons en escalier | refait : « Ansehen » en feuille par-dessus l'écran |
| `zwilling:wege_messen_1224`, `zwilling:ziel_fahrer_zuerst_1224`, `josan:wily_stimme_1224` | idem | **oui** | rien de neuf à l'écran (une phrase au plus) | peut partir |
| Ville calme, version du train 30 (`zwilling:ruhe_1224`) | LOTS-VILLE, ab885e8dbd5 | **oui** (écran d'accueil, 390 clair et sombre, 360) | | peut partir |
| `zwilling:nacht_probe_1224` | SMART-3 | **oui**, 390 clair et sombre | | peut partir |
| `zwilling:stadt_sprechen_1224` | SMART-1 | **oui**, 390 clair | sombre pas regardé | peut partir |
| `ma:zwei_geraete_1224` | MA-3 | **oui**, 390 et 360 | l'encadré de connexion était vert (« fini ») | doré, dans c4/ma-fenster-telefon-1224 |
| `zwilling:ziel_drei_plaene_1224` | SMART-4, puis c4/ma-tasten2-telefon-1224 @ 4f85e6e706f | **oui** avec la réparation | quinze fois « Nachweis offen » | refait : nom à gauche, Ruhe à droite |
| `zwilling:ln_ruecklauf_karte_1224` | JUMEAU-3 61b0e5d38df, puis c4/ma-ln-ruecklauf-b-telefon-1224 @ 46e5189eb42 | **oui** avec la réparation | semaines en liste à puces | refait : une ligne par semaine |
| Kraftstoff, Zeiterfassung, Kompass, Zahlen-Cockpit | c4/ma-fenster-telefon-1224 @ 7029245b3e8 | non | onglets sans effet visible, dates coupées, boutons morts | refait, 390 et 360, clair et sombre |
| « Alle Aufgaben », Berichte, Fuhrpark, Material, Dokumente, Kraftstoff | c4/ma-profile-telefon-1224 @ 90f3c52de96 | non | filtres toujours ouverts, boutons en escalier, pastilles trop hautes | refait, 390 clair, 360 sombre |
| Team › Chats, clavier ouvert | idem | non | l'en-tête du fil sortait de l'écran | refait, 390 clair et 360 sombre |
| Phrase simple du Zwilling (`josan:zwilling_eins_1223`) | Z0, 0ce7ef8a715 | **oui** | | peut partir |
| « Was wäre, wenn … » dans Finanzen | S5, 7e17228612e | **oui**, 390 clair et sombre | | peut partir |
| `zwilling:nacht_woche_1224`, `zwilling:schon_ausgefallen_1224` | SMART-3, 97bc6b94c11 | **oui**, 390 clair et sombre | icône à la hauteur de la première ligne (petit) | peut partir |
| `zwilling:autopilot_bericht_1224` | SMART-3, 97bc6b94c11 | **pas encore** | titres écrits comme dans le code, phrase de cinq lignes | corrections données à SMART-3 |
| Anfragen, Rentabilität, Kraftstoff, Anträge | c4/ma-profile-telefon-1224 @ d07e34bfc02 | non | date coupée, phrase qui dépasse, « Tag » illisible en sombre, point sans icône | refait |
| Anträge, une seule voix | SMART-2, dossier 13 | **oui**, 390 clair et sombre | | peut partir |
| Zwilling dans Fuhrpark, ferne Woche, Urlaub, Material (SMART-2, dossiers 10, 11, 12, 14) | SMART-2 | **oui**, 390 clair et sombre ; 11 et 12 aussi à 360 | un mot : « Geben » → « An Einsatzleitung geben » | peut partir |
| « Ein Ziel, drei Pläne », ligne de différence | SMART-4, f65e936adf0 | **oui**, 390 clair et sombre | bouton à 44 px, « 90 km » sans coupure (petit) | peut partir |
| Personne retirée, jour copié (16), « Schicht absagen » (17) | SMART-2, 458acdcfa35 | **oui**, 390 clair et sombre | | peut partir |
| « Wer fehlt im Büro? » (`zwilling:buero_frage_1224`) | JUMEAU-3, c0cdfb976ac | **OUI**, 390 clair et sombre, 360 clair | 22 comptes dans la liste de la maison | peut s'allumer |
| Saisie des coûts qui manquent (`statistik:kosten_eintragen_1224`) | FONCTIONS-1, 1df499538fb | **OUI**, 390 clair et sombre | les deux nombres sont égaux ; « Wofür » montre la flèche du navigateur (petit) | peut s'allumer |
| « Das Büro sieht, wann du deinen Plan geöffnet hast. » (`ma:plan_geoeffnet_1224`) | JUMEAU-1, a973e0bd525 | **OUI**, 390 clair et sombre, photographié clé allumée ; la ville aussi | | peut s'allumer |
| Material, Verlust → Lohn (`material:verlust_lohnabzug_1224`) | A4, 4a45086f93c | **OUI**, 390 et 360, clair et sombre, photographié clé allumée | | peut s'allumer |
| Papierkorb Kfz-Kosten | JUMEAU-3, 042e286783a | **OUI**, 390 clair | | rien |
| « Rückmeldung abgelehnt » (17) | SMART-2, cdac3e05adf | **OUI**, 390 et 360 clair | rien ne dépasse, « ✕ » de 44 px | peut partir |
| Jour copié (18) | SMART-2 | **OUI**, 390 clair et sombre | | peut partir |
| Ersatzplan sofort : Fahrzeug | SMART-3 | **OUI**, 390 clair | | peut partir |
| Ersatzplan sofort : Unterkunft | SMART-3 | **pas encore** | aucun lit trouvé, et pourtant « Übernehmen » | question posée à SMART-3 |
| Wochenplan, Personen einer Schicht | c4/ma-wochenplan-telefon-1224 @ 1b0d6870bc0 | non | « Kein Vertrag hinterlegt » étirée, personnes les unes dans les autres | refait : une carte par personne, 360 clair et sombre, 390 clair |
| « Frag Wily » dans Team (`team:wily_faden_1224`) | MAQUETTE, eb96a6ec6b9 | **OUI**, 390 et 360, clair et sombre, clavier ouvert (simulé) et fermé, Sakra | « Den Vorgang im Verlauf eintragen » ne dit rien au Mitarbeiter (petit) | peut s'allumer |
| Schichttausch (21) | SMART-2, 17dd7adee9e | **OUI**, 390 clair et sombre, 360 clair | | peut partir |
| Ligne supprimée en entier (20) | SMART-2 | **OUI**, 390 clair et sombre | le message brun couvre « Ansehen » quelques secondes (petit) | peut partir |
| Statistik au téléphone | FONCTIONS-1, 55198d5bbbe | **OUI**, 390 clair et sombre | « Verlauf » : la dernière colonne touche le bord ; noms ouverts hors de la carte (petit) | dit à FONCTIONS-1 |
| Papierkorb des Vorschläge, Fahrgemeinschaft | JUMEAU-3, 6e28de3f7a2 | **OUI**, 390 clair et sombre | | peut partir |
| Papierkorb Material | JUMEAU-3, 01cfdea65bd | **OUI**, 390 clair | | peut partir |
| Papierkorb Unterkunft | JUMEAU-3, 154f99a8d1a | **OUI**, 390 clair et sombre | | en production |
| Lohn-Monat | c4/ma-buero-telefon-1224 @ 71fd283b620 | non | tableau coupé à droite : les montants ne se voyaient pas | refait, puis remis en tableau (COORD, 22:27) : 51066f5f69d, nom, heures et montant visibles à 360 |
| Bestätigungen | idem @ 2c1f8c97e03 | non | pastilles éparpillées, filtres et boutons en escalier | refait |
| Leistungsnachweise | idem @ 6f7e05d71e7 | **oui** | un bouton plus petit que les autres | refait |
| Lage | idem @ d95c706dbf3 | non | valeurs sur quatre lignes, flèches de semaine l'une sous l'autre, boutons sur deux lignes, ombre grise au bas des listes | refait |
| Material (Planung, Lager) | idem @ 250996c0e33 | non | quantité et stock hors de l'écran, il fallait glisser | refait : le tableau reste, la quantité est visible |
| Dokumente (Übersicht) | idem @ ecf14fee724 | non | 19 colonnes, 5 679 px de large | refait : le tableau reste, 2 450 px ; il glisse encore |
| Statistik Monat | idem @ a290031e7d6 | non | « Ist Std. » coupé | refait : quatre colonnes dans l'écran |
| Statistik Zuordnung, Rentabilität | idem @ 2f0c21ab31d | non | boutons en escalier, « Marge » décalée | refait |
| Unterkunft | idem @ 4167f8c8a65 | non | filtres en escalier | refait |
| Fuhrpark (Zuordnung, Postfach) | idem @ a796ca34183 | non | lignes « Vorschlag » vides, boutons décalés | refait |
| Schulungen | idem @ 4092de5390c | non | pastilles sur deux lignes | refait |
| Wily | idem @ d1b1b125a2e | non | bande de texte coupé sous le champ | refait |
| Projektierung (liste), Zwilling-Steuerung, Fahrgemeinschaft, Kosten, Kfz-Kosten, Fahrten, Ereignisse | 236dc4d49ac | oui | rien de coupé, rien sous 44 px (« Warum? » a une zone de toucher de 44 px) | — |
| Anträge, les trois boutons | idem @ 7bb97b90ebf | non | escalier | refait |
| Lexoffice au téléphone (Kraftstoff) et retenue côté Lohn | A4, 5abc9276a4e | **OUI**, 390 clair et sombre, joué ici sur le simulateur | | peut partir |
| Papierkorb Material, sombre | JUMEAU-3, 01cfdea65bd | **OUI**, 390 sombre, photographié ici | | peut partir |
| Durchführung, personne « abwesend » (22) | SMART-2 | **OUI**, 390 clair et sombre | | peut partir |
| Wily : « Ja, … » en principal, puis la carte | ZWILLING-SMART-1, 53a4be10b82 | **OUI**, 390 clair et sombre | boutons de 40 px ; une bande de texte coupée sous le champ | boutons : SMART-1 ; bande : MA-TELEFON |
| « Start » de Wily | MAQUETTE, dans c4/zug39-stand-2258, photographié ici | **OUI**, 390 et 360, clair et sombre | petit : la note sous le champ prend quatre lignes | à raccourcir, sans bloquer |
| Tiroir de navigation, nouveau dégradé | c4/hotfix-seite-2255, photographié ici | **OUI**, 390 et 360, clair et sombre | | peut partir |
| Montants qui s'ouvrent | FONCTIONS-1, c36bac4cb98 | **OUI**, 390 clair et sombre | | en production |
| « Wer fehlt im Büro? » | JUMEAU-3, l30 | **OUI**, 390 clair et sombre | « × » à la ligne, corrigé selon JUMEAU-3 | pas revu en image |
| Unterkunft sans lit, nuit partagée | SMART-3, 9ebbaf9d2 | **OUI**, 390 clair et sombre | | peut partir |
| « Ersatz jetzt entscheiden » (Lage), « Nicht einsetzen » | SMART-3 lot6e, 6efb6fcf4 | **OUI**, 390 | | nomme le remplaçant et dit que c'est fait |
| Tausch à deux, Ersatz gefunden | SMART-2, a1b4ded4f6c | **OUI**, 390 | « 15 Std. in 1 Schicht » à vérifier | dit à SMART-2 |
| Ligne « Scheine » (Lage) | Z3, dans c4/zug43-stand-0045 | **OUI**, 390 clair et sombre | carte sous la Begrüßung, boutons pleine largeur | peut partir |
| Mitarbeiter : un bouton par chose qui attend | MA-TELEFON, 64e7514243d | **OUI**, 360 et 390, clair et sombre | refait par moi | clé zwilling:loest_alles_1224 |
| Wily : « Ja, … » pleine largeur, sans « Verlauf » | SMART-1, e1e9db455f1 | **OUI**, 390 clair et sombre | la même phrase écrite deux fois, dite à SMART-1 | peut partir |
| Ablauf qui hängt : proposition, Rückgängig, réponse | JUMEAU-3, l31 | **OUI**, 390 sombre | | peut partir |
| « Wer fehlt im Büro? », « Zeit dafür » | JUMEAU-3, l32 et l33 | **OUI** | | retouche faite |
| Donner un point à une personne | JUMEAU-3, l34, e92368f23fa | **OUI** | | peut partir |
| « Recht fehlt », « Zugang fehlt » dans la ville | JUMEAU-3, l36 | **OUI** avec la feuille du téléphone | « (ohne Namen) » répété quatre fois | dit à JUMEAU-3 |
| « Ersatz jetzt entscheiden », trois choix | SMART-3, lot 6g, f27fbd6aec3 | **OUI**, 390 clair et sombre | | peut partir |
| Boutons du Zwilling dans la vraie ville | page ffdc4ef0dd6 + feuille 56b6752de30 | **OUI**, 360 et 390 : 417 boutons, tous au pouce | refait par moi | à prendre à la construction de la page |
| Mots clairs, app du Mitarbeiter | MA-TELEFON, ad509173e54 | **OUI**, 360 et 390, clair et sombre | refait par moi | clé ma:klare_worte_1225 |
| Les neuf moteurs de la ville, nouveaux noms | JUMEAU-1, ce59f782bb3 | **OUI**, 360 et 390 | Mehrkosten : le bandeau dit « unbekannt », la fenêtre « Kosten vollständig » | dit à JUMEAU-1 |
| « Person fehlt », tous d'un coup (ville) | SMART-2 lot 25, c84ebe29d4f | **OUI**, 390, avec la feuille du téléphone | l'horloge reste rouge quand la ligne est « erledigt » | dit à SMART-2 |
| « Einsatz freigeben », avec remplaçants | SMART-2 lots 26 puis 31 | **OUI**, 390 clair et sombre | bouton plein refait par SMART-2 | peut partir |
| Maison de la ville : « Nächster Raum », cinq boutons | LOTS-VILLE d159ea66695 + feuille 56b6752de30 | **OUI** avec la feuille neuve, 360 et 390 | refait par moi | à reprendre à la construction de la page |
| Image de lancement avec la Schicht du jour | MA-TELEFON, 51085966259 | **OUI**, 390 | la Schicht était écrite deux fois : refait par moi | clé perf:ma_start_karte_1225 |
| Heute sans réseau, chaque bouton | MA-TELEFON, 51085966259 | **OUI**, 360 et 390 | squelette sans fin, « Alle » coupé en route : refait par moi | peut partir |
| Dossier au téléphone (l41) | JUMEAU-3, dea38bdbad0 | **OUI**, 390 sombre | « Hanno Scheinbar einsetzen » en haut, « kein vollständiger Plan gefunden » et « Ersatz selbst suchen » dessous | dit à JUMEAU-3 |
| Adresse einer Baustelle (l38), Kommunikation (l40) | JUMEAU-3, 0db814c37ce | **OUI** tous les deux ; l38 jugé sur l'image de JUMEAU-3 de 03:22 | « Bedarf klären: 5 » n'offre pas ce bouton | dit à JUMEAU-3 |
| La ligne de preuve sous un bouton | SMART-3, 6fe7b2441d9 | **OUI**, 390 clair et sombre | « 23 Sachen » et « 24 Fälle · 1 weiterer Punkt » sur la même carte | dit à SMART-3 |
| Tausch en un appui (28), Wily et la Machbarkeit (30) | SMART-2 | **OUI**, 390 | | peut partir |
| Un appui partout (29) : Urlaub, deux lieux | SMART-2, d177218ceae | **OUI**, 390 clair | un bandeau rouge « Zuweisung(en) » reste dans le Planungsassistent | dit à SMART-2 |
| Première carte de Wily, app du Mitarbeiter | MA-TELEFON, ded488b2e9b | **OUI**, 390, image refaite sur un vrai build | la première image venait d'un ancien build (mon erreur) ; refaite, les mots sont les bons | clé ma:klare_worte_1225 |
| Maison de la ville, deux gestes (l44) | JUMEAU-3, d94701a7e04 | **OUI**, 390 sombre | | peut partir |
| Dossier du Mitarbeiter dans « Heute » : appuyer, preuve, « Rückgängig » | MA-TELEFON, c4/ma-knoepfe-1224 | **OUI**, 360 et 390 | pas de retour après l'appui, « Ich komme?: Zugesagt » : refait par moi | clé zwilling:dossier_1225, à poser |
| Dossier de la Teamleitung : Wily, Lage, ville, retour | MA-TELEFON, c4/ma-knoepfe-1224 | **OUI**, 360 et 390 | « kein Vorschlag offen » avec du travail en attente, retour de la ville en bas de page, bouton au milieu : refait par moi | clé zwilling:dossier_1225, à poser |
| Ville sans réseau (l45), listes et Lohn (l46), Rückgängig (l47), dossier (l48), Wily dans un dossier (l49) | JUMEAU-3, 22f68b1823f | **OUI**, 390 et 360 sombre | une ligne dépasse sous « Nächster Raum » ; « Verantwortlich: Alle Signale » ; « Beginn nicht eingetragen » à côté de 06:00 ; titre « Fall » seul | dit à JUMEAU-3 |
| Mein digitaler Zwilling, la liste | MA-TELEFON, c227e13ec9c | **OUI**, 390, 360 sombre et 360 à 130 % | bouton une fois dessous, une fois à droite : refait par moi | sans clé |
| App du Mitarbeiter : Anträge, Deine Lage, Profil | MA-TELEFON, c227e13ec9c | **OUI**, 390 et 360 sombre | porte « Anträge » absente : refait par moi | sans clé |
| Ville : Smart, preuve et Rückgängig, Lohn-Prüfassistent, bâtiment | page du stand 48 | **OUI**, 390 et 360 | la bulle « Rundgang » couvre des noms | dit à JUMEAU-3 |
| Leistungsnachweise (l50), Eintragen (l51), Zurückgeben (l53), Rückgängig bleibt (l56), retouches (l62) | JUMEAU-3, page 7396809cf21 | **OUI**, 390 et 360 sombre | à 360, ville entière : premier bouton de Smart encore coupé ; « abgelehnt » et « zurückgegeben » pour le même geste | dit à JUMEAU-3 ; la bulle « Rundgang » demande zwilling:ruhe_1224 allumée |
| Modules du bureau : Leistungsnachweise, Material, Kraftstoff, Wochenplan, Anträge, Lohn, Personal, Finanzen | MA-TELEFON, 86177c4c4d8 | **OUI**, 390 clair et 360 sombre | cinq styles de carte, noms coupés, bouton de la Durchführung illisible (mon erreur dans 3c80641805f) : refait par moi | sans clé |
| Einstellungen (bureau) au téléphone | CSS-BUERO, 9543020dcb3c | **OUI**, 390, jugé sur l'image | | dit à CSS-BUERO |
| Ville : Zahlung (page 447e506d5535) | LOTS-VILLE | **OUI**, 390, jugé sur l'image | le titre sortait de l'écran après l'appui : refait par LOTS-VILLE | dit à LOTS-VILLE |
| Premier bouton à 360 (l63), cloche, heures confirmées, leçon (l64) | JUMEAU-3, page bc5ed70e026 et app 48085622d59 | **OUI**, 390, l63 aussi à 360, jugé sur l'image | | dit à JUMEAU-3 |
| Bande « Live » (Mein digitaler Zwilling) | SMART-2, 1a5e1649749 ; habit : MA-TELEFON, c448bf5bb90 | **OUI**, 390 et 360, clair et sombre | détail en une seule colonne très longue, « Öffnen » au milieu de sa ligne : refait par moi | clé zwilling:live_1225 |
| Wily : carte avec « Ja » et « Nein », « Oder meinst du » | MA-TELEFON, c448bf5bb90 | **OUI**, 390 et 360, clair et sombre | le haut de la carte et « Oder meinst du » étaient hors de l'écran : refait par moi. Une carte très longue (congé, cinq lignes et plus) garde « Ja » visible, mais son haut défile | sans clé |
| « Falsch verstanden? » et « Was hast du gemeint? » | SMART-4, 2fa16974fea ; habit : MA-TELEFON, c448bf5bb90 | **OUI**, 390 sombre et 360 clair | deux onglets l'un sous l'autre, bouton brun : refait par moi | clé josan:wily_trainieren_1225 |
<!-- /Telefon -->

<!-- Büro -->
| Écran (bureau) | sha | avis | vu | fait |
|---|---|---|---|---|
| Anträge (`zwilling:folgen_vor_geste_1224`) | c4/buero-folgen-1224 @ a4489421d0 | **oui** | boutons en escalier, cadre dans le cadre | refait : demande, trait, suite |
| Mein digitaler Zwilling, cartes et « Wily denkt mit » | c4/buero-zwilling-karten-1224 @ 201fb4aef95 | **oui** | « Mehr » seule sur sa ligne ; « Lage öffnen » collé | refait |
| `zwilling:nacht_probe_1224` | train 31 | **oui** | une ligne, une liste claire | rien |
| Leistungsnachweise, Rücklauf (`zwilling:ln_ruecklauf_karte_1224`) | c4/buero-jumeau3-karten-1224 @ 4568993857d | **oui** avec ce lot | boîtes violettes, puces | refait |
| Neue Baustelle (`zwilling:neue_baustelle_termin_1224`) | train 31 | **oui** | vu dans l'app, 1440 et 390 | rien |
| La phrase simple (`josan:zwilling_eins_1223`) | 36af3519d14, cbfc014b289 | **oui** | la phrase et la ligne dessous disent deux fois « 19 … 11 dringend » | demandé à Z0 : garder dessous seulement les Fälle |
<!-- /Büro -->

<!-- Büro, soir -->
| Écran (bureau) | sha | avis | vu | fait |
|---|---|---|---|---|
| Tagesübersicht | c4/buero-tagesuebersicht-dringend-1224 @ 958d9c39bcd | non → réparé | nombres coupés, grand vide (ligne « Was wäre, wenn … ») | réparé, parti seul derrière le train 31 |
| Wochenplan, le milieu | c4/buero-wochenplan-mitte-1224 @ d2988b40eb7 | **oui** | demi-boîtes vides, notes jaunes | refait, train 32 |
| Une quarantaine d'écrans : constats du Zwilling, notes, cartes | c4/buero-zwilling-band-1224 @ 708af430855 | **oui** | tuiles beiges, barres de couleur, cadres pointillés | refait, train 33 |
| `zwilling:autopilot_bericht_1224`, `nacht_woche_1224`, `schon_ausgefallen_1224` | SMART-3, 97bc6b94c11 | **oui** | « laeuft », « Tagestraeger » dans le texte | demandé à SMART-3 |
| Wochenplan, une Schicht changée (09-schicht-aendern) | SMART-2 | **oui** | | rien |
| « Was wäre, wenn … » dans Finanzen | S5, 7e17228612e | **oui** | lien qui répète le titre | demandé à S5 |
| `zwilling:ziel_drei_plaene_1224` | SMART-4 | **oui** | | rien |
| `zwilling:stadt_sprechen_1224` | SMART-1 | **oui** | | rien |
| Material: Verlust → Lohn (`material:verlust_lohnabzug_1224`) | 1440 clair, sombre | **OUI** ; la feuille en deux colonnes suit (c4/buero-material-ruhig-1224) |
| « Wer fehlt im Büro? » (`zwilling:buero_frage_1224`, c0cdfb976ac) | 1440 clair, sombre | **OUI** |
| Saisie des coûts (`statistik:kosten_eintragen_1224`, 1df499538fb) | 1440 clair, sombre | **OUI** |
| « Plan geöffnet » dans la ville (`ma:plan_geoeffnet_1224`) | sombre (la ville est toujours sombre) | **OUI** |
| « Welche Kosten fehlen? » dans la Lage (`statistik:kosten_fehlen_1224`) | 1440 clair | **OUI** |
| Suites d'un geste, dossiers 10 à 14, 16, 17 (`zwilling:folgen_vor_geste_1224`) | 1440 clair, sombre | **OUI** |
| Trois plans, ligne « Anders als Plan B » (`zwilling:ziel_drei_plaene_1224`) | 1440 clair, sombre ; 768 clair | **OUI** ; les boutons « Nimm Plan » étaient vides, réparé dans dde2bdac094 |
| Ersatzpläne : semaine, véhicule (SMART-3) | 1440 clair | **OUI** |
| Papierkorb Kfz-Kosten (042e286783a) | 1440 clair | **OUI** |
<!-- /Büro, soir -->

<!-- MA-TELEFON, 26.12., après-midi -->
## Les 88 images `smart-karten-1226` (SMART-1), 390 et 1440, clair et sombre
Regardées toutes, sur image ; aucune à 360, aucun vrai téléphone.

| Écran | Verdict | Ce qui manque |
|---|---|---|
| Cartes à « Ja » : photo dans le chat, message au « Ganzes Team », Betten tauschen, Andere Abteilung fragen, Neues Passwort (k2, k5, k8, k9, n46), avant, après et retour | **OUI** | rien dans la mise en page |
| Feuille « Foto für Ganzes Team » | **OUI** | rien |
| Réponses et questions de Wily (k1, k3, k4, k6, k7, n09) | **À REFAIRE EN IMAGE** | prises avec `josan:antwort_ruhig_1225` éteinte ; elle est allumée en production (`outils/COORD/karte-66.tsv`), donc ce n'est pas ce que la personne voit |
| Rangée de propositions au-dessus du champ, à 390 | **elle glisse au doigt** (lu dans `gespraech.css`, `overflow:auto hidden`, pas essayé au doigt) | rien ne le montre : la phrase s'arrête net au bord. Un fondu à droite suffirait |
| Texte d'erreur du mot de passe (n46-2) | **NON** | il dit à l'Administrator « setzt der Administrator … **dein** Passwort zurück », alors qu'il s'agit d'une autre personne. Le texte vient de l'écran « Passwort vergessen » (`rechte/zuruecksetzen.js`), repris par `voll1224/konto.js` |
<!-- /MA-TELEFON -->

<!-- MA-TELEFON, 26.12., Leitstand au téléphone -->
## Le nouveau Leitstand (`zwilling:leitstand_1226`) à 390, sur les images du bus
Vu : `leitstand-vorher-ohne-mit.webp` (CSS-BUERO), `zeitleiste-ohne-zeitfilm-390`, `zeitleiste-liste-390`, `instrumente-vorher-nachher-390` (JUMEAU-2, SMART-3), `leit-nach-390-echt` (JUMEAU-1). Des parties séparées : la version réunie, 360 et un vrai téléphone n'ont pas été vus.

**Verdict : pas encore.** L'aspect est premium (« Jetzt entscheiden », la feuille, les boutons) ; cinq points avant d'allumer :

| Point | Ce qu'on voit | Proposition |
|---|---|---|
| 1. Le nombre se contredit | même heure (14:03), même banc : l'ancien haut dit **15** Schichten in Gefahr et 29 ohne Zusage, le nouveau dit **26** in Gefahr et 27 ohne Zusage | un seul calcul, ou dire ce que 26 compte |
| 2. Cinq instruments sur neuf ne se devinent plus | la bande montre exactement quatre instruments ; avant, « Empfehlu… » coupé montrait qu'il y en a d'autres | laisser le cinquième dépasser, ou un fondu à droite |
| 3. Titres coupés dans la liste | « 2 Nachweise sind abgelaufen, gebraucht he… », « Prüfungsschein Bahnerder ist abgelaufen, g… » | deux lignes, comme l'ancienne liste |
| 4. Zeitleiste : ronds sans jour | deux ronds entre « Mi » et « Do » n'ont pas de nom | nommer l'heure ou le jour, ou les grouper |
| 5. Phrase du haut sur la ville | « 26 Schichten in Gefahr » est posée sur les lignes de la carte, une ligne traverse le « 26 » | un voile sombre derrière, comme à 1440 |

Rappel de COORD : les trois chiffres du haut disparaissent et la suite passe derrière « Alle » ; le Chef doit voir l'image avant la production.
<!-- /MA-TELEFON -->

<!-- MA-TELEFON, 26.12., Zeitleiste corrigée -->
## La Zeitleiste corrigée (JUMEAU-2, app bf1d44c0220) à 390
Vu : `zeitleiste-ein-tag-ein-zeichen-390.jpg`, `zeitleiste-liste-ganze-titel-390.jpg`, et le code lu. 360, clair et vrai téléphone : pas vus.

**Verdict : OUI pour la Zeitleiste.** Les points 3 et 4 de la liste au-dessus sont réglés : chaque rond a son jour, les titres sont entiers. 4+4+4+5+6+3 = 26, le même nombre qu'en haut. Le point 5 est mieux (le voile est là). Les points 1 (15 contre 26) et 2 (cinq instruments cachés) restent à juger sur le Leitstand réuni.

Trois petites choses à corriger dans la même partie :

| Où | Ce qu'on voit | Proposition |
|---|---|---|
| Liste du jour | le titre dit « 4 Schichten in Gefahr », on n'en voit que trois ; la quatrième (22:00) vient après les Fristen | au téléphone, dans un jour : toutes les Schichten d'abord, puis les Fristen. Cause : le tri se fait sur `x`, et une Frist a son `x` au milieu du reste de la journée, donc avant 22:00 |
| « Nächste 7 Tage » | huit jours sont dessinés, de « Heute » à « Di » ; le dernier s'arrête à l'heure actuelle, une Schicht du mardi soir n'y est donc pas | dessiner sept jours, ou compter le dernier jour entier |
| Lignes de Frist | « Heute · » est répété sous un titre qui dit déjà « heute » | l'enlever quand la feuille ne montre qu'un jour |

À vérifier par celui qui tient « Jetzt entscheiden » : Baustelle IL dit « 2 Std. in 1 Schicht zu retten » en haut et « 8 Std. » dans la liste. Les deux peuvent être justes, mais la personne ne sait pas pourquoi.
<!-- /MA-TELEFON -->

<!-- MA-TELEFON, 26.12., Leitstand réuni -->
## Le Leitstand réuni (JUMEAU-3, page ff8a64367aa, app 57bc38935be), seconde lecture
Vu : `prets/bilder-JUMEAU-3/l81-leitstand-chef-390.webp` (avant, après, après un Ja). Pas vus : 360 dans l'app montée, un vrai téléphone, la liste derrière « Alle ».

**Verdict : presque.** Mieux qu'avant : la phrase du haut se lit sur son fond, le cinquième instrument dépasse, la première carte dit où, jusqu'à quand, l'effet et qui, et le résultat d'un Ja a son « Rückgängig ». Avant d'allumer :

| Point | Ce qu'on voit | Proposition |
|---|---|---|
| 1. Des bureaux ont disparu de la ville | avant : neuf bureaux nommés (Geschäftsführung, Verwaltung, Materialwirtschaft, Unterkunft, Fuhrpark, Kraftstoff, LN-Management, Einsatzleitung, Teamleiter) ; après : trois ou quatre. La phrase, « Änderungen ansehen » et la feuille plus haute prennent leur place. Rien de visible ne doit disparaître | feuille moins haute à l'ouverture, « Änderungen ansehen » en petit bouton rond avec son nombre, ou la ville recentrée sous la phrase |
| 2. « Machbarkeit 2 Schichten », point vert | on ne sait pas si deux Schichten vont bien ou vont mal | dire le mot : « 2 knapp » ou « alles machbar » |
| 3. « Wo » pour 73 Rechnungen | « 13 Baustellen-Wochen ohne Rechnung · Modellingen Hbf » : ce n'est pas un lieu | « Was » pour ces 13, le lieu seul dans « Wo » |
| 4. Smart et Wily | la seule tâche est coupée (« Eine Rechnung ist ni… ») | deux lignes |
| 5. Après un Ja | l'heure 15:39 est dite deux fois, puis « geprüft » et « Eingetragen » | une ligne : « Um 15:39 eingetragen und geprüft » |

Le point 1 est le seul qui empêche d'allumer. Le nombre 26 est maintenant expliqué par la liste (dit par JUMEAU-3 ; je ne l'ai pas vu à l'image).
<!-- /MA-TELEFON -->

<!-- MA-TELEFON, 26.12., SMART-1 refait -->
## Réponses et questions de Wily refaites (SMART-1, `bilder-smart1`), avec les clés de la production
Regardées à 360 clair et 390 sombre : k1, k3, k4, k6, k7, n09, n46. Les images à 1440 n'ont pas été regardées ici.

**Verdict : OUI**, une fois les deux réparations de 1eb4b7ceba29 vues à l'image (« Falsch verstanden? » coupé, bouton vide de k6). Deux petites choses :
- k6 : « Zeit, einen Tankbeleg zu prüfen » n'a pas de titre en gras, les trois autres lignes en ont un.
- Toutes : entre le champ et le menu du bas, une ligne de texte dépasse d'un ou deux millimètres, coupée. La cacher ou lui laisser sa place.
<!-- /MA-TELEFON -->
