# Schalter `material_tagesnachricht_schreibrecht` — „Tages-Nachricht“ im Material › Woche nur mit Schreibrecht Material

A.u-app2 · 11.11.2026 · P074 (Teil App.jsx) · keine Migration.

## Worum es geht

Material › Woche › „An das Team des Tages …“ (`MatTeamMsg`, App.jsx 15730) schickt eine Nachricht „📦 MATERIAL · …“ an die Mitarbeiter des Tages. Bisher kann das jedes Profil, das die Material-Woche liest — auch das Qualitätsmanagement, das sonst nirgends schreibt (Parcours 074 : state:msgs 160 → 161 durch den QM). Eine Materialanweisung soll von einem Profil kommen, das das Material auch schreiben darf (`darfSchreiben("material", …)`, dieselbe Regel wie alle Felder dieser Seite).

## Zwei Stellungen

`app_config.read_from["material_tagesnachricht_schreibrecht"] = "ein"`

| Zustand | Tages-Nachricht im Material › Woche |
|---|---|
| fehlt / anderer Wert (**Standard, AUS**) | wie heute : für jedes Profil, das die Seite liest |
| `"ein"` | nur für Profile mit Schreibrecht Material (`kannMaterial`) ; die anderen sehen das Feld nicht |

Kein gespeicherter Wert ändert sich. Das Recht `nachrichten` (roles.js) bleibt unberührt : Chat und Abteilungs-Postfach bleiben für alle.

## Einschalten / Zurück

- Einschalten (Geste von A, nach Beweis im Staging) : den Wert `"ein"` setzen. EIN **nimmt** Profilen ohne Schreibrecht Material (z. B. QM) diesen einen Versand.
- Zurück : den Wert entfernen — sofort wieder der heutige Bildschirm.

Bank : `src/__tests__/u-app2-1111/p074-tagesnachricht-schalter.test.js` (beide Stellungen).
