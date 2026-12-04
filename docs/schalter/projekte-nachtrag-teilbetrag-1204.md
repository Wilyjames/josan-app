# Schalter `projekte:nachtrag_teilbetrag_1204` — Teilgenehmigung eines Nachtrags (C4-D5, M10-C5, 04.12.2026)

Defekt C4-D5: bei « genehmigt » mit Mengen (`mengenGenehmigt`) setzt `repository.js#nachtragStatus` die `mengeGenehmigt` der Positionen,
rechnet aber `betrag` nicht neu → Erlös, Glocke « genehmigt — abrechenbar » und Kunden-PDF zeigen den BEANTRAGTEN Betrag.
Spez.: bus travail/M3/NACHTRAG-MODELL-1203.md §2.2 (betrag_genehmigt = Preis × Menge genehmigt), §7 D11. Entscheidung M10 pt 36 (Datei von M11 :
minimale Korrektur, git merge-tree gegen m11/projekt-format-1204, Liste für M3).
Schlüssel CLIENT (`read_from`), Standard AUS. Code: `src/modules/projekte/trackerSchalter1204.js`, eine Bedingung in `repository.js`.
Keine Migration, keine Edge.

## AUS
Wie gestern: `betrag` bleibt der beantragte Betrag. Banc `offenbach-tracker-1204-c5-schalter` « AUS ».

## AN
Nur bei TEILgenehmigung (eine Position mit Menge genehmigt ≠ Menge) : `betrag` = Σ Preis × Menge genehmigt (Cent-gerundet), der beantragte
Betrag bleibt in `betragBeantragt`. Volle Genehmigung : unverändert.

## Kontrolle (M3, Staging)
Schlüssel AN → Testprojekt, Nachtrag 80 St × 2,00 € beantragen, 20 genehmigen → Betrag 40,00 €, beantragt 160,00 €.

## Rückweg
Schlüssel AUS (sofort). Bereits unter AN gespeicherte Nachträge behalten ihren neuen `betrag` (Feld `betragBeantragt` zeigt den alten).
