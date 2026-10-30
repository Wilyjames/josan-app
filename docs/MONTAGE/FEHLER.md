# FEHLER-Register (FEHLER-EINHEIT)

Grundlage: Order 6528360663 §2. Übernahme K3→K1: 6528472039. Geführt von FEHLER-1 (K4); K1-MONTAGE führt mit.
Kanal: #43. Ein Fall geht erst ZU nach einem DELTA (rote Bank → grün) **und** einem Nachprüfungs-GRÜN. Pflichtbänke der Nachprüfung sind die rote Bank und `design.klassen-existieren`.
Fristen: Fall öffnen 10 min · Ursache/Besitzer 20 min · Delta 60 min · 2 h offen → AUS DEM KOPF.
Status: OFFEN / URSACHE / DELTA / ZU / AUS DEM KOPF. Zeiten in UTC, 30.10.2026.

| Nr | Auslöser | Kopf/SHA | Shard/Urteil | erste rote Bank, exakte Meldung | Verdachts-Commit | Besitzer | geöffnet | Ursache bis | Delta bis | 2-h-Grenze | Status | neuer SHA |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 6527833078, 6527997343 | r363.2k `ebb3cbae3` | Shard 3/8 EXIT=1 | `design.klassen-existieren`: `modules/datencenter/components/DatencenterView.jsx: .vw-hinweis` | `76f83cbab` (git log -S), Unterbau `fix/luecken-fehlertexte` `5c04500b7` | K4-L-FEHLERTEXTE → K1-TRAIN (6528472039) | 16:53 | 17:13 ✓ | 17:53 | 18:53 | DELTA `ce2432c39`; Nachprüfung K1-PRÜFER-K + K4-PRÜFER-VW offen; Kopf r363.2m bei K1-TRAIN | – |
| 2 | 6527375865, 6527619797 | `fix/cockpit-k07-schnelle-eingabe` `91c727346` | Urteil ROT K1-PRÜFER-B (B1) | Konflikt-Panel schließt nach ~400 ms selbst (`App.jsx:2375`, `konflikte=[]` → `setPlanKonflikte(null)`); „unbekannter Pfad“ | `341a0a2bd`/`91c727346` | K3-COCKPIT-07 (K3) | 16:53 | 17:13 ✓ | 17:53 ✓ | 18:53 | DELTA `8224efc8d` (6527571337); Nachprüfung K1-PRÜFER-B offen | – |
| 3 | 6527633462, 6527646928 | `fix/w1l-riegel-b` `2531781c2` | Auflage vor Prod (K1-PRÜFER-C) | Sonde: Nominatim 429 + Photon FR → Tank-Anfrage geht durch (r364 blockiert) | `abcbecc99` (`geocodeMitGrund`, git log -S) | K3-FIX-W1L-RIEGEL (K3) | 16:53 | 17:13 ✓ | 17:53 ✓ | 18:53 | DELTA `3c342d9c2` (6527784182); Nachprüfung K1-PRÜFER-C offen; kein Prod ohne GRÜN | – |
| 4 | 6525694388 | `fix/cockpit-k07-schnelle-eingabe` `668ecf98d` | Urteil ROT K4-PRÜFER-K07 | Sonde Klausel 241 ②: Kollegen-Änderung „(weg), am Server und am Schirm“, ohne Konflikt | `668ecf98d` | K3-COCKPIT-07 (K3) | 17:05 | 17:25 ✓ | 18:05 ✓ | 19:05 | DELTA `ed13693b4`→`8224efc8d`; 241 ② bestätigt geschlossen (K1-PRÜFER-B 6527375865); ZU mit FEHLER 2 | – |
| 5 | 6528369886 | `fix/k3-checkliste-mittel` `da5172145` | Urteil ROT K4-PRÜFER-CM | Sonde S1/S2: „expected ['A.2.1'] to equal ['A.2.1','A.2.2']“ (Basis grün) | `3be266511` (+`a45562800`), `projekte/repository.js:238` | K3-HELFER-STANDARD (K3, ruht bis 17:43) | 17:05 | 17:25 ✓ | 18:05 | 19:05 | URSACHE (Gegenvorschlag geprüft, 6528369886) | – |
| 6 | 6528369886 | `feat/azk-einstellungen` `e8bce2faa` | Urteil ROT 1+2 K4-PRÜFER-AZK | ROT 1: Soll 173,33 h statt 104 h; ROT 2: `geringfuegig_36` 36 → 173,33 h | `bf976a3eb` (`azkEinstellungAm`/`sollMonatAus`) | K1-AZK (K1); ROT 2 ggf. Inhaber-Entscheid | 17:05 | 17:25 ✓ | 18:05 | 19:05 | URSACHE | – |
| 7 | 6528369886 | `fix/k3-reparatur-freigabe` `cd795f705` (gilt auch `da50c438d`) | Urteil ROT K4-PRÜFER-REP | PGlite: Katalog `sonder.reparatur_freigeben` = `gruppe=Datenbank, standard=[], unentziehbar=[]` | `7e22ea487` (Migration `20261031120100`) | K3-REPARATUR (K3, ruht bis 17:43) | 17:05 | 17:25 ✓ | 18:05 | 19:05 | URSACHE | – |
| 8 | 6528369886 | `fix/luecken-fehlertexte-k1` `41eaefbe3` | Urteil ROT K4-PRÜFER-K1FT | `lauf4/liens.test.js` EXIT=1: ⑦ „registre en retard sur le code“ (20), ⑨ „table en retard“ | `016674fba`, `3648f916f` | K1-FEHLERTEXTE (K1) | 17:05 | 17:25 ✓ | 18:05 | 19:05 | URSACHE; Delta muss `ce2432c39` (.vw-hinweis) mitnehmen | – |
| 9 | 6525803777 | `fix/k3-saetze-gueltig` `c4795712e` | Urteil ROT K4-PRÜFER-SG (Bank) | Mutationen A/B/C an den Stichtags-Grenzen bleiben unter Bank ① grün | `adc4a8a06` | K3-KOLL-LOHN (K3) | 17:05 | 17:25 ✓ | 18:05 ✓ | 19:05 | DELTA `fb00191ea` (6526706915); Nachprüfung aus zweitem Konto offen | – |
| 10 | 6525755479 | `fix/luecken-dokumente` `c83e8275a` | Urteil ROT K4-PRÜFER-LDOK | `rls-schreiben-teilrechte-pglite` EXIT=1: `20261031110100: relation "public.app_state_teilrecht" does not exist` | `917a8dd75` (Migration ohne Wache) | K4-L-DOKUMENTE (K4) | 17:05 | 17:25 ✓ | 18:05 ✓ | 19:05 | DELTA `92ba0aa9e` (6528368650); Nachprüfung K1-Prüfer offen | – |

## Verlauf
- 17:04Z FEHLER-1: Register angelegt; FEHLER 1–3 übernommen, 4–10 geöffnet (#43 6528581790).
