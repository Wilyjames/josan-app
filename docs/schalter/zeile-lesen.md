# Lesen aus den Zeilen (`lies_zeile.<d>`): chat, kraftstoff, ln

Stand: K1-BAU-ZEILE-B, 01.11.2026, Zweig `feat/r3638-zeile-b`. Migration `20261101570000_zeile_b_lies_zeile.sql`, Client `src/lib/liesZeile.js` (eingehängt am Ende von `src/supabase.js`). Bank: `src/__tests__/zeile-b/lies-zeile-pglite.test.js`.

Inhaber, 01.11. ~01:55 Paris (wörtlich im Auftrag K1-BAU-ZEILE-B): « ils doivent basculer..je tai dit que tout doit avoir leur ligne..plus rien ds les block »

## Worum es geht

Mit `schreib_zeile.<d> = "ein"` stehen die Einträge einer Domäne in `kv_zeilen`. Gelesen wurde aber bis jetzt immer der Blob (`app_state`). Der neue Schalter liest stattdessen aus den Zeilen.

- **Schalter:** `app_config.read_from["lies_zeile.<d>"] = "ein"`. Er wirkt nur zusammen mit `schreib_zeile.<d> = "ein"`. Ohne Schreiben je Zeile folgen die Zeilen dem KV nicht. Standard ist AUS: fehlt der Wert oder steht etwas anderes, liest der Browser den Blob, byte-gleich wie heute.
- **Name:** `lies_zeile.<d>` mit demselben `<d>` wie `schreib_zeile.<d>` (Name der KERN-Domäne). Wer für eine Domäne das Schreiben je Zeile einschaltet, schaltet mit demselben Namen das Lesen ein. Server: `lies_zeile_an(d)`, Client: `liesZeile(d)` in `backendFlag.js`.
- **Form:** Die Lese-Tür `kv_zeilen_lesen(keys[])` baut den Wert aus `kv_zeilen` und `kv_zeilen_form` zusammen. Die Form hält fest, was die Zeilen nicht wissen: die Reihenfolge der Listen und die Teile ausserhalb der Spezifikation (bei fuelreq die zehn Write-Skew-Teile). Version und Uhr kommen aus dem KV. Darum laufen der CAS (KERN v2h), die Kopf-Prüfung und `frischGelesen` wie heute. Die Antwort geht durch `sGet` wie jede andere Lesung.
- **Sicherheit:** Die Tür prüft einen Abdruck aus Teil, Kennung und Inhalt aller Zeilen gegen die Form. Fehlt eine Zeile, ist eine zu viel oder weicht ein Inhalt ab, antwortet sie `blob` mit dem Grund `abweichung`, und der Browser liest den Blob. Ein still unvollständiger Wert kann so nicht entstehen (Falle vom 24.07).
- **Rechte:** Es ändert sich nichts. Für jeden Schlüssel gilt `app_state_lesbar`. Bei verweigert (Mitarbeiter, Part) liest der Browser seine Part wie heute. `kv_zeilen_form` hat keine Policy und ist für API-Rollen nicht lesbar.
- **Offline:** Unverändert. Der Spiegel liefert den Wert, und `frischGelesen` ist falsch.

| Modul | KERN-Domäne (Schalter) | Schlüssel | Stand |
|---|---|---|---|
| kraftstoff | `fuelreq` | `state:fuelreq` | Zeilen: `chats`, `verbrauchRegeln`; die übrigen zehn Teile kommen aus der Form (`r`, Write-Skew 20261031190300) |
| kraftstoff | `fuelwk` | `state:fuelwk` | ganz aus den Zeilen |
| kraftstoff | `tankbelegzuordnung` | `state:tankbelegzuordnung` | ganz aus den Zeilen |
| ln | `ln` | `state:ln` | ganz aus den Zeilen; der Mitarbeiter liest seine Part wie heute |
| chat | `chat` | `chat:konv:<id>` | Die Domäne meldet K1-BAU-ZEILE-A an (Wächter-Zeile). Bis dahin antwortet die Tür `nicht_angemeldet` und chat liest den Blob. Der Schalter ist schon jetzt gefahrlos setzbar. |

**Die alte Weiche `read_from[chat|kraftstoff|ln] = "tables"` ist veraltet.** Sie liest die alten relationalen Tabellen (nachrichten, konversationen, kraftstoff_anfragen, tankbelege, kraftstoff_transaktionen, leistungsnachweise). In Prod sind sie leer, und kein Spiegel schreibt sie. Wer sie umschaltet, bekommt leere Bildschirme. System-Health sperrt deshalb den Knopf „Tables“ für diese drei Bereiche und zeigt „veraltet — würde leer lesen“. Gelöscht ist nichts: `backendFuer` und `VERDRAHTETE_DOMAENEN` sind unverändert. Diese Weiche bitte auch nicht per SQL setzen.

## Reihenfolge je Domäne `<d>`: zuerst Staging, dann Prod

### 0. Voraussetzung: Schreiben je Zeile ist an, und die Parität ist 0

```sql
select public.kv_zeilen_paritaet('<d>');   -- abweichend = 0, fehlen_in_zeilen = 0, schalter = true
```

### 1. Lese-Schalter an und Form rückfüllen

```sql
update public.app_config set value = value || '{"lies_zeile.<d>": "ein"}'::jsonb where key = 'read_from';
select public.kv_zeilen_form_rueckfuellen('<d>');   -- {form: n, unlesbar: 0}
```

Bis die Form steht, antwortet die Tür `form` und der Browser liest den Blob. Leer wird dabei nichts. Ab dem Umlegen hält der Auslöser `trg_96_kv_zeilen_form` die Form bei jeder Schreibung nach.

### 2. Lese-Parität

```sql
select public.kv_zeilen_lese_paritaet('<d>');
-- gleich = schluessel, abweichend = 0, form_fehlt = 0, unlesbar = 0 ; bytes_kv / bytes_zeilen zum Vergleich
```

Bei `abweichend > 0` zuerst `kv_zeilen_rueckfuellen('<d>', true)` ausführen, danach Schritt 1. Für die betroffenen Schlüssel liest die Tür so lange den Blob.

### 3. Workflow-Probe je Modul (Staging, zwei Geräte, Netz-Tab offen)

Im Netz-Tab sollte statt `GET app_state?key=eq.<schlüssel>` bzw. `kv_tabellen_lesen` ein `POST rpc/kv_zeilen_lesen` erscheinen. Seine Antwort trägt `quelle: "zeilen"`.

- **Tanken erfassen (kraftstoff):** Mitarbeiter erfasst einen Tankbeleg, Leitstand ordnet ihn zu (`tankbelegzuordnung`), Wochenwerte erscheinen (`fuelwk`), Nachricht im Kraftstoff-Chat (`fuelreq.chats`). Auf Gerät B neu laden: alles da, keine Kollision. Gleichzeitig dieselbe Zuordnung auf A und B ändern: genau eine Kollision mit Meldung, nichts überschrieben.
- **LN-Kette (ln):** Kasten anlegen, Mitarbeiter-Gesten (Einreichen, „An den LN-Manager zurück“, Unterschrift), Prüfen, Freigabe. Der Mitarbeiter liest seine Part, also bleibt `kv_zeilen_lesen` bei ihm `verweigert`. Das ist richtig so. Manager-Seite: `quelle: "zeilen"`. Nach jeder Geste neu laden: Stand gleich, kein „Lokal erfasst, nicht bestätigt“ bei Netz.
- **Chat senden (chat):** erst nach der Anmeldung durch ZEILE-A. Nachricht senden, auf Gerät B lesen, Reihenfolge prüfen. Vorher gilt `lies_zeile.chat = ein`: die Antwort trägt `grund: "nicht_angemeldet"`, und der Chat verhält sich wie heute.

### 4. Zählprüfung (nach 15 min und nach 24 h)

```sql
select public.kv_zeilen_lese_paritaet('<d>');
select public.kv_zeilen_paritaet('<d>');
```

### Rollback: Schalter aus (sofort, kein Deploy)

```sql
update public.app_config set value = value - 'lies_zeile.<d>' where key = 'read_from';
```

Die Browser lesen innerhalb von 5 Minuten wieder den Blob. `kv_zeilen_form` darf liegen bleiben, sie schadet nicht.

## Schritt 2: generisch und „Blob aus“ (Stand dieses Zweigs)

- **Generisch:** Der Lese-Weg gilt schon jetzt für jede KERN-Domäne, die der Client angemeldet hat (`ZEILEN_DOMAENEN`) und die am Server in `kv_zeilen_domaenen` steht. Der Schalter `lies_zeile.<d>` genügt dafür, ohne weiteren Code. Ausnahmen: Domänen mit eigener Tür (`tuer` nicht null, z. B. akten) prüft dieser Zweig nicht. Dort vor dem Einschalten die Lese-Parität fahren.
- **Blob aus (`<d>:blob=aus`):** gebaut auf Zweig `feat/r3638-zeile-c` (Migration `20261101570100`, Bank `src/__tests__/zeile-c/blob-aus-pglite.test.js`). Der Zweig setzt auf ZEILE-A (KERN v2i) auf.

### Blob aus je Domäne: zuerst Staging, eine Domäne nach der anderen

Reihenfolge: `schreib_zeile` → Parität → `lies_zeile` → Beobachtung → `blob=aus`.

```sql
-- 1.–4. wie oben (schreib_zeile, Parität 0, lies_zeile + Form, Lese-Parität 0, Workflow-Probe, 24 h beobachten)
-- 5. Schalter und Wache :
update public.app_config set value = value || '{"<d>:blob": "aus"}'::jsonb where key = 'read_from';
select public.kv_blob_aus_setzen('<d>');   -- {ok:true} oder {ok:false, grund: schalter | hindernis | paritaet}
```

- **Wirkung:** Erst die Marke (`kv_blob_aus`) macht „Blob aus“ wirksam, der Schalter in der Karte allein nicht. Die Tür baut den Stand aus Zeilen + Form, und der CAS je Zeile läuft gegen die Zeilen. `app_state.value` bleibt **eingefroren** als Sicherung. Version und Uhr laufen weiter, also funktionieren CAS, Echtzeit und Kopf-Prüfung. Eine Schreibung des ganzen Werts an der Tür vorbei zieht ihre Zeilen nach, der Blob bleibt trotzdem eingefroren.
- **Lücke:** Fehlt eine Zeile, liefert die Tür `quelle: "fehler"`. Der Browser meldet einen Lesefehler (`ZEILE_FEHLT`) und zeigt den letzten bekannten Stand, nicht frisch. Eine Schreibung endet dann mit 55000, und nichts wird geschrieben. Den eingefrorenen Blob liest der Browser nie.
- **Solange die Marke steht,** sind `schreib_zeile_an` und `lies_zeile_an` am Server wahr. Den Kartenwert `<d>:blob = "aus"` stehen lassen, sonst fällt der Browser bei einem Tür-Ausfall auf den Blob zurück.
- **Alter Client / Schreibung an der Tür vorbei (R72 B1):** Ein ganzer Wert wirkt nur als **Delta gegen den eingefrorenen Blob**, also gegen das, was dieser Schreiber gelesen hat. Unveränderte Einträge bleiben, auch wenn die Zeile neuer ist. Wurde ein Eintrag seit dem Einfrieren geändert, gibt es eine sichtbare Kollision (40001), und nichts wird geschrieben. Einträge, die der eingefrorene Blob nie kannte, werden von einem ganzen Wert nie gelöscht: Löschen geht über die Tür. Trotzdem gilt: die Marke erst setzen, wenn alle Browser den ZEILE-C-Client haben (Deploy vorher).
- **Reparatur (R72 B2):** Meldet `kv_zeilen_lesen` für einen Schlüssel `fehler`, weil die Form fehlt oder nicht mehr passt, baut `select public.kv_blob_aus_reparieren('<d>');` die Form aus den vorhandenen Zeilen und der Ordnung bzw. dem Rest der letzten Form oder des eingefrorenen Blobs neu. Gelöscht wird nichts. Ein unveränderter Text mit neuer Version blockiert nicht mehr.
- **Wache, zusätzlich:** `read_from["kvs:<d>"]` darf nicht `dual` oder `tables` sein, sonst läse der W4-Weg den eingefrorenen Spiegel.
- **Zurück (kein Deploy):** `select public.kv_blob_aus_zurueck('<d>');` repariert zuerst, dann stellt es alle Blobs aus den Zeilen her. Geht nach der Reparatur noch eine Lücke nicht auf, geht nichts zurück, und die Marke bleibt. Danach `update public.app_config set value = value - '<d>:blob' where key = 'read_from';`.

| Domäne | Blob aus | Grund |
|---|---|---|
| `fuelwk` | **ja** (Bank grün) | Es gibt keinen Server-Leser ausser dem Spiegel `kraftstoff_wochen`. Der Spiegel bleibt als Sicherung eingefroren. |
| `fuelreq` | nein (Wache: Hindernis) | Die Write-Skew-Teile gibt es nur im Blob (20261031190300). Die MA-Part wird serverseitig in den Blob gemischt. Die Doppelbeleg-Sperre (20261027120000) liest den Blob. |
| `tankbelegzuordnung` | nein (Wache: Hindernis) | Die W4-Schreibwachen vergleichen OLD/NEW.value je Eintrag (20261027035900, 20261027050000). Ein eingefrorenes OLD schriebe fremde Änderungen dem Schreiber zu. |
| `ln` | nein (Wache: Hindernis) | Der Mitarbeiter liest eine Projektion aus dem Blob (r32, r35). Die Listen-Wache (ext19) vergleicht alt und neu im Blob. |
| `chat` | nein (Wache: Hindernis) | `chat_faden_bilanz` (ext32) liest `chat:konv:*` serverseitig. Dazu kommt die MA-Projektion (c1b), und der Client liest Fäden per Präfix aus `app_state`. |
| übrige KERN-Domänen | prüft die Wache | Gesperrt sind: eigene Tür, Teilsicht (`app_state_hat_eigen`) und CAS je Eintrag (`kv_eintrag_spec`). Benannte Server-Leser trägt `kv_blob_aus_hindernis` ein. Ohne Hindernis und mit Parität 0 lässt sich die Domäne umlegen. |

## Messung (PGlite, Bank „Messung“, 40 Lesungen je Domäne)

Die Zahlen stehen im RENDU (#20). Inhaltlich ist der Zeilen-Wert gleich dem Blob. Byte-gleich ist er nur dort, wo die Schlüsselreihenfolge in den Einträgen schon der jsonb-Reihenfolge entspricht: jsonb sortiert die Schlüssel. Die Leser merken davon nichts, denn der Browser parst den Wert, und der CAS je Eintrag vergleicht jsonb.
