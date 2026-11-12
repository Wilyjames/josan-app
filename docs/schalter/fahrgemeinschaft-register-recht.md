# Schalter `fahrgemeinschaft_register_recht` — Register §23b nur mit Schreibrecht Fahrgemeinschaft

M1.ba-05 · 12.11.2026 · VT2609 AB2-3 (Audit M2.audit-flotte, `docs/AUDIT-1111/flotte.md` §5b) · keine Migration.

## Worum es geht

Die Fahrten-Pforten (`anlegen`, `aendern`, `loeschen`, `einsteigen`, …) prüfen das Recht « Fahrgemeinschaft » schon (`fahrgemeinschaftRechtFehler`: ohne Rolle geht es durch, eine benannte Rolle ohne Recht wird abgelehnt). Das Register der Fahrgemeinschaften (§23b: `bestaetigen`, `ablehnen`, `statusSetzen`) prüfte nichts: z. B. konnte die Lohn eine bestätigte FG auf « Beendet » setzen.

## Zwei Stellungen

`app_config.read_from["fahrgemeinschaft_register_recht"] = "an"`

| Zustand | `bestaetigen` / `ablehnen` / `statusSetzen` |
|---|---|
| fehlt / anderer Wert (**Standard, AUS**) | wie heute: keine Rollenprüfung |
| `"an"` | gleiche Regel wie die Fahrten: ohne Rolle → durch ; benannte Rolle ohne Recht → Ablehnung « Kein Schreibrecht „Fahrgemeinschaft“ — die Freigabe wurde entzogen », nichts geschrieben |

Die Rolle: `{ rolle, schreibRechte }` des Aufrufs (`statusSetzen` 5. Argument, `rolle`/`schreibRechte` im `daten` von `bestaetigen`/`ablehnen`), sonst die der Sitzung (`verlaufAkteur().drole`, `schreibRechteAktuell()` — dieselbe Quelle wie die übrigen Pforten, die auf `verlaufAkteur` urteilen). Mit Sitzung lehnt die Tor-Wache (`torWache`) eine fremde Rolle schon heute ab ; die Lücke AB2-3 ist der Aufruf mit benannter Rolle OHNE Sitzung (Bank, Werkzeug, Hintergrund) — den schließt AN. Ohne Sitzung (Maschine, Bänke) bleibt es « ohne Rolle → durch ». `rolle`/`schreibRechte` werden nicht in die FG geschrieben.

## Einschalten / Zurück

- Einschalten (A, nach Beweis im Staging): Wert `"an"` setzen.
- Zurück: Wert entfernen — sofort wieder heute. Kein gespeicherter Wert ändert sich.

Bank: `src/modules/fahrgemeinschaft/__tests__/ba05-register-recht-schalter.test.js`.
