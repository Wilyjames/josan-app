# ECRANS-ABNAHME-3 — Qualität, Audit, Arbeitsunfall, Tagesbericht (24.12.2026)

Avant = a638160e5ba (clés du 22.12). Aujourd'hui = e693a0bb127 (clés du 24.12). Mêmes données inventées, app montée, 1440 et 390.
Profils : QM, Chefin, Verwaltung, Mitarbeiter. Essayé = vu dans l'app ; le reste est écrit « non fait ».

## Remis
| Écran | Avant | Aujourd'hui | Cause | Remis |
|---|---|---|---|---|
| QM-Übersicht, six Räume | « Aufgabe 4 5 » dans chaque Raum | parti | 3be90c36574, sans clé | c4/ecran-qm-1224 @ 2fc8a79de28 |
| QM-Übersicht, « Regeln, die noch keinem Raum zugeordnet sind » | liste ouverte | repliée sous « Mehr dazu » | même fichier, sans clé | même branche |
| Leitwerk (Tagesberichte Team), Übersicht | Dienste 24 Std., Ausfallpunkte, Optionen, « Seit deinem letzten Besuch » | vides, « Wochenplan nicht geladen », jusqu'à l'ouverture du Wochenplan | la Lage qui s'ouvre au départ ne charge plus la semaine | c4/ecran-leitwerk-woche-1224 @ 8ae74912f39 |
| Mein Tagesbericht, KW | « Noch offen », Ziele, Zielgespräch à portée | au téléphone environ 8 000 px plus bas, sous 59 à 62 lignes | la file du serveur remplit le Wochenvorrat | c4/ecran-wochenvorrat-1224 : 5 plus graves, « Alle anzeigen (59) » |
| Wochenplan, Planungsassistent (hors de mes modules) | onglets rognés, 12 px sur 44 | onglets « Zu tun, Vorschlag, Vergleich, Einstellungen » invisibles, 1 px | hauteur limitée du panneau (refonte/dispo.js) | c4/ecran-planungsassistent-1224 @ f3540e01d61 |

Clé : aucune nouvelle. Migration : aucune.

## Changé, mais voulu ou meilleur : laissé
- Mein Tagesbericht, « Meine Ablauf-Schritte » : deux dossiers en moins (Krankmeldung, Material/PSA). Ce sont des anciens Abläufe, effacés sur ordre de la Chefin le 17.12 (hotfix:alt_weg_1217).
- Leitwerk : le nom de la page (ordre du Chef).
- QM : « Weitere offene Punkte » et « wartet seit … Arbeitsstunden » disent mieux la même chose.
- Audit : dates en allemand, « noch nicht erfasst » au lieu de « Quelle nicht gelesen ».
- Arbeitsunfall melden : rien n'est parti. En plus : « Deine gemeldeten Unfälle », Foto, Baustelle d'aujourd'hui (lu dans le code, feuille pas ouverte).
- Audit-Probe : écran neuf, sans onglets de module. Il s'ouvre par un lien, le menu n'a pas bougé (ordre du Chef).

## Constaté, à d'autres
- QM, Urlaub à relancer : l'âge de la demande et « Überfällig » manquent. Le serveur n'envoie plus la date de la demande au QM. C'est un droit : à décider, pas touché.
- Tous les modules : la case « Stunden im Spiel » a quitté la bande Zwilling. Sur Abweichungen (1440), toute la bande est remplacée par « Im Digitalen Zwilling zeigen » (CSS-BUERO, K7).
- Tous les modules : la bande « Josan denkt mit » est partie ou réduite à une ligne (S1).
- Heute du Mitarbeiter : la petite semaine montre des points au lieu du nom de la Baustelle (CSS-TELEFON).

## Comparé, rien de perdu
- Abweichung ouverte (QM, 1440) : dialogues Bewerten, Sofortmaßnahme, Ursachen, Erklärung anfordern, Maßnahme hinzufügen.
- Audit créé (QM, 1440) : étapes 2, 3 et 4 ; seules les dates sont passées en allemand.
- Verbandbuch avec deux accidents inventés : Verwaltung 1440, Chefin 390.

## Non fait
- Dialogue « Dossier schließen » (le QM n'a pas ce droit, le bouton est grisé dans les deux versions) ; Audit, étapes 5 et 6 ; feuille « Arbeitsunfall melden » ouverte sur le téléphone ; autres profils que QM, Chefin, Verwaltung, Mitarbeiter.

## 24.12., 13:25 : ABNAHME-3 reprise par Z4 (zug5 2c6dc1646e3 contre a638160e5ba, données inventées)
Cartes : clés de COORD d'aujourd'hui moins les six éteintes ; `CLES-AVANT-1222-CORRIGE.tsv` pour le 22.12.

**Leitwerk (/tagesberichte_team)** : Geschäftsführung et Administrator l'ouvrent. 1440 : 8 133 px (22.12. : 7 851) ; 390 : 17 946 (17 364). « 1 Funktion ist heute ungedeckt » à 2 094 et 2 987 px (1 916 et 2 643). Le défaut « Optionen, die bald verfallen » est réglé : lignes groupées. BON.
**QM-Übersicht (/qmcockpit)** : QM, Geschäftsführung et Administrator l'ouvrent. Même ordre que le 22.12., page entière regardée à 390 pour QM. Elle est plus longue (390 : 6 146 contre 4 433) parce que ses sources sont maintenant lues : le 22.12. elle disait « keine Kontrolle drängt » avec cinq « Quelle nicht gelesen ». Défaut trouvé et réparé : lignes identiques répétées sans numéro (lot c4/qm-zeilen-nummer-1224). BON avec ce lot.
**Autres profils** (Einsatzleiter, Teamleiter, Verwaltung, LNB, Projektmanager, Lohn, Statistiker, Kraftstoff, Fuhrpark, Material, Unterkunft, Fahrgemeinschaft), 1440 et 390 : les deux adresses mènent au Wochenplan, exactement comme le 22.12. Aucun débordement, aucune erreur de page.

**Liste « Fehlende Daten » dans l'app montée**, vrai fichier .xlsx, vraies fonctions du serveur sur une base inventée :
| Feuille | Geschäftsführung, 1440 et 390 | Verwaltung, 390 |
|---|---|---|
| Nachweise | lue sans rien écrire ; date passée et Kennung inconnue refusées avec la raison ; Ja écrit ; Rückgängig remet la date (le contrôle est à refaire, comme la fiche le dit) | se lit, pas de bouton Ja, la phrase dit qui le fait |
| Baustellen | PLZ à trois chiffres et Kennung inconnue refusées ; « nein » reste à la main ; Ja et Rückgängig bons | pas de bouton Ja |
| Mitarbeiter | Funktion inconnue et DATEV-Nummer en double refusées ; un départ reste à la main ; Ja et Rückgängig bons | Eintritt écrit et repris ; **défaut** : Vertrag, Stunden et DATEV-Nummer étaient dits « übernommen » alors que le serveur ne les garde pas ; réparé, vérifié dans la base |
| Preise und Regeln | mot au lieu d'un nombre et Kennung inconnue refusés ; Ja et Rückgängig bons ; **défaut** : la Statistik gardait « [object Object] » comme auteur ; réparé | pas de bouton Ja |
| Fahrzeuge (rejouée) | Ja et Rückgängig bons | pas de bouton Ja |
Le Verlauf porte une ligne par feuille et les lignes des valeurs Stammdaten. Les deux défauts : lot c4/liste-einlesen-name-1224.

**planspiel:vorlesen_1223**, Geschäftsführung, 1440, deux ouvertures allumée et deux éteinte, comparées en images : mêmes valeurs dans la ville, aucune erreur. Pas de gain visible au banc : la ville est remplie en 0,5 à 1,5 s dans les deux cas. Le banc n'a pas de lecture gardée vieille d'une heure, le cas pour lequel la clé est faite : ce cas n'est pas mesuré. app_ruht : laissée, comme ordonné.

**Pas joué** : dernier « Ja » de fassung_geste ; Unterkunft zuweisen ; Audit, étapes 5 et 6 ; feuille Unfall du Mitarbeiter au téléphone.

## 24.12., 13:45 : le « Pas joué » ci-dessus est joué (Z4, zug5, données inventées)
- **Feuille Unfall, Mitarbeiter, 390** : ouverte par Team, « Schnell melden », Unfall. Rien ne dépasse. Envoyée vide : la raison est dite. Remplie : « Arbeitsunfall gemeldet », écrite par arbeitsunfall_melden, sans erreur. Photo : pas essayée. BON.
- **Audit guidé, QM, 1440** : étape 5 : bouton gris avec la raison tant que le nom ou la Frist manque ; Korrektur attribuée ; « Als erledigt melden » ouvre la question de la Wirksamkeit. Étape 6 : la Prüfmappe montre la correction « erledigt ». Le dernier geste « Wirksamkeit festhalten » : pas essayé. BON.
- **Unterkunft, attribuer un lit, 1440** : personne cochée, « 1 zuweisen », message « 1 zugewiesen », lits libres 2 puis 1 ; même message que le 22.12. BON. Dans zug5 la liste Bedarf défilait dans une boîte au bureau (540 sur 4 222 px ; entière le 22.12.) : zug9 porte déjà la réparation (`data-ganz`), lue dans le code, pas rejouée.
- **planspiel:fassung_geste_1223, dernier Ja, Geschäftsführung, 1440** : la feuille dit ce qui manque avant le Ja ; 5 pas sur 5 faits ; l'app demande encore avant d'avertir les deux personnes ; semaine et Fuhrpark changés dans la base ; « Rückgängig » de l'Ersatz le retire. BON. Pas vérifié : si les deux personnes, déjà averties, reçoivent un nouveau message après ce Rückgängig.
