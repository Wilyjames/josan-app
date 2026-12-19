# `netz:signal_einmal_1204` — Schalter `netz:signal_einmal_1204` — Ein Fakt läutet einmal je Person (Los T3)

- **Schlüssel** : `app_config.read_from["netz:signal_einmal_1204"]`, Server UND Client. Nur `"an"` schaltet ein ; fehlend, `""`, `"aus"`, `"AN"`, `"true"`, `true` : AUS.
- **Konzept** : Josan-Netz §4, Regeln 2 und 3 (`docs/KONZEPT-JOSAN-NETZ-2026-11-28.md`) : « Glocke, file / Kompass, Tagesbericht, TodoEcke, Postfach et Radar affichent le même signal, avec le même état. Un fait ne sonne qu'une fois par personne. » und die Tabelle der neun Doppel-Fakten. Anforderung (39) « pas de doublons ni de bruit » ; Anforderung (160) : eine Warnung wird NIE stummgeschaltet.
- **Los** : M10-A6, Zweig `m10/a-t3-1204`, Basis Prod `ecb654f141`.

## Was der Schalter tut (AN)

Die neun Fakten der Doppel-Tabelle (`fahrzeug_tuev_laeuft_ab`, `fuehrerschein_laeuft_ab`, `fahrzeug_bedarf`, `material_rueckgabe_ueberfaellig`, `bestand_niedrig`, `material_nicht_bereit`, `kraftstoff_offen`, `beleg_fehlt`, `rechnung_fehlt`) haben EINE gemeinsame Kennung `<signal>:<objekt>` (Form des Registers `signalRegister.js`), egal über welchen Kanal sie kommen : Glocke (9 Typen, geschlossene Liste ; `fahrzeug_tuev` ausgenommen, Entscheid M10 Nr. 73 : die Ablehnung einer Tankanfrage wegen TÜV ist ein eigener Fakt an den Antragsteller und läutet getrennt), Datei/Kompass/Tagesbericht (Eintrag `<regel>:<schlüssel>`), TodoEcke (`auto:anfrage|beleg|re:<ref>`), Material-Vorschläge (`rueckgabe_faellig`, `nachbestellen`), Rückgabe-Radar, Kraftstoff-Postfach. Die Tabelle ist `KANAL_VORSCHLAEGE` des Registers, Zeile für Zeile (Bank ①).

1. **Glocke einer Person, gefaltet** (Client, `src/lib/zwilling/signalEinmal.js`, eine Zeile in `notifications/repository.js`) : Glocken desselben Fakts und Objekts werden EINE Zeile. Gezeigt wird die, die noch zu tun ist, dann die dringendste, dann die neueste ; was die anderen anders sagten, steht als « · Auch gemeldet: … » dahinter. Nichts wird gelöscht oder versteckt : verschwindet die gezeigte, rückt die nächste nach.
2. **Derselbe Stand** : Lesen / Bestätigen / Ablehnen der gezeigten Zeile gilt für jede Glocke desselben Fakts dieser Person (wie der Fächer 477 des Administrators). Eine Schwester, die den Griff verweigert, bleibt offen und wird wieder gezeigt — nichts gilt als erledigt, ohne es zu sein. `gemeinsamerStand` (rein) liefert den Stand eines Signals aus den Ständen der Kanäle ; ein ungelesener Kanal verbietet « erledigt » (Regel « nicht gelesen »).
3. **Push nur einmal** (Server, `20261204200600`) : eine Glocke dieser Typen, die entsteht (oder wieder scharf wird), während dieselbe Person schon eine OFFENE, mindestens so dringende Glocke desselben Fakts und Objekts hat — dieselbe Ausgabe über eine andere Adresse, oder die ERSTE Ausgabe eines anderen Typs —, entsteht OHNE Push (`push_gesendet_am = now()`, `push_ergebnis = 'einmal'`). Die Zeile bleibt, ungelesen, zu ihrer Zeit.
   Die Suche « dieselbe Person, derselbe Fakt » läuft über den Teilindex `notifications_netz_signal_einmal_idx` (`empfaenger_id`, `netz_signal_einmal_von(typ, quelle_id)`, nur die 9 Typen) — ohne ihn wuchs die Zeit quadratisch (2 000 Glocken einer Person : 58 s). Der Index entsteht bei der Pose (`create index`, nicht `concurrently` : Schreibsperre auf `notifications` für die Dauer des Aufbaus, eine Funktionsauswertung je bestehender Zeile der 9 Typen) und wird auch unter AUS gepflegt (Zeilen unverändert).

**Läutet immer** : eine dringendere Glocke (Eskalation), eine andere Stufe desselben Typs (TÜV 30 → 7 Tage, Beleg 3/7/14 Tage : die eigene Mahnung ihres Senders, auch wenn ein anderer Typ desselben Fakts offen ist), eine andere Person, ein anderes Objekt, ein unlesbares Objekt (im Zweifel läutet es), jeder andere Glockentyp. Eine erste Glocke, die gelesen, zurückgezogen, abgelehnt oder noch nicht sichtbar ist, zählt nicht.

## Grenzen (Entscheide M10 Nr. 74, 75, 77)

- **Nur die Glocke ist angeschlossen** (Nr. 74). Datei/Kompass, Tagesbericht, TodoEcke, Postfach, Radar, Material : reine Adapter (`kanalSignal`, `gemeinsamerStand`) geliefert, Anschluss im Los T3-bis (eine Zeile je Kanal ; TodoEcke : nur eine Kennung als Objekt, nie Freitext oder Name, Nr. 76).
- **Kein neuer Ton, wenn eine Schwester die zurückgezogene Zeile ersetzt** (Nr. 75) : die gefaltete Zeile trägt `signalEinmal.schluessel` (die Ankunftsschlüssel `id|created_at` aller ihrer Glocken). Die Ankunftserkennung (`notifications/ankunft.js` `neueAnkuenfte`, Glocke « Neue Benachrichtigung ») liegt außerhalb dieses Loses : bis T3-bis sie als gesehen zählt, kann eine nachrückende Schwester die Karte « Neue Benachrichtigung » einmal zeigen. Kein Push (der Push entsteht nur beim Einfügen).
- **`sichtbar_ab`** (Nr. 77, angenommen) : `trg_10_sichtbar_ab` setzt die Sichtbarkeit NACH `trg_06`. Eine geplant entstehende Glocke kann also ohne Push entstehen, auch wenn die erste vor ihrer Stunde gelesen wird. Selten ; die Zeile bleibt in der Glocke, ungelesen.

## AUS

Client : `list` und die drei Griffe rufen die Funktion von gestern auf und geben ihre Antwort unverändert zurück (keine Lesung mehr, kein neues Objekt). Server : für die 9 Typen eine Lesung von `app_config`, dann die Zeile unverändert ; alle anderen Typen : erste Anweisung `return new`, ohne den Schlüssel zu lesen. Beweis : Bank ② (md5 des echten Glocken-Repositorys, Basis `ecb654f141`) und PGlite ② (Zeilen Spalte für Spalte gegen die Basis = Inverse in einer zurückgerollten Transaktion).

## Kontrolle nach dem Einschalten (M3)

1. Konto Fuhrpark : zwei Glocken desselben Fahrzeugs (TÜV-Wächter + abgelehnte Tankanfrage wegen TÜV) → in der Glocke EINE Zeile mit « Auch gemeldet » ; « gelesen » darauf → beide gelesen (Schalter kurz AUS : beide `gelesen_am`).
2. `select push_ergebnis, count(*) from notifications where push_ergebnis = 'einmal' group by 1` : nur Typen der Liste, jede Zeile ungelesen erzeugt.
3. cmp Paie vor/nach : identisch (das Los liest und schreibt nichts aus der Paie).

## Zurück

Schlüssel auf `"aus"` (sofort : Client und Trigger geben alles unverändert zurück). Inverse `supabase/rollback/20261204200600_netz_signal_einmal_inverse.sql` nur von Hand, verweigert (55000) solange der Schlüssel AN ist ; entfernt Trigger und 4 Funktionen, keine Zeile wird berührt (Glocken mit `push_ergebnis = 'einmal'` bleiben, ungelesen).

## Bänke

- `src/lib/zwilling/__tests__/signal-einmal-1204.test.js` (rein + echtes Repository AN ; ⑧ ROT auf der Basis ohne die Zeile)
- `src/lib/zwilling/__tests__/signal-einmal-1204-aus.test.js` (AUS md5 = Basis `ecb654f141`, 7 AUS-Formen ; Gegenprobe AN ≠, ROT auf der Basis)
- `src/lib/zwilling/__tests__/netz-signal-einmal-1204-pglite.test.js` (Objekte, AUS = Basis, AN-Regeln, Zwilling SQL ⇔ JS, Inverse, Zeit)
