# planFolger — Frische der Dokument-Ketten nach DOK-BOOT

Stand 30.10.2026 (K4-PLANFOLGER-TIEFE, PRÜFER-25 Auflagen (a), (b), (c)). Bezug: Hotfix
`fix/planfolger-laden-keine-version` (DOK-BOOT 30.10., Koordinator #43 6515725237).

## Die Regel seit DOK-BOOT

Der planFolger (`src/lib/dokument/planFolger.js`) läuft mit einem **Anlass**, den `App.jsx` setzt:

| Anlass | wann | was er schreiben darf |
|---|---|---|
| `laden` | Boot, Wiederkehr, jeder Lauf ohne eigenes Plan-Schreiben dieser Sitzung | **nur Geburten** (v1 ohne Vorgänger, Wächter-Ausnahme `planfolger_geburt`, `src/lib/leseAufrufe.js`) |
| `plan` | nach `planGeschriebenMelden` (`wocheSchreiben`/`writeWeek`, `src/data/repositories/planung.js`) in DIESER Sitzung | Geburten **und** neue Versionen veralteter Ketten, im Namen und zur Zeit des Plan-Stands |

- **(a)** Ein `plan`-Lauf, der nichts gemessen hat (Rechte ausgeblieben, Gerät übersprungen, ohne Recht),
  verbraucht den Anlass nicht (`planAnlassBleibt`); der nächste Lauf ist wieder `plan`.
- **(b)** Tiefenverteidigung: `laden` reist als `nurGeburt` bis in `dokumentAblage.nachfuehren`
  (`src/lib/dokument/ablage.js`). Findet die Ablage eine Kette, hält sie sie (`{ art: "unveraendert",
  gehalten: true }`) statt eine neue Version anzulegen — auch ohne Vergleich (Doublure, Köpfe und Katalog
  gefallen) und wenn die Köpfe die Kette nicht sahen. Gesten rufen ohne die Marke und versionieren wie bisher:
  `LnwTab.jsx:335`, `PhaseCSchirme.jsx`, `ketten/repository.js:436`.
  Bank: `src/__tests__/k4/planfolger-tiefe-nur-geburt.test.js`.

Ein `plan`-Lauf geht über **alle** geladenen Wochen: jedes Plan-Schreiben einer Sitzung mit Recht
(`dateien`) zieht alle dann veralteten Ketten nach, nicht nur die der geschriebenen Woche.

## Die Frische-Lücke (bekannt, gewollt)

Eine Kette ist **veraltet**, wenn sich der Plan ihrer Grappe in ihrer Periode nach ihrer letzten Fassung
geändert hat (`letzterStand(...).veraltet === true`, `src/lib/lnwStand.js`). Sie bekommt ihre neue Version
nur noch durch einen `plan`-Lauf oder durch eine Geste. Sie **bleibt veraltet**:

1. **Schon veraltete Ketten** — was vor dem Hotfix nicht nachgezogen war, zieht kein Laden mehr nach.
2. **Tab zu binnen ≈ 2,4 s** nach dem Plan-Schreiben (Schreib-Datei 400 ms + `PLANFOLGER_PAUSE_MS` 2 000 ms):
   der `plan`-Lauf startet nie; der nächste Lauf dieser Sitzung (es gibt keine) wäre `laden`.
3. **Fehlende Rechte** — wer den Plan schreibt, aber `dateien` nicht schreiben darf: der `plan`-Lauf misst
   nichts (`ohneRecht`), der Anlass bleibt (a), ohne Recht aber für immer.
4. **Offline-Nachspiel** — `rejeuInDieTabellen` (`planung.js`) schreibt eine vorgemerkte Woche in die
   Tabellen, meldet aber **kein** `planGeschriebenMelden`. **Nicht geändert**, weil nicht trivial sicher:
   - `planGeschriebenMelden` notiert zugleich die Übernahme eines offenen Kastens dieser Seite
     (`kastenUebernahmeNotieren`): ein Nachspiel einer ÄLTEREN Schreibung würde sie dem gerade geöffneten
     Kasten zuschreiben;
   - der dann folgende `plan`-Lauf versioniert **alle** veralteten Ketten, am Boot, ohne Geste — genau das
     Bild von DOK-BOOT, nur über einen anderen Weg;
   - das Nachspiel kann vor dem Abonnement in `App.jsx` laufen; das Signal ginge verloren.
   Entscheidung der Koordination nötig (z. B. ein eigenes Signal nur für den planFolger, auf die Wochen
   des Nachspiels begrenzt).

## Messen (nur lesend, Deploy)

`scripts/k4/planfolger-veraltet-liste.mjs` zählt die jetzt veralteten Ketten mit der Regel des planFolgers
auf den Köpfen. Nur SELECT in `begin transaction read only … rollback`, keine Ref im Skript, Token aus
der Umgebung:

```sh
SUPABASE_ACCESS_TOKEN=… SUPABASE_PROJECT_REF=… node scripts/k4/planfolger-veraltet-liste.mjs [--wochen 12]
```

Ausgabe: `QUELLE …` (Wochen aus Tabellen/KV, Grappen, Aufträge, geprüfte Ketten), `VERALTET n=<k>`, dann je
Kette `WURZEL <md5(wurzel), 8 Hex>`. Keine Namen, keine Inhalte. Die Zahl ist eine **Obergrenze**: ob der
neue Inhalt sich unterscheidet, entscheidet erst die Ablage beim Nachziehen. Exit 0 gelesen · 1 kein Token ·
2 Ref fehlt/nicht erlaubt · 3 Lesefehler (kein Urteil). Bank:
`src/__tests__/k4/planfolger-veraltet-liste-pglite.test.js`.

Nachziehen ist **nicht** Teil des Skripts: ein Plan-Schreiben einer Disposition-Sitzung mit Recht oder die
Geste im LN-Manager / der Checkliste zieht nach.
