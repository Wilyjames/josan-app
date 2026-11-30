# Runbook · Schalter `komm:quittung_einmal_1130` — automatische Lesequittung ohne Schleife offline (G4.8)

30.11.2026, M3 Welle 4, Lot G4, Punkt 8 (Rest aus G2). Nur Client, keine Migration.

Befund : Drei Bildschirme quittieren beim Öffnen eines Fadens automatisch (Team › Mitarbeiter-Faden `MaFaden.jsx`,
Team des Mitarbeiters › Disposition `DispoFaden.jsx`, Kommunikation › Mitteilungen `MsgsView.jsx`). Die G2-Schicht
von `setMsgs` (App.jsx) zeigt die gelesene Liste sofort und setzt sie bei Ablehnung (offline, verlorene Kollision)
auf die alte Liste zurück (`false`). Der Effekt sah dann wieder Ungelesenes und schrieb erneut — ohne Ende
(ein Schreibversuch pro Runde, Bank : AUS ≥ 6 Versuche in 6 Runden).

Code : `src/lib/quittungAuto.js` (`QUITTUNG_EINMAL_SCHALTER`, `quittungsSchluessel`, `quittungAuto`), je eine Zeile in
`MaFaden.jsx`, `DispoFaden.jsx`, `MsgsView.jsx` (in `src/__tests__/t36/e1-msgs-gleicher-text.test.js` als Korrektur erklärt).
Bank : `src/__tests__/v4-g4/quittung-offline-schleife.test.jsx` (beide Stellungen, drei Bildschirme).

## Was der Schalter tut
- AUS (Standard, kein Eintrag) : wie heute, bitgenau — `setMsgs` wird direkt gerufen.
- EIN (`"an"`) : eine Quittung pro Zustand (Faden + IDs der Nachrichten, die sie wirklich ändert). Abgelehnt, wird
  sie nicht wiederholt, solange weder Faden noch Ungelesenes sich ändern. Eine neue Nachricht, ein anderer Faden oder
  das erneute Öffnen des Fadens lösen genau einen neuen Versuch aus. Gelungen : wie heute.
- Grenze (erklärt) : Kommt das Netz zurück, ohne dass sich etwas ändert, bleibt die Quittung offen bis zur nächsten
  Nachricht oder zum erneuten Öffnen — die Nachrichten bleiben ungelesen markiert, nichts geht verloren.

## Einschalten
```sql
update public.app_config set value = value || '{"komm:quittung_einmal_1130": "an"}'::jsonb where key = 'read_from';
```
Lokal zuerst (vite, Überschreibung `v2:read_from`), dann Staging, dann Produktion.

## Rücksprung
```sql
update public.app_config set value = value - 'komm:quittung_einmal_1130' where key = 'read_from';
```

## Beweis
Offline (Flugmodus) einen Faden mit ungelesenen Nachrichten öffnen. AUS : im Netzwerk-/Konsolenprotokoll laufend neue
Schreibversuche auf `state:msgs` ; EIN : genau einer. Wieder online, eine neue Nachricht empfangen : die Quittung geht durch.
