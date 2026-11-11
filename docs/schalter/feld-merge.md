# Runbook · Feld-Merge „zwei Personen, dieselbe Zeile“ (LOT D, 11.11.2026)

Inhaber-Entscheid: Ändern zwei Personen dieselbe Zeile im selben Moment,
- an **verschiedenen Feldern** → beide Änderungen bleiben;
- am **selben gewöhnlichen Feld** (Text, Bemerkung, Ort, Kontakt) → die letzte Schreibung gilt, die andere Person bekommt einen leisen Hinweis;
- am **selben sensiblen Feld** (Stunden, Lohn, Geld, Mengen, Freigabe-Status) → die zweite Schreibung wird abgelehnt, benannt, der aktuelle Wert wird geladen. Nie ein stilles Überschreiben.

## 1. Was gebaut ist

| Teil | Wo |
|---|---|
| Neue Tür `kv_zeilen_setzen_felder(p_key, p_aenderungen, p_entfernen)` (INVOKER, Signatur der heutigen Tür) | Migration `20261111104000` |
| Reine Drei-Wege-Zusammenführung `kv_feld_merge_drei(alt, neu, ist, regel)` | `20261111104000` |
| Regeln je Domäne × Teil `kv_feld_merge_regeln` (`gewoehnlich`, `sensibel`, `stempel`, `atome`, `rest`) | Tabelle `20261111104000`, erste Zeilen `20261111104100` |
| Wächter-Domänen wirksam: Spalte `kv_feld_merge_regeln.waechter_neutral`, Tür = 104000 + Stellen „104200“ | `20261111104200` |
| Hinweise `kv_feld_merge_hinweise` (ohne Werte) + `kv_feld_merge_hinweise_lesen` / `_gesehen` | `20261111104000` |
| Client: Wahl der Tür, Rückfall, Sätze, Ereignis `josan:feld-merge` | `src/lib/feldMerge.js`, vier Zeilen in `src/lib/schreibZeile.js` |
| Keine stille Wiederholung einer sensiblen Ablehnung | eine Zeile in `src/lib/storage.js` (`mitWiederholung`, `e.feldSensibel`) |
| Wochenplan: dasselbe gewöhnliche Feld → meins gilt | `src/lib/feldMergePlan.js`, eine Zeile in `src/data/repositories/planung.js` |

Die heutige Tür `kv_zeilen_setzen` ist **nicht** geändert. Die neue Tür sperrt die KV-Kopie (dieselbe Sperre), führt je Eintrag zusammen, schreibt `alt`/`neu` der Änderung um und ruft dann die heutige Tür: CAS je Zeile, Prüfzeilen, `*blob`, `*waechter`, Listen-Wache, Auslöser und Rechte des Aufrufers gelten unverändert.

Regel-Klassen eines Feldes (erste Ebene; ein verschachteltes Feld zählt als ein Wert):
- `gewoehnlich`: letzte Schreibung gilt, Hinweis an die Person, die die Zeile zuletzt geschrieben hatte;
- `sensibel`: zweite Schreibung abgelehnt (`{ok:false, grund:'konflikt', feld, sensibel:true, aktuell}`);
- `stempel` (z. B. `updatedAt`): meine gilt, kein Hinweis;
- `atome`: Feld-Gruppen, die zusammen gelten (`["von","bis"]`): fasst die eine Person `von`, die andere `bis` an, ist das ein Konflikt der Gruppe;
- `rest` (Standard `sensibel`): Klasse aller nicht genannten Felder. Ein unbekanntes Feld wird also abgelehnt wie heute, nie still überschrieben.

## 2. Schalter

`app_config.read_from["feld_merge.<domäne>"] = "ein"`. Standard AUS. Wirkt nur zusammen mit `schreib_zeile.<domäne> = "ein"` und einer Regel-Zeile für den Teil.

- **AUS am Client:** `schreibZeile.js` ruft `kv_zeilen_setzen` mit denselben Argumenten wie vor dem Los (ein Aufruf).
- **AUS am Server:** `kv_zeilen_setzen_felder` gibt wörtlich die Antwort von `kv_zeilen_setzen` zurück (Bank ①: Antwort, KV-Kopie und `kv_zeilen` Zeichen für Zeichen gleich).
- **Code vor der Migration:** die neue Tür fehlt (PGRST202/42883) → dieselben Argumente an `kv_zeilen_setzen`; zehn Minuten lang keine erneute Frage.

Einschalten (je Domäne, SQL als Eigentümer):

```sql
update public.app_config
   set value = value || '{"feld_merge.koordination": "ein"}'::jsonb
 where key = 'read_from';
```

Wochenplan (nur Client, kein Server-Teil): `'{"feld_merge.plan_week": "ein"}'`.

Rücksprung: den Eintrag entfernen (`value - 'feld_merge.koordination'`). Der Server antwortet sofort wie heute, die Clients spätestens beim nächsten Konfig-Lesen (5 Minuten). Keine Daten nachzuspielen.

## 3. Reihenfolge der Inbetriebnahme

1. Code in Produktion (läuft vor und nach der Migration gleich, Schalter AUS).
2. Migration `20261111104000`, dann `20261111104100`, dann `20261111104200`. Nur CREATE, INSERT und ADD COLUMN auf den neuen Tabellen; keine Sperre auf bestehenden Tabellen.
3. Regeln prüfen und bei Bedarf anpassen: `select * from public.kv_feld_merge_regeln order by 1, 2;` (die Migration setzt eine angepasste Zeile nicht zurück).
4. Voraussetzung: `schreib_zeile.<domäne>` ist EIN und abgenommen (`umzug-kern.md`).
5. `feld_merge.koordination = "ein"`. Messen (24 h): `kv_lese_paritaet` = 0, `system.ausstand_*` = 0 wie im KERN-Runbook; dazu
   `select feld, count(*) from public.kv_feld_merge_hinweise where am > now() - interval '1 day' group by 1;`
6. Danach `feld_merge.plan_week` (Client) und weitere Domänen, je eine Regel-Zeile.

## 4. Eine Domäne hinzufügen

Eine Zeile in `kv_feld_merge_regeln`, die Domäne muss am KERN angemeldet sein (generische Tür, `tuer is null`):

```sql
insert into public.kv_feld_merge_regeln (domaene, teil, gewoehnlich, sensibel, stempel, atome, rest, notiz)
values ('fuhrpark', 'fahrzeuge', '{bemerkung,standort,kontakt}', '{kmStand,status}', '{updatedAt}',
        '[["status","statusAm"]]', 'sensibel', 'Begründung');
```

Nie als gewöhnlich: Stunden und Zeiten (`von`/`bis`/`pause` als Atom), Geld, Mengen und Bestände, jeder Status einer Entscheidung, Listen im Eintrag (Nachrichten, Verlauf: zwei Anhänge würden einander überschreiben).

## 5. Was der Bildschirm bekommt

- Ablehnung: Kollision wie heute (`e.kollision`), dazu `e.feldSensibel`, `e.feldKonflikt = {teil, id, feld, aktuell}` und der Satz
  „Kollision: … — das Feld „X“ wurde gerade von jemand anderem geändert. Deine Änderung wurde NICHT gespeichert, der aktuelle Wert wird geladen.“
  Die Setter von `App.jsx` zeigen bei jeder Kollision ihren Toast und laden neu (unverändert). Repositories wiederholen die Geste **nicht**.
- Zusammengeführt: `{ok, nachlesen:true, fusion:[{teil,id,hinweise,daten}]}`; der Schlüssel wird nachgelesen. Die Basis des Browsers bleibt das Gesendete: fremde Felder gehören nie zur Basis, die nächste Geste wird wieder am Server zusammengeführt.
- Ereignis `window` `josan:feld-merge` mit `detail.art` = `abgelehnt` | `zusammengefuehrt`.
- Leiser Hinweis der anderen Person: `feldMergeHinweise(supabase)` aus `src/lib/feldMerge.js` (liest, quittiert, gibt `text`).

## 6. Wächter-Domänen (Baustellen-Projekte, Planungsfälle) — Migration 104200

`state:projekte` und `state:planungsfaelle` senden für jeden geänderten Eintrag die Wächter-Zeile seines Bereichs (KERN v2i). Zwei Gesten am selben Eintrag treffen denselben Bereich; ohne 104200 lehnt die Tür die zweite ab, bevor ein Feld zusammengeführt wird.

Mit `waechter_neutral = true` für den Teil gilt: unterscheidet sich **jeder** Eintrag der Geste nach der Zusammenführung vom gespeicherten Stand (unter der Sperre gelesen) nur in gewöhnlichen Feldern und Stempeln, und enthält die Geste keine Geburt, kein Entfernen und keine angekündigte Entfernung, so gehen ihre Wächter-Zeilen nicht mit. Begründung: die Regel-Felder sind nach der Geste dieselben wie davor; sie kann keine Dublette erzeugen, was immer andere inzwischen geschrieben haben. Der Bereich wird dabei nicht neu gebucht. In jedem anderen Fall bleibt der Wächter wie heute (Bank `feld-merge-waechter-pglite` ③).

`waechter_neutral` ist eine **Zusage** je Teil: „kein gewöhnliches Feld und kein Stempel wird von einer Regel über mehrere Einträge gelesen“. Vor dem Setzen für eine weitere Domäne die Regel am Code prüfen (`src/lib/umzug/zeileA.js`, Spalte `invariante`). Geprüft: Projekte liest `titel`, `pnr`, `kunde`, `angelegt`; Planungsfälle liest `quelle`, `status`, `tag`, `name`, `schichtKey`. Wer ein solches Feld in `gewoehnlich` aufnimmt, nimmt die Zusage zurück.

Rücknahme: `update public.kv_feld_merge_regeln set waechter_neutral = false where domaene = '…';`

## 7. Offen / bekannte Grenzen

- **Anzeige in `App.jsx`** (Los C): der Toast für `josan:feld-merge` und der Abruf von `feldMergeHinweise` sind nicht verdrahtet (Datei gesperrt). Ohne sie gilt: Ablehnung = der heutige Kollisions-Toast mit dem neuen Satz der Fehlermeldung; der leise Hinweis steht nur in der Tabelle.
- **Wochenplan, Hinweis an die andere Person: nicht gebaut, mit Grund.** Die Plan-Tabellen kennen den letzten Schreiber eines Kastens nicht (`plan_bloecke` und `plan_wochen` tragen nur `created_by` und `updated_at`, Migration `20260912140000` Z. 144–180); ohne ihn hat der Hinweis keinen Empfänger. Genaue Korrektur (Los der Plan-Tür): Spalte `plan_bloecke.geaendert_von uuid`, gesetzt in `plan_woche_schreiben` / `plan_woche_schreiben_zeile` für jeden geschriebenen Kasten; danach bucht der Client über eine kleine RPC `kv_feld_merge_hinweise` mit `verlierer` = dieser Spalte für die Pfade aus `gewoehnlich` (Ergebnis von `writeWeekZusammengefuehrt`). Bis dahin steht die Zusammenführung im Verlauf (`plan_zusammengefuehrt`). Die gewöhnlichen Tages-Felder sind am Code belegt: `ap` = Ansprechpartner, `tp` = Treffpunkt (`src/lib/woche.js` Z. 247, 1347).
- **Empfänger des Hinweises** = wer die Zeile zuletzt geschrieben hat (`kv_zeilen.geaendert_von`). Haben zwei Personen nach meiner Lesung geschrieben, bekommt nur die letzte den Hinweis; nach einer Schreibung am Blob vorbei ist der Empfänger leer (die Spur bleibt).
- **Mitarbeiter-Konten (Teilsicht)** und Domänen mit eigener Tür (Plan-Tabellen, Stammdaten-Fiche, Dokumente): unverändert der heutige Weg.
- **Offline-Schlange** (`dreiWegeZusammenfuehren`, Inventar B3): nicht Teil dieses Loses.
- Einträge, die keine Objekte sind (`state:conf`, `state:hinweise`): keine Felder, kein Merge.
