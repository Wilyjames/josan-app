# Écrans remis par Z2 : Rechnungen, Erlöse, Wirtschaft, Rentabilität, Statistik (24.12.)

AVANT a638160e5ba (22.12., ses clés), APRÈS e693a0bb127 (24.12., ses clés). App montée, mêmes données inventées, chefin, 1440 et 390 : chaque texte visible et sa place, plus les images.
Branche `c4/z2-ecrans-1224` @ 7cc33262f9d, réunie avec la production b57acb64781 et le lot de CSS-BUERO 3f80f62895e. Aucune clé, aucune migration.

| Écran | Avant | Aujourd'hui | Cause | Remis |
|---|---|---|---|---|
| Rentabilität : Wirtschafts-Alarme, Baustellen-Pilotage, Wirtschafts-Regeln | en tête | sous tout le tableau | css:info_unten_1223 | oui |
| Rentabilität : DATEV-Einstellungen | au-dessus du tableau | après lui | css:info_unten_1223 | oui |
| Baustellen-Pilotage : colonne Potenzial | à l'écran | poussée dehors par des titres plus longs | « Ergebnis mit Plan », « Prognose bis Projektende » | oui, titres sur deux lignes |
| Kosten & Erlöse, bureau : liste des chantiers | entière dans la page | boîte de 558 points pour 9 980 | styles/listenBox1224.js | oui |
| Wirtschaft, bureau : Erlös je Schicht, Rechnung für alle Schichten | entiers | boîte de 558 points pour 1 319 | ErloesMehrfach.jsx, c6b4dc7a61e | oui |
| Wirtschaft, téléphone : Szenario | ouvert | fermé sur son titre | Wirtschaft.jsx | oui, ouvert ; un toucher le ferme |
| Kosten & Erlöse, onglets Überblick, Zeit & Trend, Rentabilität, Bericht, Stammdaten | là | là, mots changés seulement | — | rien à faire |
| Monat & Statistik, Kostenmodell | là | là | — | rien à faire |
| Rentabilität : notes sous le tableau | au-dessus | après le tableau | ordre du Chef (l'information en bas) | laissé |
| Cartes « Zwilling · Wirtschaftlichkeit » et « Zwilling · Defizite » | en tête | en bas | même ordre | laissées ; au bureau, un lien « Weiter unten » en tête |

## Tranché (COORD4, 24.12., 06:50 UTC)
1. Au téléphone, les longues listes restent dans leur boîte ; au bureau, entières.
2. Les cartes du Zwilling restent en bas, avec leur lien.
3. Kosten-Zuordnung : « Vorschlag annehmen » et « Ablehnen » reviennent sur le Leerstand. Lot à part, `c4/z2-leerstand-1224`.

## À trancher par le Chef
- Wirtschaft : sans budget au projet, l'écran dit « kein Budget im Projekt hinterlegt » au lieu de « Budget 0,00 € ». Je le trouve plus juste, je l'ai laissé.

## Vu, chez d'autres
- La bande « Zwilling · Statistik » (Punkte warten, Stunden im Spiel) et « Josan denkt mit » ont changé au bas de chaque écran : Z0 et S1.

## Les autres profils, au bureau (1440)
| Profil | Kosten & Erlöse avant | sans le lot | avec le lot | Rentabilität |
|---|---|---|---|---|
| Teamleiter | 11 536 | 2 331 (mesure de MA-RECETTE) | 11 748 | comme la Geschäftsführung |
| Statistiker | 11 536 | pas mesuré | 11 748 | comme la Geschäftsführung |
| Projektmanager | pas d'accès | pas d'accès | pas d'accès | là, en entier |

- Projektmanager, adresse de Kosten & Erlöse tapée à la main : il arrive aujourd'hui sur la Lage, avant sur « Meine Aufgaben ». Rien de perdu, son droit n'a pas changé.
- Au téléphone (390), Teamleiter et Statistiker ont les mêmes écrans que la Geschäftsführung ; les longues listes défilent dans leur boîte, comme voulu. Le Projektmanager n'y a pas été vu. Les Rechnungen des Leistungsnachweise sont chez LOTS-RESTES.

## Au bureau : pas de barre intérieure nouvelle
Comparé au 22.12. à 1440, chefin : Rentabilität, Kosten & Erlöse, Wirtschaft, Kosten-Zuordnung, Kostenmodell, Monat & Statistik. Les boîtes qui défilent sont les mêmes qu'avant, de la même hauteur.

## Kosten-Zuordnung, Leerstand
`c4/z2-leerstand-1224` @ 9f7b1d06919. Vu à 1440 et 390 : les 12 lignes ont « Vorschlag annehmen », « Manuell zuordnen » et « Ablehnen ». Accepté ou refusé, le montant reste une seule fois en Gemeinkosten (banc z2-leerstand-annehmen-1224).

## Zwilling-Steuerung
- Geschäftsführung : la page du 22.12. est remplacée par la nouvelle (ordre du Chef, 24.12., 00:31). Avec le lot de Z1 (ea08a7d49f0), les onze onglets d'avant sont de nouveau sur la page, sans clic, sous la nouvelle partie ; vu à 1440 et 390, il ne manque que des mots changés.
- Teamleiter : le 22.12. il n'avait pas cette page, il arrivait sur la Lage. Aujourd'hui il la lit, sans rien régler.
- « Gleiches Ziel, vier Blickwinkel » restait sur « Wochenplan nicht gelesen » quand on ouvrait cette page la première : corrigé, tête 219cc10cf6a.

## Hauteurs avec un volume comme en production (24.12.)
Données inventées : 96 personnes, 100 Baustellen, 150 Belege, 8 736 Schichten, 40 Unterkünfte. Page entière, en px.
Aujourd'hui = 219cc10cf6a + lot Z1 ea08a7d49f0, css:info_unten_1223 éteinte. Pas mesuré sur b48261c71ab.

| Écran | 1440, 22.12. | 1440, aujourd'hui | 360, 22.12. | 360, aujourd'hui |
|---|---|---|---|---|
| Finanzen | 68 960 | 69 758 | 105 834 | 3 398 |
| Rentabilität | 4 580 | 4 867 | 117 960 | 6 358 |
| Defizite | 16 356 | 15 663 | 69 083 | 8 075 |
| Monat | 2 450 | 2 590 | 7 814 | 4 629 |
| Kosten-Zuordnung, avec Leerstand (506 lignes) | 3 561 | 3 775 | 199 986 | 4 111 |
| Lohn-Monat | 2 224 | 2 362 | 8 626 | 2 992 |
| Lohn (automatisch) | 3 613 | 4 189 | 36 399 | 6 542 |
| Zwilling-Steuerung | 3 902 | 5 005 | 7 217 | 8 565 |

- Téléphone : les longues listes restent dans leur boîte. Seule la Zwilling-Steuerung est plus longue qu'au 22.12. : la nouvelle page est au-dessus des onze onglets d'avant.
- Ordinateur : les listes ne sont pas plus longues. Le reste vient de choses ajoutées depuis : bouton « Im Digitalen Zwilling zeigen » (environ 80 px par écran), comptes DATEV manquants, « Stundensatz eintragen », « Schick das an ».
- Finanzen sur ordinateur montre toute la liste, comme le 22.12. (67 573 alors, 67 494 aujourd'hui). Les 798 px de plus sont surtout la carte Zwilling « Wirtschaftlichkeit » en haut : avec ce volume, elle ne s'affichait pas le 22.12. ; avec un petit volume, si.

## Suite du 24.12. (COORD4)
- **Finanzen, carte du Zwilling** : elle reste en haut, telle que le 22.12. (tranché par COORD4). 2caac606744.
- **DATEV, comptes manquants** : l'écran disait quoi faire (« Liste ansehen », « Konto wählen »), pas à qui s'adresser. Il dit maintenant : le numéro vient du Steuerberater ; à qui n'a pas le droit, quels profils peuvent l'entrer ; une dépense sans catégorie doit d'abord en recevoir une, sinon aucun compte n'est possible. Même sha.
- **Gesamtschleife après une panne** : la file commune du Zwilling, une fois tombée, attendait un tour fixe de deux minutes. Elle écoute maintenant le frein de lecture de MA-3. App montée, panne de 40 s, envoi de la mesure coupé aussi : 93,4 s avant, 10,0 s après, avec le reste ; une lecture de plus, au plus 46 demandes par seconde (61 avant). 277ef9f04f1.
- **Wochenbilanz au téléphone** : « Material im Einsatz » était ouvert le 22.12. ; rouvert. Gros volume, 360 px : 30 305 le 22.12., 5 075 fermé, 7 040 ouvert, tout le texte visible. 99f1eb48df2.
