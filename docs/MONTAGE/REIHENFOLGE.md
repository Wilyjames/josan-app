# REIHENFOLGE nach Prod (MONTAGE-EINHEIT)

Grundlage: Order 6528360663 §1, Übernahme K3→K1 6528472039 und 6538476407 (31.10., Konto K3 ohne Nutzung). Geführt von **K1-MONTAGE**, nachgeführt von **K1-TRAIN-4** mit dem FERTIG r363.4s und von **K1-TRAIN-7** mit dem FERTIG r363.5.
Einzige Quelle für die Reihenfolge nach Prod. **Stand 2026-10-31 11:53Z** für §1, §1c, §1d und §3 (§1a: 06:05Z). **§2 ist der Stand vom 30.10. 17:15Z** und bleibt als Verlauf stehen. Die Zweige daraus sind über r363.2m, r363.3 und r363.4s gefahren, die Urteile pro Merge stehen im FERTIG.
„In Prod“ heißt: Vorfahr des Prod-Kopfes (`git merge-base --is-ancestor`). Status: WARTET / IM TRAIN / FERTIG / STAGING / PROD.

## 1. Prod-Folge (streng linear)

| # | Kopf | Train | Basis | enthält (neu gegenüber Vorgänger) | Shards | Status |
|---|---|---|---|---|---|---|
| 0 | r363 `ad11ace5f` | K3 | – | – | – | **PROD** 30.10. 07:31Z |
| 1 | r363.1b `3dad955a1` | K3 | r363 ⊂ ✓ | Spinner/401 (Notfall Nr. 15) | 8/8 | **PROD** (⊂ r363.3) |
| 2 | r363.2m `b8bed05fb` | K1-TRAIN (Hotfix-Linie) | r363.1b ⊂ ✓ | Signatur `099500`, Lücken-Fehlertexte, Cockpit k29 | – | **PROD** (⊂ r363.3) |
| 3 | r363.3m `0f1b13f0c` (`ext/train-r363.3m`) | K3-TRAIN-2 | r363.2m ⊂ ✓ | FERTIG #43 6534669926 | 8/8 | **PROD OK** 31.10. 03:47Z (Deploy) |
| 4 | **r363.4s `4e04d8064`** (`ext/train-r363.4s`) | K3-TRAIN-2 → K1-TRAIN-3 → **K1-TRAIN-4** | r363.3m `0f1b13f0c` ⊂ ✓ | **79 Train-Merges** seit `0f1b13f0c` (Liste mit Urteils-IDs: FERTIG #43 6539879179), **22 Migrationen** (§1a) | 8/8 auf genau diesem Kopf: Dateien 20 rot / 3918 grün / 1 übersprungen (3939), Tests 12 rot / 46162 grün (46265). 18 der 20 roten Dateien sind allein grün, 1 ist ein Artefakt der Messumgebung, 1 ist echt rot (Zahl veraltet, siehe FERTIG) | **FERTIG → Deploy** |
| 5 | **r363.5 `6da8927e0`** (`ext/train-r363.5`) | K1-TRAIN-5 → K1-TRAIN-6 → **K1-TRAIN-7** | r363.4s `4e04d8064` ⊂ ✓ | **26 Zweig-Merges** seit `4e04d8064` (Liste §1c), **1 Migration** (§1c) | 8/8 auf genau diesem Kopf: Dateien 16 rot / 3944 grün / 1 übersprungen / 2 ohne Ergebnis (OOM), Tests 13 rot / 46474 grün (46548). Einzeln: 7 Last, 1 Hook-Zeitgrenze, 1 Umgebung, **7 echt rot** (Bank-Zusagen, §1c), 3 ungemessen (OOM) | **FERTIG → Deploy** |
| 6 | **r363.6 `e4ed05b71`** (`ext/train-r363.6`) | **K1-TRAIN-8**, Hotfix **K1-TRAIN-10** | r363.5 `6da8927e0` ⊂ ✓ (r363.5.1 Hotfix `2af984358` ⊂ ✓) | **45 Zweig-Merges** bis `9c0bf61d7` (§1e) + **8 Hotfix-Merges** (lohnkosten 77bbe3f0c, b 06a641e70, b-p0 c72625d49, a 608858f55, g f1ee7827b, f 4f2cf25e8, d 158a8e423, e 382329a62; #43 6547986360), **42+1 Migrationen** (+`20261031536360`) | Kette/Pforten 0; Gegenprobe 71 Dateien einzeln: 68 grün, 3 rot = bekannte Rote (F97 gate-sweep, kern-eigen-wache 2/4, c15-e21 ①) | **KEINE eigene Prod** (Inhaber, #43 6548000964) → geht mit r363.7 |
| 7 | **r363.7 `cd94a174a`** (`ext/train-r363.7`) | **K1-TRAIN-9** | r363.6 `9c0bf61d7` ⊂ ✓ (r363.5.1 `2af984358` ⊂ ✓; r363.6b `e4ed05b71` nicht Vorfahr, Inhalt über dieselben Fix-Zweige / v2h, §1f) | **24 Zweig-Merges** seit `9c0bf61d7` (Liste §1f), **54 Migrationen** gegenüber Prod-Basis `2af9843589` (12 neu ab `9c0bf61d7`, §1f) | Bank im Zug (210 Dateien inkl. w4): **0 rot**, rc 0 | **FERTIG → Deploy** (eine einzige Prod) |
| 7.1 | **r363.7.1 `104e82889`** (`ext/train-r363.7.1`) | **K1-TRAIN-11** | r363.7 `cd94a174a` (Prod 31.10. 21:10Z) ⊂ ✓ | Hotfix: 6 Zweig-Merges (e21-kennzeichnung, u3-lohnsaetze, u4-material, ma-plan, verlauf-seite, signatur; Urteils-IDs FERTIG #43 6550645022), **4 Migrationen** 560100 → 560110 → 560200 → 560300 | Endbank im Zug: 243/243 Dateien, 3261/3261 Tests, rc 0 | **FERTIG** 31.10. 23:35Z |

Prüfung vor jedem FERTIG: `git merge-base --is-ancestor <voriger> <neuer>`. Stand jetzt: ad11ace5f ⊂ 3dad955a1 ⊂ b8bed05fb ⊂ 0f1b13f0c ⊂ 4e04d8064 ⊂ 6da8927e0 ⊂ 9c0bf61d7 ✓. **Achtung:** Das erste FERTIG r363.4s `deea68a79` (6536940339) ist überholt. Es ist Vorfahr des neuen Kopfes und wird nicht einzeln deployt.

### 1a. Migrationen r363.4s, in Einspielreihenfolge (Dateiname)

Prod trägt als jüngste Migration `20261031144500_k1_eigen_viele_woche_einmal_parsen` (aus r363.3). **20 der 22 neuen Zeitstempel liegen darunter**, Deploy spielt sie also **außer der Reihe** ein. Alle 22 sind auf Prod **nicht** eingespielt. Zwei davon (`099700`, `124000`) wurden im Zug nachträglich geändert. Das ist erlaubt, weil sie nicht eingespielt sind (Urteile 6538635853, 6538678038). `db-manifest vergleich` auf dem Kopf: rc 0, 0 écart, 2267 akzeptiert.

| # | Migration | Lage |
|---|---|---|
| 1 | `20261031099600_k4_kopf_stand_fiche` | unter 144500 → außer der Reihe |
| 2 | `20261031099700_lohn_zuschlaege_bearbeiten_recht` | unter 144500 → außer der Reihe |
| 3 | `20261031099860_azk_einstellungen_lesen_schreiben` | unter 144500 → außer der Reihe |
| 4 | `20261031099910_erloes_schicht_zuordnung_recht` | unter 144500 → außer der Reihe |
| 5 | `20261031110000_k4_ma_einblenden_verborgenes_bleibt` | unter 144500 → außer der Reihe |
| 6 | `20261031122000_w1k2_waechter_uhr` | unter 144500 → außer der Reihe |
| 7 | `20261031123500_qcm_k12_8b_papierkorb_taegliche_purge_mit_sicherung` | unter 144500 → außer der Reihe |
| 8 | `20261031123600_qcm_e1_glocke_absender_tor` | unter 144500 → außer der Reihe |
| 9 | `20261031123601_qcm_e2_glocke_nur_aus_der_app` | unter 144500 → außer der Reihe |
| 10 | `20261031123700_k05_4b_einsatzplaner_standard_weg` | unter 144500 → außer der Reihe |
| 11 | `20261031123710_c13_rolle_folgt_profilwechsel` | unter 144500 → außer der Reihe |
| 12 | `20261031123720_c15_anon_tuer_zu` | unter 144500 → außer der Reihe |
| 13 | `20261031123730_c14_nur_aktives_profil` | unter 144500 → außer der Reihe |
| 14 | `20261031123800_c12_ein_konto_je_akte` | unter 144500 → außer der Reihe |
| 15 | `20261031124000_k3_dokumente_vorversionen_archiv` | unter 144500 → außer der Reihe |
| 16 | `20261031124001_k3_dokument_kette_archiv` | unter 144500 → außer der Reihe |
| 17 | `20261031137000_qcm_r2_einzelrechte` | unter 144500 → außer der Reihe |
| 18 | `20261031138100_qcm_b7_urlaubkonto_recht` | unter 144500 → außer der Reihe |
| 19 | `20261031138200_qcm_c3_el_ohne_lohn_je_person` | unter 144500 → außer der Reihe |
| 20 | `20261031138300_qcm_c3_verlauf_ohne_fixgehalt` | unter 144500 → außer der Reihe |
| 21 | `20261031146100_k1_baustellen_adresse_recht` | nach 144500 |
| 22 | `20261031150000_qcm_r1_rechte` | nach 144500 |

### 1b. Nicht in r363.4s → r363.5 (mit Grund)

Schluss für die Aufnahme war **05:15Z** (Auftrag des Koordinators). Köpfe per `ls-remote` 05:16Z. Nichts davon ist verworfen. Wer ein GRÜN hat, behält es für r363.5.

| Zweig | Kopf | Stand | Grund nicht in r363.4s |
|---|---|---|---|
| `fix/urlaubverw-sieben-tage` (FEHLER 73) | `39c3aff0e` | GRÜN 6538733901 | Montage-Ergebnis mit neu erzeugtem `gate-sweep.json`: banc fail 49→51, drei gs0-Klauseln rot (6538892724). Probe `wip/k1-train-4` `7ce3db8f3`. Braucht ein Bank-Delta |
| `fix/rueckweg-abwesenheit` (FEHLER 71) | `5a7c197cc` | wip, kein Urteil | nicht prüfreif bis 05:15Z (6539263631) |
| `fix/inhaber-zuschlaege-euro-uez` (ÜZ) | `f97037f4d` | GRÜN 6539201255, **1 bindende Auflage** | Ziel r363.5 (Koordinator 6539219580). ÜZ-Lauf `uez-nach-8h.mjs` erst mit diesem Kopf |
| `fix/inhaber-azk-grundlohn-css` | `c7fc95667` | GRÜN 6539325449 | Ziel r363.5 (Nachzug K1-LOHN-NACHZUG), Urteil 05:1xZ |
| `feat/ln-vorbereitung-zuschlaege-k1` | `e9b879238` | Nachzug läuft | GRÜN nur auf `a4c3daa47` (6533882368). Nicht ersetzt durch DOK-SCHLANK `eddf45744` |
| `fix/rechte-zurueck-27-10-journal` (+ `-auflagen` `7ab10818f`) | `f6d61a67f` | GRÜN 6539024244 | r363.5 nach 6538586910 / 6538915789. Deploy-Bedingung 6533606814 gilt |
| `fix/rep-frist-29-02` (B-01) | `25a45d8a7` | GRÜN 6539331131 | Ziel r363.5 (RENDU 6539151949) |
| `fix/auflagen-fehler69-vermerk` (B-11) | `99b54567d` | GRÜN 6539403044 | Ziel r363.5 (RENDU 6539173366) |
| `fix/m16-kette-wurzel` | `fb2c97120` | RENDU 6539268791 | kein Urteil, Ziel r363.5 |
| `fix/signatur-pad-quer` (B-04) | `fc0d2f950` | Neubau (Inhaber: „trop moche“) | kein Urteil |
| `fix/luecken-statistik` | `1f5e50751` | gehalten | 2 Produktionskonflikte (`ProjekteBereich.jsx`, `StatistikBereich.jsx`), Entscheid des Autors |

### 1c. r363.5 `6da8927e0` (`ext/train-r363.5`): Migration, Zweige, Auflagen

Basis r363.4s `4e04d8064` ⊂ Kopf ✓ (`git merge-base --is-ancestor 4e04d8064 6da8927e0`, rc 0). **26 Zweig-Merges** (`git log --merges --first-parent 4e04d8064..6da8927e0`; jeder zweite Elternteil = gelisteter Kopf, 26/26), dazu 11 Register-Commits der Kette. Montiert von K1-TRAIN-5 (bis ~08:44Z), K1-TRAIN-6 (bis ~09:08Z) und K1-TRAIN-7 (FEHLER 80). Aufnahmeschluss 09:30Z, Kopf seitdem eingefroren. Zeilen `App.jsx` / `styles.js` / `roles.js`: **22520 / 21440 / 1901**, unverändert gegenüber r363.4s.

**Migration (1), in Einspielreihenfolge, nach den 22 aus §1a:**

| # | Migration | Lage | Herkunft |
|---|---|---|---|
| 23 | `20261031127000_c1b_ma_chat_konv_wie_27_10` | unter 144500 und unter `150000` (jüngste aus r363.4s) → **außer der Reihe** | `fix/rechte-zurueck-27-10-journal` `f6d61a67f` (C1.b « retire », nur `chat:konv:*`; der Datenteil C1.b läuft über `scripts/rechte/zurueck-auf-27-10.mjs`, §3) |

`db-manifest vergleich` auf dem Kopf: rc 0, 0 écart, 2267 akzeptiert.

**Zweige, je GRÜN auf genau dem montierten SHA** (Kopf vor jedem Merge per `ls-remote` geprüft):

| # | Merge | Zweig | Kopf | Urteil(e) |
|---|---|---|---|---|
| 1 | `13a7c4600` | `fix/inhaber-zuschlaege-euro-uez` (ÜZ in Euro/h, K1E) | `f97037f4d` | #43:6539201255, FERTIG 6539681550, 1 bindende Auflage |
| 2 | `f9b124d29` | `fix/inhaber-azk-grundlohn-css` (AZK Grundlohn + CSS) | `c7fc95667` | #43:6539325449, Nachtrag 6539528592 |
| 3 | `ea982ec11` | `feat/ln-vorbereitung-zuschlaege-k1` (LN-Zuschläge) | `13db31636` | #43:6539671581 + #43:6539737291 (A1 Optik) |
| 4 | `ce61f2a27` | `fix/rechte-zurueck-27-10-journal` (Rechte-Rückweg 27.10. + -auflagen 7ab10818f) | `f6d61a67f` | #43:6539024244; -auflagen #43:6533577093 |
| 5 | `b7b2c2ae9` | `fix/rep-frist-29-02` (B-01) | `25a45d8a7` | #43:6539331131 |
| 6 | `0cf56f57c` | `fix/auflagen-fehler69-vermerk` (B-11) | `99b54567d` | #43:6539403044 |
| 7 | `d8005ed15` | `fix/m16-kette-wurzel` (M16-Kette) | `fb2c97120` | #43:6539811251 |
| 8 | `a7d4bf2b2` | `fix/up-regel-stichtag` (B-05) | `649488cf0` | #43:6539836465 |
| 9 | `6478b2d21` | `feat/ln-korrektur-grundliste` (B-06, Delta A1) | `cd903e898` | #43:6539961685 (Vor-Urteil 6539831995) |
| 10 | `2d335df13` | `fix/urlaubverw-sieben-tage` (FEHLER 73, URLAUBVERW-TAGE, Montage-Delta) | `2bae1ef59` | #43:6540062560 |
| 11 | `2f99cbcc5` | `fix/rueckweg-abwesenheit` (FEHLER 71, Rückweg Abwesenheit) | `3329c01ba` | #43:6540049690, A1 bindend |
| 12 | `4d525ffaf` | `feat/lohn-sammel-ruecknahme` (B-02, FEHLER 70, Schalter AUS) | `491f13482` | #43:6539961510, 3 Auflagen |
| 13 | `b1ffd0255` | `fix/madokument-zeilen-r3635` (FEHLER 75, Zeilen-Bank 509->515) | `eb8689cd2` | #43:6540139179, 2 Doku-Auflagen |
| 14 | `f7112ab9b` | `test/n304-sieben-orte` (B-09, n°304 sieben Orte) | `7a89add49` | #43:6540264127 |
| 15 | `27e5acc74` | `fix/d15-testkonten-bezug` (B-08, D15 Testkonten-Bezug) | `89b306899` | #43:6540291579, 1 Auflage r363.6 |
| 16 | `5473efdd9` | `wip/k1-train-5` (Montage-Delta FEHLER 76 n91 + FEHLER 73xM16 Beispielname; Prüftext jetzt '0 bis 100,00 € pro Stunde') | `1cbebbc3f` | #43:6540488509 |
| 17 | `dc1bdb78b` | `fix/b02-auflagen` (B-02-Auflagen) | `a0d38ff38` | #43:6540443067, 3 Auflagen |
| 18 | `987578cec` | `docs/cockpit-beschreibung-neu` (B-10, Cockpit-Beschreibung) | `badc3a9cd` | #43:6540452073 |
| 19 | `20166fbb2` | `fix/azk-grundlohn-szenario-rot` (AZK-Szenarien D7/167) | `0dcfa141a` | #43:6540607498 |
| 20 | `a10a36064` | `feat/azk-auszahlung-einstellungen` (B-13, Vereinigung aktionen.js) | `bf5bb4292` | #43:6540630853 |
| 21 | `44337c20e` | `fix/signatur-pad-quer` (B-04, FEHLER 39/21 quer, K1E-15) | `8aac20a7b` | #36:6540632137, Auflagen |
| 22 | `a5cdf727c` | `fix/b6-drehbuch-fuenf-tage` (B-03, K1E-11, B6-Drehbuch fünf Tage) | `0e50d8086` | #43:6540701470 |
| 23 | `75424f5ce` | `fix/b02-auflagen-2` (B-02-Auflagen-2) | `dffe66b43` | #43:6540880551, 3 nicht bindende Auflagen |
| 24 | `600010cd4` | `feat/azk-auszahlung-folge` (B-13-Folge, Pflichtgrund Vormonat, DATEV-Sperre) | `c76a514ae` | #43:6541059809 (Koordinator: in r363.5, wenn sauber) |
| 25 | `10d4de74b` | `fix/css-qualitaet-2` (FEHLER 78, CSS, Vereinigung styles.js) | `c2e20c252` | #43:6541131138 |
| 26 | `6da8927e0` | `wip/k1-train-5` (Montage-Delta FEHLER 80, Zeilenriegel `b13-folge-azk.test.jsx:130` 2784→2807) | `7b120b80e` | #43:6541463392 (K4-PRÜFER-41), ZU 6541619936 |

**Bindende Auflagen (halten den Zug nicht auf, gelten für Deploy und Nachfolger):**
- **LN-Zuschläge A1 (K1-PRÜFER-R5, 6539737291) — vor dem Deploy, der das Feld ausliefert, also vor r363.5 in Prod:** Das Feld „ÜZ im Leistungsnachweis ab“ (KundenStammdaten) ist ungestylt (22 px, Browser-Rahmen), weil `GeduldigesFeld` das `<input>` in `<span class="gf">` legt und `.kst-feld>input` (styles.js) nicht greift. Abhilfe laut Urteil: Selektor um `,.kst-feld>.gf>input,.kst-feld>.gf>textarea` erweitern (zeilenneutral, 21440 bleibt), dazu ein Höhen-Wächter ≥ 44 px. **Auf `6da8927e0` NICHT erfüllt** (`grep -c "kst-feld>.gf>input" src/styles.js` = 0; CSS-2 hat es nicht mitgenommen). Besitzer: K1-CSS-AUDIT bzw. ein kleiner eigener Zweig, Ziel r363.6 oder Hotfix vor Deploy r363.5.
- **ÜZ Auflage 1 (K4-PRÜFER-24, 6539201255):** zwei Bank-Klauseln, die die Nachzug-Konfliktzeilen in `NachweisTab` und `App.jsx` l.289/290 festnageln. Bank-Lücke, kein Produktionsfehler. Auf dem Kopf nicht gebaut. Ziel r363.6.
- **FEHLER 71 A1 (K4-PRÜFER-31, 6540049690):** `selbstrueckzugAn(schalter)` lässt sich vom Aufrufer überstimmen (`src/modules/abwesenheit/repository.js:236`). Heute ohne Aufrufer in Prod, gefahrlos. Sobald ein Schirm die Tür ruft, darf er `schalter` nicht mitgeben; ein Satz an der Quelle fehlt noch. Dann gilt die Foto-Pflicht.
- **AZK „Abbau bezahlt“ (K1-PRÜFER-R6, 6541059809; Koordinator):** den Schalter erst einschalten, wenn LohnabzuegeTab (AZK-Karte durchreichen) und der Zahlweg für reine Büro-Kräfte nachgezogen sind (AZK-Folge-2). Geld-Schalter B-13 bleibt **AUS**.
- **B-02 Sammel-Rücknahme (6539961510, 6540443067, 6540880551):** Schalter bleibt **AUS**. Auflagen 1–3 aus P30 sind über `fix/b02-auflagen` und `-2` erledigt; die drei Auflagen von P36 sind nicht bindend.
- **B-08 (K1-PRÜFER-R8, 6540291579):** nicht blockierend, Folgearbeit r363.6 (`bezifferteListe` Standard `kontoBezug`).
- **Pad B-04 (K4-PRÜFER-35, 6540632137):** Auflagen für den Nachzug, keine blockiert (u. a. Auflage 5 Rest: `.off-leiste`, `.modal-bg`, `.k2-modal`, `.wtoast`).
- **FEHLER 75 (K4-PRÜFER-32, 6540139179):** zwei Doku-Auflagen (Herkunfts-SHA im Kommentar; veraltete LAUF-4-Zitate von `MaDokument.jsx` über `leser-anker-poser.mjs`).
- **AZK-Schalter (Koordinator #43 6541509503, 6541613983):** In r363.5 stehen die AZK-Schalter auf **AUS**. Der Inhaber-Entscheid **EIN** kommt mit `feat/azk-auszahlung-folge-3` in r363.6.
- **Material-Rückgabe-Befund (6541425909, 6541613983):** Der Fix ist **nicht** in r363.5. Er kommt mit r363.6.

**Shards (8/8 auf genau `6da8927e0`, `--pool=forks --maxWorkers=1`, `dist/` auf demselben `src/`, 09:15:36Z–10:37:49Z):** Dateien 16 failed / 3944 passed / 1 skipped, **2 ohne Ergebnis** (Worker-Abbruch durch OOM in Shard 1 und 8, `dmesg` belegt: memcg oom-kill) = 3963. Tests 13 failed / 46474 passed / 3 expected fail / 51 skipped (46548). Alle 16 roten Dateien habe ich einzeln nachgefahren:
- **Last, allein grün (7):** `f2-dateien`, `f2-unterkunft-16`, `harmonie-auf-akzent`, `c14-nur-aktives-profil`, `train3-train4-sequence`, `r34-ma-dokumente-linear`, `w4-rechte-einheit`.
- **Last, allein weiter Zeitgrenze im Hook (1):** `bugs947/l15/t2-app-state-lesen-sensible-schluessel`. Stand schon in r363.4s auf der Last-Liste.
- **Umgebungsartefakt (1):** `datenschutz/w1a-datenschutz` ①. Ursache ist `.git/info/exclude` der K1-Maschine (wie FERTIG r363.4s §1a).
- **ECHT ROT, M16-Klasse (5 Dateien, 6 Klauseln):** veraltete Quelltext-Zusagen nach `fix/m16-kette-wurzel` (`5f227f484`, Anlage nach `src/modules/verwaltung/mitarbeiterAnlegen.js`). Betroffen: S45 ㉑, S21 ⑩, `helfer-standard-meldung-10`, KONF2-S21 ④, `lauf4/woche3` ⑨⑬ (Geste `2026-12-10|verwaltung|mitarbeiter-anlegen|M16#woche3`). Das Verhalten ist richtig (`m16-kette-wurzel.test.js` grün). **Bank-Delta r363.6, Besitzer gesucht.**
- **ECHT ROT, ÜZ (1):** `audit-schirm-rendu` „lohn/ZuschlagRegelZusatz“: `aucun composant par défaut`. Die Datei hat nur benannte Exporte, sie kommt aus `fix/inhaber-zuschlaege-euro-uez` (`d1c1212ee`). Bank-Lücke, r363.6.
- **ECHT ROT, Rechte-Rückweg (1):** `gpt-retest/retest-chat-bilanz-pglite` ③ (:115). Die Mutationsprobe findet keine Rolle mit < 4 Chat-Schlüsseln mehr, alle 16 sehen 4. Gelesene, nicht gegengeprüfte Herkunft: Migration `20261031127000_c1b_ma_chat_konv_wie_27_10` (C1.b « retire », Teilnahme-Prüfung `chat:konv` fällt). Die Voraussetzung der Bank ist durch den Entscheid überholt. Bank-Delta r363.6.
- **UNGEMESSEN (OOM-Kill, auch allein):** `lauf4/m4-rejeu-des-presumes`, `r351/dossiers-schreibrecht-pglite`, `ext03/dokumente-wache-kosten-pglite`. Die Maschine hat den Worker getötet (memcg, 1–4 G frei, Last 20–31). Nachmessung auf einer ruhigen Maschine: Kontrolle oder Deploy.
- **Zweiter Lauf Shard 1/8 (JSON-Bericht):** zusätzlich Last-Rote `w4/r31-schreibmatrix-luecken` (Hook) und `r34-kraftstoff-geste`, `fileindex-bereinigen` (allein grün).

**Tore und gate-sweep auf dem Kopf (FEHLER-1 6541330925 ①, beide Zahlen):** `liens.mjs --plan --controle` **0**, `refus-motif-leer.mjs` **0**. **Tor-Stand:** 708 Tore · 4430 grün · **0 rot** · 3358 ohne. **Bank-Spalte:** 2893 pass · **51 fail** · **2777 blockiert** · 158 ohne Objekt · 1909 nicht gespielt (Summe je 7788 = 708 × 11).

### 1d. Nicht in r363.5 → r363.6 (Aufnahmeschluss 09:30Z, kein Verwerfen, R1)

Kanäle #43/#36 um 09:30Z gelesen: Für r363.5 ist kein weiteres GRÜN offen.

| Zweig | Kopf | Stand | Grund |
|---|---|---|---|
| `feat/c15-direkt` | `5426718d4` | GRÜN K4-PRÜFER-38 (6541463184) | Ziel r363.6 |
| `feat/c15-e16` | `b508dae24` | GRÜN K4-PRÜFER-39 (6541420862), 2 Auflagen | Ziel r363.6 |
| `feat/c15-e18` | `fa0369220` | GRÜN K4-PRÜFER-39 (6541429625) | Ziel r363.6 |
| `feat/c15-e22-12` | `cf3eaa608` | GRÜN K4-PRÜFER-40 (6541460018) | Ziel r363.6 |
| `feat/c15-e23` | `94fe7dc6a` | GRÜN K4-PRÜFER-39 (6541645413) | Ziel r363.6 |
| `feat/c15-e20` | `94bbfc0e1` → Delta `605d679ab` | ROT K4-PRÜFER-40 (6541459136), FEHLER 81 | Ziel r363.6 |
| `feat/azk-auszahlung-folge-2` / `-3` | `b8e260b23` / im Bau | RENDU 6541488815, Prüfer gestellt | Ziel r363.6 (AZK-Schalter EIN) |
| `fix/abwesenheit-erfassen-audit` (K1-ABW-AUDIT) | im Bau | – | Ziel r363.6 (Lücke `abwesenheitTor.erfassen` AUDIT + IDEMPOTENCE) |
| `feat/wochenplan-mobil-premium`, Material-Fix, Ausgabe/Rückgabe, Unterkunft-Navi | im Bau | – | Ziel r363.6 |
| `fix/luecken-statistik` | `1f5e50751` | gehalten | 2 Produktionskonflikte, Entscheid des Autors |

### 1e. r363.6 `9c0bf61d7` (`ext/train-r363.6`): Migrationen, Zweige, Auflagen (K1-TRAIN-8)

Basis r363.5 `6da8927e0` ⊂ Kopf ✓ (`git merge-base --is-ancestor 6da8927e0 9c0bf61d7`, rc 0); r363.5.1 (Hotfix `2af984358`, PROD seit ~12:35Z) ⊂ Kopf ✓ (Merge `d1204ae36`). **45 Zweig-Merges** (`git log --merges --first-parent 6da8927e0..9c0bf61d7`; zweiter Elternteil = gelisteter Kopf, 45/45), dazu 2 Register-Commit(s) der Kette. Aufnahmeschluss 14:00Z (letzter Merge D8 13:57:51Z); danach nur die Ausnahme FEHLER 96 (Koordinator 6544549071). Je Zweig der neueste SHA mit GRÜN auf genau diesem SHA, `ls-remote` vor jedem Merge, Merge statt Rebase. Zeilen App.jsx/styles.js/roles.js **22520/21440/1901** unverändert; jeder Zweig ist an diesen drei Dateien eine reine Ersetzung (n+/n−).

**Migrationen (42, alle neu (A), keine eingespielte geändert, keine Dublette), in Einspielreihenfolge (Dateiname), nach den 23 aus §1a/§1c.** Eingespielt auf Staging/Prod für den 31.10. sind nur 010000–150000 (Deploy):

| # | Migration | Lage | Herkunft |
|---|---|---|---|
| 1 | `20261031110300_k4_material_qr_kennung` | unter `150000` (eingespielt bis 150000) → **außer der Reihe** | `fix/material-qr-je-artikel` `2048d05f4` |
| 2 | `20261031151000_k1_material_rueckgabe_einreichen` | über 150000 | MAT3 `7c965cfa5` über U4 `f44400c9c` |
| 3 | `20261031151100_k1_material_rueckgabe_grenzen` | über 150000 | MAT3 `7c965cfa5` über U4 `f44400c9c` |
| 4 | `20261031151200_k1_material_rueckgabe_server_werte` | über 150000 | MAT3 `7c965cfa5` über U4 `f44400c9c` |
| 5 | `20261031151300_k1_material_rueckgabe_mengengrenze` | über 150000 | MAT3 `7c965cfa5` über U4 `f44400c9c` |
| 6 | `20261031151400_k1_material_freigabe_linear` | über 150000 | MAT3 `7c965cfa5` über U4 `f44400c9c` |
| 7 | `20261031160000_c15_direkt_anon_funktionen_zu` | über 150000 (die alten U1-Nummern 1600xx sind umnummeriert, A1 R13) | C15 direkt `5426718d4` |
| 8 | `20261031160100_c15_e16_ma_lesung_dispo_interna` | über 150000 (die alten U1-Nummern 1600xx sind umnummeriert, A1 R13) | C15 E16 `b508dae24` |
| 9 | `20261031160200_c15_e18_schreibmatrix_luecken` | über 150000 (die alten U1-Nummern 1600xx sind umnummeriert, A1 R13) | C15 E18 `fa0369220` |
| 10 | `20261031160300_c15_e20_finanzen_rentabilitaet` | über 150000 (die alten U1-Nummern 1600xx sind umnummeriert, A1 R13) | C15 E20 `3dba34334` |
| 11 | `20261031160400_c15_e22_12_ki_recht` | über 150000 (die alten U1-Nummern 1600xx sind umnummeriert, A1 R13) | C15 E22-12 `cf3eaa608` |
| 12 | `20261031160500_c15_e19_chat_abteilungen` | über 150000 (die alten U1-Nummern 1600xx sind umnummeriert, A1 R13) | C15 E19 `6576a151e` |
| 13 | `20261031160600_c15_e21_server_entscheiden` | über 150000 (die alten U1-Nummern 1600xx sind umnummeriert, A1 R13) | C15 E21 `0618f7d2c` |
| 14 | `20261031160700_c15_e22_14_struktur_nur_dispo` | über 150000 (die alten U1-Nummern 1600xx sind umnummeriert, A1 R13) | C15 E22-14 `45b4d5d02` |
| 15 | `20261031161100_u1_kern_schreib_zeile` | über 150000 | U1 KERN v2c `c52db4b7b` |
| 16 | `20261031161200_u1_eventlog_schreib_zeile` | über 150000 | U1 KERN v2c `c52db4b7b` |
| 17 | `20261031161300_u1_kern_v2` | über 150000 | U1 KERN v2c `c52db4b7b` |
| 18 | `20261031161400_u1_eventlog_v2` | über 150000 | U1 KERN v2c `c52db4b7b` |
| 19 | `20261031161500_u1_kern_v2b` | über 150000 | U1 KERN v2c `c52db4b7b` |
| 20 | `20261031163310_u3_lohnsaetze_zeile_anmelden` | über 150000 | U3 `15f7a87f6` |
| 21 | `20261031163320_u3_kaskade_journal_zeile_anmelden` | über 150000 | U3 `15f7a87f6` |
| 22 | `20261031163330_u3_praesenz_zeile_anmelden` | über 150000 | U3 `15f7a87f6` |
| 23 | `20261031163340_u3_notifv2_zeile_anmelden` | über 150000 | U3 `15f7a87f6` |
| 24 | `20261031171000_u2_dokumente_schreib_zeile` | über 150000 | U2 `e86205817` |
| 25 | `20261031171100_u2_akten_schreib_zeile` | über 150000 | U2 `e86205817` |
| 26 | `20261031171200_u2_dossiers_schreib_zeile` | über 150000 | U2 `e86205817` |
| 27 | `20261031171300_u2_dokumente_ein_update` | über 150000 | U2 `e86205817` |
| 28 | `20261031171400_u2_eigene_tuer_akten` | über 150000 | U2 `e86205817` |
| 29 | `20261031171500_u2_mehr_eintrag_regeln` | über 150000 | U2 `e86205817` |
| 30 | `20261031171600_u2_endliste_unterschrieben` | über 150000 | U2 `e86205817` |
| 31 | `20261031173310_u3_lohnsaetze_saetze_und_zeile` | über 150000 | U3 `15f7a87f6` |
| 32 | `20261031180000_u4_material_schreib_zeile` | über 150000 | U4 `f44400c9c` |
| 33 | `20261031190000_umzug_u5_fuelreq_schreib_zeile` | über 150000 | U5 `4202ede2e` |
| 34 | `20261031190100_umzug_u5_tankbelegzuordnung_schreib_zeile` | über 150000 | U5 `4202ede2e` |
| 35 | `20261031190200_umzug_u5_fuelwk_schreib_zeile` | über 150000 | U5 `4202ede2e` |
| 36 | `20261031190300_umzug_u5_fuelreq_geld_teile_blob` | über 150000 | U5 `4202ede2e` |
| 37 | `20261031500000_umzug_d5_stammdaten_zeilen` | über 150000 | D5 `eb1e7a758` |
| 38 | `20261031500100_umzug_d5_domaenen_anmelden` | über 150000 | D5 `eb1e7a758` |
| 39 | `20261031500200_umzug_d5_regeln` | über 150000 | D5 `eb1e7a758` |
| 40 | `20261031510000_umzug_d6_zeilen_ziele` | über 150000 | D6 `63a0b7e4a` |
| 41 | `20261031520000_umzug_d7_zeilen_anmelden` | über 150000 | D7 `687b9df74` |
| 42 | `20261031530000_umzug_u8_kv_zeilen_domaenen` | über 150000 | D8 `c7a404558` |

`db-manifest vergleich` auf dem Kopf: rc 0, 0 écart, 2445 akzeptiert. `manifest-abweichungen.json`: nur Schlüssel ergänzt (3-Wege-Vereinigung, Abbruch bei Wertkollision), `ausstehend` 204 → 231.

**Zweige:**

| # | Merge | Zweig | Kopf | Urteil / Herkunft |
|---|---|---|---|---|
| 1 | `f10e50492` | `feat/c15-direkt` | `5426718d4` | C15 direkt, P38 #43 6541463184 |
| 2 | `08ed25687` | `feat/c15-e16` | `b508dae24` | C15 E16, P39 #43 6541420862 |
| 3 | `874633c9f` | `feat/c15-e18` | `fa0369220` | C15 E18, P39 #43 6541429625 |
| 4 | `b5bdbf246` | `feat/c15-e22-12` | `cf3eaa608` | C15 E22-12, P40 #43 6541460018 |
| 5 | `14f1e81e3` | `feat/c15-e19` | `6576a151e` | C15 E19, P44 #43 6541992842 |
| 6 | `27e9d894d` | `feat/c15-e20` | `3dba34334` | C15 E20 FEHLER 81, R15 #43 6542418657, Manifest-Union A4 |
| 7 | `5f462cae7` | `feat/c15-e21-server` | `0618f7d2c` | C15 E21, P47 #43 6542233622 |
| 8 | `c3a5fc6f4` | `feat/c15-e22-14` | `45b4d5d02` | C15 E22-14, P56 #43 6542472028 |
| 9 | `551d1f8a0` | `feat/c15-e23` | `94fe7dc6a` | C15 E23, P39 #43 6541645413, ENTSCHIEDEN |
| 10 | `5b7d76430` | `fix/fehler82-s21-anker` | `46a1a15bf` | FEHLER 82 Delta 81707248c R11 #43 6542232108 + B1 R17 #43 6542512726 |
| 11 | `1e83ea903` | `fix/fehler82-woche3` | `cc800b999` | FEHLER 82 Kl. 5/6 Weg (a), R21 #43 6543053954 |
| 12 | `03a8748f9` | `fix/fehler83-sans-defaut` | `076506e9d` | FEHLER 83, R21 #43 6543065901, Auflage N1 |
| 13 | `cc8446217` | `fix/fehler84-chat-bilanz-probe` | `10bdcde45` | FEHLER 84, R22 #43 6542850463 |
| 14 | `a9995c07c` | `fix/abwesenheit-erfassen-audit` | `084338d82` | ABW Audit, R22 #43 6543036224 |
| 15 | `3a92c42e3` | `fix/material-qr-je-artikel` | `2048d05f4` | Material-QR je Artikel, P49 #43 6542326397; ANKER-APP-A-POSER.md --ours, Kette erzeugt neu |
| 16 | `45e32d020` | `feat/wochenplan-mobil-premium` | `073022f34` | Wochenplan Phase 1+2, P55 #43 6542449998 |
| 17 | `47597f388` | `feat/postfach-ordnung-kw` | `baafadf87` | Postfach, P57 #43 6542610663 |
| 18 | `23c938058` | `feat/akten-ordnung-kw` | `d70d07750` | Akten, P57 #43 6542641613 |
| 19 | `4502b1ff8` | `feat/unterkunft-navigation-kw` | `45dce32eb` | UKN FEHLER 85, R24 #43 6542961415 |
| 20 | `0380e892d` | `feat/ln-ausgabe-rueckgabe-kw` | `61862a719` | LN-AR, R20 #43 6542819610 + P63 #43 6542991312 |
| 21 | `11782fe66` | `feat/material-ausgabe-rueckgabe-kw` | `34ba91622` | Material-AR FEHLER 87, R20 #43 6542969028 |
| 22 | `712a79355` | `feat/kraftstoff-ausgabe-rueckgabe-kw` | `adea2b1dc` | Kraftstoff-AR FEHLER 86, P61 #43 6542813148 |
| 23 | `4f3200d9b` | `feat/azk-auszahlung-folge-2` | `b8e260b23` | B-13 Folge-2, P42 #43 6541829948 + Nachtrag 6541900980 |
| 24 | `d4468e337` | `feat/azk-auszahlung-folge-3` | `e27bf4089` | B-13 Folge-3, AZK-Standard EIN laut Inhaber 6541509503, P42 #43 6541965518 |
| 25 | `d1204ae36` | `fix/frische-woche-r363` | `2af984358` | Hotfix frische Woche r363.5.1, R25 #43 6543060193 |
| 26 | `e857b9fd5` | `feat/umzug-u1-eventlog` | `c52db4b7b` | U1 KERN v2c, R13 #43 6543001384 GRUEN fuer AUS, Schalter AUS; Manifest additiv |
| 27 | `8a96f101b` | `feat/umzug-u2-dokumente` | `cd46da526` | U2 Dokumente, Deploy-GRUEN AUS (Liste K1 12:00Z), Schalter AUS; Manifest additiv — **danach U2 `e86205817` (#37), kein Vorfahr, konfliktfrei** |
| 28 | `24e80a3e2` | `feat/umzug-u5-stammdaten` | `eb1e7a758` | D5 Stammdaten auf KERN v2c, Deploy-GRUEN 88/88 manifest 0 (K1 12:10Z), Schalter AUS; Manifest additiv |
| 29 | `5ec4e8381` | `feat/ma-start-premium` | `15596f01d` | MA-Premium, R23 #43 6543071447; DELTA 2 2c6a59e96 ohne Urteil — **Vorfahr von Δ3 (#36)** |
| 30 | `ed98fc528` | `feat/ma-start-premium` | `34a1d32cc` | MA-Premium DELTA 2, R23 Nachtrag #43 6543216895 — **Vorfahr von Δ3 (#36)** |
| 31 | `adbcd4880` | `fix/wochenplan-woche-zeit-telefon` | `1074a2c33` | Wochenplan Telefon-Delta, R28 #43 6543390711 |
| 32 | `0bb81747f` | `feat/umzug-u6-zeiten` | `63a0b7e4a` | D6 Zeiten auf KERN v2c FEHLER 88, R14 Nachtrag 3 #43 6543245098, Schalter AUS; Manifest additiv |
| 33 | `c3702ebae` | `feat/umzug-u7-antraege-ln-kraftstoff` | `687b9df74` | D7 auf KERN v2c, Deploy-GRUEN AUS (K1 12:35Z), Schalter AUS |
| 34 | `f6d5fa57f` | `feat/umzug-u5-kraftstoff` | `4202ede2e` | U5 Kraftstoff auf KERN v2c, Deploy-GRUEN AUS (K1 12:35Z) + R27 #43 6543644960 (AUS und EIN), Schalter AUS |
| 35 | `5b5e6ee06` | `fix/fehler91-torort-definition` | `265a3850e` | FEHLER 91, R32 #43 6543463427, Auflagen N1-N4 nicht blockierend |
| 36 | `5b34315b2` | `feat/ma-start-premium` | `abe128551` | MA-Premium DELTA 3, R30 #43 6543486894 |
| 37 | `48cba8f30` | `feat/umzug-u2-dokumente` | `e86205817` | U2 Dokumente neu, Deploy-GRUEN (K1 12:46Z), Mig 171600, Schalter AUS |
| 38 | `13ffa5f3e` | `fix/ln-zuschlaege-feld-stil` | `1e13e4cf1` | LN-Zuschlaege A1 Feldstil, R33 V3 #43 6543750169 |
| 39 | `0a2b3411f` | `fix/r363-5-bank-veraltet` | `53130ef58` | BANK6 Bank-Deltas r363.5, R29 #43 6543760287 |
| 40 | `7e3e7746b` | `fix/audit-materialqr-sans-defaut` | `f12a5b21e` | audit-schirm-rendu MaterialQrCodes, R29 #43 6543760287 |
| 41 | `6ba1f7ad3` | `feat/umzug-u3-lohn` | `15f7a87f6` | U3 Lohn auf KERN c52, R26 Nachtrag 2 #43 6543799098 GRUEN AUS, Schalter AUS |
| 42 | `40231871b` | `feat/umzug-u4-material` | `f44400c9c` | U4 Material + MAT3 7c965cfa5, R27 #43 6543933798, MAT3 Deploy-GRUEN, Schalter AUS (material:rueckgabe_nachholen AUS); Manifest additiv; MaterialMaBereich.jsx Importzeile als Namens-Vereinigung, erlaubt K1 13:16Z |
| 43 | `928c0b803` | `wip/k1-train-8` | `d21af7591` | Montage-Delta b13-folge2 Zeilenriegel 2807, R35 #43 6543954343 (rechteKatalog-Teil zurueckgenommen) |
| 44 | `9f03c003a` | `feat/umzug-u8-betrieb` | `c7a404558` | D8 Betrieb auf KERN c52 FEHLER 89/94, R31 #43 6543630748 + Nachtrag 6544228080, T1 main.jsx:12 beide Importe, Schalter AUS |
| 45 | `6ac0078c4` | `feat/umzug-u8-betrieb` | `f13645462` | FEHLER 96 Fix D8 (Ausnahme nach Aufnahmeschluss, Koordinator 6544549071), **R38 GRÜN 6544950642**; gate-sweep.json --ours, von der Kette neu erzeugt |

**Konfliktauflösungen der Montage:** `manifest-abweichungen.json` (additiv, 13×) · `ANKER-APP-A-POSER.md` `--ours` (Material-QR; von der Kette neu erzeugt) · `src/main.jsx:12` D5 × D8: beide Importe auf derselben Zeile (erlaubt R31 T1 / Koordinator 13:09Z) · `MaterialMaBereich.jsx` Importzeile als Namens-Vereinigung (U4 × Kopf, erlaubt Koordinator 13:16Z). Kein KERN-Konflikt selbst gelöst.

**Neuere Köpfe ohne GRÜN / nicht montiert (montiert ist der grüne SHA):** `fix/fehler82-m16-zusagen` `3339d44be` (Entscheid #36 6542361185: `46a1a15bf`, enthält `81707248c`) · `feat/umzug-u1-eventlog` → KERN v2d/v2e `e815915e0`/`faa4c2e47` (R13 GRÜN, aber `storage.js`-Konflikt mit U2; ENTSCHIEDEN Koordinator+Deploy 13:11Z: KERN bleibt `c52db4b7b`, v2e → r363.7) · `feat/umzug-u2-dokumente` → `ae7d02977` (U2+faa, r363.7).

**Bindende, nicht blockierende Auflagen (Wortlaut im Urteil):**
- **Alle Schalter AUS** (c15 `read_from[...]`/E16–E23, `schreib_zeile.<domäne>` aller Umzugs-Lose, `material:rueckgabe_nachholen`, B-02). **Ausnahme durch Inhaber-Entscheid, nicht durch den Train:** AZK-Standard „Abbau bezahlt“/„Aufbau ausgezahlt“ **EIN**, „ohne Guthaben“ AUS (Folge-3 `e27bf4089`; Wortlaut « les interrupteurs AZK sur ON et le paiement seulement depuis le solde payable », Koordinator #43 6541509503).
- **Umzug (U1–U5, D5–D8): GRÜN nur für AUS.** EIN erst nach KERN v2e (r363.7; R13 6543001384 D7-Blocker, FEHLER 90) und nach dem KERN-Runbook (`kv_lese_paritaet` + `system.ausstand_*` maßgeblich, Koordinator 6542992775). D8: N1 vor EIN (R31 6543630748). D6: conf↔conf2 nicht blockierend (R14 6543245098). U3: LOW (1)–(4), N5, N6, Punkt 7 vor EIN (R26 6543799098). U2: Auflagen vor dem Umlegen (P59 6542663112). Kein Zweig mit alten `1600xx`-Umzugsdateien (A1 R13): erfüllt.
- C15: E16 2 Auflagen (P39 6541420862) · E21 Doku 7.1 (P47 6542233622) · E22-14 (P56 6542472028) · E23 Auflage 1, Zeile in die Inhaber-Akte `app_config.read_from` (P39 6541645413).
- F82 B1 nicht blockierend (Pin endet mit `logEreignis\b`, R17 6542512726) · F91 N1–N4 (R32 6543463427) · **F83 N1:** benannte Exporte bekommen in `audit-schirm-rendu` keine Props, 4 von 6 „sauberen“ Komponenten malen 0 Zeichen; **kein `f = {}` im Produktivcode auf dieser Grundlage** (R21 6543065901, Koordinator 12:00Z/12:22Z).
- Postfach 2 bindende (P57 6542610663) · Akten 1 bindende (P57 6542641613) · BANK6 1 nicht blockierende (R29 6543760287) · AZK Folge-3 4 nicht bindende (P42 6541965518).
- Ausgabe/Rückgabe: `leser-anker-poser` über den Generator neu erzeugt (Kette, 230 poses) ✓.

**Bekannte Rote mit Besitzer (halten den Zug nicht auf):** **FEHLER 97** `gate-sweep` « hors banc »: KERN c52 schreibt `if(!tuer&&!DEMO&&…`, das Zitat sucht `if(!DEMO&&…`; die Aussage stimmt weiter, nur das Zitat ist veraltet (Besitzer **U1**, behoben in KERN v2e, r363.7, anerkannt 6544215570) · `umzug/kern-eigen-wache-pglite` 2/4 (MA gibt zurück AUS/EIN: die Bank erwartet den Eigen-Weg statt der schmalen MAT3-Tür; Besitzer **U1**, behoben in KERN v2e, r363.7; Koordinator 13:24Z) · `rechte/c15/c15-e21-kennzeichnung` ① 1 (der Server nennt 13 Sonderrechte, `SERVER_GEPRUEFT` 8; die 5 schalterabhängigen von E19/E21 kommen erst mit dem Umlegen der Schalter in die Liste; Besitzer **K1**, r363.7, R35 6543954343) · `lauf4/liens.test.js` **ungemessen**: Der `beforeAll` hat eine eigene Zeitgrenze von 600 s, `liens.mjs` braucht auf dieser Maschine ~22 min, daher 11 übersprungen. In der Kette ist `liens.mjs` rc 0, die Pforte `liens --plan --controle` rc 0. Nachmessung in Deploys Shards.

**Kette, Pforten, Bank auf `9c0bf61d7`:** Kette auf dem Merge `6ac0078c4`, jeder Schritt `> log; echo $?`: `echtzeit-karte` 0 (+`--check` 0) · `ERZEUGEN=1 gate-sweep` 1 (nur FEHLER 97) · `kontrollen` 0, **Fixpunkt nach 2 Passagen** · `liens` 0 (5667 liens, **539 portes sur 539**) · `liens --plan` 0 · `--tabellen` 0 · `--ancres` 0 · `profil-tage` 0 · `joubar` 0 · `leseplan` 0 · `leser-anker --tabelle`/`--lots v3`/`--lots kontrolle` 0 · `leser-anker-poser` 0 (230 poses, 1833 citations) · `wortlaut-abdeckung` 0 · `kontrollen --pruefen` **0** · `db-manifest vergleich` **0**. Vorher Skill-Schritt 3: `recale-un-passage.mjs … src/modules/fahrgemeinschaft/repository.js 6da8927e0`, ein Durchgang, 76 von 79 veralteten Zitaten in `kontrollen.mjs` neu gesetzt (D8 fügt 31 Zeilen ein). Die drei Zeilen, die D8 selbst ändert, liest ⑦ nicht mehr als Fehler (`kontrollen.test.js` 9/9). **Zwei Pforten:** `liens.mjs --plan --controle` **0** · `refus-motif-leer.mjs` **0**. **Bank** (eine Liste, 93 Dateien: `ecran-schirmnamen, kontrollen, kontrollen-motif, liens, ecran-befehle, invarianten-register, code-anker-register, leser-anker, leser-anker-tragen, leser-anker-uebertragen, leser-anker-poser, ecran-p5` + `gate-sweep` + 79 Lotbänke + `woche3`, `design.klassen-existieren`, `m16-kette-wurzel`, `kern-eigen-wache`; `--pool=forks --maxWorkers=1`, nach der Kette): **rc 1 · Dateien 4 rot / 89 grün (93) · Tests 4 rot / 1660 grün / 1 expected fail / 11 übersprungen (1676).** Die 4 roten Dateien stehen alle oben unter „Bekannte Rote“. Thermometer: `JOUBAR 4455/7467 (59,7 %) ; Kopf: 9c0bf61d7 (das Instrument druckt socle 71d168f34) ; instrument scripts/v10/lauf4/joubar.mjs`.

**Tor-Stand und Bank-Spalte (beide Zahlen):** `src/diagnose/gate-sweep.json` neu erzeugt auf dem Kopf (voller Worktree, Bank- und Schirm-Spalte gefüllt). **Tor-Stand** (`summe`): 709 Tore · 4430 grün · **0 rot** · 3369 ohne. **Bank-Spalte** (`summeSpalten.banc`): 2896 pass · **51 fail** · **2775 blockiert** · 157 ohne Objekt · 1920 nicht gespielt (Summe 7799 = 709 × 11). r363.5 zum Vergleich: 708 · 4430 · 0 · 3358 und 2893 · 51 · 2777 · 158 · 1909. „0 rot“ heißt: keiner Tür fehlt eine Klausel. Es heißt nicht, dass keine Zelle rot gespielt ist (51 fail). Die FEHLER-96-Regression (`fgVorschlagRepository.speichern` DOUBLE CLICK) war 14:00–14:48Z auf dem Kopf und ist mit `f13645462` behoben.

**Nicht in r363.6 → r363.7 (Aufnahmeschluss 14:00Z, kein Verwerfen, R1):** KERN v2e `faa4c2e47` (+ R13-B1-Fix) und alle Re-Merges auf faa (U2 `ae7d02977`, D5–D9 auf faa) · D9 (`feat/umzug-u9-rest` `d3c71d7d77` faa-basiert; `feat/umzug-u9-rest-r3636` `791e7301ec`; Deploy: d9-pglite nicht 5× grün auf c52, K2) · Kennzeichnung der 5 schalterabhängigen Rechte in `SERVER_GEPRUEFT` (R35 ROT 6543954343, Besitzer K1, zusammen mit dem Umlegen der Schalter e19/e21) · `fix/fehler82-m16-zusagen` `3339d44be`.

**Volle Bank in 8 Shards: bitte durch DEPLOY auf seiner Maschine** (unsere Maschine stirbt am Speichermangel; r363.5: 3 Dateien OOM ungemessen).

### 1f. r363.7 `cd94a174a` (`ext/train-r363.7`): Migrationen, Zweige, Auflagen (K1-TRAIN-9)

**Eine einzige Prod = r363.7** (Inhaber-Entscheid, Koordinator; r363.6 / r363.6b `e4ed05b71` gehen nicht separat in Prod). Basis r363.6 `9c0bf61d7` ⊂ Kopf ✓, r363.5.1 `2af984358` ⊂ Kopf ✓ (`git merge-base --is-ancestor`, je rc 0). `e4ed05b71` (r363.6b, TRAIN-10) ist **kein** Vorfahr: sein Inhalt kommt über dieselben Fix-Zweige bzw. deren v2h-Fassung (siehe unten). **24 Zweig-Merges** (`git log --merges --first-parent 9c0bf61d7..cd94a174a`, zweiter Elternteil = gelisteter Kopf, 24/24), dazu 3 Register-Commits der Kette (`75e01c90d`, `bd2338ac5`, `cd94a174a`). Je Zweig der neueste SHA mit GRÜN auf genau diesem SHA, `ls-remote` vor jedem Merge, Merge statt Rebase. Zeilen App.jsx/styles.js/roles.js **22520/21440/1901** unverändert.

**Migrationen: 54 neu gegenüber der Prod-Basis `2af9843589`** (42 aus r363.6 §1e + 12 ab `9c0bf61d7`), alle (A), **keine geändert** (`git diff --name-status` gegen `9c0bf61d7`, `e4ed05b71` und `2af9843589`: nur `A`), keine Dublette. Prüfung V1 #43 6548258557 (GRÜN, PGlite: Prod-Weg 54/54, Staging-Weg 43+11, rejouable, Manifest 0 Abweichungen, role_permissions identisch). **Prod:** `supabase db push --include-all`, Versionsreihenfolge (110300 außer der Reihe, dann 151000 … 520000, **520100**, 530000, 536360, 537100, 540000 … 540300). **Staging (r363.6b, eingespielt bis 536360):** die 11 Nachzügler in Versionsreihenfolge. Neu ab `9c0bf61d7`:

| # | Migration | Herkunft |
|---|---|---|
| 1 | `20261031161600_u1_kern_v2d` | KERN `31ca0dbe9` (U1) |
| 2 | `20261031161700_u1_kern_v2e_pruefen` | KERN `31ca0dbe9` |
| 3 | `20261031161800_u1_kern_v2g_geste_blob` | KERN `31ca0dbe9` |
| 4 | `20261031161900_u1_kern_v2h_fremd` | KERN `31ca0dbe9` |
| 5 | `20261031161950_u1_kern_n1_muster_schutz` | KERN-N1 `c14295287` |
| 6 | `20261031520100_umzug_d7_lohnkonfig_abmelden` | D7-v2h `79019e7a3` (Folge-Migration; 520000 byte-gleich zu r363.6) |
| 7 | `20261031536360_r3636e_kv_zeilen_klassen` | `fix/r3636-e` `382329a62` (schon auf Staging) |
| 8 | `20261031537100_r3637r_kv_zeilen_fremd_klasse` | `fix/r3637-r` `4cefef99c` |
| 9 | `20261031540000_d9_zeilentabelle_ohne_spiegel` | D9 `c8c6fe758` |
| 10 | `20261031540100_d9_index_tuer` | D9 `c8c6fe758` |
| 11 | `20261031540200_d9_kern_anmeldung` | D9 `c8c6fe758` |
| 12 | `20261031540300_d9_plan_woche_zeile` | D9 `c8c6fe758` |

**Zweige (24), in Merge-Reihenfolge:**

| # | Merge | Zweig | Kopf | Urteil |
|---|---|---|---|---|
| 1 | `64be90a26` | `fix/sentinelle-ma-ueberspringen` | `0527544c8` | FEHLER 98, R36 #43 6544685999 (wip-Commit `d32dae0f6` bleibt in der Geschichte) |
| 2 | `79b0bf627` | `fix/c15-e21-kennzeichnung-schalter` | `0986fb32f` | R36 #43 6544685999 |
| 3 | `dd6864007` | `feat/umzug-u1-eventlog` (KERN v2h) | `31ca0dbe9` | R39 #43 6545626151; storage.js beide Hunks KERN-Seite (Blob `0240d8fde` = Vergleich R40), Manifest Vereinigung |
| 4 | `364f8aee2` | `feat/umzug-u2-dokumente` | `ae7d02977` | R37 #43 6545018314; storage.js Zug-Seite (v2h ⊃ v2f), zusammen mit 5 (FEHLER 100) |
| 5 | `17d3bf8d7` | `wip/umzug-u8-kern-faa` (D8) | `e0cc7f467` | R40 #43 6545724658; gate-sweep.json --ours, Kette |
| 6 | `8edfd592e` | `fix/kern-n1-muster-schutz` | `c14295287` | R44 #43 6545930778 |
| 7 | `87e2c170a` | `fix/bank6-zuschlagregelzusatz` | `e9388b79d` | R43 #43 6545944589 |
| 8 | `cc3277e54` | `fix/f91-auflagen` | `ecc54ea01` | R43 #43 6545949983 |
| 9 | `9e712e5a3` | `wip/umzug-u9-kern-faa` (D9) | `c8c6fe758` | R40 #43 6545724887; main.jsx:12 beide Importe, Manifest Vereinigung, gate-sweep --ours |
| 10 | `dd4ca1a7b` | `fix/fehler89-n1-nach-kern-faa` | `98297b774` | R41 #43 6546036186 (FEHLER 95/101) |
| 11 | `d077467d8` | `fix/r3636-b` | `06a641e70` | R45 #43 6547114790; ANCRES per `liens --ancres` neu (Obermenge) |
| 12 | `031a78f94` | `fix/r3636-b-p0` | `c72625d49` | R45 #43 6547131989 |
| 13 | `320af6179` | `fix/r3636-a` | `608858f55` | R47 Nachprüfung #43 6547253531 |
| 14 | `44635e643` | `fix/u3-kern-v2h` | `7e8ed13c2` | R48 #43 6547255459 (FEHLER 113) |
| 15 | `9d57dc50c` | `fix/u5-kern-v2h` | `c7cec1306` | R48 #43 6547510695 (FEHLER 113) |
| 16 | `ef41a2237` | `wip/umzug-u5-kern-v2h` (D5) | `445c744a6` | R49 #43 6547511541 |
| 17 | `c27b1fc15` | `fix/r3636-f` | `4f2cf25e8` | R53 #43 6547520048 |
| 18 | `c589466e2` | `fix/r3636-d` | `158a8e423` | R52 #43 6547582601; verlauf.js:1556 r363.7-Seite (Entscheid #43 6547481356), echtzeitKarte neu (`bd2338ac5`) |
| 19 | `5cfafbd10` | `fix/r3636-e` | `382329a62` | R54 #43 6547614013 |
| 20 | `bebefeced` | `wip/umzug-u6-kern-v2h` (D6) | `54a849f20` | R49 #43 6547879193 |
| 21 | `87f7fbcfc` | `fix/r3636-lohnkosten-v2h` | `1ab380a5d` | R51 #43 6547974515 |
| 22 | `eb37857f6` | `fix/r3636-g-v2h` | `37eb534fe` | R51 #43 6547978217 |
| 23 | `cbf52a173` | `fix/r3637-r` | `4cefef99c` | R55 #43 6548060597 (FEHLER 137–139) |
| 24 | `8606581ee` | `wip/umzug-u7-kern-v2h` (D7) | `79019e7a3` | R49 #43 6548257344; Manifest Zug-Seite + `"20261031520100": []` |

**is-ancestor gegen den Kopf (rc 0 = enthalten):** alle 24 Köpfe oben rc 0; `9c0bf61d7` 0; `2af9843589` 0. **Bewusst NICHT enthalten (rc 1):** `77bbe3f0c` (lohnkosten auf c52; ersetzt durch `1ab380a5d`), `f1ee7827b` (r3636-g auf c52; ersetzt durch `37eb534fe`), `3c4328d6d` (`fix/fehler101-zeile-raeumen`, add/add mit `98297b774`, R41 A1; **nicht montiert, überlagert durch 98297b774**, bleibt in der Warteschlange R1), `e4ed05b71` (r363.6b-Kopf). Gegen `e4ed05b71` weichen außerhalb docs/ nur 4 Dateien ab, alle erklärt: `storage.js` (v2h statt c52-lohnkosten), `f3-die-zeile-schreibt-zuerst.test.js` (g-v2h), `echtzeitKarte.js` (neu erzeugt), `quellenRegister.js` (r3637-r).
**Nicht in r363.7 (kein Verwerfen, R1):** die kern-faa-Linien D5/D6/D7 von Deploy (`aa5c95487`, `c05d28dd8c`, `51268d855`; ersetzt durch die v2h-Linien) · `3c4328d6d` (s. o.) · `fix/fehler89-n1-nach-kern-faa` ältere Köpfe `c1a6ebbaf`/`ef4d32b3c`/`1a65520a9` (überholt durch `98297b774`).

**Bindende, nicht blockierende Auflagen:**
- **Alle Schalter AUS** (wie §1e; AZK-Ausnahme durch Inhaber-Entscheid unverändert). Umzug (KERN v2h, U2, U3, U5, D5–D9): GRÜN für AUS; EIN je Domäne nach Runbook (`docs/schalter/umzug-kern.md`, R44 N2 erfüllt).
- **Deploy nach 161950:** `convalidated = true` für den CHECK `kv_zeilen_domaenen_muster_gueltig` bestätigen (Koordinator, V1). Die R39-Sonde SRX ist auf dem Kopf **gewollt rot** (der CHECK lehnt `(` ab) — kein Zug-Rot.
- **D7:** 520100 muss nach 520000 laufen (R49 N3); läuft 520000 ohne 520100, gilt Client ≠ Server (8:7), harmlos bei AUS.
- **F91 (R43):** Methoden mit Klammern in den Parametern zählen nicht mehr als Definition (heute 0 Fälle im Skript), nicht blockierend.
- R40 D8 A1/A2 (Nachsende-`*blob` ohne Bank), R40 D9 A2 (« 0 ganze Werte ohne CAS » je gemessener Familie), R42/R49 D5 N1 (kein Fänger für `pruefen`/`entfernen` beim Nachsenden), R48 U3 Auflage 3 (volle w4-Bank im Zug: hier gefahren), R51 g-v2h N1 (f3-Bank-Lücke) — alle nicht blockierend.

**Kette, Pforten, Bank auf `cd94a174a`:** Kette auf `8606581ee`, jeder Schritt `> log; echo $?`: `echtzeit-karte` 0 (+`--check` 0) · `ERZEUGEN=1 gate-sweep` **0** (FEHLER 97 weg) · `kontrollen` 0, Fixpunkt nach 1 Passage · `liens` 0 (5667 liens, 539 portes sur 539) · `--plan`/`--tabellen`/`--ancres` 0 · `profil-tage` 0 · `joubar` 0 · `leseplan` 0 · `leser-anker` ×3 0 · `leser-anker-poser` 0 · `wortlaut-abdeckung` 0 · `kontrollen --pruefen` **0** · `db-manifest vergleich` **0** (2523 akzeptiert). Vorher `recale-un-passage storage.js 9c0bf61d7` (1 Remap). **Pforten:** `liens --plan --controle` **0** · `refus-motif-leer` **0**. **Bank** (EINE Liste, 210 Dateien: 12 lauf4-Bänke aus dem Skill + `m16-kette-wurzel`, `woche3`, `ancres-imports-je-zeile`, `ecran-verbot` + `gate-sweep` + alle Lotbänke seit r363.5 (`6da8927e0..`) + volle w4-Bank (95) + `design.klassen-existieren`, `interaktion.backup-portee`, `s01-quellen-register`, `wache1`, `kern-eigen-wache`, `c15-e21`; `--pool=forks --maxWorkers=2`, nach der Kette, auf `cd94a174a`): **rc 0 · Dateien 210/210 grün · Tests 3770 grün / 2 expected fail (3772).** `lauf4/banc-spielen` einzeln: rc 0, 164/164, Laufzeit 74 s (forks, maxWorkers=1, `cd94a174a`, 20:31–20:33Z); Worktree voll materialisiert (docs/AUTOPILOT echt, kein Symlink). `lauf4/liens.test.js` bewusst nicht in der Liste (beforeAll-Grenze 600 s, ~22 min je Aufruf; gedeckt durch Kette + Pforte).
**Tor-Stand / Bank-Spalte** (`gate-sweep.json` auf dem Kopf): 709 Tore · 4430 grün · **0 rot** · 3369 ohne; Bank-Spalte 2896 pass · 51 fail · 2775 blockiert · 157 ohne Objekt · 1920 nicht gespielt. Thermometer: `JOUBAR 4455/7467 (59,7 %) ; Kopf: cd94a174a ; instrument scripts/v10/lauf4/joubar.mjs`.
**Bekannte Rote aus r363.6 (§1e) jetzt grün:** FEHLER 97 gate-sweep « hors banc », `kern-eigen-wache` (Fall 115), `c15-e21-kennzeichnung` ①. Die r363.6-Regressionen (FEHLER 102–139) sind über die Fix-Zweige oben im Kopf.

## 2. Zweige mit 2×GRÜN auf genau ihrem SHA, noch nicht in Prod

Spalte „Kopf?“: steckt der SHA in einem Train-Kopf (2k `ebb3cbae3`, 2m `b8bed05fb`, 2n `5379969a6`, 2bn `1e730bde9`, 3 `098ed14b1`, 3n `5fe555a77`, 4k `d0f4aacde`, 4n `38cfb23f3`, r364 `df8f2b8fa`). `.3-k4` ist noch nicht gepusht.

### 2a. Hotfix-Linie (K1-TRAIN)

| Zweig | SHA | Urteile | Kopf? | Status |
|---|---|---|---|---|
| `fix/ma-app-spinner` | `03be61857` | 6524084666 · 6524078641 | 1b, 2n, 2k, 2m … | FERTIG (r363.1b) |
| `fix/signatur-speichern` | `7a2a4873d` | 6525389436 · 6525810760 | 2n, 2k, 2m … | IM TRAIN r363.2m |
| `fix/meldung-aenderung-wartet-weg` | `36d9f1846` | 6520174300 (K4-H) · 6524119300 (K1) | 2n, 2k, 2m … | IM TRAIN r363.2m |
| `fix/cockpit-k29-ma-lesefehler` | `836a30d22` | 6526232521 · 6527524452 | 2k, 2m, 4k | IM TRAIN r363.2m |
| `fix/luecken-fehlertexte-klasse` | `ce2432c39` | 6528724617 · 6528637511 | 2m | IM TRAIN r363.2m (FEHLER 1 → ZU durch FEHLER-1) |
| `fix/koll-lohnsaetze` | `acbf13e2f` | 6523324668 · 6523646028 | 2bn, 3n, 4n, 4k (nicht 2m) | **WARTET** Hotfix-Linie, Kopf nach r363.2m |
| `fix/stundenlohn-individuell` | `d7d09a707` | 6523667352 · 6524278922 | 2bn, 3n, 4n, 4k (nicht 2m) | **WARTET** Hotfix-Linie, mit koll-lohnsaetze |
| `fix/eventlog-nur-insert` | `6a620455e` | 6523272133 · 6523615250 (auf `db7351611`, `6a620455e` = +1 Runbook-Zeile, 6525835893) | 3n, 4n, 4k (nicht 2m) | **WARTET** Hotfix-Linie; Schalter bleibt aus |

Nicht frei in der Hotfix-Linie: `fix/teil-abgelehnt-grund` `5f3cb02d6` (ROT, FEHLER 12) · `fix/koll-rest` `ccf32e92b` (nur K3-PRÜFER-C 6527378438, zweites Konto fehlt; FEHLER 22) · `fix/material-rueckgabe` `946d272f4` NOTFALL Nr. 14 (K4-PRÜFER-MR 6528369410 auf dem Endstand; K3-GRÜN 6524357544 nur auf `ca241f0db`, K3/K1-Urteil auf `946d272f4` fehlt) · `fix/qr-neu-erzeugen` `fc82522f3` HOTFIX Nr. 5 (ROT, FEHLER 13).

### 2b. K4-TRAIN, genommen (TRAIN K4 NIMMT, 6528700384), Welle 1 ohne Migration

| Zweig | SHA | Urteile | Kopf? | Status |
|---|---|---|---|---|
| `fix/kasten-loeschen` | `b5b8635ac` | 6525086620 · 6527591189 (K4-KL2 6528369015, K1-B 6526753750) | – | IM TRAIN K4 · Stufe 1¹ |
| `feat/ln-filter-ma-eingang` | `f848f25c2` | 6522898326 · 6523439442 | 3, 3n, 4n, 4k | IM TRAIN K4 |
| `feat/ma-start-plan` | `8fb5c5c4d` | 6524450341 · 6524514889 | 3, 3n, 4n, 4k | IM TRAIN K4 |
| `feat/funktion-helfer-standard` | `01dae175a` | 6523867382 · 6524060240 | – | IM TRAIN K4 · QCM B8 prüfen² |
| `fix/fa-meter` | `f23d30591` | 6524094644 · 6524413053 | – | IM TRAIN K4 |
| `perf/material` | `e49b7a9b7` | 6524190115 · 6524361281 | – | IM TRAIN K4 |
| `fix/cockpit-k12-verlauf-kopf` | `6d71c3c81` | 6525810819 · 6528369410 | – | IM TRAIN K4 |
| `fix/cockpit-k11-belegziel` | `d387eac48` | 6526030681 · 6528369410 | – | IM TRAIN K4 |
| `fix/w1a-datenschutz` | `273b51fef` | 6523416407 · 6524058957 | – | IM TRAIN K4 |
| `fix/w1c-versions-geprueft` | `176b7be11` | 6523727372 · 6524348186 | – | IM TRAIN K4 |
| `fix/w1d-geld-buero` | `34929a45e` | 6524155386 · 6524912228 | – | IM TRAIN K4 |
| `fix/w1g-notfall-glocke` | `4b99385a4` | 6523265010 · 6524288068 | – | IM TRAIN K4 |
| `fix/w1i-zahlen-ma` | `7f76fd421` | 6524017516 · 6525124318 | – | IM TRAIN K4 |
| `fix/k3-ma-stunden-rest` | `c343dc761` | 6525103349 · 6528369410 | – | IM TRAIN K4 (nach w1i) |
| `fix/cockpit-k08-ma-ist-offen` | `b99faba8c` | 6525761782 · 6528637511 | – | IM TRAIN K4 (nach ma-stunden-rest) |
| `fix/w1k-waechter-gate` | `467e93fb2` | 6523254566 · 6524212168 | – | IM TRAIN K4 (Kopf `6d56e2680` = Delta, 1×GRÜN) |
| `fix/w1m-rechte-live` | `f4ba17670` | 6523239170 · 6524265752 | – | IM TRAIN K4 |
| `fix/checkliste-texte` | `23848f0e6` | 6523451775 · 6524312675 | – | IM TRAIN K4 |
| `prep/gpt-retest-p06-p10-p11` | `50bd00c30` | 6523265644 · 6524212168 | – | IM TRAIN K4 |
| `fix/abwesenheit-liste` | `5bd24e979` | 6523289697 · 6524238770 | – | IM TRAIN K4 (Kopf `7bd5a602e` = Bank-Delta, 1×GRÜN) |
| `fix/w1e-urlaub` | `06cd4c6c7` | 6525470890 · 6527807422 (K4-W1E 6526342812) | – | IM TRAIN K4 · Stufe 1¹ |
| `fix/k4-engpass-null-block` | `6833ae98b` | 6525247374 · 6528369410 | – | IM TRAIN K4 |
| `fix/k3-dispo-rest` | `971f3abe5` | 6526187999 · 6527396405 | – | IM TRAIN K4 · Stufe 1¹ |
| `fix/k3-fuhrpark-mittel` | `9267e98a3` | 6525515716 · 6527816044 (K4-FP2 6528369015, K1-D 6528602128) | (alt `27689fa75` in 4n/4k) | IM TRAIN K4 |

¹ Regel 6528360663 §1.2: Stufe 1 → Hotfix-Linie. K4-TRAIN hat sie nach der Liste 6528267634 genommen. MONTAGE lässt sie bei K4, weil r363.2m nur das NOTFALL-Delta trägt; **Koordinator bitte bestätigen.**
² QCM-Entscheide 6527934779 verlangen evtl. ein Delta (B8 bei `funktion-helfer-standard`; B1.1/B1.4/B1.6 bei `lohn-zuschlaege-selbst`).

### 2c. K4-TRAIN, vorgesehen, noch nicht genommen

| Zweig | SHA | Urteile | Kopf? | Status |
|---|---|---|---|---|
| `fix/w1l-riegel-a` | `bdddae8f7` | 6524154415 · 6525306001 · 6527633462 | – | WARTET K4 Welle 2 (mit r364) · Stufe 1¹ |
| `fix/w1l-riegel-c` | `a4e05f3c0` | 6524062444 · 6525306001 · 6527633462 | – | WARTET K4 Welle 2; Kopf ist jetzt `d8d293dd8` (DELTA c 6527865787, ohne Urteil) → genau `a4e05f3c0` mergen |
| r364-Inhalte: `fix/planfolger-tiefe` `2dee16066`, `fix/diagnose-backfill-app` `2bbe45868`, `fix/ma-bestaetigung-schleife` `d78689e01`, `fix/glocke-senden-ausnahme` `62dec7379`, Migration `099520` | – | 6516443040 · 6518502172 / 6517865416 · 6518937190 / 6516492516 · 6516593528 / 6518772872 · 6519089646 | r364 | WARTET K4 Welle 2 (auf neue Basis setzen) |
| `feat/lohn-zuschlaege-selbst` | `b44fedfaf` | 6524711836 · 6528369410 | – | WARTET K4, nach dem Lohn-Paar (Lohnreihe) ² |
| `perf/lohn` | `f3fb689cc` | 6525614910 · 6528369410 | – | WARTET K4, nach dem Lohn-Paar |

### 2d. 2×GRÜN, in KEINEM Train (verwaist) → Vorschlag

| Zweig | SHA | Urteile | Konten | Vorschlag |
|---|---|---|---|---|
| `fix/k3-ln-mittel` | `24aef085e` | 6526068480 · 6527227296 (Neubewertung) · 6528369410 | K3+K3+K4 | **TRAIN K4 NIMMT** (nach ln-filter; Auflage Register `ANKER-APP-A-POSER` über Generator). K4-TRAIN las ROT 6527176968, das ist durch 6527227296 ersetzt. |
| `fix/k3-lohn-nachweis-pdf` | `8ca1d67f9` | 6525103063 · 6525744518 (K4-LNP) | K3+K4 | **TRAIN K4 NIMMT** |
| `fix/k3-plan-woche` | `ea53667f2` | 6525293873 · 6525528379 (K4-PW) | K3+K4 | **TRAIN K4 NIMMT** (Auflage 2: Zeile 7 gegen W1H, beide Imports behalten) |
| `fix/w1h-plan-kasten` | `75d732a6b` | 6524759940 · 6524955682 | K3+K4 | **TRAIN K4 NIMMT** (zusammen mit k3-plan-woche) |
| `fix/w1j-fehlerzustaende` | `ebdb91fde` | 6525495962 · 6525667876 | K3+K4 | **TRAIN K4 NIMMT** nach Nachzug r363.2m (braucht `5c04500b7`) |
| `fix/cockpit-k29-ma-lesefehler-2` | `b9d94386a` | 6527863722 · 6528637511 (K4-K29) | K3+K4 | NOTFALL-Nacharbeit; Koordinator legte r363.3 fest (6527536334) → **TRAIN K4 NIMMT** nach Nachzug r363.2m |
| `fix/qcm-luecken` | `6ad868bab` | 6519739508 · 6520100301 | K3+K4 | **TRAIN K4 NIMMT** |
| `perf/bundle-geteilt` | `0fef5bb15` | 6519900826 · 6520650089 | K3+K4 | **TRAIN K4 NIMMT** |
| `perf/d2-dokumente-tables` | `833257424` | 6521032165 · 6520962530 | K3+K4 | **TRAIN K4 NIMMT** |
| `prep/s03-schreib-quittung` | `40403621f` | 6519538221 · 6519695532 | K3+K4 | **TRAIN K4 NIMMT** (Skript offline, Prod-Ref → Exit 2) |
| `feat/mitarbeiter-zusammenfuehren` | `bcabbb672` | 6518340046 · 6518487578 | K3+K4 | **TRAIN K4 NIMMT** (alte Basis `f710cf89a`, merge-tree vorher prüfen) |
| `fix/w1b-ma-projektion` | `80fbf9a7f` | 6524508682 · 6524702951 · 6526606151 | K4+K3 | **TRAIN K4 NIMMT** Welle 2 (Migration; C1.b „retire“ 6527959803 beachten) |
| `fix/m04-fixture-angleich` | `f175eb61e` | 6524717454 · 6524967712 (K4-M04) | K3+K4 | **TRAIN K4 NIMMT** Welle 2 (Migration/Manifest) |
| `perf/d01-fk-index` | `815a01433` | 6524963085 · 6525528379 (K4-D01) | K3+K4 | **TRAIN K4 NIMMT** Welle 2 (Migration `120500`, Empfehlung `lock_timeout`) |
| `fix/k3-rechte-w3` | `a793621c2` | 6524955886 · 6528369410 (K4-RW3) | K3+K4 | **TRAIN K4 NIMMT** Welle 2 (Migration `121300`, nach w1m) |
| `fix/k3-lohn-sammelfreigabe` | `3f3ad1a77` | 6526373021 · 6526997023 | 2×K3 (Ausnahme, Stufe 2) | **TRAIN K4 NIMMT** (Lohnreihe) |
| `fix/k3-material-mittel` | `0ee91893e` | 6527669258 · 6527648427 | 2×K3 (Ausnahme) | **TRAIN K4 NIMMT** (nach perf/material) |
| `fix/k3-verwaltung-mittel` | `2e2039920` | 6525155875 · 6527679048 | 2×K3 (Ausnahme) | **TRAIN K4 NIMMT** |
| `fix/cockpit-k23-kachel-luecke` | `2892a16e9` | 6525799063 · 6526916522 | 2×K3 (Ausnahme, Cockpit) | **TRAIN K4 NIMMT** erst mit Basis `fix/luecken-statistik` (Kopf `e89779548`, zweites Urteil fehlt) |
| `audit/rechte-matrix-k3` | `346dbeb0a` | 6527183266 · 6527654353 | 2×K3 | nur `docs/` → kein Bundle; TRAIN K4 NIMMT (Doku) |
| `audit/business-gesamt-k4` | `08831f23e` | 6522146506 · 6522333283 | K3+K4 | nur `docs/` → TRAIN K4 NIMMT (Doku) |
| `audit/gpt-stand` | `4cee33994` | 6518452695 · 6518457960 | K3+K4 | nur `docs/` → TRAIN K4 NIMMT (Doku) |
| `perf/stand-messung` | `070a297a9` | 6520683705 · 6520689675 | K4+K3 | nur `docs/` → TRAIN K4 NIMMT (Doku) |

Nicht 2×GRÜN auf dem Kopf (kein Train, bis das zweite Urteil da ist): `fix/k3-fg-ma` `7677639ae` (2× nur auf `7f1ba4b0b`, enthält w1l-riegel-b), `fix/cockpit-k09-anfordern-name` `7564d176b` (2× nur auf `dd4537712`), `fix/cockpit-k10-kompass-name` `1ff24099c` / `-lnf` `5598a160c` (je 1×K3 auf dem Delta), `fix/ziele-alle-abteilungen` `9c738092d` (nur K4), `perf/kraftstoff` `ad2242f60`, `fix/k3-abwesenheit-rest` `e1479be45`, `fix/k3-sperre-failclosed` `de6bf0a54`, `fix/k3-waechter-server` `a1bd382c7` (K1-PRÜFER-H läuft), `fix/signatur-pad-layout` `2ada75234`, K4-RENDUs aus 6528508133 (`k05`, `k20`, `luecken-dokumente`, `luecken-statistik`, `material-qr-je-baustelle`, `rechte-zurueck-27-10`).

## 3. Daten-Läufe an ihrem Platz

Für jeden Lauf: Vorschau, Sicherung, Rückweg; STOPP, wenn die Zahlen abweichen. Der Inhaber hat entschieden, der Deploy fragt nicht noch einmal (6527972049).

| Platz | Lauf | Wer | Abhängigkeit | Status |
|---|---|---|---|---|
| **mit r363.4s `4e04d8064`** | **DOK-SCHLANK A: Vorversionen auslagern** (`scripts/daten/dokumente-vorversionen-auslagern.mjs`) | Deploy | **Reihenfolge:** (1) Migrationen `20261031124000_k3_dokumente_vorversionen_archiv` und `20261031124001_k3_dokument_kette_archiv` (mit den übrigen 20 aus §1a). (2) Client r363.4s ausrollen. (3) Lauf: `vorschau --staging` / `vorschau --ref <prod>` → Zahl `auslagerbar` notieren · `sicherung --ref <ref> --datei <pfad>` (SHA-256 notieren, Datei aufbewahren) · `auslagern --ref <ref> --erwartet <auslagerbar> --lauf <name> --ja` (Staging zuerst, dann Prod) · `nachher --ref <ref> --lauf <name>`. Rückweg: `rollback --ref <ref> --lauf <name> --ja` (geht nur, solange niemand die Schlüssel nach dem Lauf neu geschrieben hat). STOPP, wenn `auslagerbar` von der Vorschau abweicht. Kein Schalter wird umgelegt (`read_from["dokumente:archiv"]` bleibt aus). | WARTET auf PROD r363.4s |
| **mit r363.5 `6da8927e0`** | **ÜZ-Lauf** `scripts/daten/uez-nach-8h.mjs` | Deploy | `fix/inhaber-zuschlaege-euro-uez` `f97037f4d` ist in r363.5 (Merge `13a7c4600`, GRÜN 6539201255, 1 bindende Auflage). Erst Client r363.5 ausrollen, dann: Vorschau `--ref <ref>` → Zahl N notieren · `--ref <ref> --ab 2026-11-01 --ja --erwartet <N>` (Sicherung wird vorher geschrieben, Staging zuerst) · Rückweg `--rollback --sicherung <datei> --ja`. STOPP, wenn N abweicht. Nichts gelöscht, die alte Version rechnet vor `--ab` weiter. | WARTET auf PROD r363.5 |
| nach r363.2m PROD OK | **Erzwungener Logout am Abend** (Widerruf aller Sitzungen) | Deploy | Neues Bundle auf den Geräten (Asset-Hash in den Gateway-Logs, Büro-Gerät ggf. Strg+F5); frühestens 19:00Z; vorher Glocke „heute Abend neu anmelden“; danach 401-Rate beobachten (6526234404) | WARTET auf r363.2m |
| 21:00Z, unabhängig vom Kopf | **F2 Gruppe 8 `lohn_buero`** | Deploy | Runbook `fix/kv-spiegel-f2-domaenen` `5a972e091`, `docs/schalter/f2-gruppe8-lohn-buero.md` (6524364664); Werkzeug von diesem Zweig, nicht vom Prod-Kopf; Staging → Prod; Gruppen 1–7 seit 24 h auf tables | WARTET 21:00Z |
| nach dem Kopf mit `fix/rechte-zurueck-27-10` (r363.3 oder später) | **Rückkehr der Zugänge 27.10, C1.a–e** | K4-RECHTE-ZURUECK → Deploy | C1.a/C1.c: entzogene Rechte zurück, „Menü weg = Ansicht weg“ fällt (6527934779); C1.b „retire“: MA-Projektion `180600`/`180700`/`180800` weg, nur als neue Migration, Bucket `360100` und `trg_15z` bleiben (6527959803); Zweig-Kopf `7bbe44c26` braucht zweites Urteil; erst Staging, danach MA-Material/Rückgabe/MA-App am Schirm Mit r363.5 `6da8927e0` sind Journal-Zweig `f6d61a67f` (+ `-auflagen` `7ab10818f`) und Migration `20261031127000_c1b_ma_chat_konv_wie_27_10` im Kopf. Datenteil: `scripts/rechte/zurueck-auf-27-10.mjs` (Vorschau, Sicherung, Rückweg), Deploy-Bedingung 6533606814 gilt, eigenes OK des Inhabers. | Werkzeug in r363.5, Lauf nur mit OK des Inhabers |

## Verlauf
- 17:15Z K1-MONTAGE: Warteschlange angelegt (Prod-Folge, 2×GRÜN-Liste, Daten-Läufe). Kein FERTIG an Deploy in diesem Lauf.
- 31.10. 06:05Z K1-TRAIN-4: §1 auf r363.3m PROD und r363.4s `4e04d8064` FERTIG nachgeführt, §1a (22 Migrationen, 20 außer der Reihe), §1b (r363.5), §3 (DOK-SCHLANK, ÜZ). §2 unverändert (Stand 30.10.).
- 31.10. 11:53Z K1-TRAIN-7: §1 Zeile 5 auf r363.5 `6da8927e0` FERTIG, neue Zeile 6 r363.6, §1c (1 Migration, 26 Zweige mit Urteils-IDs, Auflagen, Shards, Tor-Stand und Bank-Spalte), §1d (→ r363.6), §3 (ÜZ-Lauf mit r363.5, C1-Werkzeug im Kopf).
- 31.10. 16:01Z K1-TRAIN-8: §1 Zeile 6 auf r363.6 `9c0bf61d7` FERTIG, neue Zeile 7 r363.7; §1e (42 Migrationen, 45 Zweige mit Urteils-IDs, Auflagen, bekannte Rote mit Besitzer, Kette/Pforten/Bank, Tor-Stand und Bank-Spalte, → r363.7). Neuere Köpfe ohne GRÜN in §1e vermerkt.
- 31.10. 20:33Z K1-TRAIN-9: §1 Zeile 7 auf r363.7 `cd94a174a` FERTIG; §1f (eine Prod = r363.7, 24 Zweige mit Urteils-IDs, 12 neue Migrationen ab `9c0bf61d7` / 54 gegenüber Prod-Basis, is-ancestor-Liste, nicht montiert mit Grund, Auflagen inkl. `convalidated` nach 161950, Kette/Pforten/Bank, Tor-Stand und Bank-Spalte).
