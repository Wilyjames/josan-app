# 21 · Dokumentenablage und Versionen — Business-Audit 30.10.2026

- **Bereich:** Ausgangsdokumente (`state:dokumente`, Spiegel `ausgangsdokumente`), Versionsketten, Unterschriftszustände, Archiv, Papierkorb; Ansichten DokumentAnsicht/PhaseC, LnwTab, Mappe (Sakra-Mappe, Audit-Mappe), Dokumentation.
- **Betroffene Rollen:** Disposition (Geschäftsführung/chefin, master), LN-Manager (lnb), Teamleiter, QM; am Rand Mitarbeiter (Mappe).
- **Basis:** `ad11ace5f` (`ext/train-r363`), **nur lesend**.
- **Methode:** Code gelesen (`git show`/`git grep` auf `ad11ace5f`), Regeln der Kette mit zwei kleinen Node-Proben gegen `/home/user/wt/audit-basis` geprüft (`objekt.js`, `ablage.js`, synthetische Fiches, keine echten Daten). Egress-Zahlen aus dem Zweig `feat/d2-egress-messung` übernommen, nicht neu gemessen. Kein Staging- und kein Prod-Zugriff.

## Urteil

**Mit Einschränkungen.** Finden, öffnen, signieren und (für GF/Admin) archivieren funktioniert in Prod über die echten Türen. Drei Stellen brechen aber das Geschäft:
- Archivieren der neuesten Fassung holt die Vorgängerfassung zurück in Mappe und Postfach.
- Ein abgelehntes Dokument ist in der Ansicht eine Sackgasse.
- Die Regel „eine Regel für aktuell“ gilt nicht überall. Das trifft die 8 Rettungsketten mit doppelter Versionsnummer.

Jede Listenansicht und jedes geöffnete Dokument zieht unter `kv` (Prod-Standard) den ganzen Katalog (≈ 3,7 MB).

| Rolle | finden | öffnen | Version anlegen | signieren | archivieren |
|---|---|---|---|---|---|
| Disposition (GF/master) | ja | ja (3,7 MB je Öffnen) | ja, außer bei „abgelehnt“ (F2) | ja | ja; Folgen siehe F1 und F5 |
| LN-Manager (lnb) | ja | ja | ja, außer bei „abgelehnt“ | ja (Zonen, Rückgabe anerkennen) | nein (so entschieden, `dokument_archivieren` = master/chefin) |
| Teamleiter | ja | ja | ja, außer bei „abgelehnt“ | ja | nein (so entschieden) |
| QM | ja (Menü `ln`, `dokumente`) | ja | nein (kein `dateien`, so entschieden) | nur Kontrollbogen-Erfassung (`qm_freigabe`) | nein (so entschieden); Audit-Mappe sieht digitale LN nicht (F3) |

## Befunde

| Nr | Schwere | Datei:Zeile | Beleg (1 Satz) | Vorschlag | Aufwand |
|---|---|---|---|---|---|
| F1 | hoch | `src/lib/dokument/objekt.js:1142` (`geltendeFassung`), genutzt in `src/lib/sakra-mappe.js:494`, `src/modules/ln/postfach.js:434` | Wird die neueste Fassung archiviert, wird die ältere, nicht archivierte Fassung wieder „aktuell“. Probe: v1 `gesendet` + v2 `archiviert` → aktuell = v1 `gesendet`. Sie steht wieder in Mappe und LN-Postfach, obwohl der Dialog sagt: „Die Fassung verlässt die Mappe“ (`DokumentAnsicht.jsx:965`). | Entscheiden, ob Archivieren die ganze Kette aus dem Umlauf nimmt (Mappe/Postfach: Kette ausblenden, wenn ihre höchste Fassung archiviert ist) oder nur die Fassung. Den Dialog dann ehrlich formulieren. | M, 4 h |
| F2 | hoch | `src/modules/dateien/components/DokumentAnsicht.jsx:1151` und `:1164` | Bei `abgelehnt` (und `zurück erhalten`) zeigt die Ansicht „Als gesendet markieren“. Den Übergang verbietet das Modell (Probe: `kein_uebergang`). „Neue Version anlegen“ erscheint nur bei eingefrorenen Dokumenten, und `abgelehnt` ist nicht eingefroren. Der Weg, den `objekt.js:107-113` vorschreibt („version NEUVE reliée“), hat bei abgelehnten Dokumenten also keinen Knopf. Für Checkliste/Kontrolle bleibt nur die Archivierung durch GF. | „Als gesendet markieren“ nur zeigen, wenn `uebergangPruefen(zustand, gesendet)` null ist. „Neue Version anlegen“ auch bei `abgelehnt` zeigen (`versionAnlegen` erlaubt es bereits). | S, 1,5 h |
| F3 | hoch | `src/modules/audit/mappeQuellen.js:220-223`, `:135` | Das Glied „Leistungsnachweis“ der Audit-Mappe liest nur `state:ln` (Sakra-Dateien) über `lnTagGedeckt`. Digitale LN in `state:dokumente` (abgeleitet, unterschrieben) zählen nicht. Das ist derselbe Fehler, den `lib/dokument/abgeleitet.js:1-14` (Wortlaut 516, „35 OHNE LN“) für Postfach und LN-Ansicht schon behoben hat. | `abgeleiteteLnIndex(dokumente)` in `mappeQuellenLaden` mitlesen. Ein Tag gilt als gedeckt, wenn ein unterschriebener digitaler LN seine Schicht trägt. | M, 3 h |
| F4 | mittel | `src/lib/dokument/ablage.js:2110-2114` (`nachfuehrenUnveraendert`), `:2138` (`nachfuehrenLetzte`) gegen `:572` (`nachfuehren` → `geltendeFassung`) | Der Abgleich des planFolger nimmt bei gleicher Versionsnummer die Fassung mit der späteren `erstelltAm`, ohne den Zustand anzusehen; die Tür nimmt die geltende Fassung. Probe: Duplikat v2 (`Entwurf` früher, `archiviert` später) → `nachfuehrenLetzte` = archivierte Fassung, `aktuelleVersion` = Entwurf. Bei den 8 Rettungsketten vergleicht der planFolger also gegen die falsche Fassung. Er kann „unverändert“ melden, obwohl die geltende Fassung vom Plan abweicht, und rechnet `veraltet` mit der falschen `erstelltAm`. | In beiden Hilfen `versionsOrdnung` plus `geltendeFassung` unter den Fassungen der höchsten Nummer verwenden (wie `nachfuehren`). Die Bank `doku-aktuell-eine-regel-ketten` um ein Duplikat mit `archiviert` ergänzen. | S, 2 h |
| F5 | mittel | `src/lib/dokument/ablage.js:572` und `planFolger.js:234-243` | Eine archivierte Kette wird weiter nachgeführt: Ändert sich der Plan nach der Archivierung, legt der planFolger (bei Plan-Schreiben dieser Sitzung) v(n+1) als `Entwurf` an. Damit ist der „aus dem Umlauf genommene“ LN wieder im Umlauf. Die Bank `doku-aktuell-eine-regel-ketten` ① hält das sogar als Soll fest. | Fachlich entscheiden: Ketten, deren höchste Fassung archiviert ist, nicht mehr automatisch nachführen (nur per Geste). | S, 2 h (nach Entscheid) |
| F6 | mittel | `src/modules/phasec/PhaseCSchirme.jsx:186-191` und `:503-515`; `src/lib/checkliste.js:1377`; `src/lib/dokument/register.js:285` | Weitere Kettensortierungen nur nach `version`, also abhängig von der Eingangsreihenfolge (Probe: je nach Reihenfolge ist die „letzte“ d2a oder d2b). `kontrollDokument` nimmt die letzte Kontrolle über alle Ketten der Akte, ohne Wurzel und ohne Zustand, also auch eine archivierte. | Überall `versionsKette`/`aktuelleVersion` aus `objekt.js` verwenden. Ein Lint-Banc dafür: kein `a.version - b.version` außerhalb von `objekt.js`. | S, 2 h |
| F7 | mittel | `src/modules/dateien/components/DokumentAnsicht.jsx:1744-1753` | Die Versionsliste zeigt bei den Rettungsketten zweimal „Version N“, ohne Hinweis darauf, welche Fassung gilt. „folgt auf Version“ wird als `version - 1` gerechnet, nicht aus `vorgaenger` gelesen. `data-testid` ist doppelt. | Die geltende Fassung markieren („gilt“), `vorgaenger` per id auflösen, Duplikate als „Rettungsfassung“ kennzeichnen. | S, 1,5 h |
| F8 | mittel | `src/data/kvLeseQuellen.js:45`, `src/lib/dokument/einDokument.js:1-24`, `src/modules/phasec/PhaseCSchirme.jsx:105-109` | In Prod gilt `read_from["kvs:dokumente"]` = `kv` (kein Schalter gesetzt, Migration 20261031021000). Jedes Öffnen eines Dokuments und die sechs Listenansichten lesen die ganze Zeile `state:dokumente` (Prod ≈ 3,7 MB). Laut `feat/d2-egress-messung` (lokal) kostet eine Sitzung unter `kv` ≈ 14,9 MB, unter `tables` ≈ 1,6 MB. | D2 nach `docs/schalter/d2.md` (Zweig) umlegen; die `dual`-Phase kurz halten (dual ist ≈ 1,6× teurer als kv). | S (Schalter), Entscheid Inhaber |
| F9 | mittel | `src/modules/audit/mappeQuellen.js:210-218` | Die Audit-Mappe lädt alle Wochen nacheinander (`for … await readWeek`), eine Rundreise je Woche. Bei vielen Wochen wartet die QM beim Öffnen sekundenlang. | Mit `Promise.all` in Paketen laden oder nur die Wochen im Audit-Zeitraum lesen. | S, 1 h |
| F10 | klein | `src/modules/papierkorb/repository.js:10,17`; `components/PapierkorbAnsicht.jsx:59` | Der Papierkorb zeigt höchstens 200 Zeilen, ohne Blättern, Suche oder Domänenfilter. Beim Vorfall vom 28.10 waren 127 Fiches auf einmal betroffen. Der Text verspricht „ausdrücklich durch den Administrator“ endgültig entfernen, dafür gibt es keinen Knopf. | Blättern oder „mehr laden“ und einen Domänenfilter ergänzen; den Text an die tatsächlichen Möglichkeiten anpassen oder `papierkorb_leeren` für master anbinden. | S, 2 h |
| F11 | klein | `src/modules/dokumentation/components/DokumentationBereich.jsx:231` | `archivListe(...).catch(() => setArchiv([]))`: Ein Lesefehler sieht aus wie ein leeres Archiv („Nummer und Version werden beim Herunterladen … vergeben“). | Fehlerzustand anzeigen („Archiv nicht lesbar“) statt leerer Liste. | S, 0,5 h |
| F12 | klein | `src/modules/dateien/components/DokumentAnsicht.jsx:964,972` | Archivieren-Dialog und Toast sagen immer „Leistungsnachweis“, auch für Checkliste/Kontrolle in derselben Ansicht. | Bezeichnung aus der Vorlage nehmen („Dokument archivieren?“). | S, 0,5 h |
| F13 | klein | `src/modules/datencenter/logic.js:669-695` | Archivierte Fassungen sind nur wiederzufinden, wenn sie eine Ausgabe oder Rückgabe-Datei haben (Datencenter), oder über die Kette. Archivierte Entwürfe ohne PDF erscheinen in keiner Liste, obwohl der Dialog verspricht „bleibt auffindbar“. | Filter „archiviert“ im LN-Postfach bzw. eine Archivliste (siehe fehlende Ansichten). | M, 3 h |

Zählung: blockierend 0 · hoch 3 · mittel 6 · klein 4.

## Fehlende Ansichten (vollständig für diesen Bereich)

1. **Archivliste der Ausgangsdokumente**: archivierte Fassungen mit Grund, wer und wann, und Sprung in die Kette. Heute gibt es nur Datencenter (nur mit PDF) und Suche.
2. **„Neue Version“ für abgelehnte Dokumente**: Die Tür kann es, die Ansicht bietet es nicht an (F2).
3. **Kennzeichnung oder Bereinigung der Rettungsketten**: welche von zwei gleichnummerigen Fassungen gilt; ein Weg für GF, die überzählige Fassung zu archivieren, mit Hinweis in der Versionsliste (F7).
4. **„Archivierung vorschlagen“** für Teamleiter, LN-Manager und QM: Sie dürfen nicht archivieren (so entschieden), haben aber keinen Weg, die GF darum zu bitten (QM-Grundsatz „vorschlagen“, Wortlaut 287).
5. **Papierkorb**: Blättern über 200, Filter nach Domäne, endgültig leeren für Admin (F10).
6. **Audit-Mappe**: Glied „Leistungsnachweis“ aus digitalen LN (F3).
7. *Nicht fehlend, nur vorbereitet:* Die Einzel- und Listenlesung über `einDokument`/`listenLeser` (Köpfe, `dokument_lesen`) ist gebaut, in Prod aber aus (`kv`).

**Nur-Demo-Ansichten:** Im Bereich keine gefunden. Kein Dokumentbildschirm ist an `DEMO` gebunden. Umgekehrt laufen die Server-Türen (`dokumente_koepfe_lesen`, `kopfStand`, `maKatalog`) nur außerhalb der Demo (`koepfe.js:69`, `maKatalog.js:86,95`, `planFolger.js:395`). Demo-Prüfungen decken den Prod-Pfad der Köpfe also nicht ab. `auditMappe.demodata.js` füllt nur die Demo-Welt; in Prod beginnt die Audit-Mappe leer, ist aber bedienbar.

## Messungen

- **Proben (lokal, synthetisch, kein Prod-Wert):** Die Werte stehen in F1, F2, F4 und F6. Skripte unter `scratchpad/audit/a21/probe*.mjs`, Ausgaben in `21-probe*.log`.
- **Egress D2 (übernommen aus `feat/d2-egress-messung`, `docs/schalter/d2.md`; lokal auf PGlite gemessen, kein Prod-Wert):** Welt 29.10 (3,7 MB). Eine Sitzung kostet unter kv 14 919 kB, unter dual 23 972 kB und unter tables 1 575 kB (10,6 %). Boot und jede fremde Schreibung kosten unter tables ≈ 23 % von kv.
- Boot- und Interaktionszeiten je Rolle (390 px und Desktop) wurden **nicht** gemessen; die schweren Läufe liegen bei anderen Lots.

## Nicht geprüft / unsicher

- Ob die 8 Rettungsketten auf Prod tatsächlich gleichnummerige Fassungen mit unterschiedlichem Zustand tragen: Ohne Prod-Lesung ist unbekannt, wie stark F4, F6 und F7 dort wirken. Nötig ist eine reine Zählabfrage je Kette (Zustand der Duplikate).
- Ob QM `state:dokumente` serverseitig wirklich lesen darf (`dateien.select` aus der Menü-Ableitung `w4_rechte_einheit`). Angenommen, weil die Teilrecht-Migration von „15 lesenden Profilen“ spricht; nicht mit PGlite nachgeprüft.
- Die Signaturzonen-Rechte je Rolle (`darfZoneUnterschreiben`), Kundenmodus und unterwegs-Sync nur überflogen.
- Offline-Verhalten der Ablage (Schreib-Warteschlange, CAS-Konflikt `revision_kollision`) nur gelesen, nicht ausgeführt.
- Ob die Neuversionen beim Boot nach r363 wirklich weg sind: im Code bestätigt (`planFolger.js:238-241`, `anlass === "laden"` hält), nicht in Prod beobachtet. Geburten beim Laden bleiben möglich (deterministische id, einmal je Tab).
- UI-Texte im Bereich stichprobenartig geprüft: keine französischen oder englischen Texte gefunden.
