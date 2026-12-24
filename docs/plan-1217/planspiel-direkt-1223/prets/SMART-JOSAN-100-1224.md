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
