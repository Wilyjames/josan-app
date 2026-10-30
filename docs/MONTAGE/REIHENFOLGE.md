# REIHENFOLGE nach Prod (MONTAGE-EINHEIT)

Grundlage: Order 6528360663 §1, Übernahme K3→K1 6528472039, zweiter Train 6528267634. Geführt von **K1-MONTAGE**; Vertretung MONTAGE-2 (K4).
Einzige Quelle für die Reihenfolge nach Prod. Stand **2026-10-30 17:15Z** (Köpfe per `git ls-remote`, Urteile aus #36/#43 seit 29.10.).
„In Prod“ heißt: Vorfahr von r363 `ad11ace5f` (`git merge-base --is-ancestor`). Status: WARTET / IM TRAIN / FERTIG / STAGING / PROD.

## 1. Prod-Folge (streng linear)

| # | Kopf | Train | Basis | enthält (neu gegenüber Vorgänger) | Shards | Status |
|---|---|---|---|---|---|---|
| 0 | r363 `ad11ace5f` | K3 | – | – | – | **PROD** 07:31Z |
| 1 | r363.1b `3dad955a1` (`ext/train-r363.1b`) | K3 | r363 ⊂ ✓ | `fix/ma-app-spinner` `03be61857` (K3-PRÜFER-H 6524084666, K4-PRÜFER-SP 6524078641), Notfall Nr. 15 Spinner/401 | 8/8 | **FERTIG → beim Deploy** (6524707483) |
| 2 | r363.2m `b8bed05fb` (`ext/train-r363.2m`) | K1-TRAIN (Hotfix-Linie, ex K3) | r363.2k `ebb3cbae3` ⊂ ✓, r363.1b ⊂ ✓ | aus r363.2n `5379969a6`: `fix/signatur-speichern` `7a2a4873d` (6525389436, 6525810760) mit Migration `099500`; `fix/meldung-aenderung-wartet-weg` `36d9f1846` (6520174300, 6524119300) · aus r363.2k: `fix/luecken-fehlertexte` `5c04500b7` (K1-PRÜFER-A 6527523975; K3-GRÜN zurückgezogen 6527862884 → FEHLER 1) + `fix/cockpit-k29-ma-lesefehler` `836a30d22` (6526232521, 6527524452) · neu: `fix/luecken-fehlertexte-klasse` `ce2432c39` (K1-PRÜFER-K 6528724617, K4-PRÜFER-VW 6528637511) | laufen (6528664418); 2k hatte 1,5,6 grün · 3 rot (FEHLER 1) · 4 rot (FEHLER 11) · 2,7,8 ohne RENDU | **IM TRAIN** |
| 3 | r363.3 (`ext/train-r363.3-k4`, noch nicht gepusht) | K4-TRAIN (Folge-Linie) | heute r363.2n `5379969a6`; **muss r363.2m `b8bed05fb` per Merge nachziehen** (sonst kein FERTIG) | Welle 1 laut 6528700384 (24 Zweige, Tabelle 2a) | – | **IM TRAIN** (Bau) |
| 4 | r363.4 … | K1-TRAIN oder K4-TRAIN | r363.3 | Lohn-Paar + eventlog (2b), Welle 2 K4 (r364-Inhalte, Migrationen) | – | WARTET |

Prüfung vor jedem FERTIG: `git merge-base --is-ancestor <voriger> <neuer>`. Stand jetzt: ad11ace5f ⊂ 3dad955a1 ⊂ 5379969a6 ⊂ ebb3cbae3 ⊂ b8bed05fb ✓. **Achtung:** `ext/train-r364` `df8f2b8fa` enthält r363.2n **nicht** (Basis r363), `ext/train-r363.4k` `d0f4aacde` enthält r363.2m **nicht**. Beide Köpfe sind keine Prod-Kandidaten mehr; ihr Inhalt wird auf die neue Basis gesetzt.

**Migrationen in Reihenfolge (bekannt):** `20261031099500` (Signatur, in r363.2m; zuerst Migration, dann Client), `099520` (r364-Inhalt, Welle 2), `099650` (`fix/koll-rest`, Manifest offen), `110000` (`fix/material-rueckgabe`), `110100` (`fix/luecken-dokumente`), `110400` (K05.22), `110500` (K26.7c), `110600` (MA-Sitzung, ab 17:30Z), `120100` (Reparatur, FEHLER 7), `120500` (`perf/d01-fk-index`), `121300` (`fix/k3-rechte-w3`).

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
| nach r363.2m PROD OK | **Erzwungener Logout am Abend** (Widerruf aller Sitzungen) | Deploy | Neues Bundle auf den Geräten (Asset-Hash in den Gateway-Logs, Büro-Gerät ggf. Strg+F5); frühestens 19:00Z; vorher Glocke „heute Abend neu anmelden“; danach 401-Rate beobachten (6526234404) | WARTET auf r363.2m |
| 21:00Z, unabhängig vom Kopf | **F2 Gruppe 8 `lohn_buero`** | Deploy | Runbook `fix/kv-spiegel-f2-domaenen` `5a972e091`, `docs/schalter/f2-gruppe8-lohn-buero.md` (6524364664); Werkzeug von diesem Zweig, nicht vom Prod-Kopf; Staging → Prod; Gruppen 1–7 seit 24 h auf tables | WARTET 21:00Z |
| nach dem Kopf mit `fix/rechte-zurueck-27-10` (r363.3 oder später) | **Rückkehr der Zugänge 27.10, C1.a–e** | K4-RECHTE-ZURUECK → Deploy | C1.a/C1.c: entzogene Rechte zurück, „Menü weg = Ansicht weg“ fällt (6527934779); C1.b „retire“: MA-Projektion `180600`/`180700`/`180800` weg, nur als neue Migration, Bucket `360100` und `trg_15z` bleiben (6527959803); Zweig-Kopf `7bbe44c26` braucht zweites Urteil; erst Staging, danach MA-Material/Rückgabe/MA-App am Schirm | Vorbereitung, nicht frei |

## Verlauf
- 17:15Z K1-MONTAGE: Warteschlange angelegt (Prod-Folge, 2×GRÜN-Liste, Daten-Läufe). Kein FERTIG an Deploy in diesem Lauf.
