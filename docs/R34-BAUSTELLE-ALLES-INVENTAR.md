# R3.4 · „Baustelle löschen = alles löschen“ — Inventar (RENDU 1, nur gelesen)

Inhaber-Order (27.10): « en retirant une Baustelle tout ce qui concerne la Baustelle doit être
également supprimé. Je dis bien tout (dans l'application). » Koordinator-Wache: Daten eines
abgeschlossenen Lohnmonats werden nicht still geändert. Nichts gebaut; Stand integration/r34 +
fix/r34-ohne-geste.

## Wie die Kaskade heute arbeitet

- Client `src/lib/baustelleCascade.js#baustelleSidecarsLoeschen`: fester Satz KV-Schlüssel
  (`LESE_KEYS`), im Lot zurückgeschrieben; Namensabgleich `hatBaustellenFeld` nur auf
  `baustelle`, `bauvorhaben`, `baustellen[]` — nicht `anr`/`pnr`, nicht anders benannte Felder.
- Server `baustelle_tabellen_loeschen` (k6b 20260912390000): ① FK auf `baustellen.id`,
  ② Name in text-Spalten `%baustelle%|%bauvorhaben%`, ③ Slug, ④ Kastenschlüssel `tag|bi` per
  LIKE in `*_key`-Spalten. Nie: Tabellen außerhalb `betrieb`/`gemischt`, jsonb/text[]/varchar,
  `*_id`-Spalten, `anr`/`pnr`. Name exakt (`= btrim`), Client normalisiert (`norm`).
- Aufrufer: App.jsx Geste (Monatssperre `planMonatsStopp` nur für geladene Wochen; kein
  `drole` → `darfKaskade(null)` lässt durch); SaatPanel ohne Monatssperre.

## Tabelle: Ort → heute abgedeckt?

| Ort | Bezug | Abgedeckt | Lohnmonat |
|---|---|---|---|
| `plan:week:*` geladene Wochen | Titel | ja | ja (Sperre) |
| `plan:week:*` außerhalb des Fensters | Titel | **nein** (KV bleibt veraltet; Read-Repair aus seit 0a86b8d7, also keine Wiederkehr mehr) | **ja, ungeschützt** |
| `baustellen`, `plan_bloecke`, `schichten`, `schicht_zeilen`, `plan_wochen` | id/FK | ja (①), aber Schichten **aller Monate**; FK NO ACTION aus `kraftstoff_anfragen.schicht_id`, `lohn_klaerungsfaelle.schicht_id` → RPC scheitert (23503), Zweig bleibt offen; `block_index` rückt nicht nach | **ja** |
| `state:dokumente` / `ausgangsdokumente` (LN, Checkliste, `tag\|bi`) | Index | **nein** – Dokumente des Kastens weder archiviert noch umgehängt, landen am Nachbarn | ja (LN) |
| `state:ln`, `rechnungzuordnung`, `baustellenfotos` (Postfach), `dateien_status`, `elkontrolle` | `tag\|bi` | ja (umnummeriert, archiviert) | ja |
| LN-/Rechnungstabellen (`leistungsnachweise`, `ln_*`, `rechnung_*`) | id/Name/Schlüssel | teilweise – hart gelöscht (gegen Archiv-Grundsatz S77); ④ LIKE trifft `tag\|1` auch in `tag\|10…19` | ja |
| `einsatz_kontrollen` u. a. Spiegel mit Pipe-Schlüssel | Schlüssel | **Risiko**: Lot nummeriert/spiegelt vor der RPC, ④ löscht dann vermutlich die Zeilen des Nachbarn | – |
| `state:material` / `material_*` | Name/id | KV ja (Draußen bleibt markiert); Tabellen löschen alles → Widerspruch | nein |
| Kraftstoff `fuelreq`, `tankbelegzuordnung` | Name/`tag\|bi` | ja | teilweise |
| `state:fuelwk` | ? | nein (ungeprüft) | ? |
| `state:unterkunft` / `unterkuenfte` | Name/id | KV ja; Tabelle `referenz` ausgelassen, Textspalte bleibt | nein |
| `unterkunft_zuordnungen` | Name | ja | nein |
| `unterkunft_entscheidungen`, `unterkunft_kandidaten` | Name | **nein** im KV, Tabelle gelöscht → Widerspruch | nein |
| Fahrgemeinschaft (4 KV + Tabellen) | Name/Slug | ja | nein |
| Papierkörbe (`fahrgemeinschaft_papierkorb`, `baustellenfotos_papierkorb`) | Name/Schlüssel | nein | nein |
| MA-Bestätigungen `conf2`, `conf`, `wa`, `erinner`, `warueck` | b<bi>/Woche | ja (nur geladene Wochen) | ja |
| `durchfuehrung`, `ist`, `anwesen`, `psaq` / `ist_zeiten`, `durchfuehrung_befunde` | b<bi>/Name | ja; außerhalb des Fensters nicht umnummeriert | **ja** |
| `state:zeitbefunde` / `zeitbefunde` | Index | **nein** | **ja** |
| `state:lohn` (Korrekturen) | Name | ja, **ohne Monatsprüfung** | **ja** |
| `state:lohnklaerung` / `lohn_klaerungsfaelle` | Name/Index | nein | **ja** |
| `state:lohnkosten` / `lohnkosten_kv_perioden`, `lohnkosten_ablage` | Name als Schlüssel | nein (Monatsaggregat) | **ja** |
| `monatsabschluss`, `lohnabschluss`, `bueroabschluss`, `lohn_*` | – | keine Baustellenfelder; `source_key`-Spalten geraten in ④ | ja |
| Glocke `notifv2`, `notifstatus` | Text/Index | ja (Volltext erst ab 4 Zeichen) | – |
| Tabelle `notifications` | – | teilweise (nur IDs der KV-Kopie) | – |
| `stat-alarm:*` | Titel | teilweise | – |
| Chat `chatindex`, `chat:konv:*` | b<bi> | ja | – |
| `state:projekte` / `projekt_baustellen` | Name | ja | nein |
| `projekt_anummern`, `projekte.pnr`, `state:nachtraege` | anr/pnr | nein | nein |
| Statistik `statistik`, `verwaltung`, `finanzen` / Kosten-Tabellen | Name/id | ja | teilweise |
| `statistik_entscheidungen`, `statistik_befunde` | Name | nein im KV; Tabelle gelöscht | nein |
| `app:stammdaten.baustellenAdr` | Name | ja | nein |
| `geo:*` / `geo_cache` | Adresse | nein (Cache) | nein |
| `steuerfaelle`, `distanzmatrix` | Name | ja | nein |
| Bewertungen `notation` u. a. | Name | ja | nein |
| `hinweise` | `wi_bi`/Name | ja | – |
| `state:akten` / `akten` (Checkliste/Kontrolle/Akte) | Name | teilweise – KV nicht gelesen, Tabelle gelöscht → Akte weg, KV bleibt | nein |
| `state:nichtkonformitaeten` | Titel | nein | nein |
| `ln_postfach`, `lnanfragen`, `sakrakanal` | Schlüssel/anr/Name | nein im KV; Tabellen gelöscht → Widerspruch | nein |
| `auditmappen`, `dossiers`, `ketten` | Name/Index | nein | nein |
| `plan:praesenz:*` | Kasten | nein (flüchtig) | nein |
| `dateien_archiv` / `dokument_archiv` | Name/Schlüssel | **Risiko**: ②④ treffen das Archiv selbst | nein |
| Dateien `file:<id>`, `fileindex` | fileId | teilweise (`dateiId`/`dateien[]` unbekannt → Waisen) | – |
| `eigen_*`-Projektionen | – | folgen dem KV | – |

## Lücken nach Wichtigkeit

1. Lohnmonat-Schutz fehlt außerhalb der geladenen Wochen, in der RPC (Schichten/LN aller
   Monate), bei `state:lohn`/`ist`/`durchfuehrung`; SaatPanel prüft gar nicht.
2. `state:dokumente`/`ausgangsdokumente`: LN/Checkliste des Kastens landen am Nachbarn.
3. RPC ④ (LIKE `%tag|bi%`) + Reihenfolge Lot→RPC: trifft Nachbar-Kästen und `source_key`.
4. FK NO ACTION (`kraftstoff_anfragen`, `lohn_klaerungsfaelle` → `schichten`): RPC scheitert.
5. Wochen außerhalb des Fensters: weder KV-Wochen noch Nebendaten umnummeriert.
6. KV ↔ Tabelle widersprechen sich (Material, LN hart gelöscht, akten, unterkunft_entscheidungen,
   ln_anfragen, sakra_kanal, statistik_entscheidungen).
7. `zeitbefunde`, `lohnklaerung`: Bezüge bleiben (Lohn).
8. Gar nicht: `ln_postfach`, `lnanfragen`, `sakrakanal`, `nichtkonformitaeten`, `auditmappen`,
   `dossiers`, `ketten`, `statistik_befunde`, Papierkörbe, `fuelwk`.
9. `notifications`: nur KV-IDs; Namen < 4 Zeichen nie.
10. `anr`/`pnr` nirgends; Name exakt (Server) vs. `norm` (Client).
11. Klein: Datei-Waisen, `unterkuenfte.baustelle`, Geo-/Präsenz-Cache.

## Vorschlag Bau (zur Freigabe)

- E1 Löschplan über ALLE Wochen (listWeeks + readWeek), Umnummerierung aller `tag|bi`-Nebendaten
  für alle betroffenen Wochen, Schreiben über `planungRepository.writeWeek` (Tabellen + KV).
- E2 Vorschau-Zählung je Domäne im Bestätigungsdialog (App.jsx zeilenneutral, SaatPanel),
  inkl. „gesperrt: abgeschlossener Lohnmonat (Monat …)“; gesperrte Teile werden nicht gelöscht.
- E3 Server: neue RPC `baustelle_alles_loeschen_vorschau` (Lese-RPC, STABLE) und Korrektur von ④
  (exakter Schlüsselvergleich statt LIKE, nach neuer Nummerierung) + FK-Reihenfolge — Migrationen
  im Bereich 20261029165000–169999. Lohnmonat-Wache serverseitig über `monatsabschluss`.
- E4 Lücken 2, 6, 7, 8, 10 schließen (KV-Schlüssel + Tabellen), Archiv statt hart löschen bei LN.
- E5 Bank: Baustelle mit Eintrag in jeder Domäne → löschen → 0 Bezüge, auch nach Neuladen und
  Lesen aller Wochen; Lohnmonat geschlossen → Teil bleibt, Dialog nennt ihn.

## Bau (freigegeben 27.10) — Stand

### P1 · Nachbar bleibt unberührt
- ④ exakt: `20261029165100_r34_kaskade_kastenschluessel_exakt.sql`. `woche|bi` zählt nur noch als ganzes Segment (weder vorn noch hinten eine Ziffer), Unterschlüssel und eingebettete Schlüssel bleiben erfasst; sonst wortgleich k6b. Bank: `src/__tests__/r34-kaskade-kastenschluessel-exakt-pglite.test.js`. Ohne die Migration ist sie rot (gegengeprüft), mit ihr bleiben die Nachbarn `|10`, `|12|3`, `|2`, `|0` byte-identisch, ebenso der plan_bloecke-Block des Nachbarn.
- Reihenfolge: die Branche `tabellen` (`baustelle_tabellen_loeschen`) läuft jetzt VOR dem Lot (`baustelleCascade.js`, Kasten R3.4).
- Alle Wochen: `baustellenLoeschplanAlle` liest bei einer Löschung per Name die Wochen außerhalb des Fensters (`wochenLesen`, ohne Merge-Basis). Die Kaskade schreibt diese Wochen nach einem erfolgreichen Lot selbst (`planungRepository.writeWeek`, also Tabellen + KV). Eine unlesbare Woche ergibt `plan.stopp`, das gemeldet wird, bevor gefragt oder geschrieben wird. Die Monatssperre und die MA-Glocke lesen `plan.quellWochen`. App.jsx bleibt zeilenneutral.
- `state:dokumente`: Die Fiche des gelöschten Kastens wird bei einem Stand `archiviert` (Schlüssel `entfallen:<woche|bi>`, `baustelleEntfallen.key`); ein Entwurf geht mit. Die Fiche eines nachrückenden Kastens folgt ihm. Die R3.3-Sperre (Fiche mit Stand hinter dem Kasten → Abbruch) bleibt; seit P1 könnte sie aufgehoben werden, das entscheidet der Inhaber.
- Bank: `src/lib/__tests__/r34-kaskade-alle-wochen-nachbar-identisch.test.js` ①–⑥. Darin der Nachbar-Block und die LN (unter neuer Nummer) byte-identisch, in und außerhalb des Fensters; RPC vor Lot; Stopp ohne Schreibung.
- Nebenbei behoben (Regression aus 0a86b8d7, Kaskaden-Sperre): Eine Geste, die mitten in der Kaskade wirft, gibt ihre Sperre jetzt frei (`finally`), und eine neue Geste setzt den Seitenschlaf zurück. Gefunden hat das `agenten-phase2-kaskade-s33-rand2` (4 rote Tests, auf der Basis grün).

### P2 · Lohnmonat-Wache am Server
- `20261029165200_r34_kaskade_lohnmonat_serverseitig.sql` legt die Lese-RPC `baustelle_lohnmonate_gesperrt(name)` an (STABLE, SECURITY INVOKER). Sie liefert die Monate, die die Baustelle berührt (Schicht-Daten und Tage ihrer Planwochen) und die abgeschlossen sind; Quelle ist `state:monatsabschluss` oder `monatsabschluesse` (Kanal baustelle). `baustelle_tabellen_loeschen` verweigert dann mit 23514, bevor überhaupt gelöscht wird; der Trockenlauf gibt `gesperrt` zurück. Das gilt für alle Aufrufer und alle Monate.
- Client: `kaskadeLohnmonateGesperrt` läuft in `baustelleSidecarsLoeschen` vor der Absicht, also auch auf dem SaatPanel- und dem Diagnose-Weg. `baustellenLoeschplanAlle` setzt `plan.stopp`, und die Meldung nennt die Monate vor der Frage (App: Toast vor dem Dialog, wie die bisherige Monatssperre). Die RPC ist als Lese-RPC in `leseAufrufe.js` benannt.
- Bank: `src/__tests__/r34-kaskade-lohnmonat-serverseitig-pglite.test.js` ①–⑤ und `r34-kaskade-alle-wochen-nachbar-identisch` ⑦ (SaatPanel-Weg ohne Schirmprüfung: Abbruch vor jeder Schreibung).

### P3 · NO ACTION, eine Transaktion
- PGlite (alle Migrationen) gemessen: genau zwei FKs ohne Löschregel halten Zeilen, die ① löscht. Beide zeigen auf `schichten`: `kraftstoff_anfragen.schicht_id` und `lohn_klaerungsfaelle.schicht_id`.
- `20261029165300_r34_kaskade_no_action_abhaengige.sql`: Vor jeder Tabelle aus ① sucht die Funktion im Katalog die NO-ACTION/RESTRICT-Halter und löscht deren Zeilen zuerst. Das Ergebnis steht als `abhaengig:<tabelle>.<spalte>` in `details` (auch im Trockenlauf). Hält eine Nicht-Betriebstabelle eine solche Zeile, verweigert die Funktion benannt (23503). Die Funktion ist eine Transaktion; jede Verweigerung macht alles rückgängig.
- Bank: `src/__tests__/r34-kaskade-no-action-abhaengige-pglite.test.js` ①–④. Ohne die Migration ist ① rot (23503), mit ihr grün. ② prüft: Bei einer Verweigerung bleiben Schicht, Kraftstoff, Klärungsfall, plan_bloecke und Baustelle vollständig erhalten.

### P4 · Volle Abdeckung, Vorschau im Dialog
- Server `20261029165400_r34_kaskade_vorschau_name_glocke.sql`:
  - (10) Name ohne Groß/Klein: Suche und ② vergleichen `lower()`. Akzente bleiben exakt, weil es kein unaccent gibt.
  - `dokument_archiv` und die append-only-Journale (`trg_00_unveraenderlich`, z. B. `material_journal`) fallen aus ①②④ heraus. Deren DELETE ließ die ganze Funktion scheitern; die P5-Bank hat das gefunden.
  - (9) Glocken der Tabelle, die die Baustelle per Feld nennen (`ziel.baustelle`, `daten.baustelle`, `ziel {art:baustelle,id}`), werden **zurückgezogen**, nicht gelöscht.
  - Neue Lese-RPC `baustelle_loeschen_vorschau(name)` (STABLE, INVOKER): der Trockenlauf; eine Verweigerung kommt als Daten zurück.
- Client:
  - `baustellenLoeschplanAlle` liest die Vorschau. Der Dialog zeigt dann „Server: N Einträge in M Tabellen (…)“ (`plan.zaehlung`, App.jsx zeilenneutral). Abgeschlossene Monate und Server-Verweigerungen (gleichnamige Baustellen) erscheinen als `plan.stopp` vor der Frage.
  - (6)(7)(8) `TIEF_SPEICHER` liest in der Tiefe: Name, `ziel {art:baustelle}`, Position `{weekTag|tag, bi|block}`, Pipe-Schlüssel in `key/baustelleKey/kastenKey` und `sid` der gelöschten Schichten. Erfasst sind statistik_befunde, statistik_entscheidungen, unterkunft_entscheidungen (+kandidaten), fahrgemeinschaft_papierkorb, baustellenfotos_papierkorb, lnanfragen, sakrakanal, nichtkonformitaeten, dossiers, ketten, ln_postfach (erwartungen, ausnahmen; kwAbschluesse bleiben) und zeitbefunde. Positionen des nachrückenden Kastens werden umnummeriert.
  - Die Register `state:akten` und `state:auditmappen` löschen nicht (Nummern werden nie neu vergeben), ihre Einträge werden mit `baustelleEntfallen` **markiert**.
  - Die Sonde `app_state_probe` deckt die neuen Speicher mit ab (alles oder nichts, R3.2).
- Bewusst nicht angefasst (keine strukturierte Baustellen-Referenz, laut Inventar des Explore-Laufs): `state:lohnklaerung` (nur Freitext „Baustelle · Datum“, Lohn) und `state:fuelwk` (Wochen-Aggregat). Ebenfalls offen: anr/pnr (`projekt_anummern`, `state:nachtraege`) — eine Auftragsnummer kann noch an einem anderen Kasten hängen, deshalb braucht das eine Entscheidung.

### P5 · Bänke „jede Domäne → 0“
- Client `src/lib/__tests__/r34-kaskade-jede-domaene-null.test.js`: 17 Speicher mit Ziel- und Nachbar-Eintrag. Danach steht das Ziel nirgends mehr, außer in den benannten Archiven (Dokument archiviert, Akte und Auditmappe markiert) und im Löschjournal; jeder Nachbar ist da und nachgerückt. Ein zweiter Lauf ändert nichts mehr. Gegenprobe: ohne die TIEF-Zeile sind 12 Speicher rot.
- Server `src/__tests__/r34-kaskade-jede-tabelle-null-pglite.test.js`: Die Bank sät aus dem Katalog in 62 Tabellen-Spalten je eine Ziel- und eine Nachbar-Zeile. Ergebnis: Ziel 0 (außer Archiv und Journale), Nachbar byte-identisch. Spalten, die ein CHECK ablehnt, werden genannt (14) statt verschwiegen. Ohne 165400 ist die Bank rot (`material_journal`).
