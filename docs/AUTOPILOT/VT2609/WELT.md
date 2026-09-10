# VT2609 : le monde exécutable du cahier complet sur 14 jours

Écrit le 10.09.2026 au soir. Le cahier est `CAHIER-V10-14-TAGE.md` ; ce document dit comment son monde se bâtit, se ferme au centime et se relit, dans `src/__tests__/vt2609/welt/`.

## 1. Les fichiers

| Fichier | Rôle |
|---|---|
| `generieren.mjs` | Le générateur : la spécification compacte (15 hommes, leurs chantiers et leur plan jour par jour en jetons, 7 Baustellen, 8 véhicules, 4 logements, 8 articles, les sept sources de coûts telles que le cahier les chiffre) et son dépliage en `datensatz.json`. |
| `datensatz.json` | Le sol, généré. Ne pas éditer à la main. |
| `loesung.json` | La solution dérivée : minutes des Ausgleich et delta des Schichten justierbar, par cellule homme × chantier. |
| `welt.js` | `weltBauen()` : le stock, posé dans MEM par les portes de la maison. |
| `kalender.js` | `kalenderSpielen(bis)` : le mouvement, jour par jour, par les portes. |
| `messung.js` | Les lecteurs des moteurs, partagés par la dérivation et le banc. |
| `_orakel-ableiten.test.js` | La dérivation, en deux modes (voir §3). |
| `orakel.json` | L'oracle, dérivé par les moteurs, jamais posé. |
| `vt2609-welt.test.js` | Le banc maître : le monde tient. |

## 2. Les commandes, dans l'ordre

1. `node src/__tests__/vt2609/welt/generieren.mjs` écrit le sol et imprime, pour chaque homme, le Grundlohn choisi et l'écart estimé de chaque cellule.
2. `ORAKEL_ABLEITEN=ausgleich npx vitest run src/__tests__/vt2609/welt/_orakel-ableiten.test.js` mesure dans les moteurs le Lohn fixe de chaque cellule et résout ses deux inconnues ; il écrit `loesung.json`.
3. `node src/__tests__/vt2609/welt/generieren.mjs` une seconde fois : le générateur relit la solution et la pose dans le sol.
4. `ORAKEL_ABLEITEN=orakel npx vitest run src/__tests__/vt2609/welt/_orakel-ableiten.test.js` rejoue le monde complet, relit chaque nombre, vérifie les cibles du cahier et n'écrit `orakel.json` que si tout ferme.
5. `npx vitest run src/__tests__/vt2609/welt/vt2609-welt.test.js` : le banc maître, 22 cas.

Toute modification du générateur repasse par les cinq étapes ; `loesung.json` se supprime avant la deuxième quand le plan a changé.

## 3. La mécanique des cellules

Le cahier donne deux lectures du même argent : les Lohnkosten de chaque homme (§2 B, 91 500 €) et le Lohn de chaque Baustelle (§5 I, 91 500 €). Le générateur les relie par une matrice de transport, une cellule par couple homme × chantier, vingt-deux cellules en tout :

| Homme | Chantiers et cibles |
|---|---|
| M01 | B05 4 000, B01 2 500 |
| M02 | B05 6 200 |
| M03 | B01 6 100 |
| M04 | B01 3 000, B07 3 400 |
| M05 | B01 3 200, B07 2 800 |
| M06 | B02 5 900 |
| M07 | B06 5 200, B07 1 600 |
| M08 | B03 6 100 |
| M09 | B02 4 900, B04 900 |
| M10 | B02 2 800, B03 3 200 |
| M11 | B03 5 600, B07 1 100 |
| M12 | B04 5 900 |
| M13 | B04 5 600 |
| M14 | B06 7 200 |
| M15 | B06 4 300 |

Chaque cellule porte deux inconnues : les minutes d'un Ausgleich (une Schicht de durée dérivée, à un premier taux) et le delta de minutes d'une Schicht ordinaire dite justierbar (à un second taux, différent du premier d'un multiple de 1,20 €). Deux taux à centimes entiers par minute, différents, laissent un pas de deux centimes ; tous les montants fixes sont pairs (taux multiples de 0,40 €, durées de 5,5 à 12 heures, majorations de 50 %, 125 % et 25 % sur des taux multiples de 0,80 €), donc tout écart se referme. La dérivation cherche le plus petit delta, puis la durée la plus proche de cinq heures.

Trois hommes ont un supplément individuel par code (le barème de Lili, bloc 11) parce que leurs cinq codes portaient le même supplément : M09 et M13 sur 425 WS HFE à 2,40 €, M14 sur 275 MO LF à 1,20 €.

Les Grundlöhne choisis par le générateur, multiples de 1,20 €, entre 39,60 € et 60,00 € : ils sont plus hauts que dans la maison parce que dix jours ouvrés doivent rendre 91 500 €.

## 4. Ce que le sol contient, en nombres

| Élément | Nombre |
|---|---|
| Schichten (Zuweisungen nommées) | 140, plus 22 Ausgleich, soit 162 |
| Krank, Urlaub, UP | 15 de chaque, un par homme |
| Bürotage contrôlés | 30, un par homme et par mois |
| Dimanches travaillés | 27.09 et 04.10, par presque tous |
| Feiertag 03.10 travaillé | par douze hommes |
| Nuits (22:00 à 06:00) | M03 le 01.10, M09 le 29.09, M14 le 01.10 |
| Journée de 9 h (VMA) | M02 et M08 le 28.09 |
| Journée de 12 h (Tagesstunden, Klärung M14) | M14 le 28.09 |
| Double journée sur deux chantiers | M10 le 29.09, M11 le 28.09 |
| Vorschüsse (retenus en octobre) | 5, pour 1 300 € |
| Kraftstoff-Anfragen | 32 : 27 libérées et prouvées par Beleg, 4 refusées avec motif, 1 brouillon jamais envoyé |
| Vorschüsse Kraftstoff, Belege, différences | 8 690 €, 8 400 €, 290 € dont 180 € remboursés et 110 € retenus au Lohn |
| Sorties de Material | 24, dont 6 rendues intactes, 2 rendues cassées, 2 perdues |
| Kfz-Kosten du ledger | 23, dont la réparation de 2 200 € liée à la Panne du 29.09 |
| Logements | 4, répartis par têtes prévues dans le rapport exact des parts du cahier |
| Positions de la Verwaltung | 19, 7 290 € |
| Positions du Statistiker | 12 : 4 Fremdleistungen en direct, 8 réparties à quatre décimales |
| Rechnungen | 8 : six dans l'acte 1, le Nachtrag de B03 le 06.10, B05 le 05.10, B07 le 06.10 |
| Documents Pflicht | tous les types pour les quinze ; M06 expire le 30.09, M12 le 04.10 |

## 5. Ce que l'oracle dit

Lohn 91 500 € par chantier (14 800, 13 600, 14 900, 12 400, 10 200, 16 700, 8 900) et par homme (les Lohnkosten cible du cahier), Kosten 130 830 € par sept sources (91 500, 8 400, 5 950, 6 500, 4 910, 7 290, 6 280), Gesamtkosten par chantier au centime (18 332,41 et les six autres), Erlös 189 300 €, Gewinn 58 470 €, marge 30,89 %, B04 déficitaire de 1 943,72 €, B05 et B07 incomplètes au 03.10 sans faux déficit, trente Nachweise à delta zéro, rien en Pauschal-Umlage.

## 6. Deux présentations du même argent

La matrice du cahier (§5 I) est par département : Lohn, Fuel, Material, Unterkunft, Fuhrpark, Verwaltung, Stat.-Kosten. L'écran Rentabilität de l'app est par catégorie. Les totaux par chantier sont identiques ; trois colonnes de l'écran diffèrent de la matrice et l'oracle les modélise depuis le sol :

1. La colonne Material porte aussi l'Umlage « material » du Statistiker (150 €).
2. La colonne Unterkunft porte aussi les Sonderkosten d'Unterkunft saisis par la Verwaltung (400 € sur B04).
3. La colonne Kfz porte toutes les catégories Steuern et Leasing, d'où qu'elles viennent ; la réparation de la Panne et le poste Sonstiges du parc sont en Sonstige.

## 7. Ce que ce sol ne joue pas, et pourquoi

1. Le cahier annonce environ 210 Zuweisungen. Sur 14 jours, avec un Krank, un Urlaub et un UP obligatoires pour chacun des quinze, il reste au plus 165 journées de travail ; le sol en fait 162 avec deux doubles journées. Les 210 étaient une charge sur 21 jours.
2. Une nuit qui déborde sur un Feiertag (le moteur majore à 125 % les heures d'après minuit) laisse un centime impair impossible à refermer ; la nuit de M14 a été placée le 01.10. Ce cas reste à jouer à l'écran, hors oracle.
3. La Rechnung storniert de B07, essayée puis refusée, est un scénario d'écran : le sol ne pose que la bonne Rechnung, le 06.10.
4. Les LN et leurs onze états, les 200 Anträge, les Tausch, les Fahrgemeinschaften, les Aufgaben et Ziele, le Schwarzes Brett, le Chat, les Berichte, les droits vivants, le CAS, l'Offline et le Monatsabschluss sont la couche vivante de la campagne : ils se jouent sur l'application, ils ne se sèment pas.
