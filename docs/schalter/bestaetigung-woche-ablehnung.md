# Schalter `bestaetigung:woche_ablehnung_kommend` (Revue bestaetigung, 11.11.2026 — POUR LE PROPRIÉTAIRE)

## Worum es geht
Eine WhatsApp-/Telefon-Rückmeldung „Ganze Woche abgelehnt“, die die Dispo im Board „Wer hat nicht bestätigt“ übernimmt (`rueckRepository.validieren`), schrieb `abgelehnt` auf **alle** Schichten der Woche — auch auf Schichten, die zum Zeitpunkt der Aussage schon gearbeitet waren. Eine abgelehnte Schicht zählt nicht (Bestätigungstor) → die Stunden dieser Tage fielen aus Stunden und Lohn.

Mit dem Schalter AN gilt „Ganze Woche abgelehnt“ nur für Schichten, die beim Empfang der Rückmeldung (`empfangen_am`) noch nicht zu Ende waren. Die ausgelassenen Schichten stehen am Rückmeldungs-Eintrag (`vorbei_ausgelassen`) und im Verlauf (`details.vorbeiAusgelassen`).

Unverändert: „Ganze Woche bestätigt“, Rückmeldungen für EINE Schicht, die Pflicht zu Grund und Quelle bei rückwirkender Erfassung.

## Schalter
- `app_config.read_from["bestaetigung:woche_ablehnung_kommend"] = "an"` → AN.
- fehlt / jeder andere Wert → AUS (Standard, Prod): Verhalten byte-gleich wie bisher.
- Keine Migration, kein Serverteil. Client: `src/modules/bestaetigung/repository.js` (`WOCHE_ABLEHNUNG_KOMMEND`, `schalterAn`).

## Einschalten / Zurück
- Ein: `setzeReadFrom("bestaetigung:woche_ablehnung_kommend", "an")` (System-Health) oder Eintrag in `app_config.read_from`.
- Aus: Wert entfernen. Der Cache liest alle 5 Minuten neu, kein Redeploy.
- Bereits übernommene Rückmeldungen werden NICHT nachträglich geändert (keine Zahl wird umgeschrieben).

## Entscheidung (le propriétaire)
Betrifft Lohnstunden → Entscheidung des Inhabers. Empfehlung: AN.
Bank: `src/__tests__/rev-bestaetigung-1111/r6-ganze-woche-abgelehnt-schont-die-gearbeiteten.test.js`.
