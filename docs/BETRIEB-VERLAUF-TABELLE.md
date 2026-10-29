# Betriebsanleitung: Verlauf auf die Tabelle umstellen und die Lesezeile scharf schalten

Stand: 27.10.2026, r35, Koordinations-Entscheid (a). Branch: `fix/r34-lesen-a4-a8`, Release 3.5.

Diese Anleitung ist für den Betrieb, nicht für Entwickler. Sie beschreibt drei Schritte, die **in dieser Reihenfolge** und **nur auf Production nach Freigabe** laufen. Jeder Schritt hat eine Prüfabfrage vorher und nachher und einen Rückweg.

## Worum es geht

- Das Journal (Verlauf) liegt heute im KV `state:eventlog*`. Jede Sitzung liest und schreibt diesen Schlüssel ganz (Lesen-Ändern-Schreiben).
- Seit P15 gibt es die Tabelle `public.event_log` mit den Porten `verlauf_anhaengen` (anhängen) und `verlauf_seite` (lesen).
- Ziel A4/A8: den KV `state:eventlog*` lesen nur Profile mit dem Menü Verlauf (`ansicht.verlauf`). Alle anderen lesen über `verlauf_seite`, und zwar:
  - die Domänen ihrer Menüs (`verlauf_domaene_recht`, Migration 20261029180400),
  - ihre eigenen Zeilen,
  - die Zeilen, deren ref ein Profil ihres Kontos ist (Glocken-Lots).
- Die Lesezeile `state:eventlog*` in `app_state_lesematrix` wird **unscharf** ausgeliefert. Scharf schalten ist Schritt 3.

## Warum die Reihenfolge zwingend ist

Ein Client im **kv-Modus** schreibt das Journal per Lesen-Ändern-Schreiben. Ist die Lesezeile scharf, sieht ein Profil ohne Menü die Zeile nicht und liest `[]`. Schreibt es danach eine Zeile, **überschreibt es den ganzen KV-Journal mit einer Liste aus einem Eintrag.**

Deshalb darf beim Scharfschalten kein Client mehr im kv-Modus laufen. Das gilt auch für ältere Builds im tables-Modus, die noch auf den KV zurückfallen (vor r35).

Ab r35 liest der Client im tables-Modus den KV des Journals gar nicht mehr:

- `verlaufListe` und `verlaufArchiv` lesen nur die Tabelle.
- `zugriffVerweigert` liest nichts mehr; der Server erkennt Doppelte an der id.
- Ein Refus der Tabelle bleibt in der Offline-Datei.
- Nur eine fehlende Porte (Client neuer als die Datenbank) fällt noch auf den KV zurück.

## Vorbedingungen

1. Migrationen bis einschließlich 20261029180400 sind eingespielt. Prüfung:
   ```sql
   select permission, scharf from public.app_state_lesematrix where grundschluessel = 'state:eventlog*';
   -- erwartet: ansicht.verlauf | false
   select count(*) from public.verlauf_domaene_recht;   -- erwartet: > 0
   ```
2. Alle Clients laufen mit einem Build **ab Release 3.5** (r35). Ältere Builds fallen im tables-Modus noch auf den KV zurück.
3. Sicherung des KV-Journals (Rückweg): eine Kopie aller Zeilen `state:eventlog*` aus `app_state` (Backup-Lauf oder Export). Die Zeilen werden in keinem Schritt gelöscht; die Kopie schützt nur gegen Fehlbedienung.

## Vor Schritt 1: Umfang messen (nur lesend)

Ergänzt am 29.10.2026 (K3-F2-PLANUNG, Plan Z, #36 6494212965). **Z „Verlauf“ hat keinen eigenen kv4-Spiegel.** Der Tabellenweg ist P15 (`event_log`, `verlauf_seite`). Eine zweite Kopie neben `event_log` wird nicht gebaut.

Der Deploy-Agent misst vor der Übernahme und danach:
```
node scripts/domaenen/verlauf-messung.mjs --ref <staging|prod>          # Tabelle
node scripts/domaenen/verlauf-messung.mjs --ref <staging|prod> --json   # JSON, nicht committen
```
- **Schreib-Wache:** Jede Abfrage geht durch `nurLesend` (eine Anweisung, SELECT/WITH, kein Schreibwort). Sie läuft in `begin transaction read only … rollback` mit `read_only: true`. Die Übernahme ruft das Skript nie.
- **Ausgabe:** nur Familien, Domänen, Monate, Zähler und Bytes. Kein Wert, keine id, kein Name. Die Tranchen erscheinen nur als `…_tag_*`.
- **Inhalt:**
  - KV-Familien `state:eventlog*`: Schlüssel, Bytes, Einträge, Versionen;
  - `event_log` (`quelle_key = 'verlauf'`) je Domäne und Monat;
  - der Stand der Übernahme, gezählt wie `verlauf_uebernahme_aus_kv(false)`: `gelesen`, `ohne_id`, `bereits`, `neu`, unlesbare Tranchen;
  - die Schalter `read_from.verlauf`, Lesezeile scharf und `eventlog_stand` vom Server;
  - die Partitionen von `event_log`.
- Ohne Token oder mit einer fremden Ref endet das Skript mit EXIT 2.

**Welche Familien die Tabelle ersetzt:**

| Familie | Inhalt | Weg |
|---|---|---|
| `state:eventlog`, `state:eventlog_tag_*` | Einträge (lebendes Fenster) | Übernahme → `event_log` |
| `state:eventlog_archiv`, `state:eventlog_archiv_tag_*` | Einträge (Archiv) | Übernahme → `event_log` |
| `state:eventlog_stand`, `state:eventlog_archiv_stand` | Zähler, keine Einträge | bleiben im KV (F3). `eventlog_stand` führt der Server (`trg_39`, EXT-32) |

Bank: `src/__tests__/ext-domaenen/z-verlauf-pglite.test.js` prüft:
- direktes `select` auf `event_log` × 16 Rollen, nur `verlauf.select`, Gegenprobe `using (true)` → rot;
- `verlauf_seite` × 16 Rollen über das Volumen;
- die Grenze: ≤ 500 je Seite, Keyset bei gleichem `am`, Zeitraum `[von, bis)`;
- die Übernahme: trocken, angewendet, idempotent, KV gleich;
- das Mess-Skript: trocken, Wache, Erlaubnisliste.

Die Domänen-Regel bei scharfer Lesezeile prüft `w4/r35-verlauf-je-domaene-pglite`.

## Schritt 1: Übernahme aus dem KV in die Tabelle

Die Funktion `verlauf_uebernahme_aus_kv` kopiert `state:eventlog`, `state:eventlog_archiv` und die Tranchen `_tag_` und `_archiv_tag_` in die Tabelle.

- Sie ist idempotent über `event_idempotenz 'verlauf:'||id`: ein zweiter Lauf kopiert nur, was neu ist.
- Übernommene Zeilen haben `akteur = null`. Sie werden über die Domäne gelesen, nicht über den Autor.
- Ausführen darf sie nur der Eigentümer (SQL-Editor, service). Für `authenticated` ist sie gesperrt.

Vorher, als Probelauf ohne Schreiben:
```sql
select public.verlauf_uebernahme_aus_kv(false);
-- {"angewendet": false, "gelesen": N, "neu": X, "bereits": Y, "ohne_id": 0, "unlesbare_zeilen": 0}
select count(*) from public.event_log where quelle_key = 'verlauf';
```
`ohne_id` und `unlesbare_zeilen` müssen 0 sein. Wenn nicht: anhalten und melden.

Anwenden:
```sql
select public.verlauf_uebernahme_aus_kv(true);
```

Nachher:
```sql
select public.verlauf_uebernahme_aus_kv(false);       -- erwartet: "neu": 0
select count(*) from public.event_log where quelle_key = 'verlauf';   -- vorher + "neu" des Anwendens
```
Der Trockenlauf zählt `neu` je Vorkommen, das Anwenden je id: steht eine id in mehreren `state:eventlog*`-Zeilen, ist das `neu` des Anwendens kleiner als X, die Differenz steht in `bereits` (Lesart und Vorhersage: `docs/schalter/verlauf.md`, „Lesart der Übernahme-Zahlen“).

Rückweg: nicht nötig. Der KV bleibt unverändert, und die Tabelle wird im kv-Modus nicht gelesen.

## Schritt 2: `read_from.verlauf = tables`

Vorher:
```sql
select value -> 'verlauf' from public.app_config where key = 'read_from';   -- 'kv' oder null
```

Umstellen:
```sql
update public.app_config
   set value = jsonb_set(coalesce(value, '{}'::jsonb), '{verlauf}', '"tables"')
 where key = 'read_from';
```

Die Clients lesen den Schalter alle 5 Minuten neu (`backendFlag.js`). **Warten, bis kein Client mehr den KV schreibt.** Prüfung: `state:eventlog` ändert sich nicht mehr.
```sql
select key, version, updated_at from public.app_state where key = 'state:eventlog';
-- zweimal im Abstand von mindestens 30 Minuten während der Arbeitszeit: version unverändert
```

Danach Schritt 1 **noch einmal anwenden**. Er holt die Zeilen nach, die zwischen Schritt 1 und dem Umschalten in den KV geschrieben wurden:
```sql
select public.verlauf_uebernahme_aus_kv(true);
select public.verlauf_uebernahme_aus_kv(false);       -- erwartet: "neu": 0
```

Nachher: Ein Profil mit Menü Verlauf öffnet den Verlauf und sieht die gewohnten Einträge. Ein neuer Eintrag erscheint sofort.
```sql
select max(am) from public.event_log where quelle_key = 'verlauf';   -- jünger als die Umstellung
```

Rückweg: den Schalter zurück auf `'kv'` setzen:
```sql
update public.app_config set value = jsonb_set(value, '{verlauf}', '"kv"') where key = 'read_from';
```
Die Clients lesen dann wieder den KV. Was in der Zwischenzeit nur in der Tabelle steht, fehlt dort. Das ist bekannt und folgenlos, denn das Journal steuert nichts.

## Schritt 3: Die Lesezeile scharf schalten

Nur wenn Schritt 2 mindestens einen Arbeitstag stabil lief und die Prüfung aus Schritt 2 (`version` unverändert) hält.

Vorher, als ein Konto ohne Menü Verlauf (z. B. kraftstoff), angemeldet in der App:

- Verlauf-Glocke, Wochenplan (Richtigstellungs-Marke) und die eigene Domäne zeigen Einträge.
- Als Kontrolle im SQL-Editor:
  ```sql
  select grundschluessel, permission, scharf from public.app_state_lesematrix where grundschluessel = 'state:eventlog*';
  ```

Scharf schalten:
```sql
update public.app_state_lesematrix set scharf = true where grundschluessel = 'state:eventlog*';
```

Nachher:

- Mit einem Konto ohne Menü Verlauf (kraftstoff, lnb, lohn, statistiker):
  - Der Wochenplan zeigt Richtigstellungen wie vorher.
  - lnb sieht den LN-Verlauf.
  - lohn sieht die Zeiterfassungs-Historie.
  - statistiker sieht die Rücksetz-Prüfung.
  - Die Glocke „Lesemarkierung zurücknehmen“ funktioniert.
- Der Mitarbeiter sieht nur seine Einträge.
- Kein KV-Journal wurde überschrieben:
  ```sql
  select key, version, jsonb_array_length(value::jsonb) from public.app_state where key = 'state:eventlog';
  -- version und Länge wie vor dem Scharfschalten
  ```

Rückweg, sofort wirksam und ohne Deploy:
```sql
update public.app_state_lesematrix set scharf = false where grundschluessel = 'state:eventlog*';
```

## Was danach offen ist

- `rollen-16-pglite.test.js` A4 und A8: Ihr Journal-Teil wird grün, sobald die Zeile scharf ist. Die Bank misst den Stand nach Migration, also unscharf.
- Die Dokumentationsbücher fremder Domänen (`dokumentation/repository.js#verlaufFuer`) und `erfahrung/lesen.js` lesen den ganzen Verlauf. Ohne Menü Verlauf sehen sie nach Schritt 3 nur die Domänen der eigenen Menüs. Das ist gemeldet und gewollt nach „Lesen folgt Recht und Menü“.
