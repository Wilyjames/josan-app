# Business-Audit 13 · LN-Signatur, Mappe und Postfach

Stand `ext/train-r363` @ `ad11ace5f` (Prod seit 30.10.2026 07:31Z). Geprüft nur lesend: Code, eine lokale Boot-Messung gegen die Bank-Welt (erfundene Daten) und Rechte-Auswertung mit den Funktionen der App. Kein Prod- oder Staging-Zugriff, keine echten Daten.

Betroffene Rollen: **LN-Management (`lnb`)**, **Sakra / Mitarbeiter** (Mappe, Unterschrift, Kundenmodus), **Bauüberwacher** (Kundenmodus auf dem Gerät des Sakra), **Einsatzleitung, Teamleiter, Geschäftsführung** (Postfach und Baustellen-Postfach).

## Kurzfassung

Der Ablauf ist vollständig gebaut und in Prod erreichbar: Freigabe, Unterschrift je Zone mit Rechteprüfung, Kundenmodus, Unterschrift ohne Netz mit Warteschlange, automatischer Rückweg an den Manager, Postfach mit drei Sichten, KW-Abschluss und Archiv-Vorschlag. Alle Texte sind Deutsch. Für die Mappe und das Postfach gibt es keinen toten Knopf und keine reine Demo-Funktion.

Zwei Dinge bremsen die tägliche Arbeit spürbar:
1. **Egress und Wartezeit.** Jede Unterschrift und jede Postfach-Entscheidung liest vorher den **ganzen** Schlüssel `state:dokumente` (laut Koordinator rund 11,9 MB). Das gilt auch auf dem Telefon des Sakra an der Baustelle. Der Leseschalter `kvs:dokumente` steht in Prod noch auf `kv`.
2. **Rechte im Postfach zu breit.** Das Postfach prüft das Schreibrecht nur über den Bereich `dateien`. Deshalb können die Rollen Kraftstoff, Fuhrpark, Lohn und Verwaltung über das Baustellen-Postfach einen LN **annehmen**, **archivieren** und eine **KW abschließen**.

Dazu kommen drei fachliche Lücken mittlerer Schwere: „Korrektur anfordern“ ohne eigenen Text, „Annehmen“ ohne Hinweis auf offene Zonen, und die eigene Unterschrift des MA (online) ohne Ereignis-Kennung und ohne Revisionsprüfung.

## Urteil

**Mit Einschränkungen.** Ein LN-Manager und ein Sakra können ihre tägliche Arbeit in Prod vollständig erledigen. Schnell ist das nur im Büro mit gutem Netz. Auf der Baustelle kostet jede Unterschrift einen Voll-Download der Dokumentenablage. Der Rechte-Befund (H2) braucht einen Entscheid des Inhabers.

## Geschwindigkeit

Gemessen lokal mit `node scripts/k4/boot-messung.mjs --laeufe 2 --rollen lnb,mitarbeiter,einsatzleiter --geraete desktop,390 --bloecke vor --neu-bauen` auf `ad11ace5f`. Bank-Welt mit erfundenen Daten, gedrosselt: RTT 150 ms, 1,5 MB/s, 390 px mit CPU ×4. Fremdlast 0,03 Kerne, Bank-Schwelle 5000 ms eingehalten. „Kalt“ ist der verworfene Vorlauf je Rolle und Gerät, „warm“ der Median der gezählten Läufe (Browser-Prozess warm, Cache leer). Die Zeit wird von `page.goto` bis „bedienbar“ gemessen.

| Rolle | Gerät | Boot kalt ms | Boot warm ms (Spanne) | Login → bedienbar ms | JS KB gz | Anfragen SB | Wellen | lange Tasks ms |
|---|---|---|---|---|---|---|---|---|
| LN-Management (`lnb`) | Desktop | 4128 | 3668 (3668–4085) | 1466 | 1967 | 22 | 5 | 174 |
| LN-Management (`lnb`) | 390 px | 3867 | 3785 (3785–3812) | 2244 | 1964 | 21 | 6 | 1043 |
| Sakra / Mitarbeiter | Desktop | 3764 | 3807 (3807–3874) | 2395 | 2044 | 37 | 7 | 121 |
| Sakra / Mitarbeiter | 390 px | 4897 | **4753** (4753–4801) | 3431 | 2044 | 37 | 8 | 875 |
| Einsatzleitung | Desktop | 4037 | 3984 (3984–4061) | 1434 | 1964 | 21 | 5 | 223 |
| Einsatzleitung | 390 px | 3972 | 3815 (3815–4023) | 2389 | 1964 | 21 | 6 | 1190 |

**Erste Interaktion, geschätzt aus dem Code und nicht gemessen:**

| Geste | Rolle | Was geladen wird | Schätzung Prod |
|---|---|---|---|
| Postfach öffnen | LN-Management | `state:dokumente` voll (≈ 11,9 MB) + `state:ln_postfach` | mehrere Sekunden im Büro; die Bank-Welt hat eine kleine Ablage und zeigt das nicht |
| „Annehmen“, „Korrektur“, „Freigeben“ | LN-Management | je Klick erneut `state:dokumente` voll (H1) | wie oben, je Klick |
| Mappe öffnen | Sakra | Köpfe + Ketten per RPC (klein) | unter 1 s nach dem Boot |
| Eigene Unterschrift / Kundenmodus | Sakra, 390 px, Baustellennetz | `state:dokumente` voll vor dem Schreiben (H1); bei der letzten Zone zusätzlich der Rücklauf-PDF (M4) | bei 1,5 MB/s rund 8 s allein für die Lesung, im Mobilnetz deutlich mehr |

Der Sakra auf 390 px liegt mit 4,75 s am nächsten an der 5-s-Grenze. Das kommt von den 37 Anfragen in 8 Wellen; die Ladewelle ist Bereich 34.

## Befunde

| # | Schwere | Datei:Zeile | Beleg (ein Satz) | Vorschlag | Aufwand |
|---|---|---|---|---|---|
| H1 | **hoch** | `src/lib/dokument/ablage.js:170`, `:1911`, `:2020`; `src/lib/storage.js:424` | `unterschreiben` (wie 26 weitere Pforten der Ablage) beginnt mit `lies()` = `sGet("state:dokumente")`, und `state:dokumente` steht nicht in `VERSIONS_GEPRUEFT`: jede Unterschrift, auch im Kundenmodus auf dem Telefon des Sakra, lädt die ganze Ablage (≈ 11,9 MB laut #20 6516539656), in der auch alle Unterschriftsbilder als PNG-dataURL liegen (`unterschrift.js:572`). | Kurzfristig `state:dokumente` in `VERSIONS_GEPRUEFT` aufnehmen (Kopf-Probe statt Voll-Lesung, wenn die Version gleich ist). Mittelfristig D2 (`perf/d2-dokumente-tables`): `unterschreiben` liest und schreibt nur die eine Fiche (`einDokument.lesen` / `dokument_setzen`). | S (Liste) bzw. M (D2, schon in Arbeit bei K4) |
| H2 | **hoch** | `src/modules/ln/postfachFile.js:357`, `:382–403`; `src/lib/dokument/ablage.js:1444–1446`; `src/legacy/App.jsx:5935` | `postfachRechte` erlaubt jede Schreib-Geste, wenn die Rolle die Ansicht `postfach` hat und `dateien` schreiben darf, und die Pforte `akzeptieren` prüft auch nur `dateien`: ausgewertet mit `postfachRechte()` dürfen **kraftstoff, fuhrpark, lohn, verwaltung** einen LN annehmen, archivieren, eine KW abschließen und Prioritäten setzen. | Inhaber-Entscheid, wer annimmt. Danach einen eigenen Bereich `ln_postfach` (oder `ansichtenVon(p).includes("ln")`) für annehmen, korrektur, archivieren, abschluss und erwartung verlangen, in `postfachRechte` und in den Pforten (`torWache` je Geste). Server-Seite gehört zu Bereich 38. | S–M |
| M1 | mittel | `src/modules/ln/components/LnPostfach.jsx:696–699`, `:780–789` | „Korrektur anfordern“ schickt sofort einen automatisch gebildeten Grund; wenn keine Zone und keine Pflichtangabe offen ist, lautet er nur „Der Manager hat einen Mangel festgestellt.“. Der Manager kann den eigentlichen Mangel (z. B. falsche Stunden, Seite fehlt) nicht nennen, obwohl die Pforte „Ohne genannten Mangel wird keine Korrektur angefordert“ verlangt. | Ein Textfeld (vorbelegt mit `korrekturGrund(d)`), Senden erst nach Bestätigung. | S |
| M2 | mittel | `src/modules/ln/components/LnPostfach.jsx:679–689`; `src/lib/dokument/ablage.js:1454`; `src/modules/ln/postfach.js:445` | „Annehmen“ ist schon ab **einer** Unterschrift aktiv (`unterschriften.length > 0`) und nimmt ohne Rückfrage an, auch wenn Zonen oder Papierpflichten noch offen sind. | Vor dem Annehmen die offenen Zonen und Papierpflichten nennen und eine Bestätigung verlangen; die Annahme mit offenen Zonen im Verlauf als solche vermerken. | S |
| M3 | mittel | `src/components/MaDokument.jsx:380–382` | Der Online-Weg der eigenen Unterschrift ruft `dokumentAblage.unterschreiben` ohne `ereignisId` und ohne `revision` auf: ein Doppeltipp oder ein Wiederholen nach Zeitüberschreitung endet in „Diese Zone ist bereits unterschrieben.“ statt in einer ruhigen Wiederholung, und die Kollisionsprüfung aus §6.3 läuft nie. | Wie der Kundenmodus: eine Ereignis-Kennung je Geste erzeugen und die gelesene Revision mitgeben. | S |
| M4 | mittel | `src/lib/dokument/ablage.js:1966–2020` | Auf dem Telefon des Sakra baut die **letzte** Unterschrift den Rücklauf-PDF (`rueckmeldungVorbereiten`) und schreibt danach die ganze Ablage; bei schwachem Netz ist das die längste Wartezeit im ganzen Ablauf, und der Bauüberwacher steht daneben. | Rücklauf-PDF nach dem Speichern der Unterschrift im Hintergrund bauen (die Unterschrift ist dann schon „gespeichert“); zusammen mit H1 messen. | M |
| K1 | klein | `src/modules/ln/components/LnPostfach.jsx:504–506`, `:1218` | „Fehlende Unterschrift anfordern“ erzeugt nur einen Text zum Kopieren; es geht nichts an den Sakra in der App. | Optional eine Glocke an den Empfänger der Fassung senden (die Empfänger sind am Dokument bekannt). | S |
| K2 | klein | `src/legacy/App.jsx:19964–19968` | Die Sakra-Mappe wird bei jedem Rendern des MA-Schirms neu berechnet (`sakraMappeFn(...)` direkt im JSX, ohne `useMemo`). | In `useMemo` über `data`, `lnState`, `maDokumente`, Material und Datum legen. | S |
| K3 | klein | `src/modules/ln/components/LnPostfach.jsx:175` | Unter `kv` lädt der Postfach-Schirm `dokumentAblage.liste()`, also die volle Ablage; die Köpfe (`dokumenteKoepfe`) greifen erst mit `read_from['kvs:dokumente'] = tables`. | Hängt an D2; nach dem Umschalten den Postfach-Egress mit `d2-pruefen.mjs` nachmessen. | – (D2) |

## Was geprüft wurde und in Ordnung ist

- **Unterschrift je Zone:** `darfZoneUnterschreiben` prüft Person, Zone, Pflichtangaben, Sakra-Codes 150/175/325/350 und den Namen des Kunden (`src/lib/dokument/unterschrift.js:304`). Ohne gezeichneten Strich wird nichts gespeichert.
- **Kundenmodus:** Die Ereignis-Kennung ist Pflicht, eine Wiederholung schreibt nichts doppelt, der Hinweis „auf dem Gerät des Sakra“ steht dabei (`unterschrift.js:540–560`, `MaDokument.jsx:433`).
- **Ohne Netz:** Gesten gehen in die Geräte-Warteschlange und werden sichtbar als „nicht bestätigt“ geführt (`MaDokument.jsx:365–378`, `unterwegs-sync.js:301`).
- **Fassung vom Plan überholt:** Eine überholte Fassung wird nicht unterschrieben, und die neuere öffnet sich selbst (`MaDokument.jsx:140–141`).
- **Lesen auf dem MA-Weg:** Die Mappe liest Köpfe und Ketten über RPC (`maKatalog.js:94`), nicht die volle Ablage. Nur das Schreiben (H1) lädt alles.
- **Texte:** Alle Fehlermeldungen der Pforten sind Deutsch und sagen, was zu tun ist (`src/lib/dokument/objekt.js:150–290`).
- **Archiv:** Archivieren ist nur ein Vorschlag nach Annahme, KW-Abschluss und leerer Aufgabenliste; nichts wird gelöscht.

## Datenfluss je Schirm (aus dem Code)

| Schirm | Liest | Schreibt |
|---|---|---|
| Sakra-Mappe (MA, Tab „heute“) | RPC `dokumente_wahlkoepfe_lesen` und `dokumente_ketten_lesen`, Plan aus dem Boot | nichts (verweist nur weiter) |
| MA-Dokument / Unterschrift | Fiche aus der Mappe; beim Geste `state:dokumente` voll (H1) | `state:dokumente` über `dokument_setzen` (nur die Fiche), Glocke, Verlauf |
| Kundenmodus | wie oben | wie oben, mit `modus: kunde` |
| LN-Postfach (LN-Management, Baustellen-Postfach) | `state:dokumente` voll unter `kv` (K3), `state:ln_postfach`, Register-Zeiger | `state:dokumente` (annehmen, korrektur, freigeben, archivieren), `state:ln_postfach` (KW-Abschluss, Erwartung, Ausnahme, Priorität) |

## Nicht geprüft

- Serverseitige Prüfung (RLS, RPC `dokument_setzen`) gegen H2: gehört zu Bereich 38.
- Echte Byte-Zahlen von `state:dokumente` in Prod: Die 11,9 MB stammen vom Koordinator (#20 6516539656), nicht aus einer eigenen Messung.
