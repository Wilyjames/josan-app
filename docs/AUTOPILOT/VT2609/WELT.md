# VT2609 : le monde exécutable du cahier complet sur 14 jours

Écrit le 10.09.2026 au soir. Le cahier est `CAHIER-V10-14-TAGE.md` ; ce document dit comment son monde se bâtit, se ferme au centime et se relit, dans `src/__tests__/vt2609/welt/`.

**La fenêtre, depuis le 08.10.2026 (LAUF 3).** Le monde vit du **jeudi 26.11 au mercredi 09.12.2026**, J0 le mercredi 25.11 ; les deux mois de paie sont novembre et décembre 2026, et le mois change au sixième jour, le 01.12. La fenêtre de septembre (24.09 au 07.10) est passée et son mois est clos sur le staging ; le concept qui a tranché ce déplacement est `docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-3-2026-10-08.md` §3. Le décalage est de neuf semaines exactement, donc chaque jeton du PLAN retombe sur le même jour de semaine. Trois choses ne se déduisent pas de ce décalage, et le §7 bis les dit : il n'y a **aucun Feiertag** dans la fenêtre, les faits ancrés au mois se posent au 01.12 ou au 30.11, et trois hommes ont vu leurs heures se rééquilibrer entre leurs deux chantiers.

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
| Dimanches travaillés | 29.11 et 06.12, par presque tous |
| Samedis travaillés, sans majoration | 28.11 et 05.12 (la règle Samstagszuschlag est inactive) |
| Feiertag travaillé | aucun : la fenêtre n'en porte pas. La majoration FZ se prouve au banc, §7.2 |
| Nuits (22:00 à 06:00) | M03 le 03.12, M09 le 01.12, M14 le 03.12 |
| Journée de 9 h (VMA) | M02 et M08 le 30.11 |
| Journée de 12 h (Tagesstunden, Klärung M14) | M14 le 30.11 |
| Double journée sur deux chantiers | M04 le 26.11, M10 le 01.12 |
| Vorschüsse (retenus au 09.12, donc en décembre) | 5, pour 1 300 € |
| Kraftstoff-Anfragen | 32 : 27 libérées et prouvées par Beleg, 4 refusées avec motif, 1 brouillon jamais envoyé |
| Vorschüsse Kraftstoff, Belege, différences | 8 690 €, 8 400 €, 290 € dont 180 € remboursés et 110 € retenus au Lohn |
| Sorties de Material | 24, dont 6 rendues intactes, 2 rendues cassées, 2 perdues |
| Kfz-Kosten du ledger | 23, dont la réparation de 2 200 € liée à la Panne du 01.12 |
| Kfz-Kosten ancrées au mois | Leasingrate et Kfz-Versicherung Q4 au 01.12, Kfz-Steuer au 30.11 |
| Logements | 4, répartis par têtes prévues dans le rapport exact des parts du cahier |
| Positions de la Verwaltung | 19, 7 290 € |
| Positions du Statistiker | 12 : 4 Fremdleistungen en direct, 8 réparties à quatre décimales |
| Rechnungen | 8 : six dans l'acte 1, le Nachtrag de B03 le 08.12, B05 le 07.12, B07 le 08.12 |
| Documents Pflicht | tous les types pour les quinze ; M06 expire le 02.12, M12 le 06.12 |
| TÜV et Nachuntersuchung dans la fenêtre | vt2609-fz-04 le 03.12, vt2609-fz-07 le 07.12 |

## 5. Ce que l'oracle dit

Lohn 91 500 € par chantier (14 800, 13 600, 14 900, 12 400, 10 200, 16 700, 8 900) et par homme (les Lohnkosten cible du cahier), Kosten 130 830 € par sept sources (91 500, 8 400, 5 950, 6 500, 4 910, 7 290, 6 280), Gesamtkosten par chantier au centime (18 332,41 et les six autres), Erlös 189 300 €, Gewinn 58 470 €, marge 30,89 %, B04 déficitaire de 1 943,72 €, B05 et B07 incomplètes au 03.10 sans faux déficit, trente Nachweise à delta zéro, rien en Pauschal-Umlage.

## 6. Deux présentations du même argent

La matrice du cahier (§5 I) est par département : Lohn, Fuel, Material, Unterkunft, Fuhrpark, Verwaltung, Stat.-Kosten. L'écran Rentabilität de l'app est par catégorie. Les totaux par chantier sont identiques ; trois colonnes de l'écran diffèrent de la matrice et l'oracle les modélise depuis le sol :

1. La colonne Material porte aussi l'Umlage « material » du Statistiker (150 €).
2. La colonne Unterkunft porte aussi les Sonderkosten d'Unterkunft saisis par la Verwaltung (400 € sur B04).
3. La colonne Kfz porte toutes les catégories Steuern et Leasing, d'où qu'elles viennent ; la réparation de la Panne et le poste Sonstiges du parc sont en Sonstige.

## 6 bis. Les trois commandes de contrôle, en plus des cinq

Le générateur refuse désormais de produire un monde qui se contredit. **Aucune dépense ne se pose un jour où l'homme ne travaille pas**, et il juge quatre familles, pas seulement le carburant :

1. la Kraftstoff-Anfrage et son Tankbeleg, sur la Baustelle même, parce que l'homme demande depuis sa Schicht et dépose depuis son Nachweis ;
2. la sortie de Material, sur la Baustelle même, parce que l'article est remis sur place au destinataire nommé ;
3. ce qui advient de l'article — Rückgabe, Schaden, Verlust — un jour de travail, n'importe où, parce qu'on rend au dépôt et non au chantier ;
4. le Vorschuss, à son `beantragtAm`, un jour de travail n'importe où, parce que c'est un Antrag et qu'il ne s'accroche à aucun chantier.

Un Ausgleich et une journée de bureau comptent comme des journées travaillées. Le générateur s'arrête avec le code 1, n'écrit pas `datensatz.json`, et nomme chaque cas avec sa raison et la table à corriger. `JOSAN_WELT_LASCH=1` le ramène à nommer sans arrêter, pour la seule raison qui l'ait jamais justifié : régénérer le monde d'une campagne déjà en cours.

Le jour où il a été étendu, il a trouvé **onze sorties de Material sur vingt-quatre** posées un jour d'absence ou sur un chantier où l'homme n'avait aucune Schicht. Elles étaient là depuis septembre, invisibles, parce que le contrôle ne regardait que le carburant. Aucun euro n'a bougé pour les corriger : le coût d'un article tient à sa Baustelle, à sa quantité et à son prix, jamais à sa date. Un seul cas n'était pas une affaire de date, et il est écrit dans le générateur.

Le rapport imprime aussi, pour un homme dont aucun Grundlohn ne tient les bornes, **tous les candidats et leurs écarts par cellule** : sans cela on ne lit qu'un « hors bornes » muet, sans savoir si c'est le Grundlohn qui manque ou le plan de l'homme qui est mal réparti.

## 7 bis. Les compléments de stock du LAUF 3

Décision de le propriétaire du 08.10 : rien de nouveau n'entre sur le staging, seuls les compléments des mises à jour. `docs/AUTOPILOT/VT2609/WELT-LAUF3-ERGAENZUNG.json` porte ces compléments, et **lui seul** ; il se verse par `node scripts/v10/balayage/semis-staging.mjs --welt docs/AUTOPILOT/VT2609/WELT-LAUF3-ERGAENZUNG.json` puis `--anwenden`, et il n'a pas été appliqué. Quatre clefs, dix kilo-octets de fichier dont six de valeur écrite, aucun fichier joint :

| Clef | Ce qui s'ajoute |
|---|---|
| `app:stammdaten` | Sept fiches de Kunde avec leur Vorlage. `lnwTypAusName` déduit InfraGO, FWD et FSG du nom ; pour tout autre Kunde le planificateur choisit, et son choix vit dans la fiche (clause 257). Les six Kunden du cahier ne donnent que deux cas, trois noms qui disent InfraGO et trois qui ne disent rien ; la septième fiche nomme un Kunde FSG pour que la troisième Vorlage soit déduite d'un nom au moins une fois. B02 et B07 ont le même Kunde : une fiche les sert tous les deux, et `normKundenStamm` dédoublonne par nom. |
| `state:lohnkonditionen` | Clef neuve. Le second taux horaire à date d'effet au 01.12 pour deux hommes, à la forme de `normKondition` : M03 monte de 45,60 € à 48,00 €, M08 baisse de 45,60 € à 44,40 €. Deux sens, parce qu'un seul ne prouverait que la moitié de la porte. La coupure tombe au sixième jour du lauf. |
| `state:unterkunft_vertraege` | Quatre baux, du 01.11 au 31.12.2026, au loyer mensuel que chaque logement porte déjà. Le staging n'en portait un que pour U01. |
| `state:unterkunft_zuordnungen` | Sept répartitions par chantier sur la même période. Celles du staging s'arrêtent au 31.10 et le moteur des coûts répartirait sur rien. |

Ce qui était **déjà là** et n'est pas resemé : les sept Projekte VT2609-B01 à B07, les quinze Mitarbeiter, le Grundlohn de chacun, les quatre logements.

Ce que la fusion **ne peut pas faire**, parce qu'elle ajoute et ne remplace jamais (deux scalaires laissent gagner celui de la base) : les deux dates de TÜV, qui expirent avant la fenêtre sur le staging ; le Leistungszeitraum et les prix des sept Projekte, qui sont des chaînes vides et non des absences. Les deux se font par l'écran, et le fichier les nomme sous `nichtDurchFusion` pour que personne ne croie les avoir posés.

## 7. Ce que ce sol ne joue pas, et pourquoi

1. Le cahier annonce environ 210 Zuweisungen. Sur 14 jours, avec un Krank, un Urlaub et un UP obligatoires pour chacun des quinze, il reste au plus 165 journées de travail ; le sol en fait 162 avec deux doubles journées. Les 210 étaient une charge sur 21 jours.
2. Une nuit qui déborde sur un Feiertag (le moteur majore à 125 % les heures d'après minuit) laisse un centime impair impossible à refermer : les 5,625 heures nettes d'après minuit ne font un nombre entier de centimes que si le taux est un multiple de 0,64 €. La nuit de M14 avait donc été placée le 01.10, à côté du Feiertag et non la veille, et depuis le LAUF 3 la fenêtre n'a plus aucun Feiertag du tout. **Ce cas, et la majoration FZ de 125 % en général, se prouvent désormais par un banc ciblé qui ne dépend d'aucune fenêtre** : `src/lib/__tests__/wortlaut-479-fz-125-die-nacht-auf-dem-feiertag.test.js`. Il nomme ses propres jours fériés, interroge `zuschlaegeFuer` de `src/lib/lohn.js` — le seul endroit où une majoration se calcule — et prouve quatre choses : une journée entière travaillée un jour férié à 125 %, une nuit dont les six heures brutes d'après minuit tombent sur un férié, la même nuit quand le lendemain n'est pas férié, et l'arithmétique de la parité ci-dessus. C'est le banc ciblé qui a été retenu, et non un instantané figé du monde de septembre : il prouve la RÈGLE du moteur plutôt qu'un nombre passé, il ne coûte aucun fichier de cent kilo-octets, et il ne rougit pas quand la fenêtre bouge.
3. La Rechnung storniert de B07, essayée puis refusée, est un scénario d'écran : le sol ne pose que la bonne Rechnung, le 06.10.
4. Les LN et leurs onze états, les 200 Anträge, les Tausch, les Fahrgemeinschaften, les Aufgaben et Ziele, le Schwarzes Brett, le Chat, les Berichte, les droits vivants, le CAS, l'Offline et le Monatsabschluss sont la couche vivante de la campagne : ils se jouent sur l'application, ils ne se sèment pas.
