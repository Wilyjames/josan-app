# Smart et Josan : où en est-on (ordre du Chef n° 286)

Un seul tableau, tenu par S1 et S2. Chacun ne change que sa part.

<!-- S2-ANFANG -->
## Part de S2 : gestes, ordres, relais, voix, pannes
« En ligne » = dans la production de 13:05 (037ea0735a4), clé allumée d'après la carte de la production, migrations posées dans les deux bases d'après COORD2. « Rejoué » = dans l'app montée au banc, monde inventé, sur zug8-stand-1312 + le lot de panne. Rien n'a été essayé sur un vrai téléphone ni avec un vrai micro.

| Quoi | En ligne | Train | Rejoué le 24.12. après-midi | Ce qui manque |
|---|---|---|---|---|
| Ordres écrits, aperçu, puis « Ja » (Aufgabe, Nachricht, Umplanung, Fahrzeug, Krankmeldung …) | oui | h98 | en cours (`app-bank`, `vor-dem-ja`) | |
| Après le « Ja », jamais « erledigt » avant la réponse du serveur ; une réponse perdue ne fait rien deux fois | oui | e4e2aac4610 | en cours (`ja-panne`) | |
| Ordres permanents (Daueraufträge) et Erinnerungen, tenus par le serveur | oui | h98 | bancs serveur seulement | |
| Relais : demander à un autre profil, sa réponse revient | oui | h98 | bancs serveur seulement | |
| Livre des ordres : fait, en attente, « unklar » | oui | h98 | en cours (`zwilling-panne`) | |
| « Diesen Weg nehmen » et Rückgängig, aussi en panne | en partie | la fin est dans zug6 (07c8a4e5689) | en cours (`weg-panne`) | la mise en ligne de zug6 |
| Quelqu'un manque : même durée et même Ersatz pour chaque profil | oui | h98 | en cours (`ausfall-alle`, `ersatz-gleich`) | |
| Même nombre de décisions chez Josan et à l'écran | oui | h98 | en cours (`liste-gleich`) | |
| Une journée entière à la voix (Einsatzleitung, 26 étapes) | non | zug6 (07c8a4e5689) | en cours (`tag-stimme`) | la mise en ligne de zug6 |
| Une source illisible à la fois, 14 sources + uk et fg, à 390 et 1440 | non | e2ee406ab97, dans « À poser » | en cours | |
<!-- S2-ENDE -->

<!-- Z0-ANFANG -->
## Part de Z0 : les seize profils, matin et soir, la mesure, « Heute » de Josan (V5 §4.3, §5, §12)
Lot f02fca3295a (`c4/z0-josan-profile-1224`, sur zug10). « Vu » = dans l'app montée au banc, monde inventé, clés de la production ; la carte de chaque geste lue, jamais envoyée. Pas essayé : vraie base, vrai téléphone, vrai « Ja » du lot.

| Quoi | En ligne | Ce lot | Vu | Ce qui manque |
|---|---|---|---|---|
| « Heute » de Josan sur la même liste que « Mein digitaler Zwilling » et la Lage (S7-EINS, MANQUE) | non, il comptait seul et disait « nicht gemessen » à trois métiers | FAIT, même phrase, même ordre, même nombre | 15 profils à 390, 4 à 1440 | |
| Dans « Heute » : le bouton de la ligne fait faire le travail à Josan ; « öffnen » reste dans la feuille | non | FAIT | 15 profils | |
| Dans la Lage : la feuille d'une chose porte « Josan: Anmahnen » ; un toucher, la carte attend le « Ja » | non | FAIT | 8 profils | |
| « Dein Tag » (matin) et « Dein Abend » (dès 16 h) dans la Lage et maintenant chez Josan, avec gestes | la carte oui, les gestes non | FAIT | matin 15 profils, soir 3 | |
| « Wartet auf morgen » compté dans la même liste | non | FAIT | oui | |
| Un seul chiffre pour « hilft Josan ? » : « 30 % der Hinweise von Josan führten dazu, dass die Sache erledigt wurde » | les quatre nombres oui, le chiffre non | FAIT ; l'onglet « Heute » compte aussi | aux essais | des semaines de vraies données |
| Rien en haut de l'écran (ordre 556) | oui | inchangé : la Lage garde sa place et sa hauteur | oui | |

### Par profil : le geste que Josan fait d'une chose qui attend
| Profil | Gestes | Encore seulement un écran |
|---|---|---|
| Mitarbeiter | les siens, dans Heute (bestätigen, melden, hochladen) : pas touché | |
| Einsatzleitung | Posten besetzen, Ersatz suchen, alle erinnern, Ist-Zeiten anfordern, nachfragen | Tausch, Ruhezeit |
| Teamleiter | alle erinnern, LN anmahnen, Maßnahme, nachfragen | Status d'une Aufgabe, Schicht ohne Rückmeldung |
| Geschäftsführung | besetzen, erinnern, anmahnen, anfordern, nachfragen | überfällige Rechnung |
| Lohn | Ist-Zeiten und Tankbelege anfordern, alle erinnern, nachfragen | Ist-Abweichung, Abschluss : la personne décide |
| Verwaltung | Dokument anfordern, alle erinnern, Urlaub vorbereiten, nachfragen | Unfallanzeige, neue Person |
| Material | Rückgabe anmahnen, nachfragen | nicht bereit, Bestand nachbestellen |
| Fuhrpark | Protokolle anfordern, Führerschein, TÜV-Termin und Fahrzeug (la personne ajoute la date ou la plaque) | |
| Kraftstoff | Belege anfordern, Entscheidung vorbereiten | Salden, doppelte Belege |
| Unterkunft | la personne reçoit la question « Brauchst du ein Bett? » | buchen |
| Fahrgemeinschaft | Fahrt bestätigen, Besatzung informieren | |
| Statistiker | Einsatzleitung fragen (Kosten ohne Baustelle), nachfragen | |
| LN-Management | fehlende LN anmahnen | Rücklauf, Scan, Unterschrift |
| Projektmanager | Einsatzleitung fragen (Stunden ohne LV) | Nachtrag, Los |
| Qualitätsmanagement | Maßnahme anlegen, alle erinnern, nachfragen | Wirksamkeit |
| Administrator | besetzen, erinnern, anfordern, anmahnen | Rechte, doppelte Akten : la personne décide |

« Nachfragen » : la chose est à un autre métier ; la question part à lui, la réponse revient. Jamais le nom d'un document dans la question.
<!-- Z0-ENDE -->
