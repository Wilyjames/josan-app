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
| 6 | r363.6 | offen | r363.5 | siehe §1d | – | WARTET |

Prüfung vor jedem FERTIG: `git merge-base --is-ancestor <voriger> <neuer>`. Stand jetzt: ad11ace5f ⊂ 3dad955a1 ⊂ b8bed05fb ⊂ 0f1b13f0c ⊂ 4e04d8064 ⊂ 6da8927e0 ✓. **Achtung:** Das erste FERTIG r363.4s `deea68a79` (6536940339) ist überholt. Es ist Vorfahr des neuen Kopfes und wird nicht einzeln deployt.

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
