# Runbook · Schalter `ma:meine_meldungen` — der MA liest seine eigenen Meldungen wieder

14.11.2026 (FZ-08, Zug 41, C6b ; Quellen a95340ab13, acc7f63d90, 3b8e8380f0, 88f77daa3e). Client:
`src/modules/fuhrpark/meineMeldungen.js` (`meineMeldungen`), `src/modules/fahrgemeinschaft/meineMeldungen.js`
(`meineFgMeldungen`), Anzeige in `src/legacy/App.jsx` (`MaFahrzeugPanel`, `MaFahrgemeinschaftPanel`).
Keine Migration: das Leserecht des Servers besteht schon (Projektor `fg_probleme`, Fuhrpark-Übersicht).
Bänke: `src/__tests__/m5-t41-fz08/fz08-meine-meldungen-schalter-aus.test.js`,
`src/__tests__/u-app3-h-1111/ab11-ab2-0-meine-meldungen-app.test.js`,
`src/modules/fuhrpark/__tests__/ba05-meine-meldungen-pglite.test.js`,
`src/modules/fahrgemeinschaft/__tests__/ba05-fg-probleme-eigene-pglite.test.js`.

## Was der Schalter tut
- AUS (Standard, kein Eintrag): wie bisher in Prod. MEIN FAHRZEUG und MEINE FAHRGEMEINSCHAFT zeigen keine
  Liste „Meine Meldungen“, und die zusätzliche Lesung der FG-Probleme startet nicht.
- EIN: der Mitarbeiter sieht unter „Meine Meldungen“ seine eigenen Pannen und Fahrzeuganfragen (MEIN FAHRZEUG)
  und seine eigenen Fahrgemeinschafts-Probleme (MEINE FAHRGEMEINSCHAFT), jeweils mit Status. Nur Lesen, kein Knopf.
  Bekannte Grenze: FG-Probleme werden am NAMEN erkannt, zwei Namensgleiche sehen sich gegenseitig.

## Einschalten
```sql
update public.app_config set value = value || '{"ma:meine_meldungen": "an"}'::jsonb where key = 'read_from';
```
Wirkt ohne Deploy (der Client liest `read_from` alle 5 Minuten neu).

## Rücksprung
```sql
update public.app_config set value = value - 'ma:meine_meldungen' where key = 'read_from';
```
Keine Daten nachzuspielen: der Schalter löscht nichts und schreibt nichts.

## T44.9 (16.11.2026) — das Portieren in den LEBENDEN Schirm

Seit `MQ_PROFIL=true` (`src/legacy/App.jsx:654`) werden `MaFahrzeugPanel` und `MaFahrgemeinschaftPanel` **nicht mehr montiert**: beide Listen lagen in einer toten Zone, der Schalter hätte EIN sein können, ohne dass irgendwer etwas gesehen hätte. Sie sind jetzt in `src/modules/ma-profil/ProfilMaquette.jsx`, im Schirm, den der Mitarbeiter wirklich öffnet:

- **MEIN FAHRZEUG** → Abschnitt `sFz`, Anker `fuhrpark-meine-meldungen-ma`. Nichts, solange der Fuhrpark lädt oder die Lesung gescheitert ist (`!fp.laedt && !fp.fehler`).
- **MEINE FAHRGEMEINSCHAFT** → Abschnitt `sFg`, Anker `fg-meine-meldungen-ma`.

AUS bleibt AUS: die zusätzliche Lesung der FG-Probleme startet gar nicht (`enabled: meldAnMa && !!clean(nm)`), und beide Listen sind leer. Nur Lesen, kein Knopf — die Bank prüft das (`not.toMatch(/onClick|<button/)`).

**Derselbe Name auf beiden Seiten.** Das Melden schreibt unter `nm` (`fgProblemRepository.melden(…, nm)`), und die Lesung vergleicht `{ maName: nm }`. Sonst sähe der Mitarbeiter nie, was er gerade geschickt hat. Die bekannte Grenze (zwei Namensgleiche sehen sich) bleibt unverändert.

**Auffrischen nach einem Melden** läuft über `fgMeldQ.refetch()`, in einem `try`, NACH dem Schreiben und VOR der Bestätigung: fällt es aus, ist die Meldung trotzdem raus und der Mitarbeiter erfährt es. Bewusst **kein** `useQueryClient`: dieser Schirm wird von sieben Bänken ohne `QueryClientProvider` montiert, ein zusätzlicher Hook hätte sie alle rot gemacht.

Bank: die Klauseln `T44.9 P64 + FZ-08` in `src/__tests__/u-app3-h-1111/ab11-ab2-0-meine-meldungen-app.test.js`. Die Klauseln, die `App.jsx` lesen, sind weder entfernt noch entschärft: sie bleiben die Montagekontrolle der toten Zone.
