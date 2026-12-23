# Leitwerk : les moyens et les droits de lecture (C2-ANSCHLUSS-MITTEL, 23.12.2026)

Fiche de clôture. Mesures en monde inventé, avec les droits de la production (`rollenrechte-produktion.json`, relevé du 22.11.) et la clé `planspiel:alles_lesen_1223` allumée. La vraie page en production n'a pas été regardée.

## Droits : la règle
Une seule : `direkt/lesesicht.js` (C2-PROFILE13). Les lecteurs lisent avec `K.profil` ; le serveur juge.
- `leseMehr` ajoute l'écran Unterkunft à la lecture : la Geschäftsführung n'a pas ce menu, et lire « comme elle » fermait les Betten à tous. Clé éteinte : rien ne change.
- Le serveur refuse sans erreur (zéro ligne, ou une clé sans certains champs). `host/serverSicht1223.js` relit sa réponse, et la carte dit « für dein Profil nicht freigegeben ». Avant, elle disait « nicht eingetragen », « noch keine Note », « noch nicht übergeben ».

## Les 15 profils (arrivé / dans l'app), avec 20261223156000
Véhicule 75/75, Material 84/84, Bett 21/21, Kraftstoff 54/54, comptabilité des Tankbelege 12/12, Fahrgemeinschaft 16/16, personne 75/75, Urlaub 8/8, points de la Bewertung 33/33, Leistungsnachweise et Rückmeldungen 186/186 : lus par les 15 profils.
| Reste fermé par le serveur | Pour qui | Ce que dit la carte |
|---|---|---|
| Stellungnahme : reçue ou non | tous sauf master, chefin, teamleiter, einsatzleiter, lohn, qm | « für dein Profil nicht freigegeben » |
| Libellé d'un coût de la Verwaltung (texte libre) | unterkunft, fahrgemeinschaft, kraftstoff, fuhrpark, material, lnb | le montant et le jour, sans libellé |

Chaque refus se lit sur la carte. Fermés exprès, pour tous : paie d'une personne, pièces médicales, textes libres (Grund, Stellungnahme, commentaire) ; la carte dit au plus « Grund eingetragen ».
Demandes au réseau par ouverture : 140 à 145 selon le profil.
Refaire : `node scripts/planspiel-direkt-1223/anschluss-mittel.mjs --karte <CLES.tsv> --drole <profil> --alles`

## Reste ouvert
- Déployer `20261223156000` après 149100 ; elle ne s'ouvre qu'avec 160000 et 659100 en place. Pas encore appliquée à la production. La Stellungnahme « reçue ou non » n'était pas dans la décision : laissée fermée.
- Clé éteinte : remesuré pour Material et Unterkunft (chacun lit ses cartes, le reste dit « nicht freigegeben »), pas pour les 13 autres.
- Pas regardé dans le navigateur depuis ce lot : les phrases « nicht freigegeben », « ohne eingetragene Fahrt », les cartes QM et LN.
- Rouges déjà présents dans h97b (cc6d009ed1c), pas de ce lot : katalog1217, ablaeufe-v2-1216, kern-seite, rundgang-recette-1221, univers-nur-bild-aus-1220, innen-real-1220, innen-w3-1222, inventar, darf-handeln-1223.
- Valeurs vides en production, à saisir dans l'app : prix et seuils du Material, état et clés des véhicules, Unterkünfte, Fahrgemeinschaften, ADAC, Kfz-Kosten.
- Banc `alles-lesen-pglite.mjs` (C2-PROFILE13) : 834/837, les trois mêmes rouges sans ce lot. Il compte 30 fonctions et en trouve 31 (`verlauf_seite_treffer_1223`, une copie de `verlauf_seite` qui porte la marque) ; l'inverse de 149100 ne la rétablit pas ; la graine du droit `planspiel.lesen` manque au banc. Aucune ouverture ne manque.
