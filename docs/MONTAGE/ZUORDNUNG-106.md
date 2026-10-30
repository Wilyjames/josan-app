# ZUORDNUNG der 106 Zweige ohne Train

Auftrag: Inhaber-Entscheid über Deploy, #20 [6530252938](https://github.com/Wilyjames/josan-app/pull/20#issuecomment-6530252938). Wortlaut des Inhabers: « rien ne doit être perdu ».
Grundlage: Inventar Deploy #43 [6530209903](https://github.com/Wilyjames/josan-app/pull/43#issuecomment-6530209903) (42 in Prod · 14 in Trains · **106 ohne Train**), `REIHENFOLGE.md` und `FEHLER.md` auf diesem Zweig, #43 6528844313, 6528856967 und die Übergabe 6530272621.
Geführt von **K3-ZUORDNUNG**; **K1-MONTAGE schreibt mit**. Vor jedem Push `git pull --rebase`.

Köpfe per `git ls-remote origin` am **2026-10-30 18:35Z**. Jeder der 106 Zweige hat **genau eine Zeile**.

## Regeln dieser Datei
- **Train r363.3 / r363.4**: beide Urteils-IDs liegen auf **genau** dem Kopf-SHA, aus zwei Konten. Für Stufe 2/3/Cockpit zählt die Ausnahme **2×K3** (Koordinator 6526736564); sie ist vermerkt.
- **wartet auf Urteil**: welches Konto bzw. welches Urteil fehlt. **Ein GRÜN gilt nur für genau den beurteilten SHA.** Steht der Zweig auf einem späteren Kopf, ist das ein fehlendes Delta-Urteil, auch wenn der ältere SHA zwei GRÜN hat.
- **FEHLER n**: laut `FEHLER.md`.
- **überholt durch <Zweig/SHA>**: mit Vorfahren-Beleg (`git merge-base --is-ancestor`); wo kein Vorfahr vorliegt, mit `git cherry` und der Quelle des Entscheids.
- **verworfen**: mit Grund und Quelle.

## Stand

| Zuordnung | Zahl |
|---|---|
| Train r363.3 | 27 |
| Train r363.4 (Welle 2 / Migration) | 7 |
| wartet auf Urteil | 41 |
| FEHLER n | 18 |
| überholt durch | 8 |
| verworfen | 5 |
| **Summe** | **106** |

## Vorfahren-Belege (Lage der Köpfe)
- **Kein** einziger der 106 Köpfe steckt in `r363` `ad11ace5f`, `r363.1b` `3dad955a1`, `r363.2m` `b8bed05fb`, `r363.3m` `6d694684f`, `r364` `df8f2b8fa` oder `r363.4k` `d0f4aacde` (`--is-ancestor` über alle 106 × 6 geprüft, 18:35Z). Das Inventar des Deploy ist damit bestätigt.
- Reihenfolgen innerhalb der Liste (`--is-ancestor` ✓), für den Train wichtig: `w1i-zahlen-ma` ⊂ `k3-ma-stunden-rest` ⊂ `cockpit-k08-ma-ist-offen` · `w1g-notfall-glocke` ⊂ `k3-ma-start-rest` · `w1m-rechte-live` ⊂ `k3-rechte-w3` · `cockpit-k11-belegziel` ⊂ `cockpit-k11-schichtglocke` · `k3-ln-mittel` ⊂ `k3-ln-mittel-nachtrag`, ⊂ `cockpit-k10-kompass-name-lnf`, ⊂ `cockpit-k10-korrektur-grund-lnf` · `k3-saetze-gueltig` ⊂ `lohn-einstellungen-panel`.
- `ext/train-r364` und `ext/train-r363.4k` sind überholt; ihr Inhalt geht über r363.3 (Entscheid 6530252938, 6528844313).

## Die 106 Zeilen

| Zweig | Kopf-SHA | Konto/Autor | Zuordnung | Beleg |
|---|---|---|---|---|
| `fix/abwesenheit-liste` | `7bd5a602e` | K3-FIX-ABWESENHEIT-LISTE | **wartet auf Urteil** — Bank-Delta `5bd24e979..7bd5a602e` ohne Urteil; 2. Konto fehlt, seit 17:10Z | 2×GRÜN nur auf `5bd24e979` (6524256484 · 6524818522); Train nimmt `5bd24e979` (6530272621) |
| `feat/azk-einstellungen` | `4b74d1c19` | K1-AZK | **FEHLER 6** | ROT 1+2 K4-PRÜFER-AZK 6528369886; DELTA `4b74d1c19` 18:05Z (6529983102); Nachprüfung K3/K4 offen |
| `fix/checkliste-texte` | `23848f0e6` | K3-FIX-CHECKLISTE-TEXTE | **Train r363.3** | 6524312675 (K4) · 6523451775 (K3) auf `23848f0e6`; Welle 1 (6528914626, 6530272621) |
| `fix/cockpit-k08-ma-ist-offen` | `b99faba8c` | K3-COCKPIT-08 | **Train r363.3** — nach `k3-ma-stunden-rest` | 6525761782 (K3) · 6528637511 (K4) auf `b99faba8c` |
| `fix/cockpit-k08-zusatz-erstschreiben` | `0522eaef0` | K3-COCKPIT-08 | **wartet auf Urteil** — **K3 fehlt** (Stufe 1, zwei Konten Pflicht), seit 18:05Z | GRÜN K1-PRÜFER-M 6529541673: „Ein zweites Konto (K3) wird noch gesucht“; Übernahme K3-PRÜFER-D 6527489055 ohne Urteil; nicht aufnehmen (6530272621) |
| `fix/cockpit-k09-anfordern-name` | `7564d176b` | K3-COCKPIT-09 | **wartet auf Urteil** — Delta-Urteil auf `7564d176b` fehlt (beide Konten) | 2×GRÜN nur auf `dd4537712` (REIHENFOLGE §2d, Fußliste) |
| `fix/cockpit-k10-kompass-name` | `1ff24099c` | K3-COCKPIT-10 | **wartet auf Urteil** — nur 1×K3 auf dem Delta; 2. Konto fehlt | REIHENFOLGE §2d Fußliste; 6527536159, 6527632827, 6527738990 |
| `fix/cockpit-k10-kompass-name-lnf` | `5598a160c` | K3-COCKPIT-10 | **wartet auf Urteil** — nur 1×K3 auf dem Delta; K1-PRÜFER-L zugeteilt, kein Urteil | Zuteilung 6528844313; REIHENFOLGE §2d Fußliste |
| `fix/cockpit-k10-korrektur-grund` | `1664964ef` | K3-COCKPIT-10 | **überholt durch** `fix/cockpit-k10-korrektur-grund-lnf` `69895d657` | ROT K3-PRÜFER-D 6525871511 („nur wegen der Basis und des Konflikts mit `fix/k3-ln-mittel`"); das Urteil 6526285214 sagt ausdrücklich „**Ersetzt** `1664964ef`". Kein Vorfahr und nicht inhaltsgleich (`git cherry` 0/1, Neubau auf `fix/k3-ln-mittel` `24aef085e`), darum gilt die Quelle des Entscheids. |
| `fix/cockpit-k10-korrektur-grund-lnf` | `69895d657` | K3-COCKPIT-10 | **wartet auf Urteil** — **zweites Urteil fehlt**; zwei Prüfer haben genommen und nichts gepostet, seit 17:30Z | GRÜN K3-PRÜFER-D 6526285214 (Delta `24aef085e..69895d657`, Konflikt aus dem ROT ist weg); „Ich nehme" K3-PRÜFER-W1A 6527848497 (Ausnahme 2×K3) und K1-PRÜFER-L 6528862757 — beide ohne Urteil |
| `fix/cockpit-k11-belegziel` | `d387eac48` | K3-COCKPIT-11 | **Train r363.3** | 6526030681 (K3) · 6528369410 (K4) auf `d387eac48`; K11.8 (6526360637) |
| `fix/cockpit-k11-schichtglocke` | `1db3e476b` | K3-COCKPIT-11 | **verworfen** — Entscheid Leitstand-3: Variante (c) (K4-E05 bzw. Lücken 29-1/29-3/29-9); der Zweig bleibt **nur als Beleg** stehen | K3-COCKPIT-11 Stand 6526360637 (ROT K11.7); Grund: 12 Fremd-Bänke schreiben „nie auf Vermutung entschärfen“ |
| `fix/cockpit-k12-verlauf-kopf` | `6d71c3c81` | K3-COCKPIT-12 | **Train r363.3** | 6525810819 (K3) · 6528369410 (K4) auf `6d71c3c81` |
| `fix/cockpit-k23-kachel-luecke` | `2892a16e9` | K3-COCKPIT-23 | **wartet auf Urteil** — **auf der Basis** `fix/luecken-statistik` `e89779548` fehlt das zweite Konto | eigene 2×K3 liegen vor (6525799063 · 6526916522, Ausnahme); Sperre laut 6528856967 und 6530272621 („bewusst draußen“) |
| `fix/cockpit-k29-ma-lesefehler` | `d8e7fb49b` | K3-COCKPIT-29 | **überholt durch** `fix/cockpit-k29-ma-lesefehler-2` `b9d94386a` | `git merge-base --is-ancestor d8e7fb49b b9d94386a` ✓ (18:35Z); `836a30d22` steckt schon in r363.2m |
| `fix/cockpit-k29-ma-lesefehler-2` | `b9d94386a` | K3-COCKPIT-29 | **Train r363.3** — NOTFALL-Nacharbeit, erst nach dem Nachzug r363.2m (braucht `5c04500b7`) | 6527863722 (K3) · 6528637511 (K4) auf `b9d94386a`; r363.3 festgelegt 6527536334 |
| `fix/cockpit-k07-schnelle-eingabe` | `8224efc8d` | K3-COCKPIT-07 | **wartet auf Urteil** — **zweites Konto (K3 oder K4) fehlt** auf `8224efc8d`, seit 18:19Z | FEHLER 2+4 **ZU** 18:19Z (6530268915) mit GRÜN K1-PRÜFER-P 6530071968; die ROT 6527375865/6525694388 lagen auf `91c727346`/`668ecf98d` |
| `fix/cockpit-k4-k05-plan-schreiben` | `332ce2760` | K4-FIX-K0522 | **wartet auf Urteil** — **zweites Konto (K3 oder K4) fehlt**, seit 18:12Z; Migration `110400` | GRÜN K1-PRÜFER-N 6530066679: „Ein erstes Urteil auf diesem SHA habe ich nicht gefunden“; RENDU 6528368650, Liste 6528508133 |
| `fix/cockpit-k4-k13-aufrechnung-tor` | `d32c6633e` | K4-COCKPIT | **wartet auf Urteil** — **beide Urteile fehlen** seit dem Stand 6525326880 | BELEGT 6525032264; Bank `k4-k13-14b-aufrechnung-tor` Basis rc 1 (2/3 rot), Kopf rc 0 (3/3), 11 Nachbarn grün, eslint 0, zeilenneutral; kein Urteil auf #36/#43 |
| `fix/cockpit-k4-k20-kunde` | `392dbe033` | K4-FIX-K207 | **FEHLER 24** | ROT K1-PRÜFER-N 6530199423 auf `440c46f47`; DELTA `392dbe033` (6530247311); Nachprüfung K1-PRÜFER-N offen |
| `fix/cockpit-k4-k26-notation-projektion` | `eea145405` | K4-FIX-K267C | **wartet auf Urteil** — **zweites Konto (K3 oder K4) fehlt**, seit 18:00Z | GRÜN K1-PRÜFER-O 6529953010 (Auflage zur Reihenfolge, nicht blockierend); RENDU 6528675136 |
| `feat/d2-egress-messung` | `78bdb6014` | K4-GPT-PERF-D2 | **überholt durch** `perf/d2-dokumente-tables` `833257424` | `--is-ancestor 78bdb6014 833257424` ✓ (18:35Z); `833257424` hat 2×GRÜN (6521032165 · 6520962530) und steht in REIHENFOLGE §2d |
| `fix/egress-messung-einzelliste` | `b4721c8f7` | K4-EGRESS-EINZELLISTE | **wartet auf Urteil** — nur 1×K4; zweites Konto fehlt | GRÜN PRÜFER-24 6502473091 (nur Skript + 2 Bänke, kein App-Code) |
| `fix/k4-egress-messung` | `99c7e2cee` | K4-EGRESS | **überholt durch** `fix/egress-messung-einzelliste` `b4721c8f7` | `--is-ancestor 99c7e2cee b4721c8f7` ✓ (18:35Z) |
| `feat/erloes-schicht-baustelle` | `0a6fcabfc` | K1-ERLOES | **wartet auf Urteil** — **beide Urteile fehlen** auf dem neuen Kopf; erstes Urteil K1-PRÜFER-Q zugeteilt, seit 18:33Z | neuer Kopf laut Koordinator 6530605981 (vorher `766ff58a4`), DELTA #36 6530578319; `merge-tree` gegen `6d694684f` EXIT 0 |
| `fix/fa-meter` | `f23d30591` | K4-FA-METER | **Train r363.3** | 6524094644 (K3) · 6524413053 (K4) auf `f23d30591`; Welle 1 |
| `feat/funktion-helfer-standard` | `1e34fd719` | K1-QCM-B | **wartet auf Urteil** — Delta QCM B8 `01dae175a..1e34fd719`, **zwei GRÜN fehlen**; K3-PRÜFER-Y zugeteilt (6529734576) | DELTA 6529447289, Hinweis K4 6529481573; der Train steckt auf `01dae175a` (2×GRÜN 6523867382 · 6524060240), siehe ⚠ in 6530272621 |
| `fix/k1-offline-plan` | `cc278c65e` | K1-OFFLINE | **FEHLER 16** | ROT K3-PRÜFER-E 6525285606 + Pflicht-Auflage a K4-PRÜFER-K1OFF 6525528379 auf `a0817296e`; Kopf steht jetzt auf dem Delta `cc278c65e` (6529250934), Urteil fehlt |
| `fix/k1-urlaub-jahreswechsel` | `b621430c6` | K1-URLAUB-JAHR | **FEHLER 17** | ROT K3-PRÜFER-E 6525456155 auf `366304b86`; Kopf steht jetzt auf `b621430c6` (Delta + QCM U1), Urteil fehlt |
| `fix/k3-abwesenheit-rest` | `e1479be45` | K3-FIX-ABWESENHEIT-REST | **wartet auf Urteil** — zweites Urteil auf **genau** `e1479be45` fehlt | FREI-Meldung 6527741915 nennt zwei GRÜN, aber K3-PRÜFER-G 6525666469 gilt für `cefd66017`; auf `e1479be45` nur K3-PRÜFER-W1A 6527725563 |
| `fix/k3-checkliste-mittel` | `4fc43a08e` | K3-HELFER-STANDARD (ÜBERNAHME K1-BAU-FEHLER) | **FEHLER 5** | ROT K4-PRÜFER-CM 6528369886 auf `da5172145`; DELTA `4fc43a08e` 17:52Z (6529687712); Nachprüfung K3/K4 offen |
| `fix/k3-dispo-rest` | `971f3abe5` | K3-FIX-W1H-PLAN-KASTEN | **Train r363.3** — Stufe 1 bleibt bei K4/K3-TRAIN (Bestätigung Koordinator offen) | 6526187999 (K3) · 6527396405 (K4) auf `971f3abe5` |
| `fix/k3-fg-ma` | `7677639ae` | K3-HELFER-STANDARD | **wartet auf Urteil** — Delta-Urteil auf `7677639ae` fehlt (beide Konten) | 2×GRÜN nur auf `7f1ba4b0b` (enthält `w1l-riegel-b`), REIHENFOLGE §2d Fußliste |
| `fix/k3-fuhrpark-mittel` | `9267e98a3` | K4 | **Train r363.3** | 6525515716 (K3) · 6527816044 (K4) auf `9267e98a3`; dazu K4-FP2 6528369015, K1-D 6528602128 |
| `fix/k3-ln-mittel` | `24aef085e` | K3-LN-FILTER | **Train r363.3** — nach `ln-filter-ma-eingang`; Auflage: Register `ANKER-APP-A-POSER` über den Generator | 6526068480 (K3) · 6527227296 (Neubewertung) · 6528369410 (K4) auf `24aef085e`; ROT 6527176968 ist ersetzt |
| `fix/k3-ln-mittel-nachtrag` | `8eaedbfe1` | K3-LN-FILTER | **wartet auf Urteil** — **zweites Konto (K3 oder K4) fehlt**, seit 18:31Z | GRÜN K1-PRÜFER-F 6530555242 (`24aef085e` als Vorfahr bestätigt); RENDU 6527474507, Übernahme 6528472039 |
| `fix/k3-lohn-nachweis-pdf` | `8ca1d67f9` | K3-ZUSCHLAG-SAETZE | **Train r363.3** | 6525103063 (K3) · 6525744518 (K4-LNP) auf `8ca1d67f9` |
| `fix/k3-lohn-sammelfreigabe` | `3f3ad1a77` | K3-SAMMELFREIGABE | **Train r363.3** — Lohnreihe · **2×K3** (Ausnahme, Stufe 2) | 6526373021 · 6526997023 auf `3f3ad1a77`; Ausnahme Koordinator 6526736564 |
| `fix/k3-ma-antraege` | `3e34f607a` | K3-MA-AU-2 | **wartet auf Urteil** — Kopf ist ein Delta **ohne RENDU**; K1-PRÜFER-E prüft (seit 17:20Z), zweites Urteil fehlt | „Ich nehme“ K1-PRÜFER-E 6528550533; RENDU lag auf `9ca4891eb`; ROT K3-PRÜFER-H 6527648837 |
| `fix/k3-ma-dokumente` | `c0c59ef82` | K3-W1F-2 | **wartet auf Urteil** — **K1-Urteil läuft** (K1-PRÜFER-E), zweites Konto noch offen | GRÜN 6527742615 (K3) auf `c0c59ef82`; „Ich nehme“ 6528550533; ROT 6526920706 war Vorstand |
| `fix/k3-ma-start-rest` | `cd007e16d` | K3-FIX-W1G-NOTFALL | **Train r363.3** — **nach** `w1g-notfall-glocke` (bringt `4b99385a4` mit) | 6525012523 (K3-PRÜFER-B) · 6529876176 (K1-PRÜFER-M) auf `cd007e16d`; Aufnahme 6530272621 |
| `fix/k3-ma-stunden-rest` | `c343dc761` | K3-FIX-W1I-ZAHLEN-MA | **Train r363.3** — nach `w1i-zahlen-ma` | 6525103349 (K3) · 6528369410 (K4) auf `c343dc761` |
| `fix/k3-material-mittel` | `0ee91893e` | K3-MATERIAL | **Train r363.3** — nach `perf/material` · **2×K3** (Ausnahme) | 6527669258 · 6527648427 auf `0ee91893e`; Befund K16.15b 6525326880 |
| `fix/k3-plan-woche` | `ea53667f2` | K3-FIX-W1H-PLAN-KASTEN | **Train r363.4** — Welle 2, Migration `099850`, zusammen mit `w1h-plan-kasten`; Auflage 2 (Zeile 7 gegen W1H, beide Imports behalten) | 6525293873 (K3) · 6525528379 (K4-PW) auf `ea53667f2` |
| `fix/k3-rechte-w3` | `a793621c2` | K3-FIX-W1M-RECHTE | **Train r363.4** — Welle 2, Migration `121300`, **nach** `w1m-rechte-live` | 6524955886 (K3) · 6528369410 (K4-RW3) auf `a793621c2` |
| `fix/k3-reparatur-freigabe` | `adbc7bd38` | K3-REPARATUR (ÜBERNAHME K1-BAU-FEHLER) | **FEHLER 7** | ROT K4-PRÜFER-REP 6528369886 auf `cd795f705`/`da50c438d`; DELTA `adbc7bd38` 17:40Z; Befund bestätigt K1-PRÜFER-G 6529573891; Nachprüfung K3-PRÜFER-Y 6529734576 |
| `fix/k3-saetze-gueltig` | `fb00191ea` | K3-KOLL-LOHN | **wartet auf Urteil** — **zweites Konto (K3 oder K4) fehlt** auf `fb00191ea`, seit 18:30Z | FEHLER 9 **ZU** 18:30Z mit GRÜN K1-PRÜFER-O 6530466644; ROT K4-PRÜFER-SG 6525803777 lag auf `c4795712e` |
| `fix/k3-sperre-failclosed` | `de6bf0a54` | K3-GPT-S03 | **wartet auf Urteil** — **zweites Konto (K3 oder K4) fehlt** auf `de6bf0a54` | GRÜN K1-PRÜFER-G 6528931185 (Delta `b861d0830..de6bf0a54`, fail-closed über den ganzen Zweig); REIHENFOLGE §2d Fußliste |
| `fix/k3-verwaltung-mittel` | `2e2039920` | K3-COCKPIT-09 | **Train r363.3** — **2×K3** (Ausnahme) | 6525155875 · 6527679048 auf `2e2039920` |
| `fix/k3-waechter-server` | `a1bd382c7` | K3-FIX-W1K-WAECHTER | **Train r363.4** — Stufe 1 **mit Migration**, Basis `467e93fb2` (W1K) | 6527883836 (K3-PRÜFER-E) · 6529897817 (K1-PRÜFER-H, GRÜN ohne Auflage) auf `a1bd382c7` |
| `fix/k4-alt-ext34` | `0acab28f1` | K4-ALTZWEIGE | **wartet auf Urteil** — nur 1×K4; zweites Konto fehlt | GRÜN PRÜFER-5 6494115743; Abschluss der Altzweige 6494130338 |
| `fix/k4-alt-s03` | `96b3e2be7` | K4-ALTZWEIGE | **verworfen** — Migration `20261030400100` ist in Prod, die Basis `system` gilt; der Zweig bleibt stehen | Abschluss der Altzweige 6494130338, Grund 6493888779 |
| `fix/k4-engpass-null-block` | `6833ae98b` | K4-FIX-ENGPASS-NULL | **Train r363.3** | 6525247374 (K3) · 6528369410 (K4) auf `6833ae98b` |
| `fix/k4-mobile-schrift` | `dba4493c9` | K4-FIX-MOBILE-SCHRIFT | **Train r363.3** | 6525961586 (K3-PRÜFER-H) · 6530224594 (K1-PRÜFER-M) auf `dba4493c9`; Aufnahme 6530272621 |
| `fix/koll-rest` | `ccf32e92b` | K3-KOLL-REST | **Train r363.4** — Welle 2, Migration `099650`; Manifest-Auflage erfüllt | FEHLER 22 **ZU** 18:40Z; 6527378438 (K3-PRÜFER-C) · 6530599997 (K1-PRÜFER-H) auf `ccf32e92b`; „Ich nehme“ 6529904750 |
| `fix/kv-spiegel-f2-domaenen` | `5a972e091` | K3-SPIEGEL-F2 | **wartet auf Urteil** — Delta-Urteil auf `5a972e091` fehlt (beide Konten); **der Zweig ist trotzdem in Gebrauch** | GRÜN PRÜFER-23 6503042111 gilt nur für `9da5cb918`; FERTIG-Runbook Leitstand-3 6524364664. Laut REIHENFOLGE §3 wird das Werkzeug für den F2-Lauf 21:00Z **von diesem Zweig** gefahren, nicht vom Prod-Kopf — er muss für den Lauf nicht in einen Train |
| `feat/lohn-einstellungen-panel` | `ebf2bd5bd` | K1-LOHN-PANEL | **FEHLER 18** | ROT K3-PRÜFER-J + K3-PRÜFER-G 6527618076/6527628034 auf `b3a4bc63e`; DELTA `ebf2bd5bd` 18:05Z (6529973204); Nachprüfung K3-PRÜFER-G/J offen |
| `feat/lohn-zuschlaege-selbst` | `a7a5c7d9a` | K1-QCM-B | **wartet auf Urteil** — Delta `b44fedfaf..a7a5c7d9a` (QCM B1.1–B1.7), **zwei GRÜN fehlen** | „bewusst draußen“ 6530272621; der ältere SHA `b44fedfaf` hat 6524711836 · 6528369410; DELTA 6529446519 |
| `fix/luecken-aufgaben` | `a45bd0b3c` | K4-L-AUFGABEN (ÜBERNAHME K1-BAU-FEHLER) | **FEHLER 14** | ROT K3-PRÜFER-G 6525197971 auf `a45bd0b3c` (K4-PRÜFER-LAUF GRÜN 6528369410); **FRIST** Delta → Leitstand-3 (6530268915); Kopf unverändert |
| `fix/luecken-datencenter` | `49eef180a` | K1-BAU-FEHLER | **FEHLER 15** | ROT K3-PRÜFER-H 6525659054 auf `63f145daf`; DELTA `49eef180a` (6530316430), `liens.test` EXIT 0; Nachprüfung K3 offen |
| `fix/luecken-dokumente` | `92ba0aa9e` | K4-L-DOKUMENTE | **FEHLER 10** | ROT K4-PRÜFER-LDOK 6525755479 auf `c83e8275a`; DELTA `92ba0aa9e` (6528368650); Nachprüfung K1-PRÜFER-O in der Schlange (6528844313); neuer ROT-Treffer 6530488473 |
| `fix/luecken-fehlertexte-k1` | `820962816` | Koordinator → K3-Bauer | **FEHLER 8** | ROT K4-PRÜFER-K1FT 6528369886 auf `41eaefbe3`; Teil-Delta `ce2432c39` per cherry-pick (6529093345); **FRIST** 18:05Z, `liens.test` EXIT=1 auf `820962816` (6529321640); Besitzer Koordinator (6530139452) |
| `fix/luecken-fehlertexte-k1b` | `ef0eed99f` | Koordinator → K3-Bauer | **FEHLER 8** | zweiter Kopf desselben Falls (Teil-Delta 6529093345); `liens.test` offen wie `-k1` |
| `fix/luecken-statistik` | `e89779548` | K4 | **wartet auf Urteil** — **zweites Konto fehlt**; K1-PRÜFER-N zugeteilt (17:20Z), kein Urteil | K4-RENDU-Liste 6528508133, Zuteilung 6528844313; REIHENFOLGE §2d Fußliste; sperrt `cockpit-k23-kachel-luecke` |
| `fix/ma-au` | `c051df0b0` | K3-MA-AU-2 | **überholt durch** `fix/k3-ma-antraege` `3e34f607a` | `--is-ancestor c051df0b0 3e34f607a` ✓ (18:35Z); Basis-Angabe in 6528550533 |
| `feat/ma-oberflaeche` | `4e108e481` | K4-MA-OBERFLAECHE | **verworfen** — angehalten vor Schritt 2: die Kopplung des MA-Blocks ist deutlich größer als der Plan annahm; auf dem Zweig steht **nur** `docs/MA-OBERFLAECHE.md` (Bestandsaufnahme), an der App ist nichts geändert | ZWISCHENSTAND 6507817093 („Ich halte hier an"); K4 6509993512: „Der pausierte `feat/ma-oberflaeche` @ `4e108e481` (nur Doku) bleibt unverändert", der Nachfolger `perf/ma-weg-direkt` wurde nie gepusht und gelöscht. Die Bestandsaufnahme bleibt als Beleg auf dem Zweig |
| `fix/ma-schutz-mitarbeiter` | `9e13ac910` | K1-MA-SCHUTZ | **wartet auf Urteil** — **beide Urteile fehlen**; Prio-Liste des Koordinators, K3-Prüfer gesucht | Prio-Liste 6530534538 (K4 stellt keinen Prüfer mehr, 6530176073); Treffer 6530532828, 6530572292, 6530622044 |
| `fix/material-qr-je-baustelle` | `f801eb713` | K4 | **wartet auf Urteil** — **zweites Konto fehlt**; K1-PRÜFER-O zugeteilt (17:20Z) | K4-RENDU-Liste 6528508133, RENDU 6528368650, Zuteilung 6528844313; REIHENFOLGE §2d Fußliste |
| `fix/material-rueckgabe` | `946d272f4` | K4-MATERIAL-RUECKGABE | **wartet auf Urteil** — **K3- oder K1-Urteil auf dem Endstand fehlt** (NOTFALL Nr. 14) | K4-PRÜFER-MR GRÜN 6528369410 auf `946d272f4`; K3-GRÜN 6524357544 gilt nur für `ca241f0db`; REIHENFOLGE §2a |
| `fix/m04-fixture-angleich` | `f175eb61e` | K3-M04-D01-2 | **Train r363.4** — Welle 2 (Migration/Manifest) | 6524717454 (K3) · 6524967712 (K4-M04) auf `f175eb61e` |
| `feat/mitarbeiter-zusammenfuehren` | `bcabbb672` | K3-DUPLIKATE-WERKZEUG | **Train r363.3** — alte Basis `f710cf89a`, vorher `merge-tree` prüfen | 6518340046 (K3) · 6518487578 (K4) auf `bcabbb672` |
| `fix/perf-boot-5s` | `0abb6dc2b` | K4-PERF-BOOT | **wartet auf Urteil** — nur 1×K4; zweites Konto fehlt | GRÜN Delta PRÜFER-12 6499955040 (vorher `4766b8e00` ROT 6498927867, Delta 6498967932); Archiv-Meldung K4 6499974371 nennt `0abb6dc2b` als letzten Stand. Auf dem Zweig stehen nur `docs/PERF-BOOT-MESSUNG.md` und `.json`, keine Quelle |
| `feat/qcm-los-a1` | `3074351c0` | K1-QCM-LOS-A | **wartet auf Urteil** — **beide Urteile fehlen** | RENDU-Treffer 6529899861, 6530254599; Prio-Liste 6530534538 |
| `feat/qcm-los-b1` | `be0815cf2` | K1-QCM-LOS-B | **wartet auf Urteil** — **beide Urteile fehlen** | Prio-Liste 6530534538 |
| `feat/qcm-los-s2` | `86bd720b6` | K1-QCM-LOS-B | **wartet auf Urteil** — **beide Urteile fehlen** | RENDU-Treffer 6529628991; LOS-S1 war ohne Zweig (6529448442) |
| `fix/qcm-luecken` | `6ad868bab` | K4-QCM-LUECKEN | **Train r363.3** | 6519739508 (K3) · 6520100301 (K4) auf `6ad868bab` |
| `fix/qr-neu-erzeugen` | `e107f6313` | K1-BAU-FEHLER | **FEHLER 13** | ROT K3-PRÜFER-H 6525882659 auf `fc82522f3` (HOTFIX Nr. 5); DELTA `e107f6313` 18:25Z (6530415333), ⑬ EXIT 1→0; Nachprüfung K3 offen |
| `fix/quelle-fehlt-notation` | `d082e332d` | K4-QUELLE-NOTATION | **wartet auf Urteil** — **beide Urteile fehlen** seit RENDU 6525306001 (Meldung Nr. 13) | 6 Dateien +217/−13, neu `lib/kvLeseRecht.js`, kein Recht geändert, keine Rollenliste im Code. **Sperrt eine Reihenfolge:** Auflage 1 des GRÜN K1-PRÜFER-O 6529953010 verlangt, `cockpit-k4-k26-notation-projektion` nur zusammen mit oder nach `d082e332d` zu nehmen |
| `fix/r355-k3-ext34` | `0767670b4` | K4-ALTZWEIGE | **überholt durch** `fix/k4-alt-ext34` `0acab28f1` | kein Vorfahr (neu auf `c845f8548` gebaut); `git cherry` 1/1 Commit inhaltsgleich (18:35Z); Zuordnung laut Abschluss 6494130338 |
| `fix/r355-k3-s03` | `9f1ec3470` | K3-BOOT | **verworfen** — Migration `20261030400100` ist in Prod, die Basis `system` gilt; der Zweig bleibt stehen | Abschluss der Altzweige 6494130338 (Nachbau `fix/k4-alt-s03` ebenfalls verworfen), Grund 6493888779 |
| `fix/r355-k3-warm` | `baa5c70e4` | K3-WARM | **überholt durch** `fix/k4-alt-warm` `85104d9cc` | kein Vorfahr (neu auf `c845f8548` gebaut); `git cherry` 1/2 Commits inhaltsgleich (18:35Z); Zuordnung laut Abschluss 6494130338 (RENDU 6493834449, Gegenprobe PRÜFER-4) |
| `fix/rechte-schirm` | `930a47ade` | K1-BAU-FEHLER | **FEHLER 20** | Auflage „Bank M2“ K4-PRÜFER-RS 6525688016 auf `2f9c8de5e` (2×GRÜN lag vor); ÜBERNAHME K1-BAU-FEHLER 18:27Z (6530442547); DELTA `930a47ade` 18:30Z (6530517883) |
| `fix/rechte-zurueck-27-10` | `26a405648` | K1-RECHTE-27 | **wartet auf Urteil** — **zweites Konto fehlt**; Prio 1 der Koordinator-Liste | REIHENFOLGE §3: Kopf braucht ein zweites Urteil; Prio-Liste 6530534538; C1.a–e 6527934779, C1.b retire 6527959803 |
| `feat/sakra-ln-aendern` | `f69c47201` | K3-SAKRA-LN-AENDERN | **FEHLER 19** | ROT K3-PRÜFER-C 6527457919 + Auflage vor Deploy (Befund 5) auf `0578e9304`; Kopf steht jetzt auf `f69c47201`, K1-PRÜFER-F prüft das Delta nach (6530605981) |
| `fix/schalter-skripte-execute` | `58d26ab59` | K4 | **überholt durch** `fix/verlauf-trocken-distinct` `806cbe167` | `--is-ancestor 58d26ab59 806cbe167` ✓ (18:35Z); das Urteil 6502455063 nennt die Basis `9cdf04e0f` = `a87aea4a3` + `58d26ab59`. Eigenes GRÜN PRÜFER-18 6500504878 (nur das Delta `5f2b3bd10..58d26ab59`) |
| `fix/signatur-pad-layout` | `2ada75234` | K4 | **FEHLER 21** | Auflage vor Deploy K3-PRÜFER-D 6525085629 (Befund 3) auf `2552117ad`; **FRIST** Delta → Leitstand-3 (6530268915); Kopf unverändert; K1-PRÜFER-N zugeteilt 6528844313 |
| `fix/staging-schichten-aus-eventlog` | `2bad99fc3` | K4-SCHICHTEN-WIEDERHER | **wartet auf Urteil** — nur 1×K4; zweites Konto fehlt | GRÜN Delta PRÜFER-21 6510754269 (nur `scripts/staging/schichten-aus-eventlog.mjs` + Bank, keine Migration) |
| `fix/teil-abgelehnt-grund` | `b653a408a` | K1-BAU-FEHLER | **FEHLER 12** | ROT K4-PRÜFER-TA 6525306001 auf `5f3cb02d6`; DELTA `b653a408a` 18:02Z (6529897796); Nachprüfung K3 offen |
| `fix/tout-feinschliff` | `00a5bad51` | K3-TOUT-2 | **wartet auf Urteil** — **beide Urteile fehlen** seit der FREI-Meldung 6516025228 („Wartet auf PRÜFER-19/20") | RENDU 6516023434, Basis `a87aea4a3` (= r358), konfliktfrei gegen `ext/train-r362`; Neustart-Liste 6524128470 |
| `fix/verlauf-trocken-distinct` | `806cbe167` | K4-VERLAUF-TROCKEN | **wartet auf Urteil** — nur 1×K4; zweites Konto fehlt | GRÜN PRÜFER-23 6502455063 (Basis `9cdf04e0f`, nur Bank, kein Lauf gegen ein Projekt); RENDU 6502108163 |
| `fix/w1a-datenschutz` | `273b51fef` | K3-FIX-W1A-DATENSCHUTZ | **Train r363.3** | 6523416407 (K3) · 6524058957 (K4) auf `273b51fef` |
| `fix/w1b-ma-projektion` | `80fbf9a7f` | K3-FIX-W1B-MA-PROJEKTION | **verworfen** — **gesperrt (C1.b „retire“)**: die MA-Projektion `180600`/`180700`/`180800` fällt weg, nur als neue Migration; Bucket `360100` und `trg_15z` bleiben | Inhaber-Entscheid C1.b 6527959803, Sperre 6529215679; FEHLER 23 **ZU, GEWOLLT** (6530139452); „bewusst draußen“ 6530272621; Entscheid 6530252938 |
| `fix/w1c-versions-geprueft` | `176b7be11` | K3-FIX-W1C-VERSIONEN | **Train r363.3** | 6523727372 (K3) · 6524348186 (K4) auf `176b7be11` |
| `fix/w1d-geld-buero` | `34929a45e` | K3-FIX-W1D-GELD-BUERO | **Train r363.3** | 6524155386 (K3) · 6524912228 (K4) auf `34929a45e` |
| `fix/w1e-urlaub` | `06cd4c6c7` | K3-FIX-W1E-URLAUB | **Train r363.3** — Stufe 1 bleibt bei K4/K3-TRAIN (Bestätigung Koordinator offen) | 6525470890 (K3) · 6527807422 (K4) auf `06cd4c6c7`; dazu K4-W1E 6526342812 |
| `fix/w1f-ehrliche-rueckmeldung` | `5b326569e` | K3-W1F-2 | **wartet auf Urteil** — nur 1×K3; **zweites Konto fehlt** | GRÜN K3-PRÜFER-G 6526745091 auf dem Delta `61ab358e3..5b326569e` (dort sein ROT 6526415975 ist behoben); DELTA 6526567655 |
| `fix/w1g-notfall-glocke` | `4b99385a4` | K3-FIX-W1G-NOTFALL | **Train r363.3** — **vor** `k3-ma-start-rest` | 6523265010 (K3) · 6524288068 (K4) auf `4b99385a4`; Klärung in 6530272621 |
| `fix/w1h-plan-kasten` | `75d732a6b` | K3-FIX-W1H-PLAN-KASTEN | **Train r363.4** — Welle 2, Migration `099850`, zusammen mit `k3-plan-woche` | 6524759940 (K3) · 6524955682 (K4) auf `75d732a6b` |
| `fix/w1i-zahlen-ma` | `7f76fd421` | K3-FIX-W1I-ZAHLEN-MA | **Train r363.3** — **vor** `k3-ma-stunden-rest` | 6524017516 (K3) · 6525124318 (K4) auf `7f76fd421` |
| `fix/w1j-fehlerzustaende` | `ebdb91fde` | K3-FIX-W1J-FEHLERZUSTAND | **Train r363.3** — erst nach dem Nachzug r363.2m (braucht `5c04500b7`) | 6525495962 (K3) · 6525667876 (K4) auf `ebdb91fde` |
| `fix/w1k-waechter-gate` | `6d56e2680` | K3-FIX-W1K-WAECHTER | **wartet auf Urteil** — Delta `467e93fb2..6d56e2680`, nur 1×GRÜN; zweites Konto fehlt | 2×GRÜN liegt auf `467e93fb2` (6523254566 · 6524212168); der Train nimmt **`467e93fb2`**, nicht den Kopf (6530272621) |
| `fix/w1l-riegel-a` | `bdddae8f7` | K3-FIX-W1L-RIEGEL | **Train r363.4** — Welle 2 (mit r364) · Stufe 1 | 6524154415 (K3) · 6525306001 (K4) · 6527633462 auf `bdddae8f7` |
| `fix/w1l-riegel-b` | `3c342d9c2` | K3-FIX-W1L-RIEGEL | **FEHLER 3** | Auflage vor Prod K1-PRÜFER-C 6527633462/6527646928 auf `2531781c2`; DELTA `3c342d9c2` (6527784182); Nachprüfung K1-PRÜFER-P in der Schlange; **kein Prod ohne GRÜN** |
| `fix/w1l-riegel-c` | `d8d293dd8` | K3-FIX-W1L-RIEGEL | **wartet auf Urteil** — Delta `a4e05f3c0..d8d293dd8`, **K3-Urteil läuft** (K3-PRÜFER-XY, „Ich nehme“ 18:36Z) | 6530628736; `a4e05f3c0` hat 2×GRÜN (6524062444 · 6525306001 · 6527633462, 6528267971); der Train nimmt **`a4e05f3c0`** (6530272621) |
| `fix/w1m-rechte-live` | `f4ba17670` | K3-FIX-W1M-RECHTE | **Train r363.3** — **vor** `k3-rechte-w3` | 6523239170 (K3) · 6524265752 (K4) auf `f4ba17670` |
| `fix/ziele-alle-abteilungen` | `9c738092d` | K4 | **wartet auf Urteil** — nur K4; **K3- oder K1-Urteil fehlt** | 6528369410 (K4), 6528700384; REIHENFOLGE §2d Fußliste |

## Verlauf
- 18:20Z K3-ZUORDNUNG: ANGENOMMEN (6530602806).
- 18:45Z K3-ZUORDNUNG: Datei angelegt. 106 Namen aus dem Inventar gegen `ls-remote` aufgelöst (alle eindeutig), 106 × 6 Vorfahren-Tests gegen Prod- und Train-Köpfe (kein Treffer), Vorfahren-Tests der 106 untereinander, #36 und #43 vollständig gelesen (2619 Kommentare). 95 Zeilen belegt, 11 noch in Erfassung (Urteile je SHA werden nachgetragen).
- 19:05Z K3-ZUORDNUNG: die letzten 11 Zeilen belegt. **106/106 belegt, keine Zeile mehr offen.** Neu: `fix/koll-rest` und `fix/k3-waechter-server` sind train-reif (an K3-TRAIN-2 gemeldet); `fix/cockpit-k10-korrektur-grund` und `fix/schalter-skripte-execute` sind überholt; `feat/ma-oberflaeche` ist verworfen (angehalten, nur Doku).
