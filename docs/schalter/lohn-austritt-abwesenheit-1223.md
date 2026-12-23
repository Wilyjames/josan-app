# Interrupteur `lohn:austritt_abwesenheit_1223` : le dernier mois de celui qui est parti (P7-LOHN)

**Position par défaut : AUS.** Clé CLIENT seule (aucune migration). Seul le texte `"an"` allume.

> Relu par RECETTE sur 0f0be5e8904 : bon. Le Chef décide de l'allumage. Le premier état (3ac2557ec0e) payait à tort un Krank des quatre premières semaines : le registre gardait l'entrée, mais `ausgeschiedenerStamm` et `lohnStamm` ne la rendaient pas (640 € de trop dans l'exemple de RECETTE). Corrigé depuis, banc ④.

> **S'allume ENSEMBLE avec `lohn:nach_austritt_unbezahlt_1223`, jamais celle-ci seule** (RECETTE, 23.12.2026).

## Pour le Chef
Une personne dont on retire la fiche garde l'Urlaub, le Krank et le Feiertag payés de son dernier mois ; et si la fiche est retirée après la fin du mois, les heures mises au compte AZK ne sont plus payées deux fois.

Qui : seulement les personnes sorties dont la fiche est retirée. Sens : **plus** pour celui qui avait des absences payées dans son dernier mois ; **moins** pour celui dont le compte AZK était payé deux fois.

## Règle citée
`src/lib/stammdaten.js`, « LE REGISTRE PAIE UNE DERNIÈRE FOIS » : le registre des sorties existe pour payer le dernier mois comme avec la fiche.

## Ce qu'elle change
- `lohnMonatQuelle.js#kategorienJeMaBauer` et `azkAuszahlungMonat.js#azkKategorienJeMaBauer` : pour un mois où la personne était encore là, ses absences comptent, jusqu'au jour de la sortie compris.
- `azkAuszahlungMonat.js#azkAuszahlungJeMa` : une fiche retirée après le mois calculé garde la retenue AZK de ce mois.
- `stammdaten.js#mitarbeiterEntfernen` : le registre garde aussi l'entrée (Wartezeit du Krank) et le côté Büro.
- Pas concernés : une fiche vivante, une personne revenue sous le même nom, un sorti sans aucun Einsatz, un mois clos (sa photo fait foi).
- `ausgetretenePersonal.js#antraegeDesSortis` : le geste « Entfernen » archive les Anträge de la personne ; ceux de ce sorti comptent encore pour sa paie, jusqu'au jour de la sortie. Le premier état ne le faisait pas : dans la vraie app, l'Urlaub et le Krank restaient perdus même clé allumée. Banc ⑤.
- `stammdaten.js#ausgeschiedenerStamm` et `lohn.js#lohnStamm` rendent cette entrée : la Wartezeit (EFZG § 3 Abs. 3) vaut pour un sorti comme pour une fiche vivante.
- Limite : pour une fiche retirée AVANT l'allumage, le registre ne connaît pas l'entrée ; un Krank de ses quatre premières semaines serait payé. À regarder à la main avant d'allumer : les personnes entrées et sorties dans les deux mêmes mois.

## Avant et après (données inventées, 16,00 €/h, clés de la production)
| Même mois | Fiche encore là | AUS, fiche retirée | AN, fiche retirée |
|---|---|---|---|
| ① décembre, 2 jours Krank, 3 jours Urlaub, Feiertag 25.12, sortie le 30.12 | 2 936,00 € | 2 296,00 € | 2 936,00 € |
| ② décembre, heures au-dessus du Soll, fiche retirée le 04.01 | 2 924,00 € | 3 548,00 € | 2 924,00 € |
| ② janvier (clôture du compte AZK) | 752,00 € | 624,00 € | 752,00 € |
| ④ décembre, entrée le 05.12, Krank du 14 au 18, sortie le 24.12 | 384,00 € | non mesuré ici | 384,00 € |

## Mois clos
Un mois clos et jamais rouvert garde sa photo, et le mois suivant ne porte rien. Un mois clos qui a été ROUVERT une fois suit la règle « Ausgleich » de la maison : si la clé change son montant, l'écart passe sur le mois suivant s'il est ouvert. Allumer cette clé peut donc payer là des absences perdues. À regarder avant d'allumer : requête E de `prets/P7-LOHN-lecture.sql` (bus), les mois rouverts. Banc ⑥.

## Banc
`src/modules/lohn/__tests__/p7-austritt-abwesenheit-1223.test.js` (mesure : `P7_CLES=<fichier de clés> P7_MESURE=<sortie>`).

## Revenir
Retirer la clé de `app_config.read_from` ; les champs ajoutés au registre restent sans effet.
