# Schalter `zwilling:signal_regler_1204` — Schwellen in Tagen und Priorität eines Signals (Los T6a)

04.12.2026, M10-A7 (Los T6a, Branche `m10/a-t6a-1204`, Basis Prod `ecb654f141`). Konzept §8 « Steuerung », Zeile « Signal »:
« Schwellen (TÜV 60/30/7, Beleg 3/7/14, Rückgabe von Material 7 Tage …), Priorität » — jede Einstellung vom Zwilling
nachgespielt, versioniert, mit einem Klick zurücksetzbar, nur die Leitung. Kanal und Ruhezeiten: Los T6b (`netz:signal_kanal_1204`),
nicht hier. Los S (Wartezeit in Stunden, `zwilling:signal_schwelle_1204`) bleibt unberührt.
Migration `20261204200700_netz_signal_regler.sql`, Inverse `supabase/rollback/20261204200700_netz_signal_regler_inverse.sql`
(nie automatisch). Standard **AUS** (Schlüssel fehlt). Schlüssel **Server und Client** (`read_from`), zusätzlich zu
`tagesbericht:netz`. Lebt in der Teil « Schwelle eines Signals » (Los S) der Karte « 🧪 Einstellung testen » (Los R): ohne
`zwilling:rejeu_reglage_1203` und `zwilling:signal_schwelle_1204` AN wird nichts montiert.

## AUS
- Client: `SignalSchwelleTeil.jsx` rendert Byte für Byte die Basis (eine Zeile `zwillingSignalReglerAn() ? … : null`); keine
  Lesung, kein Aufruf. Bank `zwilling-signal-regler-1204-aus` (md5 der Basis `ecb654f141`, vor jeder Änderung genommen,
  Commit 24be283fef): Teil des Loses S, Karte des Loses R mit Entwurf `signal_schwelle`, Cockpit Leitung / Büro — unter
  Schlüssel fehlt / « aus » / « AN » / « true » / « ».
- Server: die vier RPC antworten **55000** vor jedem Lesen (auch Mitarbeiter: Schlüssel vor dem Recht); nichts wird geschrieben.
  Die Leser `netz_signal_regler_tage` / `_prio` geben unter AUS den Standard des Katalogs (= die Konstanten von heute) zurück,
  auch wenn eine Zeile in der Tabelle steht. **Keine bestehende Funktion wird umdefiniert.**

## AN (nur die Leitung: `tagesbericht_ablauf_konto() = 'leitung'`, sonst 42501)
Zugeklappte Unterteil « Schwellen in Tagen und Priorität » — zugeklappt **kein Aufruf**; beim Öffnen 2 Lesungen
(`netz_signal_regler_lesen`, `netz_signal_regler_lage`).
1. **Ändern**: ein Signal der **Liste des Servers** (`netz_signal_regler_katalog`, geschlossen, in der Migration, nicht in
   `app_config`), seine Stufen in ganzen Tagen (« vor » = Tage vor dem Termin, streng fallend; « nach » = Tage seit dem Fakt,
   streng steigend; Grenzen je Signal), seine Priorität `niedrig` / `normal` / `hoch` (die Glocke jeder Stufe einen Rang tiefer /
   gleich / höher auf info < wichtig < kritisch). **Abgelaufen bleibt immer kritisch.**

   | Signal | Richtung | Standard | Grenzen | einstellbar |
   |---|---|---|---|---|
   | `fahrzeug_tuev_laeuft_ab` | vor | 60 / 30 / 7 | 1–180 | ja |
   | `fuehrerschein_laeuft_ab` | vor | 60 / 30 / 7 | 1–180 | ja |
   | `beleg_fehlt` | nach | 3 / 7 / 14 | 1–60 | **nein** (`kraftstoff_geld`: Modul Kraftstoff = Geld, Modul nicht berührt) |
   | `material_rueckgabe_ueberfaellig` | nach | 7 | 1–60 | **nein** (`faelle_nicht_gelesen`: der Zwilling liest die offenen Rückgaben nicht — ohne Simulation keine Einstellung) |

   Die gesperrten Signale werden in der Karte genannt, mit ihrem Grund; der Server verweigert sie (22023).
2. **Simulieren** — beim Klick, im Browser (`src/modules/tagesbericht/signalRegler.js`, rein; **kein Aufruf, nichts
   geschrieben**). Nachgespielt auf den Terminen, die `netz_signal_regler_lage()` gerade gelesen hat — **nur ganze Zahlen**
   « Tage bis zum Termin » je Objekt (keine Id, kein Kennzeichen, kein Name, kein Datum): TÜV aus `state:fuhrpark` (Leseregel
   von `_fz_tuev_soll`, stillgelegt ausgenommen, Berliner Tag), Führerschein über den bestehenden Richter `_fz_fs_karte` (aus
   `state:verwaltung` wird **nur** der Zweig `maDokumente` herausgenommen). Gezeigt alt → neu: heute in der Warnung (je Stufe),
   Warnungen der letzten 4 Wochen, der nächsten 4 Wochen, heute kritisch / wichtig / Info, Priorität je Stufe, abgelaufen.
   Annahme gesagt: die Termine von heute. Quelle nicht gelesen → « nicht gelesen », nie null, **kein Übernehmen**.
3. **Übernehmen** — der einzige schreibende Geste: `netz_signal_regler_anwenden(p_entwurf, p_grund, p_stand, p_ergebnis)`,
   1 Aufruf. `p_entwurf = { art: "signal_regler", signal, tage, prioritaet?, quelle? }` (geschlossen: jedes andere Feld 22023);
   Liste des Servers, Grenzen, Reihenfolge, Priorität → sonst 22023; Grund 3–300; « keine Änderung » 22023; `p_stand` = die
   gelesene Version (0 = nie eingestellt), inzwischen geändert → **PT409**; ohne Simulation (`p_ergebnis` mit `art`,
   gleichem `signal`, `von`, `stichtag`, ≤ 4 000 Zeichen) → **55000** (F2 wie Los R: ein Schutz gegen Versehen, keine
   Garantie des Servers). Schreibt `netz_signal_regler` (gilt) und eine Version in `netz_signal_regler_versionen` (vorher,
   nachher, Grund, Quelle, Zusammenfassung, wer, wann).
4. **Verwerfen** — nichts wird gesendet.
5. **Zurücksetzen** — ein Klick auf die Version, die für ihr Signal gilt: `netz_signal_regler_zurueck(p_version, p_grund)`
   stellt « vorher » als **neue** Version her (PT409, wenn sie nicht mehr gilt). Die Geschichte wird nie geändert, nie gelöscht.

## Wirkung — ehrlich gesagt
**Integration 6 (M10-A16, Entscheidung M10 n° 45) :** die Server-Wächter sind jetzt angeschlossen — Migration
`20261204201960_fuhrpark_signal_regler_waechter.sql` (Inverse in `supabase/rollback/`) : `_fz_tuev_soll`, `_fz_tuev60_soll`,
`_fz_fs_soll`, `_fz_fs60_soll` = letzte Körper à l'octet + Zeilen « -- lot T6a », gelesen NUR unter `zwilling:signal_regler_1204` AN
(AUS = gestern, Bank `src/__tests__/m10-t45/a16-signal-regler-waechter-1204-pglite.test.js`). Stufe 1 = Fenster ]2. Schwelle ; 1.
Schwelle], Stufe « 30 » = 2. Schwelle, Stufe « 7 » = 3. Schwelle ; Priorität je Stufe = `netz_signal_regler_prio` ; Tag J und
abgelaufen bleiben kritisch ; Namen der Stufen in den Glocken-Schlüsseln, Titel und Texte unverändert. Der Browser-Wächter
(`FuhrparkWaechter.jsx`) warnt weiter mit den Standardwerten (gleicher Glocken-Schlüssel : die zuerst gesetzte Glocke gilt).
Der folgende Absatz beschreibt den Stand des Loses T6a vor der Integration.

**Die Wächter lesen diese Einstellung in diesem Los noch nicht.** Die Glocken sonnen weiter mit den Standardwerten; die Karte
sagt es (`REGLER_TEXT.wirkung`). Warum: die Wächter TÜV / Führerschein (`_fz_tuev_soll` 20261130020000, `_fz_fs_soll`
20261130160100, die Stufe 60 im Browser `fuhrpark/logic.js`) werden vom Los T4+T5 (`fuhrpark:tuev_60_server_1204`,
`fuhrpark:fuehrerschein_60_server_1204`, Integration 4, nicht gesetzt) umgebaut; ein zweites Umdefinieren derselben Körper in
diesem Los hätte dessen Zeilen gelöscht (Regel « eine Funktion = ein Los »). Der **Vertrag** für den Anschluss steht:
`netz_signal_regler_tage(signal)` → Stufen, `netz_signal_regler_prio(signal, stufe)` → Glockenpriorität, unter AUS immer der
Standard. Anschluss = Folgelos (Frage an M3 / Eigentümerin), danach wirkt jede schon übernommene Version sofort.

## Gleichlauf
Bank `netz-signal-regler-1204-pglite` ⑦ (PGlite, alle Migrationen): der Zwilling spielt den Standard (60/30/7, normal) auf der
Lage nach = **genau** die Glocken, die die Server-Wächter (`_fz_tuev_soll`, `_fz_fs_soll`) im selben Augenblick setzen würden
(je Objekt: Stufe 30 → wichtig, Stufe 7 und Tag 0 → kritisch, abgelaufen → kritisch; Zeitstempel, stillgelegt, kaputte Daten,
± 400 Tage); die Stufe 60 (nur Browser) ist der einzige Rest. `netz_signal_regler_prio` = `reglerStufePrio` für jede Wahl und
Stufe; `netz_signal_regler_tage` = `geltenderRegler`.

## Nie
Keine Lohn-, Urlaubs-, Abwesenheits-, Zeitbefund- oder Stundenzettel-Tabelle gelesen; kein Betrag; Kraftstoff nicht gelesen;
kein Niveau des Motors gelesen oder geschrieben (`netz_motor_stufen`, `netz_motor_einstellungen` unberührt); keine Glocke
geschrieben. Alles `security definer`, `search_path ''`; RPC authenticated + service_role (nie anon); Katalog / Schlüssel /
Leser nur service_role; Tabellen RLS an, keine Policy, Klasse « system ». 0 DELETE, 0 DROP von Daten.

## Zurück
Schlüssel AUS (sofort). Inverse: verweigert 55000 unter dem Schlüssel; entfernt die 9 Funktionen; die beiden Tabellen bleiben
(Geschichte « wer, wann, warum »; ohne die Funktionen wirken sie nicht; erneutes Hinspielen liest sie wieder). 0 DELETE.

## Bänke
- `src/modules/tagesbericht/__tests__/netz-signal-regler-1204-pglite.test.js` — ① AUS (55000, nichts geschrieben, Leser =
  Standard, keine Funktion umdefiniert) ② Rechte ③④ Liste, Übernehmen, Zurücksetzen ⑤ Lage (nur Zahlen) ⑦ Gleichlauf
  ⑥ Objekte, Inverse hin / zurück / wieder hin.
- `src/modules/tagesbericht/__tests__/zwilling-signal-regler-1204.test.js` — das Nachspielen (rein, erfundene Daten).
- `src/modules/tagesbericht/__tests__/zwilling-signal-regler-1204-karte.test.jsx` — die Unterteil (Aufrufe je Geste).
- `src/modules/tagesbericht/__tests__/zwilling-signal-regler-1204-aus.test.jsx` — AUS Byte für Byte (md5 der Basis).

## Einschalten (M3, nach GO)
Migration 20261204200700 (Staging → Prod), dann Front; Schlüssel `zwilling:signal_regler_1204` = `an` erst nach R und S.

**Integration 6 (M10-A16c, Entscheidungen M10 n° 63 und 99) : der Schlüssel `zwilling:signal_regler_1204` wird NICHT
eingeschaltet, bevor das Los T6a-bis gesetzt ist.** Unter AN lesen die Server-Wächter (201960) die eingestellten Schwellen,
der Browser-Wächter (`FuhrparkWaechter.jsx`) aber noch die Standardwerte 60/30/7 : zwei Wahrheiten. Der Anschluss des
Browser-Wächters an dieselben Schwellen (Entscheidung 63) ist das Los T6a-bis, nach der Integration 6 : vier Formwächter
fixieren `FuhrparkWaechter.jsx` (k3-fuhrpark-mittel-09, ba05-tagestakt, vorrat-ruhe ④, fz02-fristen-glocken) und werden nicht
abgeschwächt (Versuch und Befund : Bericht A/integration-6.md §B2). Entscheidung 62 (201960, Zeilen « -- lot T6a (décision
M10 62) ») : unter AN und 1. Schwelle ≠ 60 lautet der Text der ersten Stufe « in weniger als N Tagen » ; Schwelle 60 und AUS =
Text von gestern, Byte für Byte. Die Texte der Stufen 30 / 7 folgen der Einstellung nicht (nicht entschieden).
Kontrolle: Leitung öffnet die Unterteil (2 Lesungen), Simulieren (0 Aufrufe), ein Test-Übernehmen + Zurücksetzen (2 Versionen);
Büro → 42501.

**Los T6a-bis (M40-T6AB, 04.12, Entscheidungen M10 n° 63 und 47) — eine Wahrheit :** mit `20261204202210` liest der
Browser-Wächter unter demselben Schlüssel dieselben Schwellen und dieselbe Priorität wie die Server-Wächter
(`netz_signal_regler_waechter_tage()`, gelesen in `fuhrparkRepository.uebersicht` ; `FuhrparkWaechter.jsx` behält seine Form,
die vier Formwächter bleiben grün). Gleichheit Server = Browser (Stufen, Priorität, Titel, Text, Ziel) : Bank
`src/__tests__/m10-t6abis/t6abis-seuils-pglite.test.js`. **Der Schlüssel darf erst eingeschaltet werden, wenn 201960 UND
202210 UND das Front von T6a-bis gesetzt sind.** Entscheidung 47 : `20261204202220` (eigener Schlüssel
`netz:material_lage_1204`) liest die Material-Rückgaben serverseitig (nur Zahlen) ; das Signal bleibt gesperrt.
Fiche : `docs/schalter/zwilling-signal-regler-t6abis-1204.md`.
