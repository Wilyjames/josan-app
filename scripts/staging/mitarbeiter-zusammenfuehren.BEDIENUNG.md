# Bedienung für den Deploy: Mitarbeiter-Duplikate zusammenführen

Werkzeug: `scripts/staging/mitarbeiter-zusammenfuehren.mjs`. Bank: `src/__tests__/staging/mitarbeiter-zusammenfuehren-pglite.test.js`.

Dieser Text enthält **keine ids und keine Namen**. Die Paare liefert der Deploy zur Laufzeit. Die Ausgabe des Werkzeugs gehört **nicht** ins Repo und **nicht** auf GitHub. Auf GitHub werden nur Zähler und Exit-Codes gemeldet.

## Was das Werkzeug tut

- **Ziel:** Es führt je Paar die doppelte Fiche auf die **aktive** Fiche zusammen (`aktiv` und `deleted_at is null`). Die Reihenfolge im Paar spielt keine Rolle.
- **Umhängen:** Jede Zeile mit einem Fremdschlüssel auf das Duplikat wird auf die aktive Fiche umgehängt. Die Fremdschlüssel kommen aus dem Katalog.
- **Kollisionen:** Eine Zeile, die sich nicht umhängen lässt (eindeutiger Schlüssel schon belegt, ein Trigger lehnt ab), bleibt als KONFLIKT am Duplikat.
- **Ausgelassen**, also gezählt und nicht umgehängt:
  - das Login: `profiles.mitarbeiter_uuid` wird nur gemeldet;
  - `agg_*`: Die Trigger buchen die Stunden selbst um;
  - `ma_konten` zusammen mit `ma_konto_bewegungen`.
- **Kopien ohne Fremdschlüssel** (Text-Spalten, `app_state`): Die Vorschau zählt sie, angeglichen werden sie nicht.
- **Es löscht nichts.** Einzige Ausnahme: der ausdrückliche Schalter `--duplikat-ablegen` setzt `deleted_at` am Duplikat.

## Exit-Codes

| Code | Bedeutung |
|---|---|
| 0 | Vorschau oder Lauf fertig. „Nichts zu tun“ ist auch 0. |
| 1 | Kein Token, Schreibfehler, Stunden-Wache (`ZM002`) oder Login-Wache (`ZM004`). Die Transaktion ist zurückgerollt, nichts geändert. |
| 2 | Ref verweigert, Prod ohne `--prod` oder Prod ohne Paare-Datei. Geprüft vor jedem Netzaufruf. |
| 3 | Paare unlesbar oder UNKLAR, eine Vorbedingung für `--ja` fehlt, oder Lesefehler. Nichts geschrieben. |

## 1. Vorbedingungen

1. **Token:** `SUPABASE_ACCESS_TOKEN` steht in der Umgebung. Er gehört nie in eine Datei, einen Kommentar oder ein Protokoll.
2. **Paare-Datei** **außerhalb** des Repos, zum Beispiel `~/paare-duplikate.txt`. Eine Zeile je Paar, `<uuid> <uuid>`. Eine Datei im Repo wird verweigert. Auf Prod geht es nur mit Datei, `--paar` gilt dort nicht.
3. **Kleine Gruppen:** Die Sicherung des Skripts enthält die ganze Historie **beider** Fichen. Die API bricht nach 300 s ab. Die Vorschau schätzt die Größe; über 20 MB verweigert `--ja` (Grenze: `--max-mb`).
4. **Frische Gesamtsicherung:** Sie wird **vor** jedem `--ja` gezogen. Das Werkzeug verlangt in `public.sicherungen` eine fremde Sicherung, die jünger als 24 h ist. Sie muss `welt 'real'` haben und einen Inhalt, eine Datei oder Tabellen in `sicherung_tabellen` (der Tabellen-Weg der App); Demo- und leere Sicherungen zählen nicht. Die Vorschau nennt `art` und `quelle` der gefundenen Sicherung. Liegt die Gesamtsicherung anderswo, gilt ausdrücklich `--gesamtsicherung-extern`.
   - Folgen von Triggern stehen **nicht** in der Skript-Sicherung, zum Beispiel Benachrichtigungen und Todos.
5. **Rückfall-Entscheid (Inhaber oder Koordinator):** Der KV-Spiegel `uebernahme_bestaetigungen()` sucht Fichen über den Namensschlüssel mit `deleted_at is null`, ohne `aktiv` zu prüfen. Solange das Duplikat nicht abgelegt ist, kann die nächste Bestätigung umgehängte Zeilen zurückhängen. Die Vorschau markiert solche Paare mit `RÜCKFALL`. `--ja` verlangt genau einen dieser Schalter:
   - `--duplikat-ablegen`: setzt `deleted_at` am Duplikat, in derselben Transaktion. Die Fiche davor steht in der Sicherung, und der Rückweg nimmt es zurück.
     - **Nicht bei einem Duplikat mit Login.** `deleted_at` löst `trg_96_profil_link` aus, und der trennt `profiles.mitarbeiter_uuid`. Darum verweigert das Werkzeug `--duplikat-ablegen` für ein solches Paar mit Exit 3; die Vorschau zeigt `ABLEGEN NICHT MÖGLICH`.
     - Für solche Paare: zuerst klärt der Inhaber das Login, oder es gilt `--rueckfall-hinnehmen`.
     - Zusätzlich wacht in der Transaktion eine **Login-Wache:** Ändert sich ein Profil einer der beiden Fichen, rollt alles zurück, mit `sqlstate ZM004`.
   - `--rueckfall-hinnehmen`: Die Fichen bleiben, wie sie sind, und das Risiko bleibt bestehen.
6. **Reihenfolge:** **erst Staging**, mit Paaren wie auf Prod. Prod erst, wenn Staging die Prüfung in Abschnitt 5 bestanden hat.

## 2. Vorschau (schreibt nie)

```bash
SUPABASE_ACCESS_TOKEN=… node scripts/staging/mitarbeiter-zusammenfuehren.mjs \
  --ref <staging-ref> --paare ~/paare-duplikate.txt
# Prod: zusätzlich --prod und die Prod-Ref
```

Erwartet: Exit 0. Je Paar zu lesen:

- `Ziel = Glied 1|2 (aktiv)` und die Zahl der Zeilen zum Umhängen, je Spalte;
- `AUSGELASSEN …` mit Grund;
- `KOPIE ohne FK …`;
- `LOGIN am Duplikat …`, nur gemeldet, das Profil bleibt unverändert;
- `ABLEGEN NICHT MÖGLICH …` bei einem Duplikat mit Login;
- `STUNDEN agg_ma_stunden vorher : Duplikat … · aktiv … · Summe …` → **diese Summe je Paar notieren**;
- `RÜCKFALL …`;
- `SICHERUNG des Skripts geschätzt : … MB` und `jüngste fremde Sicherung : vor … h`.

Steht **UNKLAR** (Exit 3) da, schreibt der Deploy **nichts**: das Paar aus der Datei nehmen und dem Koordinator melden. AUSGELASSEN, KOPIE und LOGIN gehen als Zähler an den Koordinator.

## 3. Schreiben

```bash
SUPABASE_ACCESS_TOKEN=… node scripts/staging/mitarbeiter-zusammenfuehren.mjs \
  --ref <staging-ref> --paare ~/paare-duplikate.txt --ja \
  (--duplikat-ablegen | --rueckfall-hinnehmen) [--gesamtsicherung-extern]
# Prod: --ref <prod-ref> --prod, sonst gleich
```

- **Eine Transaktion:**
  1. zuerst die Sicherung;
  2. dann je Zeile umhängen, jede in einer eigenen Subtransaktion mit geprüftem `ROW_COUNT`;
  3. dann, falls gewählt, das Duplikat ablegen;
  4. dann die **Login-Wache:** Hat sich ein Profil einer der beiden Fichen verändert, rollt alles zurück. Dann Exit 1 und `sqlstate ZM004`.
  5. dann die **Stunden-Wache:** Ist die Summe aus `agg_ma_stunden` beider Fichen über alle Paare nicht mehr gleich, rollt alles zurück. Dann Exit 1 und `sqlstate ZM002`.
- **Ausgabe:**
  - `GESCHRIEBEN · … umgehängt n · Konflikte n · abgelegt n`;
  - `KONFLIKT …` je Zeile, die am Duplikat bleibt;
  - `STUNDEN-WACHE … vorher … nachher … — gleich`;
  - je Paar `STUNDEN nachher`;
  - **`RÜCKWEG-SCHLÜSSEL : …`** → notieren, er wird für den Rückweg gebraucht.

  Er ist kein Personen-Bezug, aber er gehört trotzdem nicht auf GitHub.
- **Idempotent:** Ein zweiter Lauf mit derselben Datei ändert nichts („Nichts zu tun“ oder „Nichts umgehängt“). Es entsteht dann keine weitere Sicherung.

## 4. Sicherung

- **Wo:** `public.sicherungen` mit `art 'manuell'`, `quelle 'mitarbeiter-zusammenfuehren'`, `kv_key 'backup:mitarbeiter-zusammenfuehren'` und dem Rückweg-Schlüssel als `source_key`.
- **`inhalt.zeilen`:** alle Zeilen mit Fremdschlüssel **beider** Fichen vor der Änderung, auch die ausgelassenen;
- **`inhalt.fichen`:** die beiden Fichen selbst;
- **`inhalt.ergebnis`:** die Zähler, die Konfliktliste und die Stunden-Summe vorher und nachher.

## 5. Prüfung danach (je Paar)

1. **Vorschau noch einmal laufen lassen.** Danach stehen am Duplikat nur noch:
   - KONFLIKT-Zeilen;
   - AUSGELASSENES;
   - Stunden-Altbestand, also `agg_ma_stunden` ohne verbuchte Zuweisung dahinter. Er bleibt am Duplikat und wird gemeldet.
2. **Stunden prüfen:** Die Summe aus Duplikat und aktiver Fiche ist **gleich** der notierten Summe von vorher. Das Duplikat steht bei 0, außer dem gemeldeten Altbestand. Die Wache hat das in der Transaktion bereits geprüft; hier wird es sichtbar bestätigt.
3. **Bei `--duplikat-ablegen`:** Die Vorschau zeigt für das Paar kein `RÜCKFALL` mehr.
4. **Melden:** Zähler und Exit-Codes an den Koordinator (#20/#43), **ohne** ids, Namen oder Rückweg-Schlüssel.

## 6. Rückweg

```bash
# Vorschau des Rückwegs (schreibt nie)
SUPABASE_ACCESS_TOKEN=… node scripts/staging/mitarbeiter-zusammenfuehren.mjs --ref <ref> --rueckweg '<RÜCKWEG-SCHLÜSSEL>'
# zurück
SUPABASE_ACCESS_TOKEN=… node scripts/staging/mitarbeiter-zusammenfuehren.mjs --ref <ref> --rueckweg '<RÜCKWEG-SCHLÜSSEL>' --ja
# Prod: zusätzlich --prod (hier ohne Paare-Datei)
```

- **Was zurückgeht:** Jede umgehängte Zeile wird über ihren Primärschlüssel aus der Sicherung auf das Duplikat zurückgehängt, aber nur, wo sie noch an der aktiven Fiche steht. Die Stunden folgen über dieselben Trigger und stehen danach wieder wie vorher. Ein `--duplikat-ablegen` wird aufgehoben. Ein getrenntes Login **des Duplikats** (`profiles.mitarbeiter_uuid` null) wird aus der Sicherung wieder verknüpft; ein Login des Ziels bleibt, wie es ist. `verwendet_am` wird gesetzt.
- **Kollision:** Kollidiert eine Zeile beim Zurückhängen, etwa mit einer inzwischen neu entstandenen Zuweisung derselben Schicht am Duplikat, bricht **der ganze Rückweg** ab: Exit 1, nichts geändert. Dann den Koordinator rufen. Die Gesamtsicherung ist der weitere Weg zurück.
- **Zweiter Rückweg:** Er ändert nichts, er protokolliert nur.
- **Ohne Primärschlüssel:** Eine Spalte ohne Primärschlüssel wird gemeldet und **nicht** zurückgesetzt. Auf r362 gibt es keine.
- **Was nicht zurückgeht:** Zeilen, die Trigger beim Umhängen **neu** angelegt haben, und Benachrichtigungen oder Todos. Dafür gibt es die Gesamtsicherung aus Abschnitt 1, Punkt 4.
- **Danach:** Exit-Code und Zähler (`ZURÜCK · n Zeile(n) … · n Login(s) wieder verknüpft`) an den Koordinator melden.
