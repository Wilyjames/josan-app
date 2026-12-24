# ECRANS-Z4 : Material, Lager, Miete, Material-QR, PSA (24.12.)

Comparé : a638160e5ba (clés d'alors) et e693a0bb127 (clés d'aujourd'hui), app montée, mêmes données inventées, profil Chef, 1440 et 390, chaque onglet ouvert.

| Écran | Avant | Aujourd'hui | Cause | Remis |
|---|---|---|---|---|
| Material-QR et QR-Verfolgung : Echtzeit-Übersicht | 200 lignes | 60 au bureau, 10 au téléphone, le reste derrière « Weitere zeigen » | 5fa87d79443 et `echtzeitOrdnung.js`, sans clé | **bd22cfb0bdf** (`c4/material-echtzeit-1224`) : 200 lignes. Le réel d'abord : gardé. La boîte qui défile (ordre du Chef, 24.12. 00:51) : gardée |
| Material, Planung & Ausgabe, 390 | tableau, Menge/Status/Standort hors de l'écran à droite | une carte d'environ 590 px par article, la suite 2 500 px plus bas | 5fa87d79443, sans clé | **f5ece4c620c** (`c4/material-plan-telefon-1224`) : trois lignes par article (239 px), tout visible, rien à faire glisser ; page 7 776 → 5 946 px (avant : 5 027) |
| Lager & Bestand, 390 | 28 articles, deux colonnes visibles sur dix | cartes avec les dix valeurs, dans une boîte qui défile | 5fa87d79443, c6b4dc7a61e | rien : mieux, et la boîte est l'ordre du Chef |
| Lager-Abgleich | « verfügbar 20 Stück », « X → X » | « reicht · danach noch 20 Stück », « Artikel noch nicht verbunden » | textes | rien : plus clair |
| Material-QR, bandeau | « Keine Rückgabe überfällig » | parti quand une Rückgabe en retard est en Prüfung | `materialZwilling.js` | rien : l'ancien texte contredisait « Überfällig 1 » juste dessous |
| Lage & Verbrauch, Lage & Analyse, Verlauf, Mietmaterial, Ausgabe · Rückgabe | là | là | | rien à remettre |
| Prüfung, Vorschläge, Journal, Artikel, Bericht | là | là | | rien à remettre |
| PSA & Kleidung | Mindestbestand, Bestand, Bestellungen, Ausgabe | les quatre là ; les explications passent sous la liste | info_unten (CSS-BUERO) | rien |
| Tous, bas de page | bloc « Josan denkt mit », Zwilling | Josan sur une ligne, Zwilling · Material aussi replié en dernière ligne | informations en bas, demande du Chef | rien ; CSS-BUERO juge |

Réunis en un lot : **a1265b3457b** (`c4/material-zurueck-1224`), sur la production b57acb64781.

## Joué aussi
- PSA rempli (6 articles, 5 Bestellungen inventés), profils Chef et Verwaltung, 1440 et 390 : rien de parti. Material sous le profil Materialwirtschaft : pareil que le Chef.
- Vu en passant, pas touché (S5) : une adresse interdite ramenait la Materialwirtschaft sur « Aufgaben », aujourd'hui sur « Lage ». « Aufgaben » s'ouvre toujours et reste complet.
- Clôture de mois : D3, D4, D5 jugés BON par ABNAHME-3. « dieses Profil darf … nicht ändern » pendant une panne : déjà corrigé par `fix:monat_ungelesen_1224` (Z5), allumée à 07:10 ; ses essais avaient les clés d'avant. Lu dans le code, pas rejoué.

## Pas vu
- PSA-Ausgaben signées (table du serveur, vide au banc). L'app Mitarbeiter (Material) est chez MA-3.

## 24.12., 12:05 (compte 5) : les tables sont revenues
- Lot 858905f489f (`c4/material-tabelle-telefon-1224`), remplace a1265b3457b. Planung & Ausgabe et Lager & Bestand : tables avec en-tête à 390, comme le 22.12. Comparé à a638160e5ba avec `CLES-AVANT-1222-CORRIGE.tsv`, à 390 et 1440 : mêmes en-têtes, mêmes hauteurs de ligne ; page Planung à 390 : 5 187 px contre 5 120.
- Le stock (28 articles dans l'essai) reste dans sa boîte de 591 px : ordre du Chef du 24.12., 00:51.
- Le style `tk-dicht` reste : trois tables d'Unterkunft s'en servent (S2).
