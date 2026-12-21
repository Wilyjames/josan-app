# Runbook · Schalter `ma:refus_glocke_msgs_1121` — die Absage aus der Glocke schreibt dieselbe Zeile « ✕ ABGELEHNT » in den Faden wie die Plankarte

21.11.2026, M8.material (Nacht 20→21.11, n°234, von lnw übernommen — M6 ojns ; Befund ukqc, Projektierung). Nur Client, keine Migration, kein Recht geändert. Standard AUS.

Befund : Die Plankarte (MaPlan.jsx, `antworte`) hängt bei einer Absage die Zeile « ✕ ABGELEHNT · <Baustelle> · <Tag> <Datum>: <Grund> » an den Dispo-Faden des Mitarbeiters. Die Absage aus der Glocke (App.jsx, Komponente MA, `onEntscheidung`) schrieb die Bestätigung, aber KEINE Zeile — auch online nicht.

Code : `src/modules/ma/abgelehntZeile.js` (`REFUS_GLOCKE_MSGS_SCHALTER`, `refusGlockeMsgsAn`, `abgelehntZeile` — die GEMEINSAME Funktion).
- MaPlan.jsx : NICHT angefasst (eingefroren : Zeilenzahl j1, Fingerabdruck t36/e1, Zitate nach Zeilennummer). `abgelehntZeile` gibt dieselbe Zeile Byte für Byte zurück ; die Bank hält den Ausdruck der Karte und die gemeinsame Funktion zusammen. Die Karte auf die Funktion umzustellen verlangt, den Fingerabdruck t36 neu zu unterschreiben — Entscheidung beim Eigentümer.
- App.jsx : zwei Ersetzungen bestehender Zeilen (Import l.10 ; nach `queryClient.invalidateQueries(["bestaetigung",w.tag])` im `try` von `onEntscheidung`) — 22520 Zeilen wie vorher, keine eingefügt.
Bank : `src/__tests__/m8-nuit-1121/refus-glocke-msgs.test.js`.

## Was der Schalter tut
- AUS (Standard : kein Eintrag, `""`, `"aus"`, `"ein"`, `true`, `"AN"`) : die Glocke wie heute, keine Zeile. Die Karte unverändert.
- EIN (`"an"`) : nach einer gespeicherten Absage aus der Glocke steht im Dispo-Faden dieselbe Zeile wie nach einer Absage auf der Karte. Eine abgelehnte Speicherung (Fehler) schreibt keine Zeile ; eine Bestätigung auch nicht.

## Grenzen
- Gilt nur für die Glocke der Mitarbeiter-App (Komponente MA) ; die Stellvertretung im Büro schreibt wie heute keine Faden-Zeile.
- Die Zeile geht den Weg aller Faden-Nachrichten (`setMsgsSicht`) — offline wie die Karte.

## Einschalten
```sql
update public.app_config set value = value || '{"ma:refus_glocke_msgs_1121": "an"}'::jsonb where key = 'read_from';
```
Lokal zuerst, dann Staging, dann Produktion (M6, nach dem Ja von M3).

## Rücksprung
Eintrag entfernen. Schon geschriebene Zeilen bleiben, wie die der Karte.

**Profil** : nur Mitarbeiter — in der Mitarbeiter-App; Büro-Profile sehen es nur in der geliehenen Ansicht „als Mitarbeiter“ (Nur-Ansicht). Beleg: `src/legacy/App.jsx:3292` (`screen==="ma"`), `src/legacy/App.jsx:3275` (`viewAsMa`), `src/legacy/App.jsx:19887` (`refusGlockeMsgsAn`).
