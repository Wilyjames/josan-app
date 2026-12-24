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
