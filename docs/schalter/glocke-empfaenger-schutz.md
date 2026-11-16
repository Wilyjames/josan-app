# Schalter `glocke:empfaenger_schutz` (M2.s-komm, S-KOMM-08, 11.11.2026)

## Worum es geht
Der Empfänger einer Glocken-Meldung darf an seiner Zeile nur Lesen / Bestätigen / Ablehnen / Frist schreiben. Der Schutz-Trigger `notification_update_schutz` ließ aber drei Spalten offen: `zurueckgezogen_am`, `sichtbar_ab`, `source_id`. Ein Empfänger konnte so (direkt über die REST-Tür, kein Bildschirm bietet es an) eine ZURÜCKGEZOGENE Meldung wieder sichtbar machen — für sich und für das Büro.

Mit dem Schalter AN sind diese drei Spalten für den Empfänger gesperrt (42501). Die Server-Türen `glocke_zurueckziehen` und `glocke_senden` sind nicht betroffen.

## Schalter
- `app_config.read_from["glocke:empfaenger_schutz"] = "an"` → AN. Fehlt / anderer Wert → AUS (Standard): wie bisher.
- Migration: `20261111423110_s_komm_glocke_mitteilung_schutz.sql`.

## Einschalten / Zurück
Ein: Wert setzen, sofort wirksam. Aus: Wert entfernen. Keine Daten werden geändert.

## Was sich für wen ändert
Kein Bildschirm schreibt diese Spalten als Empfänger (geprüft: `src/modules/notifications/`). Erwartet: keine sichtbare Änderung.

Bank: `src/__tests__/m2-s-komm/lot2-glocke-pglite.test.js` (S-KOMM-08).
