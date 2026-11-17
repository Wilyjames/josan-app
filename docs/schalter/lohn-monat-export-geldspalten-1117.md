# Interrupteur `lohn:monat_export_geldspalten_1117` — D5, vérification Lohn (17.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"lohn:monat_export_geldspalten_1117"`. Seule la valeur `"an"` allume ; une valeur absente ou différente = AUS.
Lu par `geldSpalten` (src/modules/lohn/monatExportSpalten.js), appelé par `tabelleMitGeldSpalten`, que traversent les exports PDF et Excel du Lohn-Monat (src/modules/lohn/components/LohnBereich.jsx). Interrupteur client seulement, sans migration.
**Seul M6 allume.** Ordre : staging d'abord (essai réel R9 paie), puis prod.

| AUS (aujourd'hui) | `"an"` | Type | Bancs |
|---|---|---|---|
| Le PDF et l'Excel du Lohn-Monat ont neuf colonnes. Quand une ligne porte du AZK-Geld, un Ausgleich ou du VMA, elle ne se recalcule pas : Grundlohn + Zuschläge + Abw. ≠ Brutto, Brutto − Abzüge ≠ Auszahlung. Le CSV du même mois, lui, porte ces colonnes. | « AZK-Geld » et « Ausgleich » paraissent avant « Brutto », « VMA » après — chacune seulement si une des lignes MONTRÉES porte un montant (comme « Aufstockung 8 h »). La somme de ces colonnes est celle des lignes montrées. | document envoyé (PDF, Excel du Lohn-Monat) — aucun montant ne change, des colonnes s'ajoutent | `src/__tests__/lohn-1117/d5-monat-pdf-excel-geldspalten.test.js` |

Le CSV du mois et le DATEV ne sont pas touchés.
Retour en arrière : supprimer l'entrée.
