# Lot des ANCIENS du visuel — train 39 (ordre M4 01:04Z, réparti par M5 à 01:15Z)
Règle : un défaut = une fenêtre ; branche sur a/train39b-1113 ; banc de rendu rouge → vert ; lignes remplacées ; jeton de fichier demandé à chef-37 / M4 AVANT de toucher styles.js, App.jsx, roles.js ou src/lib ; aucun navigateur chez le porteur (passe écran : nav37 / nav37b) ; RENDU à chef-37, copie M5.
Preuves : travail/M2.nav37/visuel-38/RENDU.md et prod46b5/ ; inbox/M4 …1d43, …kdzz.
| n° | défaut ancien | porteur | état |
|---|---|---|---|
| A1 | Stammdaten (master) : toast « HTTP 404 » sous AUS | M2.a2-durch | PRIS ; plan : StammdatenSchirm.jsx l.557 + l.1193 (2 lignes remplacées) ; banc poussé m2/a2-durch-a1-1114 @5de75eb6a8 ; OUI de M4 01:34Z ; correctif @22a0066b5c (2 lignes), lecteurs 44/44 ; attend nav37 ; donné 01:15Z |
| A2 | Stammdaten (master) : 20 textes collés à 390 | M2.s-noms37 | RENDU @a485d738d5 (propres 1449, 0 rouge neuf) ; écran chez nav37 ; donné 01:15Z |
| A3 | Unterkunft à 390 : onglet actif caché, badge coupé | M1.a2-ma | RENDU FINAL @e7a7347fe5 à chef-37 (écran : 0 défaut) ; donné 01:15Z |
| A4 | .jg-root qui déborde à la connexion | M1.a2-ma (après A3) | diagnostic demandé à nav37 ; donné 01:15Z |
| A5 | Finanzen : fin-bst-liste qui défile à 390 | M2.s-wagons37b | CLOS par M4 01:34Z : pas un défaut (règle K3 fin-telefon gardée) ; donné 01:15Z |
| A6 | tableau Erlös collé sous AUS | M2.s-wagons37b (après A5) | POUSSÉ @e98fcc21fb ; donné 01:15Z |
| A7 | v10.ein-wort (règle anywhere, commit 1f28c6c796) + .jv-namen + 2 panneaux vorwarnen sans style | M4.r-paie-39 | RENDU @25fe736a79 à chef-37 ; donné 01:15Z |
| A8 | notiz_eng : 403 en console sous EIN (MA Anfrage, Fuhrpark) | M2.a2-droits (M4 01:04Z) | RENDU @332ede1036 : le 403 venait de la SONDE DU BANC, pas de l'app ; banc corrigé ; nav37 rejoue ; donné 01:15Z |
Restent à css37b : T32 (ui:zentrale_kopf) et T31.
