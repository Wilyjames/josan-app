# KERN-Runbook · Umzug „eine Zeile je Domäne“ (K1-UMZUG-U1)

Zentrales Runbook für alle U-Lose, die ihre Domäne am KERN anmelden (`kv_zeilen_setzen`,
`zeilenDomaeneAnmelden` / `zeilenTuerSetzen`). Die Los-Runbooks (`umzug-u5.md`, `umzug-u6.md`,
`umzug-u7.md`, …) verweisen für Abnahme, Rücksprung und Sonderfälle auf diese Datei.

Schalter je Domäne: `app_config.read_from["schreib_zeile.<domäne>"] = "ein"`. Standard ist AUS:
Ohne den Eintrag schreibt der Client wie heute, und der Server antwortet `'aus'`.

## 1. 24-h-Abnahme: maßgebliche Messungen

Maßgeblich für die 24-h-Abnahme sind **nur**:

- `kv_lese_paritaet` (Spiegel) = 0 für die Schlüssel der Domäne;
- `system.ausstand_*` (wartende, abgebrochene und zurückgehaltene Schreibungen) für die Schlüssel der Domäne = 0.

`kv_zeilen_paritaet('<domäne>')` dient **nur der Anzeige**. Es sperrt nicht und löst keinen
Rücksprung aus. Grund: Rückfall- und Teilsicht-Wege schreiben bewusst nur den ganzen Wert:
- ZEILE_BLOB ohne erkennbare Basis;
- Struktur, die sich nicht als Einträge ausdrücken lässt;
- fehlende RPC;
- die MA-Eigen-Wache.

Seit KERN v2g (Migration `20261031161800`) zieht der Server die Zeilen bei solchen Schreibungen
unter EIN nach (Auslöser `trg_97_u1_kv_zeilen_blob`). Ausnahmen sind Domänen mit eigener Tür
(`kv_zeilen_domaenen.tuer`) und Formen außerhalb von liste/objekt/wert. Aussagekräftig ist
`kv_zeilen_paritaet` vor allem direkt nach `kv_zeilen_rueckfuellen('<domäne>', true)`.

Eine Abweichung in `kv_zeilen_paritaet` bei `kv_lese_paritaet` = 0 und `system.ausstand_*` = 0
ist **kein** Rücksprunggrund.

## 2. Vor dem Einschalten

**Bedingung gemischter Betrieb (bleibt in Kraft): EIN erst, wenn alle aktiven Sitzungen ≥ r363.6.**
Dieselbe Regel steht in `umzug-u8.md` (D8). Sie gilt für **jede** am KERN angemeldete Domäne, nicht nur für D8.
Ein älterer Client schreibt den ganzen Wert an der Tür vorbei und setzt keine Wächter-Zeile.

- **(D) ergänzt diese Regel, ersetzt sie aber nicht.** Seit KERN v2h (Migration `20261031161900`)
  hinterlässt jede Schreibung an der Tür vorbei unter EIN die Server-Marke `kv_zeilen_fremd`.
  Eine Geste mit einer Regel über mehrere Einträge schickt die Prüfzeile `{ teil: '*blob', pruefen: true }` mit.
  Liegt eine fremde Schreibung nach ihrer Basis-Version (`basis_v`), gibt es `konflikt` (`fremd: true`), und nichts wird geschrieben.
  Das schützt aber nur Gesten, die `*blob` mitschicken.
- **Die Regel „≥ r363.6“ fällt erst durch einen Entscheid von Deploy**, und zwar erst dann, wenn **alle** Wächter-Gesten
  der einzuschaltenden Domänen `*blob` senden. D8 tut das ab `wip/umzug-u8-kern-faa` `e0cc7f4677`
  (`mitBlobPruefung` in `src/lib/umzug/u8Domaenen.js`). Bis zu diesem Entscheid gilt „≥ r363.6“ unverändert.
- **Prüfzeile vor EIN: keine ungültigen Muster** (KERN N1, Migration `20261031161950`):
  `select domaene from public.kv_zeilen_domaenen where not public.kv_zeilen_muster_gueltig(muster);` muss leer sein.
  Neue ungültige Muster lehnt der CHECK `kv_zeilen_domaenen_muster_gueltig` ab.
  Unter AUS blockiert eine Altzeile nichts, weil der Nachzieh-Auslöser ohne einen Schalter `schreib_zeile.*` = „ein“
  sofort zurückkehrt. Unter EIN würde eine Altzeile aber jede app_state-Schreibung mit `invalid regular expression` blockieren.
  Ist die Abfrage nicht leer, wurde der CHECK als NOT VALID angelegt (WARNING beim Einspielen). Dann die Zeile korrigieren
  und `alter table public.kv_zeilen_domaenen validate constraint kv_zeilen_domaenen_muster_gueltig;` ausführen.

1. Vorschau: `select public.kv_zeilen_rueckfuellen('<domäne>', false);` zählt gelesen, neu und bereits.
2. Rückfüllen, nur als Eigentümer (SQL über die Management-API, nicht mit service_role):
   `select public.kv_zeilen_rueckfuellen('<domäne>', true);`
3. Anzeige: `select public.kv_zeilen_paritaet('<domäne>');` direkt danach (siehe 1.).

## 3. Rücksprung

- **Schalter:** `schreib_zeile.<domäne>` aus `read_from` entfernen. Der Server antwortet sofort `'aus'`.
  Clients gehen spätestens beim nächsten Konfig-Lesen den heutigen Weg. Wartende Zeilen-Gesten
  gehen dann als ganzer Wert mit CAS.
- **Server, nur bei Bedarf und in dieser Reihenfolge** (von der jüngsten Migration rückwärts, die Rücknahme beginnt bei 161950):
  - 161950 (N1, Muster-Schutz) → `alter table public.kv_zeilen_domaenen drop constraint if exists kv_zeilen_domaenen_muster_gueltig`,
    `drop function if exists public.kv_zeilen_muster_gueltig(text)`, dann `kv_zeilen_blob_nachziehen()` aus 161900 erneut einspielen;
  - 161900 ((D), Marke `kv_zeilen_fremd`, Prüfzeile `*blob`) → `kv_zeilen_setzen` und `kv_zeilen_blob_nachziehen` aus 161800 erneut einspielen,
    dann `drop function public.kv_zeilen_fremd_version(text)` und `drop table public.kv_zeilen_fremd`;
  - 161800 → `kv_zeilen_setzen`/`kv_zeilen_buchen`/`kv_zeilen_stand` aus 161700/161500/161300
    einspielen, dann `drop trigger trg_97_u1_kv_zeilen_blob on public.app_state`;
  - 161700 → `kv_zeilen_setzen` aus 161600;
  - 161600 → aus 161500.
  Jede Migration nennt ihre Rücknahme im Kopf.
  Wer bei 161800 einsteigt, ohne 161950 und 161900 zurückzunehmen, lässt Funktionen stehen, die zu einem späteren Stand gehören.

## 4. Was über die Tür geht und was als ganzer Wert

| Geste | Weg |
|---|---|
| Wert aus einer Lesung gebaut (flache Kopie, `{ ...alt, x }`, `liste.map(...)`, `[...alt, neu]`) | Tür, Diff gegen die **Erzeugungsbasis** (die Lesung, aus der die Objekte stammen) |
| Einträge sind einfache Werte (Text/Zahl; `state:conf`, `state:wa`, `state:hinweise`, Listen von Texten) | Tür gegen den zuletzt gelesenen Stand, außer eine berührte Zeile wurde in den letzten 120 s von jemand anderem geändert: dann **benannte Kollision** „mehrdeutig“, nichts geschrieben |
| **Wiederherstellung aus einer Datei** bzw. ein ganz neu gebauter Wert (keine gelesenen Knoten, tiefe Kopie) | **ganzer Wert mit CAS** (Deploy-Entscheid c1b). Kein Verlust; eine Kollision kommt über den CAS des Schlüssels. Abweichend vom Auftrag „Backup unter EIN kein Blob“, von Deploy angenommen |
| leerer neuer Wert | ganzer Wert mit CAS (bewusst) |
| mehr als 200 Änderungen, nicht ausdrückbare Struktur, RPC fehlt | ganzer Wert mit CAS (heutiger Weg) |

Idempotenz: „steht schon so da“ gilt nur für **dieselbe Geste** (Kennung `geste` an der Zeile;
Antwort nach dem Commit verloren). Zwei verschiedene Gesten mit gleichem Ergebnis (Bestand 5→4
zweimal) laufen in den CAS. Die zweite kollidiert.

Write-Skew: Eine Regel über mehrere Einträge schickt Prüfzeilen mit,
`sSet(key, wert, { pruefen: [{ teil, id, alt? }] })`. Das ist ein CAS ohne Schreiben. Eine Regel über
alle Einträge eines Teils braucht eine Wächter-Zeile, die jede Geste schreibt, oder den BLOB-Teil.

Schreibungen an der Tür vorbei ((D), Migration `20261031161900`): Unter EIN setzt der Nachzieh-Auslöser bei jeder
Schreibung, die nicht durch die Tür geht, die Marke `kv_zeilen_fremd(schluessel, version)`. Das betrifft alte Clients, den Eigen-Weg und den Rückfall.
Die Tür meldet sich vor ihrem UPDATE über `josan.kv_zeilen_tuer_aktiv` ab und setzt deshalb keine Marke.
Eine Geste prüft die Marke mit der Prüfzeile `*blob`:
`sSet(key, wert, { pruefen: [{ teil: "*blob" }] })`. Jede Änderung trägt dabei `basis_v`, die KV-Version ihrer Erzeugungsbasis.
Ohne bekannte Basis-Version gibt es `konflikt` (sicher). Gesten **ohne** `*blob` verhalten sich wie bisher.
Lesen kann man die Marke nur über `kv_zeilen_fremd_version(key)` (DEFINER, Leserecht des Schlüssels). Die Tabelle hat RLS ohne Policy.

## 5. Bekannte Grenzen

- Ein React-Stand, der älter ist als 120 s und den keine Lesung aufgefrischt hat, mit einfachen
  Werten: Er wird nicht als mehrdeutig erkannt.
- Nach einer Auslöser-Umschreibung bucht die generische Tür die Zeilen aus dem gesendeten Wert.
  Das ist bekannte Drift, siehe 1.
- (D) Randfälle: Wird ein Schlüssel gelöscht und neu angelegt, zählt die Marke beim INSERT neu.
  Ein DELETE an der Tür vorbei setzt keine Marke. Den Inhalt fängt dann der CAS je Zeile.
