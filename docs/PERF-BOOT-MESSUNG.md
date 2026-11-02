# K4-PERF-MESSUNG · Boot-Zeit je Rolle (29.10.2026, Basis a87aea4a3)

> **Lokal gemessen, ohne echtes Netz, kein Prod-Wert.** Die Netz-Drosselung ist nur simuliert (RTT 150 ms,
> 1,5 MB/s, HTTP/1.1 gegen ein PGlite-Double); eine echte Leitung, ein echtes Telefon und Prod-Daten gab es nicht.
> Der echte Wert kommt aus der Messung des Deploy auf Staging nach r359.

Auftrag: Koordinator #43 6501224852, Punkt 11. Nur gemessen, nichts an der App geändert. Gemessen wurde
**lokal** (vite build mit Schein-Adresse, PGlite-Welt der boot-bank), nie gegen ein Projekt. Die Rohwerte
jedes Laufs stehen in `PERF-BOOT-MESSUNG.json`.

**Kurzbefund.** Ohne fremde Last bleiben 15 von 16 Rollen auf beiden Geräten im Median unter 5000 ms:
Desktop 3642–4243 ms, 390 px 3964–4797 ms. **Eine Rolle liegt darüber: `mitarbeiter` auf 390 px**, mit
5100 ms vorwärts und 5122 ms rückwärts. Alle 6 gezählten Läufe liegen zwischen 5068 und 5371 ms. Andere
Rollen überschreiten 5 s auf 390 px nur in einzelnen Läufen (Spalte max), nicht im Median. Unter
fremder Last (2,5–3 fremde CPU-Kerne von 4) lagen dieselben Rollen bei 4,5–7,8 s. Diese Zahlen sind
verworfen, siehe Grundlast.

## Methode

- **Bank:** `scripts/r355/boot-zeit.mjs`, unverändert. Sie misst die gebaute App hinter einem statischen
  Server mit gzip. Supabase beantwortet das Double `pgrest.mjs` gegen PGlite mit allen Migrationen und
  der Welt der boot-bank: 132 Schlüssel in `app_state`, 8,3 MB, 25 Wochen. Netzmodell: RTT 150 ms je
  Antwort, eine gemeinsame Leitung mit 1,5 MB/s, 6 Verbindungen (HTTP/1.1). Jeder Lauf ist kalt: neuer
  Browser-Kontext, kein Cache, kein Service Worker. Alles außer localhost wird abgebrochen und gezählt.
  In allen Läufen wurde keine Anfrage nach außen gezählt.
- **Geräte:**
  - Desktop: 1280×800, CPU ×1. Das ist der Wert der Bank; 1440×900 wurde nicht gemessen.
  - 390 px: 390×844, `isMobile` und `hasTouch`, CPU-Drosselung ×4 per CDP. Das ist ein Desktop-Prozessor
    mit Bremse, kein echtes Telefon.
- **Die 16 Rollen:** `KONTEN` aus `scripts/r33/boot-bank/welt.mjs`, also `ROLLE_ZU_DROLE` aus
  `src/lib/rechteSpeicher.js`. Die Paare Rolle → drole: administrator → master,
  geschaeftsfuehrung → chefin, teamleiter, einsatzleiter, statistiker, kraftstoff, fuhrpark, verwaltung,
  lohn, materialwirtschaft → material, ln_manager → lnb, projektmanager, unterkunft, fahrgemeinschaft,
  qualitaetsmanagement → qm, mitarbeiter.
- **Die Uhr** (alles ab `page.goto`):
  - **Maske:** Das E-Mail-Feld ist da.
  - **Klick:** Die Bank füllt sofort aus, ohne Tippzeit. Bei Dispo-Rollen klickt sie vorher auf den
    Reiter „Disposition“. Danach folgt Submit.
  - **Boot / bedienbar:** Kein `.boot` mehr, keine Maske, eine Navigation ist da (`nav.side-nav`,
    `.ma-nav` oder `nav.tabbar`) und im Text steht kein „Lädt … / Lade … / wird geladen“.
  - **Boot** ist brutto und ist die Zahl, an der die 5-s-Schwelle der Bank gilt.
  - **Netto** = Maske + (Klick → bedienbar), also ohne die Wartezeit bis zum Klick. Netto wird nur
    berichtet.
- **Vorlauf und Zählung:** Die Mess-Hülle `scripts/k4/boot-messung.mjs` ruft die Bank mit `--laeufe 4`
  auf. Der **erste Lauf jeder Gruppe (Rolle, Gerät) ist der Vorlauf und wird verworfen**, gezählt
  werden die 3 folgenden: Median und min–max. Zusätzlich macht die Bank je Prozess ihren eigenen
  master-Vorlauf, damit der Prozess warm ist.
- **Reihenfolge-Gegenprobe:** Ein zweiter Block lief mit umgekehrter Rollenfolge (`mitarbeiter` …
  `master`). Die Geräte liefen in beiden Blöcken in der Folge Desktop, dann 390.
- **Last:** Andere Agenten laufen auf derselben Maschine (nproc 4).
  - Vor jedem Bank-Aufruf wartet die Hülle, bis 10 s lang höchstens 1,0 **fremde** CPU-Kerne belegt
    sind. Fremd heißt: CPU-Zeit aus `/proc/stat` minus der Prozessbaum der Bank.
  - Je Lauf schreibt die Hülle die fremden Kerne im Laufenster mit.
  - Hat eine Gruppe einen gezählten Lauf über 1,0 fremden Kernen, wird sie in einem frischen
    Bank-Aufruf nachgeholt (wieder mit Vorlauf) und ersetzt. Das ist protokolliert (`nachgeholt` im
    JSON).
  - `loadavg` steht zum Vergleich daneben. Die Zahl hinkt nach und zählt auch die eigenen Prozesse.

## Ergebnis (Median aus 3 gezählten Läufen, ms; Klammer = min–max)

| Rolle (drole) | Desktop vorwärts | Desktop rückwärts | 390 px vorwärts | 390 px rückwärts | Netto D / 390 | SB-Req / Wellen (D) | Long Tasks Σ 390 |
|---|---|---|---|---|---|---|---|
| administrator (`master`) | 3930 (3719–4278) | 4047 (3929–4184) | 4226 (4016–4827) | 4115 (4009–4283) | 2585 / 3609 | 20 / 5 | 1206 |
| geschaeftsfuehrung (`chefin`) | 3994 (3975–4411) | 3989 (3730–4022) | 4101 (4046–4304) | 4113 (4070–4205) | 2770 / 3684 | 20 / 5 | 1288 |
| teamleiter (`teamleiter`) | 3724 (3690–4029) | 4024 (3780–4093) | 4153 (4134–4210) | 4018 (3981–5386) | 2779 / 3663 | 21 / 5 | 1182 |
| einsatzleiter (`einsatzleiter`) | 4058 (3871–4401) | 3879 (3856–4020) | 4239 (4082–4870) | 4121 (4097–4239) | 2635 / 3542 | 23 / 5 | 1146 |
| statistiker (`statistiker`) | 3886 (3764–4024) | 4243 (4015–4498) | 4226 (4140–5127) | 4288 (4083–5105) | 2696 / 3598 | 22 / 5 | 1259 |
| kraftstoff (`kraftstoff`) | 4034 (3928–4219) | 4051 (3785–4109) | 4125 (4063–5001) | 4121 (4053–4920) | 2644 / 3604 | 22 / 5 | 1087 |
| fuhrpark (`fuhrpark`) | 3890 (3826–3897) | 4050 (3836–4292) | 4101 (4015–4115) | 4075 (4024–5091) | 2714 / 3622 | 22 / 5 | 1278 |
| verwaltung (`verwaltung`) | 3772 (3758–4314) | 3999 (3943–4094) | 4089 (3923–4127) | 4098 (4035–4173) | 2584 / 3640 | 23 / 6 | 1222 |
| lohn (`lohn`) | 4048 (4008–4248) | 3973 (3749–4217) | 4105 (4049–4503) | 4729 (4034–5416) | 2697 / 3687 | 22 / 5 | 1204 |
| materialwirtschaft (`material`) | 3872 (3816–3929) | 3746 (3632–4210) | 4176 (4101–4353) | 3964 (3951–4044) | 2689 / 3744 | 23 / 6 | 1258 |
| ln_manager (`lnb`) | 3956 (3910–4042) | 3803 (3800–3851) | 4797 (4233–5123) | 4261 (4246–5240) | 2836 / 3967 | 22 / 6 | 1305 |
| projektmanager (`projektmanager`) | 4156 (3796–4479) | 3951 (3798–4332) | 4094 (3992–4111) | 4134 (4077–5461) | 2632 / 3586 | 23 / 5 | 1156 |
| unterkunft (`unterkunft`) | 3759 (3728–4027) | 3642 (3560–3893) | 4001 (3899–4091) | 4163 (4113–4212) | 2669 / 3481 | 23 / 6 | 1142 |
| fahrgemeinschaft (`fahrgemeinschaft`) | 4198 (3774–4272) | 3777 (3760–3968) | 4051 (3971–4120) | 4139 (3967–4985) | 2586 / 3548 | 22 / 5 | 1150 |
| qualitaetsmanagement (`qm`) | 3863 (3824–3870) | 3846 (3774–3960) | 4265 (4108–4924) | 4205 (3951–5152) | 2704 / 3686 | 22 / 5 | 1349 |
| mitarbeiter (`mitarbeiter`) | 3860 (3845–3933) | 3881 (3756–3914) | **5100 (5068–5197)** ⚠ | **5122 (5109–5371)** ⚠ | 3477 / 4816 | 37 / 8 | 1031 |

Erläuterungen:

- **Netto** ist die Summe der Mediane von Maske und Login→bedienbar, aus dem Vorwärts-Block.
- **SB-Req:** Supabase-Anfragen bis bedienbar.
- **Wellen:** aufeinander wartende Anfragegruppen nach dem Klick (Median, Desktop).
- **Statisches JS bis bedienbar:** Dispo-Rollen 2044–2047 KB gz (13–14 Dateien), `mitarbeiter`
  2124 KB gz (18 Dateien).

**Reihenfolge-Gegenprobe.** Die Abweichung zwischen vorwärts und rückwärts geht in beide Richtungen und
liegt meist unter 0,3 s. Die größten Abweichungen:

- `lohn`/390: 4105 → 4729 ms.
- `lnb`/390: 4797 → 4261 ms.
- `fahrgemeinschaft`/Desktop: 4198 → 3777 ms.

Eine systematische Wirkung der Reihenfolge ist nicht zu sehen. `mitarbeiter`/390 liegt in beiden
Richtungen über 5 s.

**Vorlauf.** Ohne Last ist der verworfene Vorlauf im Median nur 48 ms (vorwärts) bzw. 92 ms (rückwärts)
langsamer als der gezählte Median. Mit dem Bank-eigenen master-Vorlauf ist der Prozess also warm. Den
Erst-Lauf-Effekt der Vorarbeit (master 5057 ms) zeigt diese Messung ohne Last nicht. Unter Last
streuen die Vorläufe bis 9,7 s.

**Klick-Wartezeit.** Klick − Maske beträgt:

- Desktop, Dispo-Rollen: 1,0–1,5 s.
- 390 px: 0,4–0,5 s.
- `mitarbeiter`: 0,3–0,4 s.

Diese Zeit steckt im Boot (brutto), nicht im Netto. Warum der Desktop-Klick später kommt als der
gedrosselte 390-Klick, ist nicht isoliert (OFFEN). Ein Mensch braucht zum Tippen ohnehin länger.

## Grundlast

nproc = 4. „Fremd vorher“ = fremde Kerne in den 10 s vor dem Block. „Unter Last“ = Gruppen mit einem
gezählten Lauf über 1,0 fremden Kernen.

| Block | Start (UTC) | Dauer s | fremd vorher | loadavg 1 min | Gruppen unter Last |
|---|---|---|---|---|---|
| vor | 16:05Z | 932 | 0,31 | 4,97 | 32/32 → verworfen |
| vor-nach1-desktop | 16:38Z | 312 | 0,47 | 3,40 | 5/16 |
| vor-nach1-390 | 16:43Z | 414 | 0,16 | 2,57 | 16/16 → verworfen |
| vor-nach2-desktop | 16:56Z | 111 | 0,12 | 5,63 | 0/5 |
| vor-nach2-390 | 16:58Z | 335 | 0,08 | 3,09 | 0/16 |
| rueck | 17:04Z | 842 | 0,02 | 2,38 | 26/32 |
| rueck-nach1-desktop | 17:30Z | 204 | 0,58 | 2,12 | 0/10 |
| rueck-nach1-390 | 17:34Z | 340 | 0,02 | 2,24 | 0/16 |

- **Gewertete Läufe:** Alle 192 Läufe der Tabelle liefen mit 0,05–0,80 fremden Kernen (Median 0,12).
  Die Bank selbst belegt ≈ 1,9 Kerne.
- **Wartezeit:** Zwischen den Blöcken hat die Hülle 90-mal 30 s auf Ruhe gewartet. Die fremde Last lag
  dabei bei 2,4–4,0 Kernen (vitest- und Chromium-Läufe anderer Agenten).
- **Verworfene Werte:** Die Läufe unter Last stehen in `verworfen_unter_last` im JSON. Mit 2,5–3
  fremden Kernen lagen die Mediane bei:
  - Desktop: 4,5–7,1 s.
  - 390 px: 5,8–7,8 s.

  Die Bank reagiert stark auf die Maschine. Eine einzelne 5-s-Überschreitung auf einer geteilten
  Maschine ist ohne Lastangabe kein Befund.

## Rolle über 5 s: `mitarbeiter` auf 390 px (Median 5100 / 5122 ms)

### Kette der 6 gezählten Läufe

Die Werte stammen aus `belege.mitarbeiter_390_kette` im JSON.

| Abschnitt | Zeit ab goto |
|---|---|
| Maske | 1154–1265 ms |
| Klick | 1421–1534 ms |
| Token fertig | 1572–1689 ms |
| `geteilt` fertig geladen | 2304–2355 ms |
| erste Lesung nach dem Profil (`rechte_katalog`) | **2616–2779 ms** |
| Menü steht | 4200–4444 ms |
| letzte Anfrage fertig | 4866–5235 ms |
| bedienbar | 5068–5371 ms |

Zum Vergleich, dieselbe Rolle am Desktop: bedienbar 3756–3933 ms. Login→bedienbar beträgt dort
2352 ms und auf 390 px 3655 ms.

### Die 3 größten Hebel (Plan, kein Code)

1. **Der Chunk `geteilt` liegt zwischen Login und erster Lesung, ≈ 1,0 s.**
   - Beleg: Das Token ist bei ≈ 1,6 s fertig. Danach laufen nur `profiles` und vier kleine MA-Chunks.
     Die Lesungen (`rechte_katalog`, `role_permissions`, dann die KV-Wellen) beginnen erst ≈ 0,3 s nach
     dem Ende von `geteilt` (2,3 s), also bei ≈ 2,65 s. Dazwischen hat die Supabase-Leitung ≈ 1 s
     nichts zu tun.
   - Der Chunk `geteilt` (`assets/geteilt-*.js`) ist 4502 KB roh / 1220 KB gz groß. Er ist die Gruppe
     „src geteilt von ≥ 2 Chunks“ aus `vite.config.js` und wird für jede Rolle vorgeladen.
   - Inhalt laut Source-Map desselben Builds (gleicher Hash, `belege.geteilt_chunk`):

     | Teil | KB roh | KB gz (einzeln gepackt) |
     |---|---|---|
     | CSS-Vorlage `src/styles.js` | 844 | ≈ 140 |
     | `src/lib` | 946 | ≈ 309 |
     | `modules/ln` | | 78 |
     | `modules/unterkunft` | | 72 |
     | `modules/dokumentation` | | 57 |
     | `modules/kraftstoff` | | 52 |
     | `modules/material` | | 44 |
     | `modules/lohn` | | 43 |
     | `modules/fuhrpark` | | 39 |
     | … | | |

     Der Rest ist Fachcode aller Bereiche, den der MA-Start nicht anzeigt.
   - Plan:
     - (a) Die Entscheidung über den vorhandenen Schalter `ma_schlank` vorlegen (Prod AUS, Staging AN).
       Lokal mit dem Build-Wert `--ma-schlank an` gemessen, 3 Läufe mit Vorlauf, 0,2 fremde Kerne:
       `mitarbeiter` Desktop **2048 ms (2042–2108)**, 390 px **2194 ms (2102–2316)**, mit 3
       Supabase-Anfragen bis bedienbar. Achtung: Das ist eine **andere erste Ansicht** (schlanker
       Einstieg). Ob sie fachlich dasselbe leistet, misst die Bank nicht.
     - (b) Für den App-Weg prüfen, ob die Lesungen nach dem Profil starten können, ohne auf
       `geteilt` zu warten.
     - (c) `geteilt` so schneiden, dass der Start-Weg nur das zieht, was die erste Ansicht braucht:
       CSS-Vorlage und die Fachbereiche getrennt.
2. **CPU auf 390 px (×4), ≈ 1,3 s.**
   - Beleg: Bei gleichem Netzmodell dauert Login→bedienbar am Desktop 2352 ms und auf 390 px 3655 ms.
     Die Long Tasks summieren sich bis bedienbar auf 980–1268 ms, die längste dauert 287–307 ms.
   - Sichtbare Lücken ohne Netz:
     - ≈ 0,35 s zwischen dem Ende von `geteilt` und `rechte_katalog`. Das passt zu Parse und Eval
       von 4,5 MB rohem JS; nicht isoliert.
     - ≈ 0,43 s zwischen dem Ende der Plan-/Eigen-Lesungen (≈ 3,8 s) und der nächsten Welle (≈ 4,25 s).
   - Plan: einen CPU-Trace (Chrome-Profil unter ×4) des MA-Wegs aufnehmen, die Long Tasks benennen
     und erst danach entscheiden. Kandidaten sind Parse und Eval von `geteilt` + `App` (≈ 5,8 MB roh)
     und das erste Rendern der MA-Startseite.
3. **Drei Wellen nach dem Menü, ≈ 0,85 s (Menü 4,2 s → bedienbar 5,1 s).**
   - Beleg: Nach dem Menü laufen 14 Anfragen in 3 Wellen, solange noch „Lädt …“ steht:
     - **A** (≈ 4,25–4,42 s): `state:notifv2`, `state:notifstatus`, `state:material`,
       `state:fuhrpark`, `state:verwaltung`, `rpc/kv_tabellen_lesen[personalakte+fuelreq]`.
     - **B** (≈ 4,31–4,57 s): `foto:<ma>`, `state:anschlaege`, `state:anschlag_lesungen`,
       `state:nichtkonformitaeten`.
     - **C** (≈ 4,57–4,87 s): `rpc/dokumente_ketten_lesen` (13 KB) und
       `rpc/app_state_eigen_lesen` für `state:material`, `state:fuhrpark` und `state:verwaltung`.
   - Für vier Schlüssel liest der MA erst per GET (Antwort leer, RLS) und danach dieselbe Sache per RPC
     `app_state_eigen_lesen`: `app:stammdaten`, `state:material`, `state:fuhrpark`, `state:verwaltung`.
     Das kostet je eine zusätzliche Welle. Bei `material`, `fuhrpark` und `verwaltung` ist es die
     letzte Welle vor bedienbar.
   - Plan:
     - Für die Rolle `mitarbeiter` diese Schlüssel direkt über die Eigen-RPC lesen, gebündelt in die
       schon vorhandene `app_state_eigen_viele_lesen`, ohne den leeren GET.
     - `dokumente_ketten_lesen` und die Anschlag-Lesungen in die erste KV-Welle ziehen.
   - Erwartung grob: 2 Wellen ≈ 0,3–0,45 s. Das ist nicht gemessen.

Für die Dispo-Rollen gilt dasselbe Muster, aber kleiner: 20–23 Anfragen, 5–6 Wellen, kein Leerlauf
nach dem Menü. Dort ist das Menü zugleich bedienbar. Am nächsten an der Schwelle liegt auf 390 px
`lnb` mit 4797 ms vorwärts.

## Was die Zahl NICHT misst

- **Kein echtes Netz.**
  - RTT und Bandbreite sind modelliert (150 ms, 1,5 MB/s, HTTP/1.1, 6 Verbindungen). Prod liefert
    über Cloudflare mit Brotli und HTTP/2/3, die Bank rechnet mit gzip.
  - Kein DNS und kein TLS.
  - Die Laufzeit der Supabase-Server ist nicht drin: PGlite im selben Prozess ist kein Prod-Postgres.
  - Die 7–9 s aus dem Staging-Sweep zeigt diese Bank nicht. Lokal ist sie keine Aussage über
    Staging/Prod-Latenz.
- **Kein echtes Telefon.** 390 px ist ein Desktop-Prozessor mit CPU ×4. Speicher, Thermik und
  echtes Mobilfunknetz fehlen.
- **Immer kalt.** Kein HTTP-Cache und kein Service Worker. Ein Wiederkehrer mit Cache ist nicht
  gemessen.
- **Keine echte Bedienung.** Die Bank füllt sofort aus. Brutto enthält die Wartezeit bis zum Klick;
  Netto lässt sie weg. Beide sind keine Tippzeit.
- **Erfundene Welt.** 132 Schlüssel / 8,3 MB, 25 Wochen, Demo-Daten. Echte Mengen je Rolle (z. B.
  große Dokument- oder Plan-Bestände) können anders laden. Realtime ist ein Schein-WebSocket.
- **„Bedienbar“ heißt** Navigation da und kein „Lädt …“. Ob der Inhalt fachlich vollständig ist,
  prüft die Uhr nicht. Nachladen nach bedienbar zählt nicht.
- **Schalterstand:** Standard der Bank, also `ma_schlank` AUS wie in Prod, `dateien_file` nicht
  gesetzt (kv), Kodierung gz.

## Übernommen aus der Vorarbeit (`0abb6dc2b`, fix/perf-boot-5s)

- **Übernommen:**
  - Bank und Netzmodell.
  - Die Chunk-Zahlen: `index` ≈ 240 KB gz synchron, `App` ≈ 391 KB gz, `geteilt` ≈ 1,2 MB gz,
    zusammen ≈ 2 MB gz vor bedienbar.
  - Der Befund „5–7 Wellen“. Hier sind es 5–6 für Dispo und 7–9 für `mitarbeiter`.
- **Ersetzt:** Die dortigen Einzelläufe (1 Lauf, kein Vorlauf, nur Desktop, Last nicht erfasst)
  ersetzt diese Messung.
- **Hebel 1 dort** („Hauptthread zwischen Maske und Klick, master“):
  - Mit 3 Läufen zeigt sich das nicht master-spezifisch, sondern bei allen Dispo-Rollen am Desktop
    (1,0–1,5 s). Auf 390 px ist es kürzer.
  - Es steckt nur im Brutto. Die Ursache ist nicht isoliert.

## OFFEN

- Ursache der Klick-Wartezeit am Desktop. Sie liegt nur im Brutto, nicht im Netto.
- CPU-Trace des MA-Wegs unter ×4 (Hebel 2).
- 1440×900 nicht gemessen. Die Bank kennt nur 1280×800; bei gleicher CPU und gleichem Netz ist kaum
  ein Unterschied zu erwarten, belegt ist das nicht.
- Messung mit `--kodierung br` (näher an Prod) nicht gemacht.
- `ma_schlank` AN nur für `mitarbeiter` und nur vorwärts gemessen. Ob die erste Ansicht fachlich
  ausreicht, entscheidet die Koordination.

## Wiederholen

```
node scripts/k4/boot-messung.mjs --aus /home/user/perfmess --last-warten 3600     # 16 Rollen × 2 Geräte, vor + rück, mit Nachholen
node scripts/k4/boot-messung.mjs --rollen mitarbeiter --bloecke vor --ma-schlank an \
     --dist /home/user/perfmess-dist-ma-schlank --neu-bauen --aus /home/user/perfmess-maschlank
node scripts/k4/boot-messung.mjs --selbsttest                                       # Wächter « nur localhost »
```

Die Hülle bricht mit Exit 2 ab, wenn:

- ein Argument eine Adresse außerhalb von localhost nennt,
- der Build in `--dist` nicht für die Bank gebaut ist (Staging-Ziel ≠ Schein-Adresse),
- ein Lauf Anfragen nach außen zählt.

Exit 3 heißt: Die Last ist zu hoch geblieben.

**Exit 0 heißt „gemessen“, nicht „unter 5 s“.** Ob die Schwelle der Bank hielt, steht je Block in `exit_bank`
(1 = ein Median über 5000 ms oder eine Rolle nie bedienbar). Gruppen, die nach dem Nachholen noch unter Last
lagen, tragen `unter_last: true`. Die letzte Zeile der Hülle fasst beides zusammen. Eine nie bedienbare Rolle
steht in `laeufe` als `null` und zählt nicht in `min`/`max`. Vor jedem Bank-Lauf löscht die Hülle die alte
Rohdatei, damit ein Absturz der Bank keine alten Werte liefert.

Rohdaten und Logs: `/home/user/perfmess-*.json|log`
(nicht im Repo).
