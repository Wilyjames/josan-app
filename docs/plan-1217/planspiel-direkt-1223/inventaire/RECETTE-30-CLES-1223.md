# RECETTE (compte 4) · les 30 clés éteintes de COORD2 (22:02, point 5), jugées une par une

App montée sur **24503a60c15**, monde inventé, clés de production du registre de 21:49 plus les trois allumées à 21:58. Deux bancs côte à côte : clé éteinte, clé allumée. 360 et 1440. Une clé n'est allumée que dans mon banc.

> **23:20, après l'ordre du Chef transmis par COORD2 (23:05)** : ces cartes doivent descendre tout en bas, fermées sur une ligne, avant d'être allumées. Mes six BON valent pour le contenu, les nombres et les boutons, pas pour la place. Je rejoue la place dès que `c4/h98-karten-unten-1223` est là. Les paquets 2 et 3 sont chez K7.

## Paquet 1 · l'essentiel en haut · 23:15 Berlin

| Clé | Verdict | Ce que j'ai vu | Reste (n'empêche pas d'allumer) |
|---|---|---|---|
| `personal:lage_zuerst_1223` | **BON** | Stammdaten, Abwesenheiten, Urlaub, Schulungen, Dokumente, PSA, Medizinisches, System-Health : le bloc est en haut, tout le reste est dessous. Boutons essayés : Akte öffnen, Schichten (10), Schulung eintragen ; plus tôt E-Mail-Adressen, Namen, Antrag ansehen, Wochenplan, Anspruch eintragen, Antrag entscheiden. | – |
| `durchfuehrung:lage_zuerst_1223` | **BON** | Direction, Einsatzleitung, Teamleiter, Lohn. Les cinq causes font 12, comme « Noch offen » 12 ; « 7 Einsätze » ouvre 7 lignes, 52,5 Std. est juste. « Alle 7 bestätigen » demande avant, avec les 7 noms. | Si une seule des Schichten « trotz Krankmeldung » n'est pas zugesagt, la ligne dit « bleibt ohne Feststellung » et tait la suite pour le Lohn de l'autre. |
| `zeiterfassung:lage_zuerst_1223` | **BON** | Lohn, Direction, Einsatzleitung. 6 complets sur 40, 34 à finir : 7 + 14 + 13 = 34. | **Au téléphone, le bloc commence à 883 px : sous le premier écran.** Team online, le choix de vue et trois boutons (deux grisés) sont avant. L'ordre « l'essentiel en haut » n'est donc pas tenu là. Pour A2. |
| `tagesbericht:lage_zuerst_1223` | **BON** | Einsatzleitung 360, Teamleiter 1440. 7 jours sans saisie, liste juste ; un toucher ouvre le jour choisi. | Pas vu : une étape d'Ablauf ouverte (aucune dans mon monde). |
| `qm:lage_zuerst_1223` | **BON** | QM et Direction. 1 + 6 = 7 cas, comme la pastille « 7 offen ». Les deux boutons mènent à Abweichungen et aux LN. | « Zeit nicht eingetragen » sur les deux lignes : vrai, mais n'aide pas. |
| `arbeitsunfall:lage_zuerst_1223` | **BON** | Quatre accidents inventés, Verwaltung 360 et 1440 : 1 traité sur 4, 2 sans décision BG, 1 à traiter. Échéance = accident + 3 jours. Aucun détail de santé. Le bouton mène à la bonne ligne. | « 1 von 4 … sind » : il faut « ist ». |

**Rien n'est perdu** : sur 21 écrans comparés, aucune ligne de l'écran d'hier ne manque avec la clé (seuls des compteurs changent). Aucune erreur de page, aucun refus nouveau du serveur, aucun débordement en largeur.

**La navigation ne change pas** : 31 vues, 215 menus avec leurs onglets. Une différence est apparue (Qualitätsmanagement ouvrait /abweichungen, Fuhrpark ouvrait /fzfuehrerschein). Elle ne vient PAS des clés : ces deux menus s'ouvrent là où leur pastille compte quelque chose, et le banc éteint n'avait pas encore reçu les mêmes faits. Avec les mêmes faits, clés éteintes, ils s'ouvrent au même endroit.

**Pas vu** : le Verbandbuch chez Lohn (l'onglet « Büro » n'est pas à l'écran avec les clés d'aujourd'hui) ; un vrai téléphone ; l'app de test. Les six clés étaient allumées ensemble ; personal et zeiterfassung aussi seules, plus tôt.

## Les cartes tout en bas · `c4/h98-karten-unten-1223` @ 3038fb6c6af · 24.12., 00:25 Berlin

App montée, les neuf clés ensemble, éteintes puis allumées, 33 écrans, 360 et 1440.

| Clé | En bas, fermée sur une ligne ? | Le reste de la page |
|---|---|---|
| `personal:` | **oui**, huit écrans (Stammdaten, Abwesenheiten, Urlaub, Schulungen, Dokumente, PSA, Medizinisches, System-Health) | aucune ligne ne bouge ni ne manque ; +62 px tout en bas |
| `durchfuehrung:`, `zeiterfassung:` | **oui** | pareil |
| `qm:` | **oui** | le haut de la page est identique |
| `arbeitsunfall:` | **non** : elle est dans la page Medizinisches, au-dessus du Verbandbuch | la suite descend de 366 px à 360 |
| `tagesbericht:` | **non** : en haut de « Mein Tagesbericht » | tout descend de 179 px à 360, 120 px à 1440 |
| `controlling:` | **non** : à la place des « Wirtschafts-Alarme » (Rentabilität), en haut de Kosten & Erlöse | |
| `projekte:` | **non** : en haut de Projekte ; dans Projektierung, à la place de « Heute zu tun » | |
| `ressourcen:info_1223` | **non** : à la place de la carte d'hier dans Material, Unterkunft, Fahrzeugliste, TÜV & Wartung | |

Ouvrir la carte, puis ses boutons : essayés dans Dokumente, Abwesenheiten, Durchführung, Zeiterfassung et QM ; chacun mène au bon endroit. Quand on change de page, la carte ne reste pas. Aucune erreur, aucun refus nouveau, rien ne déborde.

« Mein digitaler Zwilling » du Quality Manager (24.12., 00:25) : la carte est tout en bas, fermée ; aucun texte ne bouge, à 360 et 1440.

**Donc** : `personal`, `durchfuehrung`, `zeiterfassung`, `qm` peuvent s'allumer avec ce sha. Les cinq autres prennent encore une place en haut ou au milieu.
