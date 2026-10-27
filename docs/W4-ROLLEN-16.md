## Anhang C — 3.2-Fassung der Bank (`fix/r32-rollen-16`, ab `integration/r32` `286cf0d7e`, mit Rechte-Einheit)

Haupttext (§1–§8, Anhang A/B): Linie 3.1, `fix/r31-rollen-16`. Hier nur, was sich in 3.2 ändert.

**Messweise.** Die Spalte *Menü* folgt in 3.2 der lebenden Rechte-Tabelle: `roles.js#ansichtenVon`
(`ansicht.<vue>` aus `role_permissions` + `ANSICHT_BRAUCHT`), nicht mehr `DISPO_ALLOW`. Die Bank setzt die
gemessene `role_permissions` per `setRechteZeilen` und misst so das Menü, das die App zeigt.
Menügrößen: master 68, chefin 67, teamleiter/einsatzleiter 36, verwaltung 27, kraftstoff/fuhrpark 26,
lohn 23, statistiker 20, fahrgemeinschaft 19, unterkunft 17, material/lnb/projektmanager 16, **qm 68**.

**④ Gesundheit:** `#gesundheitsdateien` ist **scharf** (`20261027040800`). Wer `personal.gesundheit_lesen`
hat: administrator, geschaeftsfuehrung, teamleiter, einsatzleiter, verwaltung.

### Status der Abweichungen in 3.2

| Nr | 3.2 | Beleg |
|----|-----|-------|
| A1 | behoben (`it`) | Schreibmatrix-Lücken, schon in r32 |
| A2, A2b, A3 | offen (`it.fails`) | `fix/r31-stammdaten-pin` ist noch nicht in r32 |
| A4 | offen (`it.fails`) | notation/fuhrpark/verwaltung/Journal ohne Menübedarf lesbar (Rechte-Einheit: dokumentiert, dbfee4144) |
| A5 | **behoben** | Stundensätze nur master/chefin/lohn (030300 ②b) |
| A6 | **behoben** | qm hat plan.select, mitarbeiter.select, dokumentation.select. Es fehlen ihm nur noch 4 Schreibrechte (dokumentation.write, schreiben.dokument-senden/dokumentation/koordination), und das ist gewollt (Wortlaut 287, 030300 ③) |
| A7 | fast behoben (`it.fails`) | Es bleibt nur qm `todosall` ohne `todos.uebersicht`. Gewollt: qm `medizinisch` (Werte maskiert, Inhaber) und `diagnose` (`config.write` ist ein Schreibrecht; die Ansicht ist nurLesen) |
| A8 | offen (`it.fails`) | unverändert |
| A9 | **behoben** | `rolle_v2` kennt die 15 Profile |
| A10 | offen (`it.fails`) | `ROLLEN_DEF` ohne qm |
| S1 | **behoben** | Administrator hat alle Rechte |
| S2 | **behoben** | QM sieht alle 68 Menüs, nur lesend |
| **A11** | **neu** (`it.fails`), niedrig | siehe unten |

**A11 (neu, niedrig, Rechte-Einheit).** Die qm-Diagnose (`DiagnoseView` nurLesen) lädt beim Öffnen
`letztesResetBackup()` (`src/modules/diagnose/components/DiagnoseView.jsx:341`), also `backup:admin_reset:latest`.
Der Server verbirgt diese Zeile vor qm, und das ist richtig, weil € je Person darin stehen. Die Ansicht zeigt dann
„keine Sicherung“, obwohl eine existiert.
*Vorschlag:* in nurLesen nur die Metadaten anzeigen (Datum, Quelle) oder den Text „Sicherung nur für den
Administrator sichtbar“. Die Zeile nicht für qm öffnen.

**A7-Rest (Rechte-Einheit).** `todos.uebersicht` ist kein `lesen`-Recht im Katalog, deshalb hat
030300 ② es qm nicht gegeben, obwohl qm das Menü `todosall` sieht.
*Vorschlag:* `todos.uebersicht` für qm säen oder `art='lesen'` setzen.

**Inhaber-Entscheid (27.10.2026): Personalakte für qm.** QM liest die Personalakte, aber ohne € und ohne
Gesundheit (Projektion). Gemessen in 3.2: qm liest die Zeile `state:personalakte` heute ganz (030300 ②).
- ④ erwartet weiterhin, dass qm die Akte lesen kann.
- Neu ④b (`it.fails`): Die Bank legt eine Akte mit AU-Eintrag, medizinischem Zugriff und Betrag an. qm muss die Akte
  sehen, aber nicht `2345`, `AU_Bert`, `f-au-bert`, `krank` und nicht den Zugriff `z2`.
- Die Rechte-Einheit baut die Projektion auf `fix/r32-rechte-integration`, zusammen mit dem A7-Rest
  (`todos.uebersicht`) und A11 (Diagnose-Metadaten). Mit deren Hash werden ④b, A7 und A11 zu `it`.

### Tabelle: was sich gegenüber 3.1 ändert (Rolle → Zelle 3.1 ⇒ 3.2)

- **qm:**
  - Menü in fast allen Domänen. Das ᵗ fällt weg, außer bei Gesundheit, Koordination und Diagnose
    (dort `––Mᵗ`/`L–Mᵗ`, gewollt bzw. A7-Rest).
  - Personalakte `–––` ⇒ `L––`.
  - Lohnsätze `L––` ⇒ `–––`.
  - Koordination `LSM` ⇒ `L–Mᵗ`, weil qm dort nicht mehr schreibt.
  - Stammdaten, Lohnkosten, Notation, Statistik, Finanzen, WhatsApp und Berichte bekommen jeweils `M`.
- **einsatzleiter:**
  - Lohnsätze `l––` ⇒ `–––` (A5).
  - Fuhrpark `LSMᵗ` ⇒ `LSM` (A7).
- **lohn:** Kraftstoff `LsMᵗ` ⇒ `LsM` (A7).
- **projektmanager:** Statistik `LsMᵗ` ⇒ `LsM` (A7).

Die vollständige 3.2-Tabelle steht in `ERWARTET` der Bank (`src/__tests__/w4/rollen-16-pglite.test.js`).
