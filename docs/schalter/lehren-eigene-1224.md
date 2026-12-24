# Schalter `erfahrung:lehren_eigene_1224` — Die Einsatzleitung hält eigene Lehren fest

24.12.2026, A1. Migration `20261224011000_lehren_eigene_1224.sql`, Inverse `supabase/rollback/20261224011000_lehren_eigene_1224_inverse.sql`.
Standard AUS (Schlüssel fehlt). EIN Schlüssel (`read_from`) für Bildschirm UND Server; nur `"an"` schaltet ein.

## Heute (AUS)
Lehren schreiben master, chefin und teamleiter (`schreiben.erfahrung`). Die Einsatzleitung liest sie.

## EIN
Die Einsatzleitung hält eine Lehre fest und schließt oder öffnet SIE wieder, immer mit Grund. Die Lehren anderer liest sie nur:
kein Knopf am Bildschirm, und der Server sagt Nein. Eine Lehre wird nie gelöscht und ihr Text nie geändert, wie für alle.
Das enge Recht heißt `schreiben.lehren_eigen`; kein anderes Profil gewinnt oder verliert etwas.

## Reihenfolge
Migration setzen, dann den Schlüssel. Zurück: Schlüssel aus genügt; die Inverse nimmt auch das Recht heraus. Schon geschriebene Lehren bleiben.

## Bank
`src/__tests__/a1-start-1224/lehren-eigene-pglite.test.js` (Server, je Profil, hin und zurück), `lehren-eigene.test.js` (Bildschirm und Tür).
