# Schalter `material_inventarfeld_recht` — Schnellfeld Bestand / Mindest / Preis nur mit Schreibrecht Material

M1.ba-05 · 12.11.2026 · VT2609 material-1 (+ A9, Audit M2.audit-material) · keine Migration.

## Worum es geht

`materialRepository.inventarFeld(id, feld, wert)` schreibt Bestand, Mindest oder Preis eines Artikels. Die Pforte prüfte kein Recht (anders als `inventarSpeichern`). Kein Bildschirm ruft sie heute auf; der Hook `useMaterial().inventarFeld` reicht `{ rolle, schreibRechte }` als 4. Argument durch.

## Zwei Stellungen

`app_config.read_from["material_inventarfeld_recht"] = "an"`

| Zustand | `inventarFeld` |
|---|---|
| fehlt / anderer Wert (**Standard, AUS**) | wie heute: schreibt ohne Rollenprüfung |
| `"an"` | nur mit Schreibrecht Material (`darfSchreiben("material", rolle, schreibRechte)`); ohne Rolle oder ohne Recht: Ablehnung, nichts geschrieben |

Kein gespeicherter Wert ändert sich.

## Einschalten / Zurück

- Einschalten (Geste von A, nach Beweis im Staging): Wert `"an"` setzen. AN **nimmt** jedem Aufruf ohne Rolle (Altbänke, künftige Bildschirme ohne Rolle) das Schreiben. Vorher: jeden künftigen Aufrufer mit `{ rolle: drole, schreibRechte }` versehen.
- Zurück: Wert entfernen — sofort wieder der heutige Zustand.

Bank: `src/modules/material/__tests__/ba05-inventarfeld-recht-schalter.test.js` (AUS, AN ohne Rolle, AN Mitarbeiter, AN Material).
