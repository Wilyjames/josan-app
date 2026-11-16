# Umzug D6 (U6): Bestätigung, Zeit, Durchführung. Jede Domäne schreibt ihre Zeile.

Branch `feat/umzug-u6-zeiten`. KERN von K1-UMZUG-U1: zuerst `066f9191b` per Cherry-pick, seit Auflage A1 KERN v2c (`c52db4b7b`), auf diesem Stand KERN v2d/v2e/B1 (`faa4c2e47`) per Merge. Die KERN-Migrationen liegen auf `20261031161100`–`161700`; die alte `20261031160000` ist entfernt.
Migration `20261031510000_umzug_d6_zeilen_ziele.sql`.
Client: `src/lib/umzug/d6Ziele.js` und `src/lib/umzug/d6Anmelden.js`. `src/main.jsx:145` lädt die Anmeldung.
Bank: `src/__tests__/umzug-u6/d6-zeilen-pglite.test.js` (193 Fälle, davon 22 als `it.fails` in `KERN_ROT`, siehe „Offen“ ④; jeder Fall beginnt als frisches Gerät mit neuen Modulen), `d6-ma-eigen-pglite.test.js` (6) und `d6-schreibstellen.test.js` (6).

## Domänen

Jeder Schalter steht standardmäßig auf **AUS**. Er wird mit `app_config.read_from["schreib_zeile.<domäne>"] = "ein"` eingeschaltet.

| Schlüssel | Domäne (Schalter) | Tür | Entitätstabelle (Spiegel trg_95) | Zeile beim KERN | Prod 7 T zus/abbr |
|---|---|---|---|---|---|
| state:conf2 | bestaetigungen | kv_zeilen_setzen | bestaetigung_kv_eintraege (+ wochen_/schicht_bestaetigungen über uebernahme_bestaetigungen) | je `<woche>_<name>` | 5/1 |
| state:conf | bestaetigungen_v1 | kv_zeilen_setzen | bestaetigung_kv_eintraege | je `<woche>_<name>` | 0 |
| state:ist | ist | kv_zeilen_setzen | ist_zeiten | je Einsatz | 19 |
| state:anwesen | anwesen | kv_zeilen_setzen | durchfuehrung_kv_eintraege | je Einsatz | 1 |
| state:zeitbefunde | zeitbefunde | kv_zeilen_setzen. Entfernen nur angekündigt (`p_entfernen`, KERN v2 ⑦), siehe ① | zeitbefunde | je Befund | 7 |
| state:verf | verf | kv_zeilen_setzen | ma_verfuegbarkeit | je Person (gröber als die Tabelle mit Person und Tag) | 0 |
| state:elkontrolle | elkontrolle | kv_zeilen_setzen | einsatz_kontrollen | je `tag\|bi\|d` | 1 |
| state:durchfuehrung | durchfuehrung | kv_zeilen_setzen | durchfuehrung_kv_eintraege | je `<woche>_<name>` | 0 |
| state:warueck | warueck | kv_zeilen_setzen | bestaetigung_kv_rueckmeldungen (nicht whatsapp_rueckmeldungen, daher läutet keine Glocke) | je Rückmeldung (`id`) | 0 |
| state:erinner | erinner | kv_zeilen_setzen | bestaetigung_erinnerungen (nicht erinnerungen) | je `<woche>_<name>` (gröber als die Tabelle) | 0 |
| state:wa | wa | kv_zeilen_setzen | wochenplan_versand | je `<woche>_<name>` | 0 |
| state:psaq | psaq | kv_zeilen_setzen | psa_quittungen | je Einsatz | 0 |
| state:hinweise | hinweise | kv_zeilen_setzen | baustellen_kv_hinweise | je `wi_bi` | 0 |
| state:msgs | msgs | kv_zeilen_setzen | chat_kv_nachrichten | je Nachricht (`id`) | 3 |
| plan:index | plan_index | **plan_index_setzen** (eigene Tür: eine Liste von Texten passt in keine Form des KERNS) | **plan_kv_index** (neu, Spiegel `plan_index`, standardmäßig AUS) | je Wochen-Tag | 0 |

### Schreibstellen

Alle Schreibstellen gehen über `sSet`. Der KERN-Haken steht in `src/lib/storage.js` im `sSet`, vor dem Blob, und im Nachsenden.

- `src/modules/bestaetigung/repository.js`: Zeilen 198, 254, 427, 516, 517, 569, 650, 716, 744, 745, 792, 798, 848, 945, 1034, 1053, 1055.
- `src/modules/bestaetigung/namenUmhaengen.js:32`
- `src/modules/zeitbefund/repository.js`: Zeilen 220, 248, 274, 293. Die Datei `seriellesRepository` steht in Zeile 1336.
- `src/modules/zeitbefund/namenUmhaengen.js:58`
- `src/modules/durchfuehrung/kontrolle.js:187`
- `src/modules/durchfuehrung/repository.js`: Zeilen 315 und 587.
- `src/legacy/App.jsx`: Zeilen 1509, 1952, 1963, 1964, 1965 (msgs über `planSenden.js:216`), 2060, 2061, 2082, 2093, 2169, 3050, 9488.
- `src/lib/bugs947/frischerWert.js:20`
- `src/data/repositories/planung.js:199`, aufgerufen von `src/lib/laufendeWoche.js:91`.
- `src/modules/kraftstoff/repository.js:2902`
- Querschreiber, ebenfalls über `sSet`:
  - `src/lib/baustelleCascade.js`: Zeilen 1117, 1357, 1362, 1427 und 2521;
  - `src/lib/backup.js`: Restore und Reset, Zeilen 1023 und 1103;
  - `src/modules/demo/global.js:855`. `demo:` geht nie durch die Tür.

  Wie der KERN es verlangt, ist hier nichts umgebaut. Die Bank prüft in Fall (e), dass bei EIN kein Blob geschrieben wird.
- `src/lib/kvEigen.js` ist **kein** reiner Lesepfad. Ein Mitarbeiter (oder ein Profil ohne Vollrecht) liest seine Part über `app_state_eigen_lesen` und **schreibt** sie über `app_state_eigen_schreiben`. Betroffen sind die D6-Schlüssel `state:msgs`, `state:anwesen`, `state:psaq` und `state:zeitbefunde` (EIGEN_SCHLUESSEL). Ein Schlüssel, den dieses Konto „en part“ gelesen hat (`window.storage.alsTeilGelesen(key)`), geht **nie** durch die Tür. Er bleibt bei AUS und bei EIN auf dem Eigen-Weg (`d6Anmelden.js`, Review R14). Bank: `d6-ma-eigen-pglite`, MA-Konto unter RLS, AUS und EIN, 0 Fehler.
- `src/lib/duplikationSchreiben.js` schreibt beim Duplizieren eines Kastens `state:durchfuehrung`, `state:hinweise` und `state:elkontrolle` (aufgerufen von `App.jsx` dupB). Seit R9 läuft das ganz in `positionsUmbau`, also über den heutigen Weg.
- `src/lib/dokument/loeschGeste.js` schreibt keinen D6-Schlüssel.

Die Grep-Bank `d6-schreibstellen` prüft zwei Dinge:
- Nur `src/supabase.js` schreibt direkt in `app_state`.
- Kein Modul ruft `window.storage.set` mit einem D6-Schlüssel an `sSet` vorbei.

## Write-Skew: Regeln über mehrere Einträge (Pflicht-Nachtrag Review U5)

Beim Schreiben je Zeile kollidieren nur noch Schreibungen auf **dieselbe** Zeile. Für jede Regel, die mehr als einen Eintrag betrifft, ist hier die Lösung festgelegt. Die Bank steht in `d6-zeilen-pglite`, Abschnitt „Write-Skew“. Zwei Geräte versuchen dort gleichzeitig, die Regel zu verletzen. Gerät B schreibt dabei ebenfalls durch die Tür.

| # | Domäne | Regel (Code) | Lösung | Bank |
|---|---|---|---|---|
| R1 | conf2 | „Woche bestätigen“ setzt alle Schichten und `gedeckt` einer Person; eine Schicht-Antwort derselben Person läuft gleichzeitig (`bestaetigung/repository.js:198/254`) | Die Regel betrifft nur einen Eintrag (`<woche>_<name>`). Die Zeile ist die Einheit, `alt` hält sie. | R1: eine Kollision dieser Zeile, B steht |
| R2 | warueck | Derselbe Rückruf wird nicht zweimal erfasst: gleiche `id` oder gleiche `clientRequestId` ergibt den vorhandenen Eintrag (`repository.js:632/646`). Das ist eine Eindeutigkeit über ein Nicht-id-Feld. | **(a)** Eine Geste, die einen Eintrag gebiert, nimmt den heutigen Weg mit CAS des ganzen Schlüssels (`d6Anmelden.js` `D6_BLOB_GESTEN`). Statuswechsel an einem vorhandenen Eintrag gehen je Zeile. | R2: nie zwei Einträge, benannte Kollision. Gegenprobe ohne die Regel: rot. |
| R2b | warueck | Statusübergang offen → validiert / verworfen / zurückgenommen (`repository.js:736/767/840`) | Die Regel betrifft nur einen Eintrag, `alt` hält sie. | R2b |
| R3 | erinner | „Schon erinnert“ (Fenster `REJEU_FENSTER_MS`), Stufe = Länge der Liste (`repository.js:708`) | Die Regel betrifft nur einen Eintrag (`<woche>_<name>`, gröber angemeldet). | R3: kein doppelter Zähler |
| R4 | zeitbefunde | Ein Befund je Schicht und Person | Die Eindeutigkeit ist die id (`s:<sid>\|p:<person>`). Eine Geburt mit `alt: null` kollidiert. Das Umhängen von Namen ist eine einzige Änderung über mehrere Zeilen und wird ganz oder gar nicht geschrieben. | R4 |
| R5 | wa | „Schon gesendet“ je Woche und Person (`planSenden.js` `nurNeue`) | Die Regel betrifft nur einen Eintrag. | R5 |
| R6 | durchfuehrung | Die Massengeste „Alle als durchgeführt“ darf ein „nicht durchgeführt“ nicht überschreiben (`durchfuehrung/repository.js:560ff`) | Jede Schicht liegt im Eintrag ihrer Person. Die Massengeste ist **eine** Änderung über mehrere Zeilen mit `alt` je Zeile, also ganz oder gar nicht. | R6: Kollision, nichts geschrieben, B steht |
| R7 | plan:index | Die Reihenfolge ist chronologisch (`ladeplan.js indexMitWoche`), jeder Tag kommt nur einmal vor | **(c)** Server: `plan_index_setzen` fügt chronologisch ein (`umzug_d6_tag_ende`) und ist idempotent. Entfernen verlangt, dass der Tag noch da ist. | R7 und R7b. Gegenprobe ohne die Regel (Anhängen am Ende): rot. |
| R8 | ist, anwesen, psaq, hinweise, elkontrolle | Der Schlüssel trägt den **Index des Kastens** (`<woche>_<bi>_<tag>_<person>`, `<wi>_<bi>`, `<tag>\|<bi>\|<d>`). Beim Löschen einer Baustelle verschiebt die Kaskade die Schlüssel (`baustelleCascade.js` `remapEinsatzMap`, `remapHinweise`, `remapMap`; Zeilen 1357, 1362, 1521). Ein Gerät mit altem Plan meint danach mit demselben Schlüssel einen anderen Kasten oder keinen. Das CAS je Zeile sieht das in drei Fällen nicht: (1) **Geburt** (`alt: null`) an einem Index, der nach der Verschiebung leer ist; (2) **Änderung oder Entfernen**, wenn der hineingeschobene Eintrag inhaltsgleich ist (ABA, z. B. derselbe Hinweistext an zwei Kästen); (3) **die Kaskade selbst** je Zeile: eine gleichzeitige Geburt am alten Index fehlt in ihrer Basis und wird nicht mitverschoben. | **(a)**, Muster R2 (`d6Ziele.js` `positionsGeste`, `d6Anmelden.js` `D6_BLOB_GESTEN`): Geburten, ABA-Änderungen (der alte Inhalt steht in der Basis an mehr als einem Index) und jede Schreibung der Kaskade (`positionsUmbau` um `lotSchreiben`, `baustelleCascade.js:1982`) nehmen den heutigen Weg mit CAS des ganzen Schlüssels. Die Tür hebt die Version des Schlüssels bei jeder Zeile, also sieht dieses CAS jede Verschiebung. Jede andere Änderung und jedes Entfernen bleibt je Zeile: ein verschobener, nicht inhaltsgleicher Eintrag kollidiert dort schon über `alt` (R8d). Folge: Neuanlagen dieser Domänen (bei `ist` die erste Erfassung einer Zelle) kollidieren weiter auf dem Schlüssel wie heute; der Gewinn des Umzugs liegt hier bei Korrekturen. | R8 (je Domäne, EIN und AUS): Kaskade gegen Geburt am alten Index, benannte Kollision, kein Eintrag am alten Index. R8b: umgekehrt, Kaskade nach fremder Geburt, Kollision. R8c: ABA, Kollision. R8d: Änderung je Zeile kollidiert über `alt`. Mutationsprobe: ohne Umleitung 15 rot (R8 EIN, R8b, R8c), ohne Kaskaden-Zähler 5 rot (R8b), ohne ABA-Regel 5 rot (R8c). |
| R9 | conf2, durchfuehrung | Der Kasten-Index steht im **Wert** (`schichten["b<bi>:t<d>[:p<pi>]"]`, `gedeckt.schluessel`, `schichtKey`). Drei Gesten nummerieren um: **Duplizieren** eines Kastens (`bestaetigung/repository.js:517/518` `bloeckeVerschieben`; `lib/duplikationSchreiben.js:27`, aufgerufen von `App.jsx:8605`), **Löschen einer Zeile** (`bestaetigung/repository.js:570` `zeileEntfernt`; `App.jsx:9488` `delPersonenZeile`) und die **Kaskade** (`baustelleCascade.js:1982`). Ein Gerät mit altem Plan, das einen Index neu in einen Eintrag setzt, den die Umnummerierung nicht berührt hat, kommt sonst über `alt` durch und landet still beim falschen Kasten oder der falschen Zeile. | **(a)**, Muster R8 (`d6Ziele.js` `schichtIndexGeburt`): Eine Schreibung, die in einem Eintrag einen Index setzt, den die Basis dieses Eintrags noch nicht trägt, nimmt den heutigen Weg. Alle fünf Umnummerier-Stellen laufen in `positionsUmbau`, also ebenfalls über den heutigen Weg. **Enger gefasst:** Ändern oder Entfernen an einem Index, den der Eintrag schon trägt, bleibt je Zeile. Jede Umnummerierung, die diesen Index verschiebt, ändert genau diesen Eintrag, also kollidiert das `alt` (R9c). | R9 (je Domäne × dup/zeile/kaskade, EIN und AUS): benannte Kollision, kein Index des alten Plans. R9b: umgekehrt, über die echten Umnummerierer, nie durch die Tür. R9c: Änderung je Zeile kollidiert über `alt`. R9d: Grep, alle Stellen in `positionsUmbau`. Mutationsprobe: ohne Umleitung 12 rot, ohne die Regel „neuer Index“ 6 rot, ohne die Hüllen in Repository/Duplikation rot über R9d. |
| — | ist, anwesen | Ist-Summen und Stunden | Es gibt keine Regel beim Schreiben. Summen werden beim Lesen gebildet. Jede Zelle ist ein eigener Eintrag. Die Positionsregel steht in R8. | (a)/(b) je Domäne |
| — | verf, msgs | Keine Regel über mehrere Einträge gefunden (`.some`/`.find`/Summen geprüft). msgs-Geburten tragen eine eindeutige `uid()`. | — | (a)/(b) je Domäne |
| — | elkontrolle, psaq, hinweise | Außer R8 keine Regel über mehrere Einträge gefunden. | — | (a)/(b) je Domäne |
| — | conf (v1), conf2 ↔ warueck | `conf[k]` folgt „alle Schichten grün“ aus conf2. „Validieren“ schreibt conf2 und warueck. | Diese Regeln gehen über **zwei Schlüssel**. Das CAS des Schlüssels hat sie auch heute nicht geschützt, der Umzug verschlechtert hier nichts. Sie bleiben offen und gehören zum KERN (`pruefen` / mehrere Schlüssel). | — |

## Vorschau (nur lesen, service_role / SQL-Editor)

```sql
select public.umzug_d6_vorschau();          -- je Schlüssel: Spiegel an?, Schalter, Parität Spiegel, Parität kv_zeilen
select public.kv_zeilen_paritaet('ist');    -- je Domäne (KERN)
select public.kv_zeilen_rueckfuellen('ist', false);   -- Vorschau Rückfüllen (zählt nur)
select public.kvs_plan_index_paritaet();    -- plan:index (erst nach Spiegel an)
```

Bedingung zum Einschalten:
- Für conf2 und durchfuehrung: der Stand enthält R9 (`schichtIndexGeburt`, Auflage A6).
- Für ist, anwesen, psaq, hinweise und elkontrolle: der Stand enthält R8 (`positionsGeste` in `src/lib/umzug/d6Ziele.js`, Auflage A5).
- Der Spiegel der Domäne ist an.
- Die Spiegel-Parität zeigt `fehlt` = 0 und `fehler_24h` = 0.

Für plan:index wird zuerst der Spiegel eingeschaltet:

```sql
update app_config set value = value || '{"plan_index":"an"}' where key = 'kv_spiegel';
select kv_spiegel_angleichen('plan_index', true);
```

## Sicherung

```sql
select key, version, value from public.app_state where key in
 ('state:conf2','state:conf','state:ist','state:anwesen','state:zeitbefunde','state:verf','state:elkontrolle',
  'state:durchfuehrung','state:warueck','state:erinner','state:wa','state:psaq','state:hinweise','state:msgs','plan:index');
```

Das Ergebnis wird als JSON exportiert und neben das Deploy-Protokoll gelegt.

## Schalter an (je Domäne, eine nach der anderen; zuerst Staging, dann Prod)

Für die gewählte Domäne werden diese Schritte nacheinander ausgeführt. Das Beispiel ist `ist`, die Domäne mit den meisten Kollisionen.

1. Rückfüllen:
   ```sql
   select public.kv_zeilen_rueckfuellen('<domäne>', true);
   ```
2. Schalter an:
   ```sql
   update public.app_config set value = value || '{"schreib_zeile.<domäne>":"ein"}' where key = 'read_from';
   ```
   Der Client liest den Schalter innerhalb von 5 Minuten. Der Server liest ihn sofort.

## Zählprüfung (nach 1 h und nach 24 h)

```sql
select public.kv_zeilen_paritaet('<domäne>');   -- abweichend = 0, fehlen_in_zeilen = 0
select public.umzug_d6_vorschau() -> '<schlüssel>';   -- Spiegel fehlt = 0
```

Zusätzlich die Kollisions-Zähler der Domäne in der Deploy-Messung prüfen. Sie sollten sinken.

## Rollback

```sql
update public.app_config set value = value - 'schreib_zeile.<domäne>' where key = 'read_from';
```

- Die KV-Kopie ist durchgehend gültig, weil die Tür sie in derselben Transaktion schreibt.
- Alte Leser und der heutige Weg arbeiten sofort weiter.
- `kv_zeilen` bleibt liegen und schadet nicht.
- Vollständiger Rückbau der Migration: siehe den ROLLBACK-Kopf der Migration.

## Offen

Durch KERN v2c (Merge `c52db4b7b`, Auflage A1) erledigt, die Bänke sind grün:

- **① Entfernen bei `state:zeitbefunde`.** Die Tür kündigt an (`p_entfernen`). `d6Anmelden.js` schickt nur noch ein **nicht angekündigtes** Entfernen auf den heutigen Weg, wo der Server es wie heute verweigert. Bank (f) und (e) sind grün.
- **② Fehlende Tür-RPC.** `tuerFehlt` ergibt `ZEILE_BLOB`. Bank (g) ist für alle 14 Domänen grün.
- **③ Schlange.** Die D6-Tür bietet `nachsenden` je Zeile gegen die Basis von vor der Unterbrechung. Gesten des heutigen Wegs (R2, R8, R9, Listen-Wache) bleiben auch beim Nachsenden Blob. Bank (h) ist für alle 14 Domänen grün.

Weiter offen:

- **④ Domänen mit einfachen Werten (KERN v2c ⑤ / v2d, Frage an U1).**
  - Die Erzeugungsbasis erkennt eine Basis nur an Objekten, die `sGet` zurückgab. `state:conf`, `state:wa`, `state:hinweise` (Texte, Zeitstempel) und `plan:index` (Liste von Texten) tragen nach einer Geste kein erkennbares Objekt.
  - Folge: Diese vier schreiben bei EIN immer über den heutigen Weg (CAS des ganzen Schlüssels). Nichts geht verloren, aber die Tür läuft nie.
  - Bank: (a), (b), (e), (f), (h) dieser vier sowie R7 und R7b stehen als `it.fails` in `KERN_ROT` (22 Fälle).
  - Ein ganz neuer Wert ohne erkennbare Herkunft (Reset auf leer) nimmt in jeder Domäne den heutigen Weg. Bank (e2). Querschreiber, die aus dem Gelesenen bauen (Kaskade), gehen durch die Tür. Bank (e).
- **R8, Restfall.** Die ABA-Regel prüft die Basis des Geräts. Wird ein Inhalt erst **nach** dem Lesen an einem zweiten Index gleich (dritte gleichzeitige Geste plus Kaskade), bleibt ein ABA möglich. Schließen lässt es sich mit dem CAS auf die Zeilen-Version (`version` in `kv_zeilen_setzen`), sobald der Client sie mitführt (KERN), oder mit `pruefen`.
- verf und erinner sind beim KERN gröber angemeldet (objekt), weil der KERN `objekt2` und `objektliste` nicht kennt. Zwei Geräte an derselben Person bekommen eine benannte Kollision dieser Zeile.
