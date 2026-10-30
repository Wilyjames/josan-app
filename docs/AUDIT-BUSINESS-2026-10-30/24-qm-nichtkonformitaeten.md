# 24 · QM und Nichtkonformitäten

- **Bereich:** Abweichungsregister (`abweichungen`, `NkRegister`), QM-Übersicht (`qmcockpit`, `QmUebersicht`), Audit-Mappe (`auditmappe`), Nachfassen, QM-Rechte (Inhaber 27.10: alle Menüs lesend, eigene QM-Gesten schreibend).
- **Betroffene Rollen:** Qualitätsmanagement (`qm`) als Hauptnutzer; Einsatzleitung (Maßnahmen), Geschäftsführung/Teamleiter/Administrator (Abschluss), alle Profile und Mitarbeiter (Meldung).
- **Basis:** `ad11ace5f` (`ext/train-r363`).
- **Methode:** Code gelesen (`git show`/`git grep`); Schreibregeln des Servers lokal in PGlite nachgespielt (alle Migrationen, `app_state_ma_pruefen` je Geste × Teilrecht, `role_permissions`, `app_state_bereich_droles`). Keine Prod- oder Staging-Daten gelesen.
- **Nur lesend.**

## Urteil

**Mit Einschränkungen.** QM kann in Prod Abweichungen erfassen, bewerten, Ursachen und Maßnahmen festhalten, die Wirksamkeit prüfen und eine Audit-Mappe anlegen (Rechte in Client und Server stimmen überein, die Gesten sind keine Demo-Funktionen). Schließen darf QM nach Inhaber-Entscheid/Wortlaut 287 bewusst nicht. Drei Lücken bremsen den Alltag: Die zweite Meldung zum selben Fall scheitert am Server, ein wirksam geprüfter Fall erscheint in keiner Liste derer, die schließen, und die Audit-Mappe gibt ihren Umfang nicht an das Nachweis-Paket weiter.

## Befunde

| Nr | Schwere | Datei:Zeile | Beleg (1 Satz) | Vorschlag | Aufwand |
|---|---|---|---|---|---|
| 1 | hoch | `src/lib/audit/nichtkonformitaeten.js:552-559` · `supabase/migrations/20261027050000_w4_rls_schreiben_teilrechte.sql:613-631` | Die „zweite Meldung ergänzt den Fall“ (Inhaber R3.3, Punkt 5) schreibt `ergaenzungen` in einen fremden Eintrag, und **keine** Teilrecht-Regel (`nichtkonformitaet`, `_melden`, `_massnahme`, `_abschluss`) und keine MA-Regel erlaubt diesen Teil; in PGlite lokal nachgespielt lässt nur `sicherung` (config.write = Administrator, Geschäftsführung) die Änderung durch. QM, Einsatzleitung, alle anderen Profile und Mitarbeiter bekommen also einen Server-Refus statt der Ergänzung. | Eine Teilregel für `ergaenzungen` (nur anhängen, nichts entfernen, neuer Eintrag mit eigenem Namen in `von`) unter `fremd.teile` der Regel `nichtkonformitaet_melden` und der MA-Regel ergänzen (neue Migration), dazu ein PGlite-Test „zweite Meldung durch Fremdprofil“. | S, 2–3 h |
| 2 | hoch | `src/modules/audit/components/AuditMappe.jsx:279,520-523` · `src/modules/datencenter/components/DatencenterNachweisPaket.jsx:37` | `mappeFuerPaket` dient nur der Anzeige; „Zum Datencenter“ wechselt bloß die Ansicht, und das Datencenter baut das Paket für **einen** gewählten Kasten. Umfang (Stichprobe über mehrere Baustellen) und Lücken der Mappe kommen nie im Manifest an, obwohl der Schirm „Die Mappe übergibt ihren Umfang und ihre Lücken“ sagt. Einen Export oder Druck der Mappe selbst gibt es nicht. | Knopf „Nachweis-Paket aus dieser Mappe“: `nachweisPaketVorbereiten({ ziele: Umfang der Mappe, befunde: mappeFuerPaket(...) })`, alternativ Mappe als PDF. Bis dahin den Satz auf dem Schirm korrigieren. | M, 6–10 h |
| 3 | mittel | `src/lib/audit/nichtkonformitaeten.js:316` · `src/lib/entscheidungen.js:803-819` · `src/modules/audit/components/NkRegister.jsx:85` | Ist die Wirksamkeit bestätigt, verschwindet der Fall aus `nkOffeneSchritte`. Es gibt keine Regel „zu schließen“ für die Abschluss-Profile (Geschäftsführung, Teamleiter, Administrator) und keinen Filter „Bereit zum Schließen“. Das einzige Signal ist eine Glocke mit der Priorität `info`, also kann der Fall unbemerkt offen bleiben. | Eine Regel `nk_abschluss_offen` (Besitzer: Abschluss-Profile, Ziel `abweichungen`) und einen Registerfilter „Wirksam – schließen“ einführen. | S, 3–4 h |
| 4 | mittel | `src/modules/audit/nachfassen.js:44-47` | Nachfassen, laut Inhaber die einzige „Zeige“-Geste des QM, kennt nur `tankanfrage` und `antrag`. Für eine überfällige Maßnahme (`nk_frist_ueberschritten`, Besitzer qm) oder einen Fall, der auf den Abschluss wartet, kann QM die zuständige Stelle nicht erinnern. | `NACHFASS_DOMAENE`/`NACHFASS_ZIEL` um `nk_massnahme` (→ `nichtkonformitaet_massnahme`) und `nk_abschluss` (→ `nichtkonformitaet_abschluss`) erweitern. | M, 4–6 h |
| 5 | mittel | `src/lib/entscheidungen.js:803-819` | In der Arbeitsliste des QM stehen nur „Wirksamkeit prüfen“ und „Frist überschritten“. Ein neu erfasster Fall ohne Bewertung, Sofortmaßnahme oder Ursache erzeugt keinen Eintrag, nur die Glocke. Fällt die QM-Glocke weg (Entscheid **A10 offen**), erfährt QM davon nur, wenn es das Register öffnet. | Vor dem A10-Entscheid eine Regel `nk_bewertung_offen` (Besitzer qm) ergänzen, dann hängt die Glocke nicht mehr allein. | S, 2–3 h |
| 6 | mittel | `src/modules/audit/mappeQuellen.js:210-219` | `mappeQuellenLaden` liest **alle** Planungswochen nacheinander (`for … await readWeek`), ohne Zeitraumgrenze. Kosten und Egress wachsen mit der Historie. Gemessen ist das nicht (siehe unten). | Nur die Wochen im Zeitraum der Mappe parallel lesen (`Promise.all`). | S, 2 h |
| 7 | klein | `src/modules/audit/components/NkRegister.jsx:202,255-256` | Ein Server-Refus (Wurf aus `sSet`) erscheint als „Abgelehnt“ mit der rohen Fehlermeldung, zum Beispiel einem Eintrags- und Teilnamen oder „Kollision: state:…“, statt eines verständlichen deutschen Satzes. Bei Befund 1 träfe das jede Zweitmeldung. | Den Refus-Code des Servers auf `NK_REFUS`-Texte abbilden; bei unbekanntem Code „Speichern abgelehnt – bitte neu laden“. | S, 1–2 h |
| 8 | klein | `docs/W4-RECHTE-EINHEIT.md:460` · `src/lib/roles.js:528-529` | Dort steht noch, QM schreibe `akte` (Audit-Probe, Nachweis-Paket). Seit 20261029144000 gilt das nicht mehr. Audit-Probe und Paket in der Akte sind nicht an `akte` gebunden und funktionieren für QM weiter (`AkteAnsicht.jsx:443-470`). | Dokument und Kommentar nachziehen. | S, 0,5 h |

**Zählung:** blockierend 0 · hoch 2 · mittel 4 · klein 2.

### Was geprüft wurde und stimmt

- **Rechte Client = Server** (PGlite, alle Migrationen): `schreiben.nichtkonformitaet`, `_massnahme`, `_melden`, `audit_mappe`, `nachfassen` für `qualitaetsmanagement`; `_abschluss` nur für Administrator, Geschäftsführung, Teamleiter; `app_state_bereich_droles` deckt sich mit `roles.js:1661-1695`.
- **Teilrechte je Geste** (lokal nachgespielt): erfassen → `_melden`; bewerten, Ursache, Wirksamkeit → `nichtkonformitaet`; Sofortmaßnahme, Maßnahme → `_massnahme`; schließen, wiedereröffnen → `_abschluss`. Alle QM-Gesten gehen durch, schließen geht für QM gewollt nicht.
- **Kein Demo-Zwang:** `qualitaet.demodata.js` und `auditMappe.demodata.js` werden nur aus `demoWeltOktober.js` geladen. Register, Übersicht und Mappe arbeiten auf `state:nichtkonformitaeten` / `state:auditmappen` / `state:nachfassen`.
- **`{}` auf Prod:** `20261031099300_kv4_leeres_objekt.sql` behandelt `{}` als leere Liste und ist in der Basis enthalten. Leer-Zustand im Register: „Das Register wurde gelesen: zu diesem Filter steht nichts offen.“ Nicht gelesen: „nicht gemessen“, nie eine falsche Null.
- **UI-Texte** der sechs Komponenten in `src/modules/audit/components/` sind deutsch, kein französischer oder englischer Text gefunden.
- **Doppelklick/Rejeu:** `clientRequestId` für Maßnahme und Erklärung, Zwillingsschutz beim Erfassen.

## Fehlende Schirme (Bereich QM/NK, vollständig)

1. **Nachweis-Paket aus der Audit-Mappe** (Umfang über mehrere Baustellen plus Lücken → Manifest/PDF). Heute muss QM jede Akte oder jeden Kasten einzeln vorbereiten (Befund 2).
2. **Export/Druck der Audit-Mappe selbst** (Umfang, Befunde je Glied, Gleis-Posten, Versionen). Es gibt keinen Knopf dafür (Befund 2).
3. **Liste „Bereit zum Schließen“** für die Abschluss-Profile, als Registerfilter oder Kompass-Regel (Befund 3).
4. **Nachfassen auf Abweichungen** (überfällige Maßnahme, ausstehender Abschluss) (Befund 4).
5. **Arbeitslisten-Eintrag „neue Abweichung zu bewerten“** für QM, unabhängig von der Glocke (Befund 5).

## Messungen

- **Server-Schreibregeln:** lokal gemessen, kein Prod-Wert. Methode: PGlite, alle Migrationen der Basis, `app_state_ma_pruefen(regel, alt, neu)` für 8 Gesten × 5 Teilrechte + MA-Regel. Ergebnis wie in Befund 1 und unter „Was stimmt“. In der lokalen Kette ist `scharf` = true. Den Prod-Schalter (`app_state_ma_schalter.teil_scharf`) habe ich nicht gelesen.
- **Boot/Erste Interaktion QM (390 px/Desktop, kalt/warm):** nicht gemessen. Der Lauf `scripts/k4/boot-messung.mjs --rollen qm` wartete während der Auditzeit auf den gemeinsamen Lock.

## Nicht geprüft / unsicher

- Ob in Prod `teil_scharf` an ist. Ist er aus, entfällt Befund 1 serverseitig, die Regel bleibt aber falsch.
- `app_config.read_from["kvs:nichtkonformitaeten" | "kvs:auditmappen" | "kvs:nachfassen"]` in Prod (kv, dual oder tables), ebenso die Parität `qm_kv_eintraege`. Kein Staging/Prod-Zugriff genutzt.
- Wie viele Wochen `plan:index` in Prod hat, also wie teuer Befund 6 wirklich ist.
- Glocke A10 (QM-Empfänger in `NK_MELDEN_AN`): Der Entscheid ist offen, ich habe ihn nicht bewertet, nur die Abhängigkeit in Befund 5 benannt.
- Qualitätsbuch-PDF im Datencenter (EXT-03): nur gelesen, dass es existiert. Inhalt nicht nachgeprüft.
- Mitarbeiter-Seite (`MaAbweichungMelden`, `MaNkErklaerungen`): nur über die Server-Regel betrachtet (Befund 1), Bedienung nicht geprüft.
