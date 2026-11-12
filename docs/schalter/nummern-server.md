# Schalter `nummern_server` — die Nummer vergibt der Server

LOT G 3 · 11.11.2026 · Migration `20261111107000_lot_g_nummer_ziehen.sql` · Inventar 10.11, B6.

## Worum es geht

Fall-Nummern wurden im Browser gerechnet („höchste, die ich sehe, + 1“): Lohn-Klärung `K-2026-09-014`, Nachtrag `N-003`, Audit-Mappe `AM-20261111-0007`. Zwei Geräte mit derselben Liste ziehen dieselbe Nummer.

Neu: `public.nummer_ziehen(domaene, bereich, boden, anfrage)` — ein Zähler je Domäne und Bereich (Monat der Klärung, Projekt des Nachtrags, eine Folge für alle Mappen), unter Zeilensperre (`FOR UPDATE`).

- **Nichts wird umnummeriert, keine rückwirkende Lücke.** Der Client schickt als `boden` die höchste Nummer, die er in den vorhandenen Daten sieht; die erste Server-Nummer liegt darüber. Vorhandene Nummern werden nie gelesen, geändert oder neu vergeben.
- **Derselbe Geste, dieselbe Nummer.** Wird ein Geste nach einer Kollision nachgespielt, trägt er dieselbe `anfrage` und bekommt dieselbe Nummer — solange diese Nummer nicht schon in den Daten steht.
- **Kein neues Recht.** Ziehen darf nur, wer den Schlüssel der Domäne schreiben darf (`app_state_schreibbar`): `state:lohnklaerung`, `state:nachtraege`, `state:auditmappen`.
- **Vorwärts-Lücke möglich, offen gesagt:** eine gezogene Nummer, deren Eintrag nie gespeichert wird (Fenster geschlossen), bleibt frei. Sie wird nicht nachträglich gefüllt.

## Zwei Schalterstellen, eine Zeile

`app_config.read_from["nummern_server"] = "ein"` — Client **und** Server lesen dieselbe Zeile.

| Zustand | Client | Server |
|---|---|---|
| fehlt / anderer Wert (**Standard, AUS**) | kein Aufruf, lokale Nummer wie heute, bytegleich | `{ok:false, grund:"aus"}`, schreibt nichts |
| `"ein"` | fragt `nummer_ziehen`; bei jeder Störung (Funktion fehlt, Netz, Ablehnung, Antwort „aus“) lokale Nummer wie heute | vergibt |

## Reihenfolge der Inbetriebnahme

1. **Code ausrollen** (kann vor der Migration in Produktion gehen: Schalter AUS → kein Aufruf; Schalter EIN ohne Funktion → PGRST202 → lokale Nummer, neuer Versuch erst nach 10 Minuten).
2. **Migration anwenden.** Legt drei Tabellen und zwei Funktionen an, ändert nichts Bestehendes. Sperren: nur `CREATE` (keine Sperre auf vorhandenen Tabellen). Idempotent.
3. Prüfen: `select public.nummer_ziehen('lohnklaerung','2026-11',0,'probe-aus-0001');` → `{"ok": false, "grund": "aus"}`; `select count(*) from public.nummern_vergaben;` → 0.
4. **Einschalten**, wenn alle aktiven Sitzungen den Client mit LOT G haben:
   `update public.app_config set value = value || '{"nummern_server":"ein"}'::jsonb where key = 'read_from';`
5. Probe am Schirm: zwei Geräte, dieselbe Projektansicht, auf beiden „Nachtrag erfassen“ → zwei verschiedene N-Nummern.
6. Messen: `select domaene, bereich, stand from public.nummern_zaehler;` und `select domaene, bereich, nummer, count(*) from public.nummern_vergaben group by 1,2,3 having count(*) > 1;` → 0 Zeilen (per Primärschlüssel unmöglich).

Alte Clients (PWA im Cache) rechnen weiter lokal: kein Fehler; ihre Nummer wird beim nächsten Server-Zug über den `boden` eingeholt. Solange alte Clients schreiben, schützt weiter der heutige Weg (CAS des Schlüssels bzw. Wächter-Zeile).

## Zurück

`update public.app_config set value = value - 'nummern_server' where key = 'read_from';`

Die Zähler bleiben stehen (nichts wird gelöscht); beim Wiedereinschalten holt der `boden` sie ein.

## Was dieses Los nicht abdeckt

- **Offline angelegte Fälle**: ohne Netz gibt es keine Server-Nummer; die lokale Nummer kann beim Nachsenden doppelt sein. Abhilfe wäre eine vorläufige Nummer, die beim Nachsenden ersetzt wird — eigene Entscheidung (sichtbare Nummer ändert sich).
- **Rechnungsnummer einer manuell erfassten Rechnung** (`state:finanzen.rechnungen`, `App.jsx` `BstManuell`): die Nummer wird von der Person getippt (Nummer der echten Rechnung), nicht gezählt — ein Zähler passt nicht. Eine doppelte Erfassung derselben Rechnung ist eine Dubletten-Frage, siehe `src/lib/rechnungDoppelt.js`.
- **Mängel-Nummern `M<n>` in der Kontrolle-Erfassung** (`KontrolleErfassung.jsx`): bewusst **nicht** angeschlossen. `M1`, `M2` … sind Zeilenkennungen innerhalb EINES Bogens, im Entwurf am Schirm vergeben (ein Klick auf „+ Mangel“), keine Nummer über Geräte hinweg. Ein Server-Zug je Klick würde Nummern für verworfene Zeilen verbrauchen und den Knopf vom Netz abhängig machen; zwei Geräte am selben Bogen kollidieren ohnehin am Bogen selbst.

## Nachtrag 11.11.2026 — AKTE und DOK angeschlossen (Migration `20261111107100`)

| Domäne | Nummer | Bereich | Recht (Schlüssel) | Client |
|---|---|---|---|---|
| `akte` | `AKTE-2026-0007` | Jahr | `state:akten` | `src/lib/akteNummer.js` (in `aktenRepository.konsolidieren`) |
| `dokumentation` | `DOK-2026-EL-0007` | Jahr-Abteilung | `state:dokumentationen` | `src/modules/dokumentation/archivNummer.js` (in `archivieren`) |

Der Zähler im Carnet (`state:dokumentationen.zaehler`) wird weiter geschrieben und folgt der vergebenen Nummer; er geht nie unter eine vergebene Nummer zurück. Mit Server-Nummer ist ein inzwischen bewegter Zähler kein Konflikt mehr — außer die Nummer steht schon im Carnet (alter Client dazwischen): dann Kollision wie heute, der nächste Versuch zieht die nächste Nummer. Eine neue **Version** einer vorhandenen Linie zieht nichts (sie behält ihre Nummer).

Migration `20261111107100`: zwei Zeilen in `nummern_domaenen` (`on conflict do nothing`), sonst nichts. Kein Risiko für Bestehendes, keine Sperre außer dem Einfügen, setzt `20261111107000` voraus. Derselbe Schalter `nummern_server`.

## Entschieden (Delegation des Inhabers vom 10.11.2026)

**Offline bleibt die lokale Nummer.** Ohne Netz gibt es keine Server-Nummer; der Fall entsteht mit der lokal gerechneten Nummer wie heute. Verworfene Alternative: eine vorläufige Nummer, die beim Nachsenden ersetzt wird — die sichtbare Nummer eines Falls würde sich ändern, nachdem sie vielleicht schon genannt, gedruckt oder verschickt wurde. Eine sichtbare Nummer, die sich ändert, bleibt Entscheidung des Inhabers.

## Bänke

`src/__tests__/lot-g-1111/nummer-ziehen-pglite.test.js` (echtes Postgres, alle Migrationen, echter Client daran), `server-nummer.test.js` (Client und die drei Anschlüsse), `server-nummer-akte-dok.test.js` (AKTE und DOK).
