# Business-Audit 2026-10-30 · Bereich 10 · Kraftstoff

**Agent:** K3-AUDIT-10 · **Basis:** `ext/train-r363` @ `ad11ace5f` (Prod) · **Auftrag:** #20 6517617715
**Vorgehen:** nur lesend. Code gelesen (Modul `src/modules/kraftstoff`, Einbindung in `src/legacy/App.jsx`, Lese-Spezifikation in `supabase/migrations`). Modul-Bänke laufen grün (99 Dateien, 981 Tests). Boot lokal gegen die Boot-Bank gemessen (erfundene Daten, kein Netz nach außen, kein Prod- und kein Staging-Zugriff).

## Kurzfassung

Der Kraftstoff-Ablauf ist vollständig: Anfrage → Freigabe oder Ablehnung → Auszahlung → Tankbeleg mit OCR → Prüfung → Differenz, Rückforderung oder Lohnabzug. Dazu kommen Rückwege mit Pflicht-Grund, die Monatssperre, Doppelbeleg-Sperre, Papierkorb, Mahnungen nach 3, 7 und 14 Tagen und die Zuordnung zur Baustelle. Gefunden wurden keine Knöpfe ohne Wirkung, keine reinen Demo-Funktionen und keine fremdsprachigen Texte. Der Kraftstoff-Manager öffnet seinen Leitstand schnell (Desktop ≈ 0,3 s, 390 px ≈ 0,75 s). Den Alltag bremsen drei Dinge:

1. **Der MA kann online nicht absenden, wenn die öffentliche Adresssuche (Nominatim, dann Photon) nicht antwortet.** Er liest dann „Adresse nicht gefunden“. Offline umgeht dieselbe Anfrage die Prüfung.
2. **Teamleiter und QM sehen den Leitstand mit Salden von 0,00 €.** Der Server streicht ihnen die Euro-Beträge der anderen. Das Schirm zeigt dafür keinen Hinweis, sondern falsche Nullen.
3. **Die versionierte Lesetür scheitert bei jedem Boot der Rolle Kraftstoff (400 auf `state:fuelreq`).** Das kostet einen Umweg über das KV und die Egress-Ersparnis durch „unverändert“.

Dazu kommen Lücken im Datenfluss: `state:fuelreq` ist ein einziger Blob, der ohne Archiv wächst. Jede Entscheidung schreibt ihn ganz neu. Jede Dispo-Rolle liest ihn beim Boot, ob sie den Kraftstoff-Schirm sieht oder nicht.

## Urteil

**Mit Einschränkungen.** Der Kraftstoff-Manager (Rolle `kraftstoff`, Master, Chefin) erledigt seine Arbeit vollständig und schnell. Der Mitarbeiter kann seine Anfrage ausfallen sehen, sobald der externe Geocoder drosselt. Die Rollen Teamleiter und QM lesen irreführende Salden.

## Geschwindigkeit

Gemessen lokal mit `scripts/r355/boot-zeit.mjs` (der Kern von `scripts/k4/boot-messung.mjs`): `--rollen kraftstoff,mitarbeiter --geraete desktop,390 --laeufe 3 --ansichten kraftstoff --kraftstoff-saat 12`, RTT 150 ms, 1,5 MB/s, 390 px mit 4× CPU-Drossel. „Kalt“ ist ein frischer Browser-Kontext ohne Cache, so wie die Bank jeden Lauf startet. „Warm“ ist der Wechsel in den Schirm nach dem Boot. Werte in ms, Median aus 3 Läufen (min–max).

| Rolle | Gerät | Boot bis bedienbar (kalt) | Login → bedienbar | Leitstand öffnen (warm) | Liste da | „Annehmen“-Feld | Supabase-Aufrufe / kB gz | Fehler |
|---|---|---|---|---|---|---|---|---|
| kraftstoff | Desktop | **4127** (3930–4245) | 1553 | 293 (263–345) | 507 (453–529) | 15 | 22 / 76 | 400 `kv_tabellen_lesen_versioniert[state:fuelreq]` |
| kraftstoff | 390 px | **4038** (4005–4140) | 2492 | 728 (704–831) | 775 (754–885) | 68 | 21 / 76 | dieselbe 400 |
| mitarbeiter | Desktop | **3885** (3874–3942) | 2539 | – | – | – | 37 / 54 | – |
| mitarbeiter | 390 px | **5209** (5040–5310) ⚠ über 5 s | 3610 | *Schätzung* ≈ 0,6–1,0 s | – | – | 37 / 54 | – |
| MA: Anfrage absenden | 390 px | – | – | *Schätzung* ≥ 2,2 s, mit Umweg ≥ 3,3 s, plus Antwortzeit des Geocoders | – | – | 2–3 externe Geocoder-Aufrufe | – |

Hinweise zur Tabelle:
- Der MA-Weg in den Kraftstoff-Schirm (Anträge → ⛽ Kraftstoff) steht in keiner Seitenleiste, die Bank misst ihn deshalb nicht („fehlt“). Die Schätzung setzt sich zusammen aus dem faul geladenen Chunk `KraftstoffBereich` und genau einer Eigenlesung von `state:fuelreq` (`uebersicht`).
- Die Absende-Zeit leitet sich aus dem Code ab: `geoPause` erzwingt 1,1 s Abstand je Geocoder-Aufruf (`src/lib/geo.js:50`), und Start, Ziel und jeder Umweg werden geprüft (`KraftstoffAnfrage.jsx:483`). Nicht gemessen, da außerhalb von localhost.
- Der Boot über 5 s bei MA/390 gehört zum MA-Start (Bereich 1) und wird hier nur festgehalten.

## Befunde

### hoch

**H1 · Absenden hängt online an der öffentlichen Adresssuche, ohne Ausweg**
- Datei:Zeile: `src/modules/kraftstoff/components/KraftstoffAnfrage.jsx:483–497`, `src/lib/geo.js:195–240, 396–410`
- Beleg: Ist der Browser online, wird jede Adresse über nominatim.openstreetmap.org (Fallback photon.komoot.io) geprüft. Liefert der Dienst wegen Drosselung oder Ausfall nichts (`grund` gesetzt), gilt die Adresse als „unbekannt“, und das Absenden wird blockiert mit „Adresse nicht gefunden oder unvollständig … bitte eine exakte, echte deutsche Adresse angeben“. Offline dagegen geht dieselbe Anfrage ohne Prüfung durch („Berechnung folgt“).
- Folge: Ein MA, der um 5 Uhr mit korrekter Adresse tanken will, kommt nicht weiter und bekommt eine falsche Begründung. Zugleich ist die Prüfung umgehbar: Flugmodus an, absenden.
- Vorschlag: Bei `grund ≠ null` (Dienst nicht erreichbar) wie offline weitermachen, mit „Adresse konnte gerade nicht geprüft werden — Berechnung folgt“. Blockieren nur dann, wenn der Dienst geantwortet hat, dass die Adresse unbekannt ist. Mittelfristig einen eigenen Geocoding-Endpunkt mit Cache nutzen statt öffentlicher Dienste.
- Aufwand: S (0,5 Tag) für die Ausweichregel, M für den eigenen Endpunkt.

### mittel

**M1 · Teamleiter und QM sehen Salden von 0,00 € statt „nicht sichtbar“**
- Datei:Zeile: `supabase/migrations/20261027040770_app_state_lesen_antraege_kraftstoff_ma.sql:347–353`, `src/modules/kraftstoff/logic.js:909–928`, `src/modules/kraftstoff/components/LeitstandBelege.jsx:417`
- Beleg: `ansichtenVon` gibt `fuel` an master, chefin, teamleiter, kraftstoff, lohn und qm. Die Eigen-Spezifikation streicht aber ohne `kraftstoff.bearbeiten|lohn.betraege_lesen` die Pfade `bewegungen.*fremd.betrag`, `lohnabzuege`, `rueckzahlungen` und `konten`. `saldenListe` rechnet dann mit fehlenden Beträgen und zeigt 0,00 € je Person, ohne Hinweis.
- Vorschlag: Fehlt der Betrag, „—“ und „Beträge nur für Kraftstoff/Lohn“ zeigen, oder den Reiter „Belege & Konten“ für diese Rollen ausblenden. Danach mit der Rechte-Bank (Bereich 20) gegenprüfen.
- Aufwand: S.

**M2 · Die versionierte Lesetür scheitert bei jedem Boot der Rolle Kraftstoff**
- Datei:Zeile: `src/data/kvTabellenLesen.js:156–172`, `supabase/migrations/20261029160300_r34_kv_tabellen_lesen_versioniert.sql`
- Beleg: In allen 6 Läufen der Rolle `kraftstoff` antwortet `rpc/kv_tabellen_lesen_versioniert[state:fuelreq]` mit 400. Der Client fällt still auf das KV zurück. Bei MA tritt das nicht auf.
- Folge: ein zusätzlicher Round-Trip je Lesung, und die „unverändert“-Antwort, die Egress spart, fällt für den größten Kraftstoff-Leser weg.
- Vorschlag: Fehlercode aus dem Bank-Log ziehen (vermutlich die ganze Zeile mit dem Recht `kraftstoff.bearbeiten` gegen den Teil-Pfad der Lesematrix). Danach den Fall in die Lese-Bank aufnehmen. Auf Staging nachmessen, ob Prod ebenfalls betroffen ist.
- Aufwand: S–M.

**M3 · `state:fuelreq` ist ein Blob ohne Archiv, und jede Entscheidung schreibt ihn ganz**
- Datei:Zeile: `src/modules/kraftstoff/repository.js:100–112` (Listen), `:1256` (`annehmen` → `sSet(FUELREQ_KEY, {...S, …})`), analog über 30 weitere `sSet`-Stellen
- Beleg: Anfragen, Transaktionen, Belege, Bewegungen, Chats, Lohnabzüge, Rückzahlungen und Belegverluste liegen in einem einzigen Schlüssel. Es gibt kein Archiv und keine Ausdünnung (`grep archiv` findet nur OCR-Hinweise). Jede Freigabe, Prüfung oder Chat-Nachricht lädt den ganzen Wert hoch. Die serielle Warteschlange und die Versionsprüfung verhindern Verlust, aber mit wachsender Größe steigen Kollisionen und Egress.
- Vorschlag: einen Jahres- oder Quartals-Schnitt wie `archivAbruf` bei den Wochen. Abgeschlossene Fälle (Beleg geprüft, Saldo 0, Monat geschlossen) in `state:fuelreq:<jahr>` verschieben. Langfristig das Backend `tables` scharf schalten (die RPCs gibt es bereits).
- Aufwand: M (Schnitt), L (Tabellen).

**M4 · Die Warnung „TANKBELEG FEHLT“ beim MA führt nirgendwohin**
- Datei:Zeile: `src/legacy/App.jsx:19510–19528` (`MaGrosseWarnung`)
- Beleg: Die rote Warnung sagt „Beleg fotografieren und in der Tank-Anfrage einreichen“, hat aber weder Knopf noch Link. Der MA muss selbst über Anträge → ⛽ Kraftstoff → Meine Anfragen gehen und die Karte suchen. Die Glocke kann dagegen über `oeffne.bereich` direkt öffnen (`App.jsx:21489`).
- Vorschlag: einen Knopf „Beleg jetzt hochladen“ ergänzen, der denselben Weg nimmt wie die Glocke (`bereich: "kraftstoff"`, Karte aufgeklappt).
- Aufwand: S.

**M5 · Der Mahnungs-Wächter läuft in jedem Dispo-Client, auch ohne Kraftstoff-Recht**
- Datei:Zeile: `src/legacy/App.jsx:5564`, `src/modules/kraftstoff/components/KraftstoffWaechter.jsx` (`aktiv` steht immer auf true)
- Beleg: Jede Dispo-Rolle liest beim Boot den ganzen Leitstand, rechnet die Mahnungen nach 3, 7 und 14 Tagen und ruft `raeumeAuf` mit ihrer Soll-Liste auf. Rollen mit Teil-Lesung (nur die eigenen Einträge) haben eine kürzere Soll-Liste. Ob sie damit fremde Mahnungen zurückziehen können, hängt davon ab, was `meldungenVomTyp` ihnen liefert. Im Code ist das nicht abschließend zu klären: **zu prüfen auf Staging**.
- Vorschlag: `aktiv={rechtOderStandard("kraftstoff.bearbeiten", …)}`, so wie `kfBadge` (`App.jsx:4355`). Besser noch: die Mahnung serverseitig per Cron erzeugen.
- Aufwand: S (Schalter), M (Cron).

### klein

**K1 · Jede Dispo-Rolle liest den Kraftstoff-Leitstand beim Boot**
- Datei:Zeile: `src/legacy/App.jsx:4438` (Dispo-Menü), `:7439` (PlanEdit), `:4355` (Bilanz)
- Beleg: `useQuery(["kraftstoff","leitstand"])` hat kein `enabled`. Auch Rollen ohne `fuel` (fuhrpark, material, lnb, verwaltung, projektmanager) lesen `state:fuelreq`. Die Kopf-Prüfung (`VERSIONS_GEPRUEFT`, `src/lib/storage.js:424`) dämpft das, für die Rolle Kraftstoff greift sie wegen M2 aber nicht.
- Vorschlag: `enabled` an die Ansicht `fuel` oder an einen Menüzähler koppeln, der ihn braucht.
- Aufwand: S.

**K2 · Beim Öffnen des Leitstands laufen sechs Nebenlesungen, unabhängig vom Reiter**
- Datei:Zeile: `src/modules/kraftstoff/components/KraftstoffLeitstand.jsx:40–57`
- Beleg: Drei Unterkunft-Queries (Liste, Entscheidungen, Regeln), `state:durchfuehrung` vollständig, `verbrauchRegeln` (wieder `state:fuelreq`) und `fahrzeuge` starten sofort. Nur die Reiter Anfragen und Rückzahlungen brauchen sie.
- Vorschlag: `enabled: seg === "anfragen"` bzw. `"rueck"`.
- Aufwand: S.

**K3 · „sobald freigeschaltet“ sagt dem MA nicht, ob es freigeschaltet ist**
- Datei:Zeile: `src/modules/kraftstoff/components/MeineAnfragen.jsx:413`, `src/modules/kraftstoff/repository.js:540–546` (`uebersicht` gibt `konten` nicht zurück)
- Beleg: Der MA mit negativem Saldo liest „wird mit der nächsten Freigabe verrechnet, sobald freigeschaltet“. Ob die Aufrechnung für ihn aktiv ist, erfährt er nicht, obwohl `konten[maId]` zu seinem eigenen Teil gehört.
- Vorschlag: `konto` in `uebersicht` mitgeben und den Text entsprechend wählen: „wird mit der nächsten Freigabe verrechnet“ oder „bitte mit dem Kraftstoff-Manager klären / Lohnabzug möglich“.
- Aufwand: XS.

**K4 · Aufrechnung frisst die ganze Freigabe, und trotzdem kommen Beleg-Mahnungen**
- Datei:Zeile: `src/modules/kraftstoff/repository.js:1245–1254`
- Beleg: Wenn `aufrechnung == betrag`, ist `auszahlung = 0`. Trotzdem wird ein Beleg mit `status: "fehlt"` und Mahnstufe 1 angelegt. Fachlich richtig (getankt wurde, verrechnet gegen die Schuld), aber der MA liest „Gesendet: 0,00 €“ zusammen mit „Bitte Tankbeleg einreichen“ und Mahnungen, ohne Erklärung, warum.
- Vorschlag: In diesem Fall den Text der Glocke ergänzen: „vollständig mit offener Differenz verrechnet — Beleg trotzdem nötig“.
- Aufwand: XS.

## Was geprüft und in Ordnung ist

- **Fehlende Schirme:** Jede Repository-Tür hat ein Schirm. Dazu gehören Revision und Rückwege (`RevisionKnopf`), Papierkorb, Doppelbeleg-Freigabe, Lohnabzug (vorgeschlagen im Leitstand, entschieden in `lohn/components/LohnabzuegeTab.jsx`), Belegverlust, Aufrechnung freischalten, Einstellungen (Verbrauch, Weg-Toleranz) und Bericht. Vom MA-Schirm führt „‹ Zurück zu den Anträgen“ zurück. Im Nur-Lesen-Modus sind die Knöpfe gesperrt und tragen einen Titel.
- **Geschäftslogik:** Pflicht-Notiz bei der Freigabe. Ein fehlender Betrag führt nicht zu einer Freigabe von 0 €. Monatssperre auf allen entscheidenden Türen. TÜV-Sperre an der Anfrage. Doppelbeleg nur mit Grund. Idempotenz über `clientRequestId`. Die Differenz rechnet gegen `betragAusgezahlt` (`belegBasis`). Bei Abweichung erhält der MA den Grund.
- **Datenschutz beim Lesen:** Der MA bekommt vom Server nur seinen eigenen Teil (`app_state_eigen_spec`, `20261027040100`). Die Filterung im Client ist nicht die einzige Sperre.
- **Offline:** Der Entwurf bleibt in localStorage, die Anfrage geht über die Ausstand-Warteschlange mit der gelesenen Version. Bei einer Kollision wird abgewiesen statt überschrieben (S50).
- **Texte:** Alle sichtbaren Texte laufen durch `tt()` und sind Deutsch. Englisch oder Französisch kommt im sichtbaren Text nicht vor (Französisch steht nur in Code-Kommentaren).

## Zählung

blockierend 0 · hoch 1 · mittel 5 · klein 4
