# 33 · Egress je Schirm (Ziel < 250 GB/Monat · Stand 343 GB · Grace bis 26.11.)

- **Bereich:** Supabase-Egress je Schirm und Rolle: Boot, Fokus, Takte, Echtzeit-Echo, große KV-Zeilen.
- **Betroffene Rollen:** alle 16. Den größten Teil tragen die Büro-Rollen mit Dokumenten-Lesern: master, chefin, lnb, teamleiter, qm (Menü-Köpfe), dazu LNB und Einsatzleitung (LN-Management, Postfach).
- **Basis:** `ad11ace5f` (Prod, `ext/train-r363`). D2-Messung von `feat/d2-egress-messung` @ `78bdb6014`.
- **Methode:**
  - Lesewege aus dem Quelltext abgeleitet: Takte, Echo-Karte, Puffer, Leser je Ansicht.
  - Staging nur lesend über die Management-API: Größen, Versionen, `read_from`; nur Zähler, keine Inhalte.
  - Prod-Größen nur aus vorhandenen Prod-Messungen in den Docs (`KV-PLAN.md` 26.10, `EXT-DOMAENEN-EF.md` 29.10).
  - Hochrechnung mit offen genannten Annahmen.
  - Eine eigene Prod-Lesung wurde von der Rechteprüfung abgelehnt und nicht umgangen.
- **nur lesend.**

## Urteil

**mit Einschränkungen.** Die tägliche Arbeit ist möglich. Nach dem Code von r363 liegt der Egress in der Basis-Annahme bei ≈ 85 GB/Monat, im hohen Fall bei ≈ 190 GB/Monat. Ein großer Teil der 343 GB dürfte noch aus der Zeit vor den Fixes vom 27.–29.10 stammen; das ist unbelegt. Unter 250 GB bleibt es aber nur, solange wenige Büro-Tabs offen sind. 70–80 % hängen an **einer** Ursache: Jede Schreibung in `state:dokumente` lässt jeden sichtbaren Büro-Tab die ganze Zeile (Prod ≈ 4,4 MB auf dem Draht) und alle Köpfe (≈ 1,4 MB) neu laden. Eine Prod-Tagesmessung seit r358 fehlt.

## Befunde

| Nr | Schwere | Datei:Zeile | Beleg (1 Satz) | Vorschlag | Aufwand |
|---|---|---|---|---|---|
| 1 | hoch | `src/lib/echtzeitKarte.js:54`, `src/supabase.js:886-893` | Jede fremde Schreibung von `state:dokumente` macht `["dokumente"]` ungültig. Der Puffer P5a (`version=neq`) liefert dann die **ganze** Zeile neu, in jedem sichtbaren Tab mit gemountetem Listen-Leser. Prod: ≈ 187 Schreibungen/Tag (v4647 am 26.10 → v5207 am 29.10), Zeile 3,7 MB, mit JSON-Escapes ≈ 4,4 MB. | D2 umlegen (`read_from["kvs:dokumente"]=tables`, Doku `docs/schalter/d2.md`). Im kv-Modus zusätzlich eine Delta-Lesung `dokumente_seit(version)`, die nur geänderte Fiches liefert; der Cache wird damit gepatcht. | M, 6–10 h (Delta), Schalten S |
| 2 | hoch | `src/legacy/App.jsx:4424`, `src/lib/dokument/kopfStand.js:67` | Die Menü-Köpfe sind für master/chefin/teamleiter/lnb/qm immer gemountet (`brauchtQuelle`, gerechnet), ebenso im GF-Cockpit. Nach jeder Schreibung kommt die ganze Köpfe-Liste neu (Prod geschätzt ≈ 1,4 MB, Staging 3,88 MB). Unter `tables` bleibt **das** der größte Posten (D2: ≈ 24 % des kv-Boots). | Köpfe-Delta: `dokumente_koepfe_seit(version)` liefert nur geänderte Köpfe. Dazu `verlauf` aus dem Kopf nehmen, denn er ist der Hauptteil laut D2-Lesart. | M, 6–8 h |
| 3 | hoch | – (Betrieb) | Seit den Fixes r358 (EGRESS-TOUT, Echo-Karte, Köpfe mit Version) gibt es keine Prod-Tageszahl. `scripts/k4/egress-messung.mjs` liegt nur auf dem Zweig `fix/egress-messung-einzelliste`, nicht in Prod-Basis. Die 343 GB lassen sich so keiner heutigen Ursache zuordnen. | Supabase-Usage je Tag ab 30.10 ablesen (Deploy-Agent oder Inhaber). Den Messzweig mergen und je Rolle einmal `--nur-lesen-prod` laufen lassen. | S, 1–2 h |
| 4 | mittel | `src/modules/ln/hooks.js:150`, `src/modules/zeitbefund/components/Zeiterfassung.jsx:1398` | `useLnManagement` (LN-Management, Hauptschirm der LNB) und das Zeiterfassungs-Formular lesen `["dokumente"]` über `dokumentAblage.liste()` und nicht über `listenLeser.js`. Unter `tables` holen sie deshalb weiter die ganze Zeile und heben den D2-Gewinn auf dem LN-Schirm auf. | Auf `dokumenteListeAbfrage()` umstellen; `volleLaden` nur für die gewählte Woche oder Baustelle. | S–M, 3–5 h |
| 5 | mittel | `src/supabase.js:907-912`, `src/lib/dokument/ablage.js:112` | Das **eigene** Speichern einer Fiche (`setTeil`) leert den Puffer, und `ablage.js` macht `["dokumente"]` ungültig. Der eigene Tab liest danach Zeile und Köpfe ganz neu, ≈ 5,8 MB je Speichern. Die Bank `k4-egress-rechnung` bestätigt das (Zweig, r358). | Nach `dokument_setzen` die gesendete Fiche in Liste und Puffer einsetzen (Server-Version aus der Antwort), statt neu zu lesen. | M, 4–6 h |
| 6 | mittel | `src/lib/updateOhneKlick.js:32`, `public/sw.js` | Jeder Deploy lädt jedes offene Fenster neu (Wortlaut 371). Bei 3–5 Zügen am Tag kostet jeder Neustart einen ganzen Boot: mit Dokumenten-Lesern ≈ 6,6 MB je Büro-Tab, MA ≈ 0,6 MB. | Neuladen nur im Leerlauf oder höchstens 1× je Stunde bündeln. Alternativ die Dokumenten-Zeile mit Version in IndexedDB halten, dann liest der Boot nur `neq` (0 B, wenn unverändert). | M, 4–8 h |
| 7 | klein | `src/lib/versionsTout.js:32`, `src/legacy/App.jsx:1722`, `src/legacy/App.jsx:1824` | Der **erste** Filet-Tick nach jedem Boot (nach 120 s oder beim ersten `visibilitychange`) liest immer „alles“. Das sind alle `lade`-Schlüssel über `sGetViele` ohne Puffer, **alle** Planwochen (der ganze Index, nicht das Boot-Fenster −240 T) und `invalidateQueries()` für alles. Geschätzt ≈ 0,7 MB je Sitzung. | Den Bezugs-Relevé gleich beim Boot setzen (`aenderungenSeit` einmal, `basis=true`), statt beim ersten Tick alles zu lesen. | S, 1–2 h |
| 8 | klein | `src/modules/notifications/glockeZeilen.js:21`, `src/modules/notifications/repository.js:1171-1180` | Die Glocke liest alle 10 min (Tab sichtbar) und bei jedem Öffnen **alle** nicht zurückgezogenen Meldungen des Kontos in Seiten zu 1000. Gelesene sind dabei, es gibt keine Altersgrenze; Staging-Admin 3 162 Zeilen. Der Posten wächst ohne Ende. | Volle Lesung nur beim Öffnen. Sonst nur `seit`. Gelesene älter als 90 Tage nur auf Abruf. | S–M, 3–4 h |
| 9 | klein | `src/supabase.js:275`, `src/lib/storage.js:424` | `getViele` (Boot-Welle, Echo-Relesen über `leseBuendel`) hat keinen `neq`-Puffer. Jedes Echo eines `lade`-Schlüssels liest ihn in jedem sichtbaren Tab ganz, z. B. `state:msgs` 65 kB, `state:durchfuehrung` 37 kB, `state:anwesen` 16 kB (Staging-Größen). Version geprüft werden nur 7 Schlüssel. | Den `neq`-Puffer auch in `getViele` nutzen (je Schlüssel `or(key.neq…,version.neq…)`) oder die `lade`-Schlüssel > 2 kB in `VERSIONS_GEPRUEFT` aufnehmen. | S, 2–3 h |
| 10 | klein | `src/modules/verlauf/components/VerlaufView.jsx:266` | „Archiv“ zusammen mit der Periode „alle“ (Standard `fPeriode="alle"`) liest alle Archiv-Tranchen. Die Eventlog-Familie war in Prod am 26.10 31,9 MB in 46 Schlüsseln, also ≈ 35 MB je Klick. | Für das Archiv die Periode „Monat“ vorgeben. „alle“ nur seitenweise über die Verlauf-Tabelle. | S, 1–2 h |
| 11 | klein | `src/lib/versionsTout.js:34`, `src/data/realtimeTabellenKarte.js:20` | Jeder sichtbare Filet-Tick (120 s) macht die Tabellen-Wurzeln (notifications, chat, chat-unread, bestaetigung, unbestaetigt, kraftstoff, fuhrpark) ungültig, auch ohne Änderung. Gemountete Tabellen-Leser laden dann neu; die Größe ist nicht gemessen. | Nur Wurzeln ungültig machen, deren Tabelle `max(updated_at)` bewegt hat (ein Stand-RPC). | S–M, 2–4 h |
| 12 | klein | `docs/schalter/d2.md` (Messzweig) | `dual` ist teurer als `kv` (D2: Sitzung ≈ 1,6×), weil `einDokument` im dual Zeile **und** Tür liest. Staging steht für `verlauf`, `dateien`, `dateien_file` und `dateien_foto` auf `dual`; der Prod-Stand ist nicht gelesen. | dual-Phasen kurz halten; Prod-`read_from` prüfen (Deploy-Agent). | S, 1 h |

Zählung: hoch 3, mittel 3, klein 6.

## Lesewege je Schirm (aus dem Code, Prod-Größen aus den Docs)

Takte im Code:
- Boot.
- Filet alle 120 s (nur sichtbar, `versionsTout`).
- `visibilitychange` → derselbe Tick.
- Abgleich alle 20 s, nur ohne Echtzeit-Kanal.
- `app_config` alle 5 min.
- Glocke: Fokus, und alle 20 s ohne Kanal.
- Chat-Faden: alle 3 s ohne Kanal.
- Echo `app_state_rt`: Planer 180 ms + Gigue, nicht im verborgenen Tab.
- TanStack `staleTime` 30 s, `refetchOnWindowFocus: false` (außer Glocke).

| Schirm / Ereignis | Schlüssel, Tabellen | Wann | Größe je Mal (Prod-Schätzung) |
|---|---|---|---|
| Boot Büro (alle) | `BOOT_ZUSTAND` 25 Schlüssel über `sGetViele`, `app:stammdaten`, Lohnsätze, `app:ui`, Planwochen (Fenster) | je Boot | ≈ 0,3 MB (Staging 255 kB für die 25) + Wochen ≈ 0,3 MB |
| Boot master/chefin/lnb/teamleiter/qm | + Menü-Köpfe (`dokumente_koepfe_stand_lesen`) | je Boot | + ≈ 1,4 MB |
| LN-Management, LN-Postfach, Baustellen-Postfach, Akte, LNW-Tab, Suche (offen) | `state:dokumente` ganz (kv) | Öffnen; danach jede fremde oder eigene Schreibung | ≈ 4,4 MB (0 B, wenn unverändert: P5a) |
| Dokumentation: Fiche + Kette | kv: Katalog über `sGet` | Öffnen | 0–4,4 MB (Puffer) |
| Zeiterfassung (MA/Büro), Formular „Abrechnung“ | `["dokumente"]` ganz (Büro), MA: eigener Teil | Öffnen des Formulars | bis 4,4 MB |
| Glocke | `notifications` (Tabelle), alle Zeilen des Kontos | Boot, Öffnen, alle 10 min voll, sonst `seit` | 0,05–1,5 MB je nach Kontozeilen |
| Menü öffnen | `verlaufListe()` (Tagesfenster + Live-Tranchen; Cache 120 s) | je Öffnen | ≈ 0,1–0,4 MB (Staging Live-Tranchen 345 kB) |
| Verlauf + „Archiv“ | alle Archiv-Tranchen bei Periode „alle“ | Klick | ≈ 35 MB |
| Filet-Tick | `aenderungenSeit` (key/version/updated_at, 10 min Marge) + geänderte Schlüssel | 120 s sichtbar | ≈ 2–10 kB + Geändertes |
| Erster Filet-Tick | alles (siehe Befund 7) | 1× je Boot | ≈ 0,7 MB |
| MA-Sitzung (390 px) | Boot-Welle (Teile), eigene Woche, Glocke | 2×/Tag | ≈ 0,6 MB |

MB je aktivem Nutzer und Arbeitstag (Basis-Annahmen unten):

| Rolle | Treiber | MB/Tag |
|---|---|---|
| lnb / master / chefin (Köpfe + Listen-Leser offen) | Echo ≈ 187 × (4,4 × 0,5 + 1,4 × 0,8) + eigenes Speichern + 5 Boots | ≈ 650–900 |
| teamleiter / qm (nur Köpfe) | Echo ≈ 187 × 1,4 × 0,6 + 5 Boots | ≈ 180 |
| übrige Büro-Rollen | Boots, Glocke, Filet | ≈ 15–30 |
| mitarbeiter (Handy) | 2 Sitzungen | ≈ 1–2 |

## Hochrechnung Monat (Annahmen offen)

Annahmen (Basis), Prod nicht gelesen:
- 12 aktive Büro-Konten je Arbeitstag, je 1 Tab, 8 h offen, im Mittel 60 % sichtbar.
  - Zur Zeit einer Schreibung sind 4 Tabs mit Menü-Köpfen sichtbar und 2 mit einem Listen-Leser der ganzen Zeile.
- 40 aktive MA mit je 2 Sitzungen.
- 187 Schreibungen `state:dokumente`/Tag, davon die Hälfte aus Büro-Tabs.
- 2 Boots von Hand und 3 Deploy-Reloads je Büro-Tab.
- 22 Arbeitstage, Wochenende ≈ 0.
- Keine Kompression: Staging maß 11,90 MB auf dem Draht für 10,44 MB Wert.

| Rang | Ursache | Basis GB/Monat | Hebel | Ersparnis (geschätzt) |
|---|---|---|---|---|
| 1 | Fremd-Echo `state:dokumente`, ganze Zeile (Befund 1) | 36 | D2 `tables` + Befund 4; im kv Delta-Lesung | ≈ 34 (−95 %) |
| 2 | Fremd-Echo Menü-Köpfe ganz (Befund 2) | 23 | Köpfe-Delta | ≈ 21 (−90 %) |
| 3 | Eigenes Speichern liest Zeile + Köpfe neu (Befund 5) | 12 | Fiche lokal einsetzen | ≈ 10 |
| 4 | Boot inkl. Deploy-Reload (Befund 6) | 6 | Reload bündeln, Zeile mit Version persistieren | ≈ 3–4 |
| 5 | Glocke voll alle 10 min / je Öffnen (Befund 8) | 2 (wachsend) | nur `seit`, 90-Tage-Grenze | ≈ 1,5 |
| 6 | MA-Sitzungen (normaler Betrieb) | 1,1 | – | – |
| 7 | Erster Filet-Tick „alles“ (Befund 7) | 0,9 | Relevé beim Boot | ≈ 0,9 |
| 8 | Echo der Boot-Schlüssel ohne Puffer (Befund 9) | 0,9 | `neq` in `getViele` | ≈ 0,7 |
| 9 | Verlauf-Archiv „alle“ (Befund 10, 1 Klick/Tag) | 0,8 | Periode Monat | ≈ 0,7 |
| 10 | Tabellen-Wurzeln je Tick (Befund 11) | ≈ 0,8 (Größe nicht gemessen) | Stand-RPC | ≈ 0,6 |
| | **Summe** | **≈ 85** | Ränge 1–3 umgesetzt | **≈ 65 (→ ≈ 20 GB/Monat)** |

Hoher Fall:
- 20 Büro-Konten, 7 Köpfe-Tabs und 4 Zeilen-Tabs sichtbar.
- 250 Schreibungen/Tag, 5 Deploys/Tag.
- Ergebnis: Echo ≈ 6,9 GB/Tag, Summe **≈ 190 GB/Monat**.

Ab etwa 20 gleichzeitig sichtbaren Büro-Tabs mit Köpfen überschreiten Rang 1+2 allein die 250 GB, wenn 40 % davon auch die ganze Zeile lesen: je Tab 187 × (0,4 × 4,4 + 1,4) MB ≈ 0,6 GB/Tag. Nur Storage-Downloads (PDF, Fotos) sind nicht modelliert.

Plausibilität der 343 GB: Vor r358 lief der Filet alle 120 s blind. Er rief `invalidateQueries()` für alles auf, und vor dem 27.10 gab es keinen Puffer P5a. Ein sichtbarer Büro-Tab las so bis zu 30×/h die ganze Zeile: 12 Tabs × 30 × 8 h × 5,8 MB ≈ 17 GB/Tag. Das passt zur Größenordnung der 343 GB. Ob der Stand nach r358 trägt, zeigt nur Befund 3.

## Fehlende Schirme (Bereich Egress)

1. Keine Verbrauchs- oder Egress-Anzeige in der App (Datencenter oder Diagnose): Inhaber und Leitstand sehen den Verbrauch je Tag nicht vor der Rechnung.
2. Keine Anzeige „Lese-Modus je Domäne“ (`read_from`, kv/dual/tables) im Datencenter. Ein vergessenes `dual` verdoppelt Lesungen unbemerkt (Befund 12).
3. Verlauf-Archiv: keine Warnung vor einer sehr großen Lesung („alle“ + Archiv ≈ 35 MB).

## Messungen

- **Staging, nur lesend, kein Prod-Wert** (30.10, Management-API, `begin transaction read only`):
  - `state:dokumente` 10 377 731 B, v1349.
  - Eventlog-Archiv-Tranchen 58 Schlüssel / 10,9 MB, eine bis 4,77 MB.
  - `state:notifv2` 806 kB, `state:material` 236 kB, `state:verwaltung` 204 kB, `state:fuelreq` 132 kB, `state:conf2` 89 kB.
  - Boot-Welle (25 Schlüssel) zusammen 255 320 B; `state:lohn` 2 B.
  - `app_state_signal` in 24 h: 32 Schlüssel bewegt.
  - `schreib_quittungen` 7 Tage: 0 Zeilen, daher als Schreibzähler unbrauchbar.
  - `read_from`: `dokumente` kv, `verlauf`/`dateien` dual, Rest überwiegend tables.
- **Lokal gemessen, kein Prod-Wert** (aus `docs/schalter/d2.md` @ `78bdb6014`, PGlite, Welt 29.10 = 3,7 MB):
  - Sitzung kv 14 919 kB, dual 23 972 kB, tables 1 575 kB (10,6 %).
  - Boot und je Schreibung tables/kv 23 %.
- **Prod-Werte nur aus Docs** (Messungen Dritter, nur lesend): `state:dokumente` 6,4 MB v4647 (26.10) → 3,7 MB v5207 (29.10), daraus ≈ 187 Schreibungen/Tag. `state:notifv2` 272 kB, `state:conf2` 110 kB, Eventlog-Familie 31,9 MB (26.10).
- **Code-Rechnung:** Die Rollen mit Menü-Köpfen hat `brauchtQuelle(drole, LN_MENUE_QUELLEN)` im Basis-Checkout gerechnet: master, chefin, teamleiter, lnb, qm.

## Nicht geprüft / unsicher

- **Prod nicht gelesen**: Die Prod-Lesung (`read_from`, Größen, Nutzer je Rolle) hat die Rechteprüfung abgelehnt. Alle Nutzerzahlen sind Annahmen. Die Köpfe-Größe in Prod (≈ 1,4 MB) ist aus dem Staging-Verhältnis Köpfe/Zeile (37 %) abgeleitet.
- Die Schreibrate 187/Tag stammt aus zwei Versionsständen mit unbekannter Uhrzeit (± 30 %).
- Die Zeitpunkte der 343 GB und der Abrechnungszeitraum sind nicht bekannt. Ob Supabase gzip-Antworten als Egress kleiner zählt, ist nicht geprüft; angenommen ist unkomprimiert.
- Nicht modelliert: Storage-Downloads (PDF, Fotos, `dateien_*`), Realtime-Nachrichten (klein), Edge Functions, Auth.
- `state:lohn`, `state:conf2` und Verlauf in Prod: Modus und Größe offen (Staging: `state:lohn` 2 B, `lohn` auf tables).
- Keine Browser-Messung (Playwright) gelaufen; Zeiten und 390 px nicht gemessen.
