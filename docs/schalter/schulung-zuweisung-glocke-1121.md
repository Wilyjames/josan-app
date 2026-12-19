# Schalter `read_from["schulung:zuweisung_glocke_1121"]` — « Schulung zuweisen » läutet beim Mitarbeiter

M8, Nacht 21.11.2026 (n°105 ; Entscheid des Inhabers, QCM 04:52Z, Frage 4 → A). Bänke: `src/__tests__/m8-nuit-1121/schulung-zuweisung-glocke.test.js` (KV) und `schulung-zuweisung-glocke-tabellen-pglite.test.js` (Tabellen). Code: `src/modules/dispoteam/komm/schulungZuweisungGlocke.js`, Aufruf in `postfachAktionen.js` (`schulungZuweisen`).

## Was der Schalter tut

| Wert | Verhalten |
|---|---|
| fehlt / alles ausser `"an"` (**Standard: AUS**) | wie heute: Disposition › Team › Postfach › ⋮ Aktionen › « ＋ Schulung » › « Zuweisen » schreibt die Schulung auf dem Server (`team_schulung_zuweisen`), der Schirm sagt « Schulung zugewiesen » — beim Mitarbeiter kommt **nichts** an. |
| `"an"` | Nach dem Ja des Servers läutet es beim zugewiesenen Mitarbeiter: Glocke « Schulung zugewiesen », Text « Dir wurde eine Schulung zugewiesen: <Thema> · <Datum>. Fragen? Schreib der Disposition. » (ohne Datum entfällt « · <Datum> »), wichtig, Ziel Reiter Team. Eine Glocke je Schulung und Empfänger (feste id, `seit` = Zeitpunkt der Zuweisung). Die Glocke geht im Hintergrund: der Klick wartet nie auf sie, ein Fehler der Glocke nimmt nichts zurück. Lehnt der Server die Schulung ab, läutet nichts. Die Notiz bleibt im Büro (nicht im Text der Glocke). |

Kein neues Recht, keine Migration, kein neuer Schirm, keine Abfrage mehr. « Archivieren » nimmt die Glocke nicht zurück.

## Umlegen (Staging zuerst)

```sql
update public.app_config set value = value || '{"schulung:zuweisung_glocke_1121":"an"}'::jsonb where key = 'read_from';
```

## Zurück (sofort)

```sql
update public.app_config set value = value - 'schulung:zuweisung_glocke_1121' where key = 'read_from';
```

**Profil** : Sichtbar für: jedes Profil mit der Ansicht „showroom“ (Standard: alle Büro-Profile; die Rechte-Matrix kann sie öffnen oder schließen); Mitarbeiter sehen nichts. Beleg: `src/legacy/App.jsx:6136` (`view==="showroom"`), `src/lib/roles.js:198` (`DISPO_ALLOW`).
