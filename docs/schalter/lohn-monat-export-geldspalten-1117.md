# Interrupteur `lohn:monat_export_geldspalten_1117` — D5, vérification Lohn (17.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"lohn:monat_export_geldspalten_1117"`. Seule la valeur `"an"` allume ; une valeur absente ou différente = AUS.
Lu par `geldSpalten` (src/modules/lohn/monatExportSpalten.js), appelé par `tabelleMitGeldSpalten`, que traversent les exports PDF et Excel du Lohn-Monat (src/modules/lohn/components/LohnBereich.jsx). Interrupteur client seulement, sans migration.
**Seul M6 allume.** Ordre : staging d'abord (essai réel R9 paie), puis prod.

| AUS (aujourd'hui) | `"an"` | Type | Bancs |
|---|---|---|---|
| Le PDF et l'Excel du Lohn-Monat ont neuf colonnes. Quand une ligne porte du AZK-Geld, un Ausgleich ou du VMA, elle ne se recalcule pas : Grundlohn + Zuschläge + Abw. ≠ Brutto, Brutto − Abzüge ≠ Auszahlung. Le CSV du même mois, lui, porte ces colonnes. | « AZK-Geld » et « Ausgleich » paraissent avant « Brutto », « VMA » après — chacune seulement si une des lignes MONTRÉES porte un montant (comme « Aufstockung 8 h »). La somme de ces colonnes est celle des lignes montrées. | document envoyé (PDF, Excel du Lohn-Monat) — aucun montant ne change, des colonnes s'ajoutent | `src/__tests__/lohn-1117/d5-monat-pdf-excel-geldspalten.test.js` |

Le CSV du mois et le DATEV ne sont pas touchés.

**Note (réserve M5, 18.11.2026) — ce que « la ligne se recalcule » veut dire exactement.**
- Avec la colonne « Aufstockung 8 h » (présente seulement quand une ligne montrée porte un plancher) : Grundlohn + Zuschläge + Abw. bez. + **Aufstockung 8 h** + AZK-Geld + Ausgleich = Brutto. L'ordre des colonnes est alors … Abw. bez., Aufstockung 8 h, AZK-Geld, Ausgleich, Brutto, VMA, Abzüge, Auszahlung (banc d5-monat-pdf-excel-geldspalten, cas « Aufstockung »).
- La colonne « Brutto » du document montre `bruttoGerundet` quand l'arrondi du Brutto est réglé aux Konditionen (`rundung` « cent » ou « euro », LohnBereich.jsx `brutto(A)`). Dans ce cas la somme des colonnes de gauche donne le Brutto NON arrondi : l'écart avec la colonne « Brutto » est l'arrondi lui-même (au plus 0,50 € par ligne en « euro »), pas une colonne manquante. Sans arrondi réglé, l'égalité tient au centime.
- Plusieurs lignes : chaque personne reçoit ses propres montants, une personne sans AZK-Geld, Ausgleich ni VMA porte 0, la ligne « Summe » est la somme des lignes montrées (banc `src/__tests__/lohn-1117/d5-monat-export-mehrere-zeilen.test.js`).
Retour en arrière : supprimer l'entrée.
