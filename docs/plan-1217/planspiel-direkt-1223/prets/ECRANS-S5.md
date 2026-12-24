# Écrans remis (S5 : la Lage et les cockpits de la direction, 24.12.)

**À recompter (24.12., 10:05) :** l'« avant » du 22.12. a été monté sans les clés de valeur « ein ». Les colonnes « Avant » peuvent être incomplètes. Base juste : controle/CLES-AVANT-1222-CORRIGE.tsv.

Comparé dans l'app montée, données inventées, 1440 et 390 : a638160e5ba avec les clés du 22.12., contre la production avec ses clés d'aujourd'hui. Aucune clé éteinte, aucune migration.

| Écran | Avant | Aujourd'hui | Cause | Remis |
|---|---|---|---|---|
| Lage | Festgestellt / Prognose, Umfang, Offene Schichten, Überfällige, Stornos, Ursache prüfen, Optionen vergleichen, les Einsätze (Liste, Karte), Fünf Fragen, Kennzahlen, Fristen | derrière « Mehr zur Lage », puis « Alle Zahlen und Ansichten » | josan:zwilling_eins_1223 | cc93cfc98b057b7deaadc3ed656879e130df79cb, sans clic, sous le haut |
| Lage | « Was bei dir liegt » : Signale, Vertretung | parti | zwilling:nach_planspiel_1223 | cc93cfc98b057b7deaadc3ed656879e130df79cb |
| Lage | les boutons de Kette dans les Fristen | une ligne fermée par objet | sans clé | cc93cfc98b057b7deaadc3ed656879e130df79cb, lignes ouvertes |
| Entscheidungen | recherche, cinq filtres, Öffnen, Übernehmen, Delegieren, Schließen, Dossier öffnen | derrière « Bisherige Ansicht » | zwilling:nach_planspiel_1223 | 7aa0253bf3269e4475389055dcc9f359730da275, en haut |
| Zahlen-Cockpit | la Kette der Stunde et tout ce qui la suit (9 000 px à 1440) | fermé sur une ligne | sans clé, 63334cbd004 | 5bcff9c0115f56bc2553692819b1183ba4f9fd1e, ouvert |
| Zahlen-Cockpit, 390 | Mitarbeiter-Dashboard | fermé sur son titre | sans clé, e95daf79192 (SecFalte) | 5bcff9c0115f56bc2553692819b1183ba4f9fd1e, ouvert |
| Berichte, Cockpit, Überwachung | | rien n'est perdu : « Steuerung » se dessine en bas de page, des titres et mots ont changé | | rien à faire |

## Laissé comme c'est, à dire si le Chef le veut autrement
- « Deine Schritte nach Profil » : le Chef a demandé lui-même qu'il parte (22:31 et 17:42).
- Lage : la liste « Bei dir » reste fermée sur une ligne, son ordre de 19:40 ; le grand salut remplace l'ancien.
- Zahlen-Cockpit, Morgen-Digest : la liste des cas y était une seconde fois, la même que celle du Kompass sur la même page (5f627300ac6). Un bouton y mène. Pas remise en double.
- « Stunden im Spiel » a disparu là où elle disait toujours « nicht gemessen ».
- Une même section fermée au téléphone (SecFalte) existe encore dans Anträge, Rentabilität, Baustellen-Postfach et dans les sections d'App.jsx : aux fenêtres de ces modules. Un seul mot les ouvre toutes : `offen = true` par défaut dans gemeinsam/SecFalte.jsx.

## Pas regardé
Un vrai téléphone, le mode sombre, les autres profils que Geschäftsführung, Einsatzleitung et Teamleitung (Lage).
