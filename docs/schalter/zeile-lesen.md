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
| übrige KERN-Domänen | nein, bis geprüft | Seit ZEILE-D (`20261101570200`) lässt die Wache nur **geprüfte und freigegebene** Domänen durch, alle anderen bekommen „nicht geprueft“. Weiter gesperrt: eigene Tür, Teilsicht (`app_state_hat_eigen`), CAS je Eintrag (`kv_eintrag_spec`), W4-Lesung `kvs:<d>` auf dual/tables. |

### ZEILE-D: Prüfung der 35 ZEILE-A-Domänen (+ azkeinstellungen)

Geprüft wurde je Domäne mit `git grep` über `supabase/migrations` nach dem Schlüssel (`state:<d>`, `'<d>'`, Präfix `chat:konv:`), und zwar in der **letzten Fassung** jeder Funktion, in den Wachen-Tabellen (`app_state_teilrecht`, `app_state_listen_wache`, `app_state_feldprojektion`, `app_state_ma_schreibregel`, `app_state_eigen_spec`, `app_state_c15_schalter`) und in den Spiegeln (`kvs_*`, `kv_lese_quellen`). Rechte nach Schlüssel (`app_state_lesbar`, Schreib-/Lesematrix) lesen den Wert nicht und sperren nicht. Echtzeit (ext04) sendet `{}` ohne Inhalt. Die Wache liest die vier Wachen-Tabellen außerdem **live**: Eine neue Zeile dort sperrt auch eine freigegebene Domäne.

**Freigegeben (25; Wache lässt durch, wenn Schalter und Parität stimmen):**

| Domäne | Was am Server sonst den Schlüssel nennt | Warum kein Hindernis |
|---|---|---|
| auditmappen, statistik_befunde, statistik_entscheidungen, projekte, nachtraege, ln_postfach, dokumentkatalog, baustelle_delete_audit, anschlaege, woerterbuch, unterkunft_regeln, unterkunft_entscheidung_regeln, fahrgemeinschaft_regeln, lohnkonditionen, azkkorrektur, finanzen | Rechte nach Schlüssel (bugs947, Schreib-/Lesematrix, `app_state_lesbar`, c15 e20), W4-Spiegel (`kvs_*`), Lese-Quellen (ext_f2) | kein Leser des Werts. Der Spiegel bleibt eingefroren; die Wache verlangt `kvs:<d>` = kv (R72 N2). |
| sakrakanal | `uebernahme_sakrakanal_kv` (einmalige Reprise), Echtzeit-Topic `sakra_kanal` (ext04, ohne Inhalt) | Die Reprise ist gelaufen und wird nach Blob aus nicht mehr gefahren. |
| baustellenfotos_papierkorb, planungsfaelle | `uebernahme_*` (einmalige Reprisen), W4-Spiegel | wie oben |
| bareme, lohnkonfig, lohnexporte, sentinelle | `kvs_*_paritaet`, `kvl_zeilen`, `reprise_lohn_buero_*` (einmalig), Spiegel `bareme`/`lohn_konfig`/`lohn_exporte`/`sentinelle_konstate` | nur Spiegel und Reprise. Spiegel eingefroren, `kvs:<d>` muss kv sein. |
| fuelwk (ZEILE-C), azkeinstellungen (neu, s. u.) | Spiegel `kraftstoff_wochen` bzw. `lohn_kv_eintraege` | wie oben |

**Gesperrt (Wache: Hindernis mit Grund):**

| Domäne | Grund |
|---|---|
| chat | `chatindex_folgen` (r33), `app_state_ma_konv_beteiligt` (r35), `chat_faden_bilanz` (ext32) lesen `chat:konv:*`; MA-Schreibregel `chat:konv:*`; Präfix-Lesung des Clients |
| antraege | Listen-Wache, Feldprojektion, MA-Schreibregel, Eigen-Projektion, `c15_e21_garde`, `mitarbeiter_umbenennen`, `app_state_ma_datei` |
| sonstige_antraege | Listen-Wache, `app_state_vorschuss_garde`, `app_state_ma_tausch_garde`, `mitarbeiter_umbenennen` |
| dokumentregister | Listen-Wache, MA-Schreibregel, `app_state_ma_register_zeiger` |
| lnanfragen | Listen-Wache (ext19) |
| buero | Eigen-Projektion (`app_state_eigen_spec`) |
| lnklaerung, nichtkonformitaeten, statistik | W4-Teilrecht-Wache (`app_state_teilrecht`, 20261027050000) vergleicht OLD/NEW.value je Eintrag |
| lohnklaerung | `lohnklaerung_nur_die_antwort` vergleicht OLD/NEW.value |
| admin_reset_audit | `c15_e18_garde` (nur anhängen) vergleicht OLD.value als Präfix |
| notifstatus | MA-Schreibregel (20261027035900) vergleicht OLD/NEW.value im Namensraum `ma:<id>` |
| fuelreq, tankbelegzuordnung, ln | siehe oben (ZEILE-C) und Umbau-Plan unten |

### state:azkeinstellungen (ZEILE-D)

Wie `state:azkkorrektur`: W4-Spiegel `kvs_azkeinstellungen` in `lohn_kv_eintraege` (Schalter `kv_spiegel.azkeinstellungen`, Standard AUS), Parität `kvs_azkeinstellungen_paritaet()`, Lese-Quelle `kv_lese_quellen`, KERN-Anmeldung `kv_zeilen_domaenen` (Schalter `schreib_zeile.azkeinstellungen`, Standard AUS), Client: `kvLeseQuellen.js`, `kvSpiegelKv4.js`, `zeileA.js` (Wächter je Ziel). Reihenfolge auf Staging: Spiegel an → `select public.kvs_azkeinstellungen_paritaet();` (abweichend 0) → `schreib_zeile` → `kv_zeilen_rueckfuellen('azkeinstellungen', true)` → `kv_zeilen_paritaet` 0 → wie oben weiter. Rechte unverändert (20261031099860).

### Umbau-Plan, damit Blob aus für fuelreq, tankbelegzuordnung, ln und chat geht (nur Plan)

Gemeinsames Muster: Jede Server-Regel, die heute `OLD.value`/`NEW.value` des Blobs vergleicht oder den Blob liest, zieht auf die Zeilen um, und zwar als BEFORE-Auslöser auf `kv_zeilen` (je Zeile `old.daten`/`new.daten`, dieselbe Regelsprache wie `app_state_ma_pruefen`) oder als Lesung über `kv_zeilen`. Je Domäne kommt ein eigener Schalter (Standard AUS). Das Hindernis fällt erst, wenn die Regel auf den Zeilen läuft **und** eine Bank mit zwei Geräten (alter Weg = neuer Weg, vorher rot) grün ist. Reihenfolge nach Aufwand:

1. **tankbelegzuordnung** (klein): Die W4-Schreibwachen 20261027035900 (MA nur eigene Einträge) und 20261027050000 (Teilrecht) laufen je Zeile auf `kv_zeilen` (alt = Zeile vor der Tür, nicht der eingefrorene Blob). Die Teilrecht-Zeile bleibt, ausgewertet wird sie auf der Zeile.
2. **ln** (mittel): (a) Die MA-Lesung (Feldprojektion r32 `20261028020300`, r35 nur eigene Zeilen) wird zur Lesung `kv_zeilen_lesen` mit Teilsicht: Filter je Zeile auf den Mitarbeiter, Feldprojektion je Zeile. Heute ergibt sie für den MA `verweigert`. (b) Die Listen-Wache (ext19) läuft je Zeile: keine stille Entfernung, eine stabile id. (c) Die MA-Schreibregel `state:ln` und die MA-Gesten (Einreichen, Zurück, Unterschrift) prüfen je Zeile.
3. **chat** (mittel): (a) `chatindex_folgen` wird ein Auslöser auf `kv_zeilen` (erster Eintrag eines Fadens → Index-Zeile in `state:chatindex`, nur anhängen). (b) `app_state_ma_konv_beteiligt` liest die Teilnehmer aus Zeilen bzw. Form. (c) `chat_faden_bilanz` zählt aus `kv_zeilen` (Anzahl, ungelesen, letzte Zeile je Schlüsselgruppe), das ist auch billiger. (d) Die MA-Schreibregel `chat:konv:*` prüft je Zeile. (e) Client: Die Präfix-Lesung `chat:konv:*` aus `app_state` wird zu `kv_zeilen_lesen` über die Schlüssel aus `state:chatindex`. Echtzeit bleibt (Inhalt `{}`).
4. **fuelreq** (groß, Geld): (a) Die zehn Write-Skew-Teile (`anfragen`, `transaktionen`, `belege`, `bewegungen`, `konten`, `lohnabzuege`, `rueckzahlungen`, `belegverluste`, `doppelFreigaben`, `doppelVersuche`, heute ganzer Wert, 20261031190300) kommen auf Zeilen, mit **Wächter-Zeilen je Invariante** wie in ZEILE-A: Saldo/Schuld je Mitarbeiter, ein „vorgeschlagen“ je Mitarbeiter, eine offene Rückzahlung je Anfrage, Storno je refId, clientRequestId je Anfrage. (b) Die Doppelbeleg-Sperre (20261027120000) wird ein Auslöser auf den `belege`-Zeilen gegen alle übrigen `belege`-Zeilen (Index auf Datei-Abdruck und Station+Kassennummer); der Abdruck wird weiter am Server berechnet. (c) Der MA-Teil, der heute serverseitig in den Blob gemischt wird, schreibt über die Tür mit Zeilen-Regel, und der MA liest per Teilsicht aus den Zeilen. Bank: Write-Skew rot→grün je Invariante, Doppelbeleg über die Tür und über einen alten Client.

Erst danach trägt `kv_blob_aus_hindernis` die vier Domänen aus der Sperrliste aus, jede einzeln und mit eigener Migration.

## Messung (PGlite, Bank „Messung“, 40 Lesungen je Domäne)

Die Zahlen stehen im RENDU (#20). Inhaltlich ist der Zeilen-Wert gleich dem Blob. Byte-gleich ist er nur dort, wo die Schlüsselreihenfolge in den Einträgen schon der jsonb-Reihenfolge entspricht: jsonb sortiert die Schlüssel. Die Leser merken davon nichts, denn der Browser parst den Wert, und der CAS je Eintrag vergleicht jsonb.
