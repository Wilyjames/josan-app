# A6 lot 8 · sorties et papier (Projektierung, Mietmaterial, LN) · 23.12.2026
Branche `c4/app-a6-leitung-1223` @ 050f431a61b3ba863db639fb1600d6bdea3ae0f1 · base `c4/app-gesamt-1223` @ 8c676cc8c4b (lot 7 compris). Aucune migration.

## À prendre vite : un LN en écrasait un autre
« Vorbereitung anlegen » rangeait la fiche de l'Akte au lieu de son numéro : tous les LN portaient l'Akte « [object Object] », donc la même.
Mesuré dans l'app montée : LN de Testdorf, puis LN de Musterstadt (autre client) → UN seul document, version 2, au nom de Musterstadt.
Après : deux documents, AKTE-2026-0001 et AKTE-2026-0002. Le fichier s'appelle `Josan_LNW-FWD_AKTE-2026-0001_v1.pdf` (avant : `_-object-Object-_`).
Correction sans clé, `src/lib/lnw.js`. Données existantes : non touchées. À compter sur l'essai, en lecture seule : les documents LNW dont `akte` = « [object Object] ».
Un tel document reçoit une nouvelle version avec le bon numéro à son prochain Nachführen. Un LN déjà remplacé se prépare de nouveau par le même bouton.

## Le reste
| Où | Avant | Après |
|---|---|---|
| LN, case Monat / Jahr | sept mois empilés dans six cases | le mois de la feuille ; clé ÉTEINTE `ln:monat_je_blatt_1223` (peut créer une version neuve d'un LN ouvert) |
| Marge, partout | « -1.595.002 % » | « < -999 % », le montant exact reste à côté |
| Projektierung, import | impossible sans dossier déjà ouvert | possible ; aperçu en mots (« Entwurf · Version 1 · 23.12.2026 ») |
| Projektierung, CSV et ZIP | « ngl1 », « postenplan », heure UTC brute | « Nachbargleis 1 », « Postenplan », heure de Berlin |
| Projektierung, PDF p. 5 | « n = ?L ÷ 2a? + 1 » | « n = aufgerundet (L ÷ 2a) + 1 » |
| Mietmaterial, CSV | « Kosten 2026-12 », prix manquant 0,00 | « Kosten 12.2026 », case vide |
| Carte « Was jetzt zählt » | tombait sans données (audit rouge, mon lot 7) | ne s'affiche pas |

## Joué
8 667 verts (LN, documents, phasec, fiches), Projektierung 2 009 verts, Mietmaterial 150, audit des écrans 655. App montée : import, PDF 19 pages, ZIP, LN 78 pages, avant et après.
Rouges : 12, tous déjà rouges sur la base intacte (hotfix-zahlen-1215 ×6, S183-4, k713, rundgang-recette, ecrans-172, mz-1218, warum-1218) ; aussi app-rechnung-aufheben-nr.
Pas joué : la série entière. Le PDF du LN dit encore « Text läuft über » : champ non trouvé.

## Pour d'autres / question au Chef
- Deux Baustellen avec le même numéro de projet sortent sur UN LN, dont l'en-tête n'en nomme qu'une (Testdorf BÜ sous « Probeheim Strecke »), alors que l'écran dit « Ein Nachweis je Baustelle ». Règle de la maison, pas touchée : voulu ?
- Fenêtre LN : « Pflichtangaben offen » répète la même cause 22 fois (Sakra par jour), triée par jour du mois et non par date.
- Fenêtre Zwilling : la bande dit « Punkte warten 0, ruhig » au-dessus de « 3 Artikel unter dem Mindestbestand » (Material), de 11 nuits vides payées (Unterkunft), et de même en Lohn.
- MA-TELEFON : le formulaire Urlaubsantrag imprime les dates en 2026-12-28.
Image : `bilder-A6-LOT8/ln-monat-vorher-nachher.jpg`
