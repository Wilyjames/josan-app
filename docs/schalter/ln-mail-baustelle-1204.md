# Schalter `ln:mail_baustelle_1204` — {Baustelle} der Standardnachricht (D-C3-6 / C1-D4, M10-C5, 04.12.2026)

Antwort der Eigentümerin: « Baustelle saisie par l'Einsatzleiter ; texte standard par défaut sans « (, … ) » quand la Baustelle est vide,
modifiable (lié D-C3-9) ». Schlüssel SERVER (`read_from`, Edge `ln-mail`), Standard AUS. Code: `lnMailRegeln1204.js` (`baustelleAusLns`,
`variablenFuellenOhneLuecke`), `kern.js` (`versandVorbereiten`), `index.ts` (`lnsDerPeriode` liefert die Baustelle der LN nur unter AN).
Keine Migration. **Edge `ln-mail` neu ausrollen** (M3). « Modifiable » : Schlüssel `ln:versand_text_1204` (Text für diesen Versand).

## AUS
Wie gestern: {Baustelle} = Baustellen des Projekts ; leer → « (, G011513011) ».

## AN
{Baustelle} = Baustellen des Projekts ; sind keine eingetragen, die Baustelle(n), die der Einsatzleiter auf den LN dieses Versands eingetragen hat
(Feld `baustelle` des LN, verschiedene durch Komma). Bleibt sie leer, nimmt die Variable ihr Trennzeichen mit: « (G011513011) ».
Ein vollständig ausgefülltes Projekt bekommt den Text von gestern, Byte für Byte (Banc).

## Kontrolle (M3, Staging)
Schlüssel AN → Projekt ohne Baustellen, LN mit Baustelle des Einsatzleiters → Vorschau zeigt diese Baustelle ; LN ohne Baustelle → keine « (, ».

## Rückweg
Schlüssel AUS (sofort). Nichts wird gespeichert.
