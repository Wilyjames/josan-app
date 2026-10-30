# Rechte-Matrix je Profil · Vorschlag (30.10.2026)

- **Auftrag:** Koordinator #43 6521886476 („Die Rechte sauber je Profil verteilen“), dazu die Vorgabe 6521880390 („Rechte je Profil, nicht je Person“).
- **Agent:** K4-RECHTE-MATRIX, nur lesend. **Nichts ist angewendet.** Keine Staging- oder Prod-Schreibung, kein Schalter.
- **Basis:** `ad11ace5f` (`ext/train-r363`, Prod-Commit).
- **Quellen:** `src/lib/roles.js`, `src/lib/rechteKatalog.js` (`rechteKatalog()`, `standardMatrix()`), `src/lib/rechteModulKarte.js`, `src/modules/rechte/ModuleJeProfil.jsx`, die Migrationen `20261028030000_w4_rechte_einheit.sql` (Saat 1:1, `rechte_setzen`) und `20261029144000_r33_qm_ohne_akte.sql`. Dazu die Business-Audit-Berichte 13, 20, 23, 26, 38 und `GESAMT-K4.md` (`audit/business-gesamt-k4` @ `98bf31cae`) sowie die Meldungen des Inhabers vom 30.10.

> **Wichtig: Alle Zahlen in Teil 1 und 3 sind „Code-Standard, nicht Prod-Ist“.**
> - Gezählt ist die Standardliste, die `standardMatrix()` aus dem Code ableitet. Das ist die Liste, die die Migration `20261028030000` am 27.10. 1:1 in `role_permissions` gesät hat.
> - Nicht enthalten sind:
>   - die ≈ 108 reinen Server-Rechte (`plan.select`, `lohn.select`, `lohnsatz.select` …), die nicht im Code-Katalog stehen;
>   - alle Änderungen, die der Inhaber seit dem 27.10. am Rechte-Schirm gemacht hat (bekannt: QM −14 Menüs am 29.10.).
> - Deshalb ergibt die Summe hier 1 054 Katalog-Zeilen, Prod hat 1 832 Zeilen.
> - Den Prod-Ist liefert der Deploy mit der Lese-Abfrage aus Teil 1.4, mit OK des Inhabers. Danach wird jede Zeile „=“ und „−“ gegen Prod nachgezogen.

## 0. Die Regeln, nach denen dieser Vorschlag gebaut ist

1. **Je Profil, nicht je Person (6521880390).**
   - Jedes Recht ist eine Zeile `role_permissions (rolle, permission)`. Eine Rechte-Tabelle je Person oder Konto gibt es im Schema nicht. Geprüft: Die Tabellen mit Rechten sind `role_permissions`, `rechte_katalog`, `ansicht_rechte`, `app_state_bereich_override`, `app_state_teilrecht`, `plan_spalten_rechte` und `verlauf_domaene_recht`, und alle sind nach Rolle oder Bereich geschlüsselt.
   - Ein Konto mit mehreren Profilen (`profiles.droles`) hat die Summe seiner Profile (A03, `hat_recht` = Union).
   - Ob Prod trotzdem Abweichungen je Person trägt, zählt Abfrage F (nur Zähler).
2. **Nichts automatisch entziehen oder neu vergeben** („ça ne revient que si je le décide“).
   - Jedes „−“ unten ist ein **Entscheid des Inhabers**.
   - Jedes „+ Entscheid“ (ein *bestehendes* Recht für ein weiteres Profil) ist ebenfalls ein Entscheid des Inhabers.
3. **Ein neues Recht darf als Standard vergeben werden („+ neu“).**
   - Ein neues Recht entsteht nur mit der Migration seines Feature-Zweigs, also Katalog-Zeile und Saat.
   - Wo ein neues Recht eine heute offene Geste enger fasst, wird es **1:1 an alle Profile gesät, die die Geste heute haben**. Damit verliert niemand etwas. Die Verengung ist dann ein eigenes „−“ und bleibt Entscheid des Inhabers.
4. **Kein Recht fest im Code.**
   - Unterschrift-Zonen hängen an der Vorlage (Funktion, Profil oder Kunde). Das sind Daten der Vorlage, keine Codeliste und keine Zeile in `role_permissions`.
   - Die zwei Stellen, an denen ein Recht noch fest im Code an einer Rolle hängt (Audit 20 M5), bekommen ein neues Recht.

## 1. Ist-Stand je Profil (Code-Standard, nicht Prod-Ist)

### 1.1 Die 16 Profile (aus dem Code)

`DROLE_LABEL` und `DROLE_ORDER` (roles.js:7, :42) definieren 15 Dispo-Profile, dazu kommt die Mitarbeiter-App. Die Zuordnung zu SQL steht in `drole_aus_rolle` (Migration `20261028030000`:48). Das Enum `public.rolle` hat 17 Werte; `einsatzplaner` trägt kein Profil (0 Konten laut Audit 29).

| # | Profil | drole | SQL-Rolle | Landung → Fachschirm |
|--:|---|---|---|---|
| 1 | Administrator | `master` | `administrator` | lage → datencenter |
| 2 | Geschäftsführung | `chefin` | `geschaeftsfuehrung` | lage → gfcockpit |
| 3 | Teamleiter | `teamleiter` | `teamleiter` | lage → koord |
| 4 | Einsatzleitung | `einsatzleiter` | `einsatzleiter` | lage → cockpit |
| 5 | Unterkunft | `unterkunft` | `unterkunft` | lage → unterkunft |
| 6 | Fahrgemeinschaft | `fahrgemeinschaft` | `fahrgemeinschaft` | lage → fahrgemeinschaft |
| 7 | Statistiker | `statistiker` | `statistiker` | lage → rentab |
| 8 | Projektmanager | `projektmanager` | `projektmanager` | lage → projekte |
| 9 | Lohnbuchhaltung | `lohn` | `lohn` | lage → lohnauto |
| 10 | Kraftstoff | `kraftstoff` | `kraftstoff` | lage → fuel |
| 11 | Fuhrpark | `fuhrpark` | `fuhrpark` | lage → fzliste |
| 12 | Verwaltung | `verwaltung` | `verwaltung` | lage → dokumente |
| 13 | Materialwirtschaft | `material` | `materialwirtschaft` | lage → material |
| 14 | LN-Management | `lnb` | `ln_manager` | lage → ln |
| 15 | Qualitätsmanagement | `qm` | `qualitaetsmanagement` | lage → postfach |
| 16 | Mitarbeiter | – | `mitarbeiter` | eigene MA-App |

### 1.2 Zähler je Profil (Code-Standard)

Der Katalog hat 182 Rechte: 44 Sonderrechte, 55 Schreib-Bereiche, 68 Menüs (`ansicht.*`) und 15 Lese-Blöcke (9 Bilanz-Blöcke und 6 Mitteilungs-Themen). Der Administrator hat zusätzlich jedes Server-Recht (Trigger `rechte_katalog_nachziehen`).

| Profil | Sonder | Schreiben | Menüs | Lesen | **Summe** |
|---|--:|--:|--:|--:|--:|
| Administrator | 40 | 55 | 68 | 15 | **178** |
| Geschäftsführung | 35 | 55 | 67 | 15 | **172** |
| Teamleiter | 17 | 28 | 36 | 14 | **95** |
| Einsatzleitung | 9 | 26 | 36 | 10 | **81** |
| Unterkunft | 1 | 12 | 17 | 7 | **37** |
| Fahrgemeinschaft | 0 | 11 | 19 | 7 | **37** |
| Statistiker | 0 | 13 | 20 | 9 | **42** |
| Projektmanager | 0 | 13 | 16 | 7 | **36** |
| Lohnbuchhaltung | 6 | 20 | 23 | 6 | **55** |
| Kraftstoff | 3 | 12 | 26 | 7 | **48** |
| Fuhrpark | 1 | 12 | 26 | 8 | **47** |
| Verwaltung | 6 | 15 | 27 | 7 | **55** |
| Materialwirtschaft | 0 | 12 | 16 | 7 | **35** |
| LN-Management | 4 | 15 | 16 | 8 | **43** |
| Qualitätsmanagement | 1 | 13 | 68 | 10 | **92** ¹ |
| Mitarbeiter | 1 | 0 | 0 | 0 | **1** ² |
| **Summe** | | | | | **1 054** |

- „Sonder“ umfasst hier auch `mitarbeiter.write`, `lohn.vertragsstunden_pflegen` und `rechte.write`.
- ¹ QM: Der Code-Standard gibt 68 Menüs nur lesend. Der Inhaber hat am 29.10. in Prod 14 Menüs genommen (Audit 20), und `schreiben.akte` fiel mit `20261029144000`. **Für QM gilt der Prod-Ist als Soll.**
- ² Mitarbeiter: Das einzige Katalog-Recht `sonder.verdienst_eigen` hat keine Oberfläche (Audit 20 M3). Was das MA-Konto auf dem Server darf, hängt an Server-Rechten und an der Eigen-Wache (`app_state_eigen_*`), nicht am Katalog.

Die vollständige Liste der Schlüssel je Profil steht im **Anhang A**.

### 1.3 Was der Code-Standard nicht zeigt

- **Server-Rechte** (≈ 108 von 119 der `hat_recht`/`authorize`-Schlüssel stehen nicht im Code-Katalog; Audit 20). Dazu gehören zum Beispiel `plan.select`, `plan.write`, `lohn.select`, `lohnsatz.select`, `lohn.saetze_lesen`, `lohn.betraege_lesen`, `personalkosten.select`, `rentabilitaet.select`, `stellungnahmen.select`, `notation.daten_lesen`, `dateien.select`/`.write`, `ln.bearbeiten` und `config.write`. Sie kommen nur mit Abfrage B.
- **Kopplung Menü → Server-Leserecht** (`ansicht_rechte`, `rechte_setzen`:1561):
  - Wer ein Menü bekommt, bekommt dessen Leserechte mit.
  - Wer ein Leserecht verliert, verliert die Menüs, die davon abhängen.
  - Ausnahmen (nie gekoppelt): `KOPPLUNG_NIE_LISTE` (Lohnbeträge, Sätze, Gesundheit, Rechte, Konfiguration, Vorschuss).
- **Überschreibung der Schreibmatrix** je Bereich (`app_state_bereich_override`, Liste von drolen) und der Katalog-Standard `rechte_katalog.standard`: Sie zeigen, was der Rechte-Schirm als „Standard“ anzeigt.

### 1.4 Lese-Abfrage für den Deploy (nur `select`, keine Personen)

- Ausführen in einer Read-only-Transaktion, mit OK des Inhabers, gegen `<Prod-Ref>`.
- Ausgegeben werden nur Rollen, Rechte-Schlüssel und Zähler. Keine User-ID, keine E-Mail, keine Namen.
- Das Ergebnis bitte als JSON ablegen. Es ist gleichzeitig die **Sicherung vor dem Einspielen** (Teil 4).

```sql
begin transaction read only;

-- A) Gesamtzahl (Erwartung: 1832)
select count(*) as zeilen from public.role_permissions;

-- B) Rechte-Schlüssel je Profil (gruppiert nach Rolle und Schlüssel; keine Personen)
select rp.rolle::text                                    as rolle,
       count(*)                                          as anzahl,
       string_agg(rp.permission, ',' order by rp.permission) as rechte
  from public.role_permissions rp
 group by rp.rolle
 order by rp.rolle;

-- C) Zähler je Profil und Art (sonder / schreiben / ansicht / lesen / Server-Präfix)
select rp.rolle::text                         as rolle,
       split_part(rp.permission, '.', 1)      as art,
       count(*)                               as anzahl
  from public.role_permissions rp
 group by 1, 2
 order by 1, 2;

-- D) Katalog: Standard und unentziehbar je Recht (Abgleich Code ↔ Datenbank)
select recht, art, standard, unentziehbar
  from public.rechte_katalog
 order by recht;

-- E) Überschreibungen der Schreibmatrix und Kopplung Menü → Leserecht
select bereich, droles from public.app_state_bereich_override order by bereich;
select ansicht, permission from public.ansicht_rechte order by ansicht, permission;

-- F) „Je Profil, nicht je Person“: nur Zähler der Konten je Profil
select coalesce(rolle::text, '(leer)') as rolle,
       coalesce(nullif(drole, ''), '(leer)') as drole,
       cardinality(droles) > 1 as mehrprofil,
       count(*) as konten
  from public.profiles
 group by 1, 2, 3
 order by 1, 2, 3;

rollback;
```

**Auswertung durch den Deploy:**
- B gegen Anhang A legen. Jede Katalog-Zeile, die im Code-Standard steht und in Prod fehlt (oder umgekehrt), ist eine frühere Änderung des Inhabers. Sie gilt, und sie wird hier **nicht** zurückgedreht.
- Aus F nur Zähler melden: Profile ohne Konto, Konten mit `drole` leer und Konten mit mehreren Profilen.

## 2. Soll je Profil (aus der Arbeit abgeleitet)

**Lesart:** Spalte „Soll“ nennt, was das Profil für seine Arbeit braucht: Module (Menüs), Lesen, Schreiben und Sonderrechte. Wo der Code-Standard das schon gibt, steht in Teil 3 „=“.

| Profil | Arbeit (Fachschirm) | Soll: Module · Lesen · Schreiben · Sonder | Grundlage |
|---|---|---|---|
| Administrator | alles, Rechte | alles; behält jedes Recht (Trigger), `rechte.write` nur hier | W4-Entscheid 27.10. |
| Geschäftsführung | Zahlen-Cockpit, Ziele, Entscheidungen | wie heute. **Ziele an alle** (Abteilungen, alle MA, ganzes Dispo-Personal) über `ansicht.ziele` + `schreiben.ziele` + `sonder.koordination_ueber`, also kein neues Recht nötig. Die Empfänger-Gruppen baut `fix/ziele-alle-abteilungen` | Inhaber 30.10. (Hotfix 3 und Nachträge) |
| Teamleiter | Koordination, LN, Verlauf | wie heute. Das fest codierte „Endabnahme aufheben“ (`koordination/logic.js:2037`) wird ein Recht | Audit 20 M5 |
| Einsatzleitung | Cockpit, Plan, Unterkunft/Fahrten | wie heute; offen sind Ziele setzen (26 F6) und Lohn-Lesen (G40) | Audit 26, 38 |
| Unterkunft | Unterkunft | wie heute | Audit 08 |
| Fahrgemeinschaft | Fahrgemeinschaft | wie heute | Audit 07 |
| Statistiker | Rentabilität, Kosten-Zuordnung | wie heute; Block 04 (Kraftstoff-€) ist heute ohne Leserecht leer | Audit 38 #11, Entscheid 22 |
| Projektmanager | Projekte & Nachträge | wie heute. Der Nachtrag-Status bleibt bei `nachtrag_entscheiden` (GF), der PM bekommt es nicht | Audit 25, G25 |
| Lohnbuchhaltung | Lohn, Lohn-Monat, Stundenlöhne | **Sätze, Zuschläge, Stundenlohn:**<br>- `ansicht.loehne`, `ansicht.lohn`, `ansicht.lohnmonat`, `ansicht.lohnauto`;<br>- `schreiben.lohn`, `schreiben.lohn_abzuege`, `schreiben.lohn_export`, `schreiben.abschluss`, `schreiben.buero`, `schreiben.zeitbefund`;<br>- `lohn.vertragsstunden_pflegen`, `sonder.verdienst_je_person`;<br>- Server: `lohn.select`, `lohnsatz.select`, `lohn.saetze_lesen`, `lohn.betraege_lesen`, `lohn.write` (Prod prüfen);<br>- **neu:** `lohn.zuschlaege_bearbeiten` (Zuschläge, ÜZ-Satz, Tagesreferenz 8 h) | Inhaber 30.10. Nr. 9 und Nr. 12; K3-ZUSCHLAG-SAETZE, K3-STUNDENLOHN |
| Kraftstoff | Kraftstoff, Belege | wie heute. LN im Postfach annehmen gehört nicht zur Arbeit | Audit 13 H2 |
| Fuhrpark | Fahrzeuge, TÜV, Führerscheine | wie heute; LN annehmen gehört nicht dazu; Block 04 wie beim Statistiker | Audit 13 H2, 38 #11 |
| Verwaltung | Dossiers, Schulungen, Urlaub | wie heute; LN annehmen gehört nicht dazu | Audit 13 H2 |
| Materialwirtschaft | Material, Material-QR | **Material, nicht Notation:**<br>- `ansicht.material`, `ansicht.matverfolgung`, `schreiben.material`, `material.select`;<br>- kein `ansicht.notation`, kein `notation.daten_lesen`, kein `stellungnahmen.select` (der Code-Standard hat das schon).<br>Das gelbe Banner „Quelle fehlt: state:notation“ ist ein Lade-Fehler (`fix/quelle-fehlt-notation`), kein fehlendes Recht | Inhaber 30.10. Nr. 13 |
| LN-Management | Leistungsnachweise, Postfach | **LN-Freigabe:**<br>- `ansicht.ln`, `ansicht.postfach`;<br>- `schreiben.ln`, `schreiben.ln_anforderung`;<br>- `schreiben.dateien`: Die Pforte `freigeben` steht unter `dateien` (`ablage.js:158-164`);<br>- `sonder.postfach_ln`/`_rechnung`/`_tankbeleg`, `sonder.ist_freigabe`;<br>- Server: `ln.select`, `ln.bearbeiten`, `dateien.select`/`.write` (laut Hotfix-2-RENDU vorhanden) | Inhaber 30.10.; Hotfix 2 |
| Qualitätsmanagement | QM-Übersicht, Abweichungen, Audit-Mappe | wie vom Inhaber am 27./29.10. entschieden (alles lesend, schreibt nur QM-Bereiche). Fachschirm `qmcockpit` statt `postfach` ist eine Landungsfrage, kein Recht | Audit 20 K3; Migration `20261029144000` |
| Mitarbeiter | MA-App: Plan, Stunden, Anträge, Dokumente, **Unterschrift** | **Unterschrift Sakra und Bauüberwacher:**<br>- Keine Zeile in `role_permissions`. Die Zone der Vorlage entscheidet (`unterschrift.js:14-26`): `funktion` mit den Codes 150 und 175 (Sakra, Sakra Weiche) für die Eigen-Unterschrift, `kunde` für den Bauüberwacher im Kundenmodus auf dem Gerät der Sakra.<br>- Die verlorenen Unterschriften waren ein Fehler der Server-Wache (trg_15, `maId`) und kein Recht. Hotfix 2 (`fix/signatur-speichern`) behebt das.<br>**„Helfer“ als Standard-Funktion** (Code 200, `funktionen.js:74`) ist eine Funktion in den Stammdaten und kein Recht. Helfer ist nicht in den Sakra-Codes, also unterschreibt ein Helfer keine Sakra-Zone. Das ist richtig und bleibt so (`feat/funktion-helfer-standard`) | Inhaber 30.10. Nr. 10 und Signatur-Meldungen; Hotfix 2 und 4 |

**Neue Rechte (Standard erlaubt, kommen nur mit der Migration ihres Zweigs):**

| Neues Recht | Standard (Saat) | Warum |
|---|---|---|
| `lohn.zuschlaege_bearbeiten` | `lohn`, `master` | Der Lohnmanager trägt Zuschläge, ÜZ-Satz und Tagesreferenz selbst ein (Nr. 9; Vorgabe des Koordinators 6521778943). Zweig `feat/lohn-zuschlaege-selbst` |
| `sonder.pruefung_aufheben` | `teamleiter`, `master` | Ersetzt `\|\| r === "teamleiter"` in `koordination/logic.js:2037` (Audit 20 M5). Gesät 1:1 an die, die es heute können, also kein Verlust |
| `schreiben.ln_postfach` (Name als Vorschlag) | 1:1 alle, die heute im Postfach LN annehmen, archivieren und die KW abschließen können (`ansicht.postfach` + `schreiben.dateien`): `master`, `chefin`, `teamleiter`, `einsatzleiter`, `lnb`, `lohn`, `kraftstoff`, `fuhrpark`, `verwaltung` | Audit 13 H2: Heute reicht `dateien`. Das Recht trennt „Datei ablegen“ von „LN annehmen“. Die Saat ist 1:1, die Verengung steht als „−“ in Teil 3 |

Der Antrags-Rückfall `antraege/logic.js:323` (Audit 20 M5) braucht kein neues Recht. Er wird auf das bestehende `sonder.antrag_sonstige` gelegt, dessen Inhaber gleich sind (master, chefin, teamleiter).

## 3. Diff Ist → Soll je Profil

- „Ist“ ist hier der Code-Standard, nicht der Prod-Ist.
- **+ neu**: ein neues Recht als Standard (erlaubt, kommt mit der Migration des Zweigs).
- **+ Entscheid**: ein bestehendes Recht für ein weiteres Profil. **Entscheid des Inhabers.**
- **− wäre weg**: **Entscheid des Inhabers.** Es wird nie automatisch entzogen.
- **=**: unverändert (Zahl der Katalog-Rechte des Code-Standards, die bleiben).

### 3.1 Kurztabelle

| Profil | + neu | + Entscheid | − wäre weg (Entscheid) | = |
|---|--:|--:|--:|--:|
| Administrator | 3 | 0 | 0 | 178 |
| Geschäftsführung | 1 | 0 | 0 | 172 |
| Teamleiter | 2 | 1 | 0 | 95 |
| Einsatzleitung | 1 | 1 | 1 | 81 |
| Unterkunft | 0 | 0 | 0 | 37 |
| Fahrgemeinschaft | 0 | 0 | 0 | 37 |
| Statistiker | 0 | 1 | 0 | 42 |
| Projektmanager | 0 | 0 | 0 | 36 |
| Lohnbuchhaltung | 2 | 0 | 1 | 55 |
| Kraftstoff | 1 | 0 | 1 | 48 |
| Fuhrpark | 1 | 1 | 1 | 47 |
| Verwaltung | 1 | 0 | 1 | 55 |
| Materialwirtschaft | 0 | 0 | 0 ³ | 35 |
| LN-Management | 1 | 0 | 0 | 43 |
| Qualitätsmanagement | 0 | 0 | 0 ⁴ | 92 ⁴ |
| Mitarbeiter | 0 | 0 | 0 ⁵ | 1 |
| **Summe** | **13** | **4** | **5** | **1 054** |

- ³ Material: Im Code-Standard ist keine Notation. Zeigt Prod-Abfrage B für `materialwirtschaft` Zeilen `ansicht.notation`, `notation.daten_lesen` oder `stellungnahmen.select`, kommen sie hier als „− wäre weg (Entscheid)“ dazu (Meldung Nr. 13: „Material, nicht Notation“).
- ⁴ QM: Der Prod-Ist (−14 Menüs am 29.10., ohne `schreiben.akte`) ist schon der Entscheid des Inhabers und gilt als Soll. Die „=“-Zahl wird nach Abfrage B auf den Prod-Wert gesetzt.
- ⁵ Mitarbeiter: Zeigt Prod-Abfrage B für `mitarbeiter` Zeilen `ansicht.*`, `schreiben.*` oder `lesen.bilanz.*`, dann wirken sie nur auf dem Server, weil `rechte_setzen` sie an `plan.select` usw. koppelt. Sie kommen als „− wäre weg (Entscheid)“ dazu (Audit 20 M2). Heute ist keine bekannt.

### 3.2 Je Profil, mit Begründung

**Administrator (`master`)**

| | Recht | Begründung |
|---|---|---|
| + neu | `lohn.zuschlaege_bearbeiten` | Standard laut Vorgabe; der Administrator behält ohnehin jedes Recht. |
| + neu | `sonder.pruefung_aufheben` | Saat 1:1; der Administrator behält jedes Recht. |
| + neu | `schreiben.ln_postfach` | Saat 1:1; der Administrator behält jedes Recht. |
| = | 178 Katalog-Rechte + alle Server-Rechte | Volle Verwaltung; `rechte.write` bleibt fest beim Administrator (Entscheid 27.10.). |

**Geschäftsführung (`chefin`)**

| | Recht | Begründung |
|---|---|---|
| + neu | `schreiben.ln_postfach` | Saat 1:1: Die GF nimmt heute LN im Postfach an. |
| = | `ansicht.ziele`, `schreiben.ziele`, `sonder.koordination_ueber` | „Ziele an alle“ ist ein fehlender Empfänger-Weg, kein fehlendes Recht (Hotfix 3). |
| = | übrige 169 | Unverändert. Die 9 Rechte, die ihr gegenüber dem Administrator fehlen (Audit 20 K2), bleiben, wie sie sind; geändert wird nur der Text „wie Master“. |

**Teamleiter (`teamleiter`)**

| | Recht | Begründung |
|---|---|---|
| + neu | `sonder.pruefung_aufheben` | Ersetzt die feste Codestelle `koordination/logic.js:2037`; der TL behält, was er heute kann. |
| + neu | `schreiben.ln_postfach` | Saat 1:1 (TL hat heute `dateien` + `postfach`). |
| + Entscheid | `personalkosten.select` (Server) | Rentabilität zeigt ihm „Lohn ?“ (Audit 23 #5). **Entscheid 11 des Inhabers**, Option a; Option b wäre ein neues, engeres Recht. |
| = | 95 | Unverändert. |

**Einsatzleitung (`einsatzleiter`)**

| | Recht | Begründung |
|---|---|---|
| + neu | `schreiben.ln_postfach` | Saat 1:1 (EL hat heute `dateien` + `postfach`); ob die EL LN annehmen soll, entscheidet der Inhaber danach. |
| + Entscheid | `schreiben.ziele` | Die EL kann heute keine Ziele setzen (Audit 26 F6); ob gewollt, entscheidet der Inhaber. |
| − wäre weg (Entscheid) | `lohn.select` (Server, ganze Lohnschlüssel) → Projektion ohne € | Die EL liest neun Lohn- und Büroschlüssel ganz, die €-Maske wirkt nur im Client (G40, **Entscheid 17**). |
| = | 81 | Unverändert. |

**Unterkunft (`unterkunft`)** und **Fahrgemeinschaft (`fahrgemeinschaft`)**

| | Recht | Begründung |
|---|---|---|
| = | 37 / 37 | Die Arbeit ist laut Audit 07/08 vollständig erreichbar; kein Recht fehlt, keins ist zu viel. |

**Statistiker (`statistiker`)**

| | Recht | Begründung |
|---|---|---|
| + Entscheid | Leserecht für die Kraftstoff-€ (`kraftstoff.bearbeiten` oder ein neues engeres Leserecht) | `lesen.bilanz.04` ist gesetzt, aber leer (Audit 38 #11, **Entscheid 22** a). Alternative b: Hinweis „keine Berechtigung“, ohne Rechte-Änderung. |
| = | 42 | Unverändert; die Lohnkosten-Lücke (G14) ist ein Ablage-Thema, kein Recht. |

**Projektmanager (`projektmanager`)**

| | Recht | Begründung |
|---|---|---|
| = | 36 | Unverändert. Das Löschrecht bleibt (G25); der Status „genehmigt“ wird künftig über das bestehende `nachtrag_entscheiden` geprüft, das der PM nicht hat. Das ist eine Serverprüfung, kein Entzug. |

**Lohnbuchhaltung (`lohn`)**

| | Recht | Begründung |
|---|---|---|
| + neu | `lohn.zuschlaege_bearbeiten` | Meldung Nr. 9: Der Lohnmanager trägt Zuschläge, ÜZ-Satz und 8-h-Referenz selbst ein. |
| + neu | `schreiben.ln_postfach` | Saat 1:1 (lohn hat heute `dateien` + `postfach`). |
| − wäre weg (Entscheid) | `schreiben.ln_postfach` | LN annehmen, archivieren und die KW abschließen gehört nicht zur Lohnarbeit (Audit 13 H2). |
| = | `ansicht.loehne`, `schreiben.lohn`, `lohn.vertragsstunden_pflegen`, `sonder.verdienst_je_person`, `schreiben.lohnkosten_ablage` | Sätze und Stundenlohn: Das Recht ist da. Ob der Stundenlohn nicht speicherbar ist, klärt K3-STUNDENLOHN (Speichern oder Kollision, kein Rechte-Fehler, bis die Ursache feststeht). Die Ablage ohne Schirm (G14) bleibt als Recht. |
| = | übrige 50 | Unverändert. |

**Kraftstoff (`kraftstoff`)**

| | Recht | Begründung |
|---|---|---|
| + neu | `schreiben.ln_postfach` | Saat 1:1. |
| − wäre weg (Entscheid) | `schreiben.ln_postfach` | Tankbelege ablegen bleibt (`sonder.postfach_tankbeleg`); LN annehmen gehört nicht zur Arbeit (Audit 13 H2). |
| = | 48 | Unverändert. |

**Fuhrpark (`fuhrpark`)**

| | Recht | Begründung |
|---|---|---|
| + neu | `schreiben.ln_postfach` | Saat 1:1. |
| + Entscheid | Leserecht Kraftstoff-€ für Block 04 | wie beim Statistiker (**Entscheid 22**). |
| − wäre weg (Entscheid) | `schreiben.ln_postfach` | LN annehmen gehört nicht zur Fuhrpark-Arbeit (Audit 13 H2). |
| = | 47 | Unverändert. |

**Verwaltung (`verwaltung`)**

| | Recht | Begründung |
|---|---|---|
| + neu | `schreiben.ln_postfach` | Saat 1:1. |
| − wäre weg (Entscheid) | `schreiben.ln_postfach` | LN annehmen gehört nicht zur Verwaltung (Audit 13 H2). |
| = | 55 | Unverändert. |

**Materialwirtschaft (`material`)**

| | Recht | Begründung |
|---|---|---|
| = | `ansicht.material`, `ansicht.matverfolgung`, `schreiben.material` | Der Material-Manager hat Material; der Ausgabe-QR je Baustelle (Nr. 11) braucht kein neues Recht. |
| = | kein `ansicht.notation` | Laut Code-Standard schon richtig; das Banner ist ein Ladefehler (`fix/quelle-fehlt-notation`). Prod mit Abfrage B prüfen (³). |
| = | übrige 32 | Unverändert. |

**LN-Management (`lnb`)**

| | Recht | Begründung |
|---|---|---|
| + neu | `schreiben.ln_postfach` | Saat 1:1; LN annehmen ist die Kernarbeit des LN-Managers. |
| = | `schreiben.ln`, `schreiben.ln_anforderung`, `schreiben.dateien`, `ansicht.ln`, `ansicht.postfach`, `sonder.postfach_ln`, `sonder.ist_freigabe` | Die LN-Freigabe (`freigeben` unter `dateien`) ist durch Rechte gedeckt. Die Hänger kamen aus Wache und Rejeu (Hotfix 2), nicht aus Rechten. |
| = | übrige 36 | Unverändert. |

**Qualitätsmanagement (`qm`)**

| | Recht | Begründung |
|---|---|---|
| = | Prod-Ist (Entscheide 27./29.10.) | Der Inhaber hat die QM-Rechte schon entschieden; der Vorschlag ändert nichts daran. |

**Mitarbeiter (`mitarbeiter`)**

| | Recht | Begründung |
|---|---|---|
| = | `sonder.verdienst_eigen` | Bleibt (Regel 2); die Erklärung bekommt „noch ohne Oberfläche“ (Audit 20 M3). |
| = | Unterschrift (Sakra 150/175, Kunde) | Hängt an der Vorlage-Zone, nicht an `role_permissions`; Hotfix 2 behebt die Server-Wache. |
| = | Funktion „Helfer“ (200) als Standard | Ist eine Stammdaten-Funktion, kein Recht; sie gibt keine Sakra-Unterschrift. |

### 3.3 Was der Server heute ohne Recht liefert (nur melden, kein Diff)

Diese Punkte sind **keine** Zeilen in `role_permissions`, sondern Lücken der Lese- und Schreibmatrix (Audit 38). Sie stehen hier, damit der Inhaber sie mit der Matrix sieht. Jeder ist ein eigener Entscheid, keiner wird automatisch geändert.

| Punkt | Wen es betrifft | Entscheid (GESAMT-K4 §5) |
|---|---|---|
| `state:finanzen` (Erlöse) lesbar ohne `rentabilitaet.select` | EL, UK, FG, KS, FP, Vw, Mat, LN | 38 #8 |
| Abteilungs-Postfächer im Chat les- und schreibbar | alle 15 Dispo-Profile | 38 #6 |
| Schlüssel ohne Zeile in der Schreibmatrix (`plan:week:*`, Journale) | QM, Stat, Lohn, Vw, PM, UK, FG | G41 / 38 #5 |
| 36 von 44 Sonderrechten prüft nur der Client | alle | 38 #9, Entscheid 21 |
| `glocke_senden` an beliebige Adressen | jedes aktive Konto | G8 |

## 4. Einspiel-Verfahren für den Deploy (nur beschrieben, nicht ausführen)

**Grundsätze:**
- Eingespielt wird erst nach dem Entscheid des Inhabers, pauschal oder je Profil, und **ein Profil nach dem anderen**.
- Erst Staging, dann Prod.
- **„+ neu“ spielt der Deploy nicht ein.** Neue Rechte kommen mit der Migration ihres Zweigs (Katalog-Zeile und Saat, wie `20261029130000_r33_doku_schwellen_recht.sql`). Sie fahren mit dem Train und tragen ihren Rollback in ihrem Kopf.
- Je Profil spielt der Deploy nur die **Entscheide** ein („+ Entscheid“, „− wäre weg“).
- Der einzige Schreibweg ist `public.rechte_setzen(jsonb)`. Er führt das Journal (`event_log`, `rechte.geaendert`) und schützt Administrator und unentziehbare Rechte.
- **Kopplung beachten:**
  - Gibt man ein Menü, kommen dessen Leserechte mit (`ansicht_rechte`).
  - Nimmt man ein Leserecht, gehen die abhängigen Menüs mit.
  - Der Rollback wird deshalb **aus dem Vorher/Nachher-Vergleich** gebaut, nicht aus der Liste der Änderungen.

**Schritte je Profil `<R>` (SQL-Rolle):**

1. **Sicherung vorher** (nur lesend, Ergebnis als Datei beim Deploy):
   ```sql
   begin transaction read only;
   select permission from public.role_permissions where rolle = '<R>' order by 1;   -- vorher.txt
   select recht, standard, unentziehbar from public.rechte_katalog order by 1;       -- katalog-vorher.json
   select bereich, droles from public.app_state_bereich_override order by 1;        -- override-vorher.json
   rollback;
   ```
   Dazu einmalig die Gesamt-Abfrage aus 1.4 (A–F) als Gesamtsicherung.
2. **Einspielen** (eine Transaktion je Profil, Konto mit `rechte.write`):
   ```sql
   select public.rechte_setzen('[
     {"rolle":"<R>","recht":"<recht-1>","an":true},
     {"rolle":"<R>","recht":"<recht-2>","an":false}
   ]'::jsonb);
   ```
   - Nur die vom Inhaber entschiedenen Zeilen dieses Profils.
   - Server-Rechte (z. B. `personalkosten.select`) stehen über den Trigger `rechte_katalog_nachziehen` ebenfalls im Katalog (Gruppe „Datenbank“) und lassen sich so setzen. Ein Recht ganz ohne Katalog-Zeile lehnt `rechte_setzen` mit „Unbekanntes Recht“ ab. Das ist richtig so: Ein solches Recht kommt per Migration.
3. **Prüfung danach:**
   - `select permission from public.role_permissions where rolle = '<R>' order by 1;` → `nachher.txt`.
   - `diff vorher.txt nachher.txt` muss **genau** die entschiedenen Zeilen plus ihre Kopplungen zeigen. Jede andere Abweichung bedeutet sofort Rollback.
   - Gesamtzahl gegen die Erwartung (1832 ± Diff), alle anderen Profile unverändert (Abfrage B gegen die Gesamtsicherung).
   - `event_log`: je geänderter Zeile ein `rechte.geaendert` mit dieser Rolle (nur zählen).
   - Am Schirm, mit einem Testkonto des Profils auf Staging (nie mit echten Konten): Das Menü erscheint oder verschwindet, und die Server-Pforte antwortet passend. Achtung, Audit 20 H1: Die offene Sitzung rendert erst nach einem Neuladen neu.
4. **Rollback-Skript**, aus `vorher.txt` und `nachher.txt` erzeugt, als Text (nicht ausführen):
   ```sql
   -- Rollback Profil <R>, erzeugt aus vorher.txt / nachher.txt
   -- (1) was nachher neu ist, wieder weg; (2) was vorher da war, wieder an
   select public.rechte_setzen('[
     {"rolle":"<R>","recht":"<neu-1>","an":false},
     {"rolle":"<R>","recht":"<weg-1>","an":true}
   ]'::jsonb);
   -- Danach: role_permissions für <R> muss Zeile für Zeile = vorher.txt sein.
   -- Liefert rechte_setzen einen Refus (z. B. Kopplung, unentziehbar), bitte NICHT
   -- direkt in role_permissions schreiben: anhalten und den Inhaber fragen.
   ```
   Hat das Einspielen auch `app_state_bereich_override` berührt (alte Schreibrechte-Tabelle), gehört dessen Zeile aus `override-vorher.json` in den Rollback (Muster: Kopf von `20261029144000_r33_qm_ohne_akte.sql`).
5. **Nächstes Profil** erst, wenn die Prüfung grün ist. Am Schluss die Gesamt-Abfrage aus 1.4 erneut lesen und ablegen.

## 5. Top-5-Entscheide für den Inhaber

1. **LN im Postfach annehmen** (Audit 13 H2):
   - Heute können Kraftstoff, Fuhrpark, Lohn und Verwaltung LN annehmen, archivieren und die KW abschließen, weil `dateien` dafür reicht.
   - Vorschlag: neues Recht `schreiben.ln_postfach`, 1:1 gesät. Danach entscheidet der Inhaber, ob es diesen vier Profilen genommen wird (4 × „−“). Die Einsatzleitung (heute ebenfalls berechtigt) bitte mitentscheiden.
2. **Einsatzleitung und Lohn** (G40, Entscheid 17): Sie liest neun Lohnschlüssel ganz. Zur Wahl stehen a) eine Projektion ohne €, b) belassen, c) einzelne Schlüssel.
3. **Einsatzleitung und Ziele** (Audit 26 F6): `schreiben.ziele` geben, ja oder nein? Gemeint sind eigene Ziele; „Ziele an alle“ bleibt bei GF, TL und Admin.
4. **Kraftstoff-€ in Block 04** für Statistiker und Fuhrpark (Entscheid 22): a) ein Leserecht ergänzen, oder b) nur der Hinweis „keine Berechtigung“.
5. **Teamleiter und Rentabilität** (Audit 23 #5, Entscheid 11): a) `personalkosten.select` geben, b) ein neues, engeres Recht für Lohnsummen je Baustelle, oder c) „Lohn ?“ im Schirm erklären.

Nicht zu entscheiden, aber zu bestätigen:
- Die drei neuen Rechte aus Teil 2: `lohn.zuschlaege_bearbeiten` (lohn, Admin), `sonder.pruefung_aufheben` (TL, Admin) und `schreiben.ln_postfach` (Saat 1:1).
- Die Bestätigung, dass „Material ohne Notation“ in Prod schon so ist. Das zeigt Abfrage B.

## 6. Grenzen

- **Ohne Prod-Ist:**
  - Alle „=“ und die Zähler sind Code-Standard.
  - Frühere Änderungen des Inhabers am Rechte-Schirm (außer QM) sind nicht bekannt.
  - Die ≈ 778 Server-Zeilen (1 832 − 1 054) sind nicht je Profil aufgeschlüsselt.
- **Keine lokale PGlite-Zählung der Server-Zeilen.** Die Zählung über alle Migrationen stand unter dem gemeinsamen Lock in der Warteschlange und lief bis zur Abgabe nicht. Sie ersetzt den Prod-Ist ohnehin nicht, weil Prod die Schirm-Änderungen des Inhabers trägt.
- **Nicht am Schirm gespielt.** Die Wirkung im Menü prüft der Deploy nach dem Einspielen (Teil 4, Schritt 3).
- **Neue Rechte** sind Vorschläge. Gebaut werden sie in ihren Zweigen (`feat/lohn-zuschlaege-selbst`; für `sonder.pruefung_aufheben` und `schreiben.ln_postfach` gibt es noch keinen Zweig).

## Anhang A · Code-Standard je Profil (Schlüssel)

Erzeugt mit `standardMatrix()` aus `src/lib/rechteKatalog.js` auf `ad11ace5f`. Code-Standard, nicht Prod-Ist. Die Server-Rechte ohne Katalog-Zeile fehlen hier (Abfrage B).

**Administrator** (`master` · SQL `administrator` · 178)
- Sonder (voller Schlüssel) (40): lohn.vertragsstunden_pflegen, mitarbeiter.write, rechte.write, sonder.alle_postfaecher, sonder.antraege_alle_sehen, sonder.antrag_krank, sonder.antrag_sonstige, sonder.antrag_urlaub, sonder.betriebsregeln, sonder.chat_alle_abteilungen, sonder.datencenter_alles, sonder.doku_alle_abteilungen, sonder.doku_schwellen, sonder.dokumentregel, sonder.fehlendes_geld_buchen, sonder.fuehrerschein_pflegen, sonder.gewinn_sehen, sonder.ist_bestaetigen, sonder.ist_freigabe, sonder.josan_bilanz, sonder.koordination_ueber, sonder.korrektur_gesehen, sonder.mitarbeiter_einladen, sonder.note_korrigieren, sonder.papierkorb_lesen, sonder.plan_lohnschaetzung, sonder.postfach_foto, sonder.postfach_ln, sonder.postfach_rechnung, sonder.postfach_tankbeleg, sonder.schicht_nachbearbeiten, sonder.verdienst_je_person, sonder.verwaltung_rueckweg, sonder.vollzugriff, sonder.vorschlaege_alle, sonder.wa_bestaetigen, sonder.werksreset, sonder.woche_abrechnen, sonder.wochenabschluss_sehen, sonder.zeit_abrechnen
- `schreiben.*` (55): abschluss, abwesenheit, akte, anschlaege, antraege, audit_mappe, berichte_lesen, bestaetigung, buero, checkliste_abzeichnen, dateien, dokument-senden, dokument_archivieren, dokumentation, dossier, durchfuehrung, einsatz_freigabe, entscheidung, entscheidung_vorschlag, erfahrung, fahrgemeinschaft, fuhrpark, kette, koordination, kosten, kraftstoff, lesequittung, ln, ln_anforderung, lohn, lohn_abzuege, lohn_export, lohnkosten_ablage, material, meldungen, nachfassen, nachrichten, nachtrag, nachtrag_entscheiden, nichtkonformitaet, nichtkonformitaet_abschluss, nichtkonformitaet_massnahme, nichtkonformitaet_melden, notation, plan, projekte, qm_freigabe, sakra, stammdaten_import, tankbeleg_zuordnung, unterkunft, verlauf, verwaltung, zeitbefund, ziele
- `ansicht.*` (Menüs) (68): abweichungen, abwesenheiten, antr, assistent, auditmappe, berichte, bestaetigungen, bilanz, cockpit, datencenter, defizit, diagnose, dokumentation, dokumente, durchfuehrung, entscheidungen, fahrgemeinschaft, finanzen, fuel, fzadac, fzereignis, fzfahrten, fzfuehrerschein, fzkosten, fzliste, fzpostfach, fzprotokoll, fzversicherung, fzwartung, fzzuord, gfcockpit, konto, koord, kosten, lage, ln, loehne, lohn, lohnauto, lohnmonat, material, matverfolgung, medizinisch, monat, msgs, notation, plan, postfach, projekte, psakleidung, qmcockpit, quartal, rentab, schulungen, showroom, speicher, stamm, statkosten, statzuord, todos, todosall, ueberwachung, unbest, unterkunft, urlaubverw, verlauf, wa, ziele
- `lesen.*` (15): bilanz.01, bilanz.02, bilanz.03, bilanz.04, bilanz.05, bilanz.06, bilanz.07, bilanz.08, bilanz.09, thema.allgemein, thema.kraftstoff, thema.ln, thema.lohn, thema.material, thema.problem

**Geschäftsführung** (`chefin` · SQL `geschaeftsfuehrung` · 172)
- Sonder (voller Schlüssel) (35): lohn.vertragsstunden_pflegen, mitarbeiter.write, sonder.antraege_alle_sehen, sonder.antrag_krank, sonder.antrag_sonstige, sonder.antrag_urlaub, sonder.betriebsregeln, sonder.chat_alle_abteilungen, sonder.datencenter_alles, sonder.doku_alle_abteilungen, sonder.doku_schwellen, sonder.dokumentregel, sonder.gewinn_sehen, sonder.ist_bestaetigen, sonder.ist_freigabe, sonder.josan_bilanz, sonder.koordination_ueber, sonder.korrektur_gesehen, sonder.mitarbeiter_einladen, sonder.note_korrigieren, sonder.plan_lohnschaetzung, sonder.postfach_foto, sonder.postfach_ln, sonder.postfach_rechnung, sonder.postfach_tankbeleg, sonder.schicht_nachbearbeiten, sonder.verdienst_je_person, sonder.verwaltung_rueckweg, sonder.vollzugriff, sonder.vorschlaege_alle, sonder.wa_bestaetigen, sonder.woche_abrechnen, sonder.wochenabschluss_sehen, sonder.zeit_abrechnen, sonder.zeit_nachtrag
- `schreiben.*` (55): abschluss, abwesenheit, akte, anschlaege, antraege, audit_mappe, berichte_lesen, bestaetigung, buero, checkliste_abzeichnen, dateien, dokument-senden, dokument_archivieren, dokumentation, dossier, durchfuehrung, einsatz_freigabe, entscheidung, entscheidung_vorschlag, erfahrung, fahrgemeinschaft, fuhrpark, kette, koordination, kosten, kraftstoff, lesequittung, ln, ln_anforderung, lohn, lohn_abzuege, lohn_export, lohnkosten_ablage, material, meldungen, nachfassen, nachrichten, nachtrag, nachtrag_entscheiden, nichtkonformitaet, nichtkonformitaet_abschluss, nichtkonformitaet_massnahme, nichtkonformitaet_melden, notation, plan, projekte, qm_freigabe, sakra, stammdaten_import, tankbeleg_zuordnung, unterkunft, verlauf, verwaltung, zeitbefund, ziele
- `ansicht.*` (Menüs) (67): abweichungen, abwesenheiten, antr, assistent, auditmappe, berichte, bestaetigungen, bilanz, cockpit, datencenter, defizit, dokumentation, dokumente, durchfuehrung, entscheidungen, fahrgemeinschaft, finanzen, fuel, fzadac, fzereignis, fzfahrten, fzfuehrerschein, fzkosten, fzliste, fzpostfach, fzprotokoll, fzversicherung, fzwartung, fzzuord, gfcockpit, konto, koord, kosten, lage, ln, loehne, lohn, lohnauto, lohnmonat, material, matverfolgung, medizinisch, monat, msgs, notation, plan, postfach, projekte, psakleidung, qmcockpit, quartal, rentab, schulungen, showroom, speicher, stamm, statkosten, statzuord, todos, todosall, ueberwachung, unbest, unterkunft, urlaubverw, verlauf, wa, ziele
- `lesen.*` (15): bilanz.01, bilanz.02, bilanz.03, bilanz.04, bilanz.05, bilanz.06, bilanz.07, bilanz.08, bilanz.09, thema.allgemein, thema.kraftstoff, thema.ln, thema.lohn, thema.material, thema.problem

**Teamleiter** (`teamleiter` · SQL `teamleiter` · 95)
- Sonder (voller Schlüssel) (17): mitarbeiter.write, sonder.antraege_alle_sehen, sonder.antrag_krank, sonder.antrag_sonstige, sonder.antrag_urlaub, sonder.betriebsregeln, sonder.datencenter_alles, sonder.dokumentregel, sonder.josan_bilanz, sonder.korrektur_gesehen, sonder.note_korrigieren, sonder.postfach_foto, sonder.postfach_ln, sonder.postfach_rechnung, sonder.postfach_tankbeleg, sonder.schicht_nachbearbeiten, sonder.vorschlaege_alle
- `schreiben.*` (28): akte, anschlaege, antraege, berichte_lesen, dateien, dokument-senden, dokumentation, dossier, durchfuehrung, entscheidung, entscheidung_vorschlag, erfahrung, kette, koordination, lesequittung, ln_anforderung, meldungen, nachrichten, nichtkonformitaet, nichtkonformitaet_abschluss, nichtkonformitaet_massnahme, nichtkonformitaet_melden, qm_freigabe, sakra, stammdaten_import, verlauf, zeitbefund, ziele
- `ansicht.*` (Menüs) (36): abweichungen, abwesenheiten, antr, assistent, bilanz, cockpit, datencenter, dokumentation, durchfuehrung, fahrgemeinschaft, finanzen, fuel, konto, koord, lage, ln, material, matverfolgung, monat, msgs, notation, plan, postfach, projekte, quartal, rentab, showroom, stamm, todos, todosall, ueberwachung, unbest, unterkunft, verlauf, wa, ziele
- `lesen.*` (14): bilanz.01, bilanz.02, bilanz.03, bilanz.05, bilanz.06, bilanz.07, bilanz.08, bilanz.09, thema.allgemein, thema.kraftstoff, thema.ln, thema.lohn, thema.material, thema.problem

**Einsatzleitung** (`einsatzleiter` · SQL `einsatzleiter` · 81)
- Sonder (voller Schlüssel) (9): sonder.antraege_alle_sehen, sonder.antrag_krank, sonder.ist_bestaetigen, sonder.note_korrigieren, sonder.plan_lohnschaetzung, sonder.postfach_foto, sonder.schicht_nachbearbeiten, sonder.wa_bestaetigen, sonder.wochenabschluss_sehen
- `schreiben.*` (26): abwesenheit, akte, anschlaege, antraege, bestaetigung, checkliste_abzeichnen, dateien, dokument-senden, dokumentation, dossier, durchfuehrung, einsatz_freigabe, fahrgemeinschaft, kette, koordination, lesequittung, material, meldungen, nachrichten, nichtkonformitaet_massnahme, nichtkonformitaet_melden, notation, plan, sakra, unterkunft, zeitbefund
- `ansicht.*` (Menüs) (36): abweichungen, abwesenheiten, antr, assistent, bilanz, cockpit, datencenter, dokumentation, durchfuehrung, fahrgemeinschaft, fzadac, fzereignis, fzfahrten, fzfuehrerschein, fzliste, fzpostfach, fzprotokoll, fzwartung, fzzuord, konto, lage, lohnauto, material, matverfolgung, monat, msgs, notation, plan, postfach, quartal, showroom, stamm, todos, unbest, unterkunft, wa
- `lesen.*` (10): bilanz.01, bilanz.02, bilanz.03, bilanz.05, bilanz.06, bilanz.07, bilanz.08, bilanz.09, thema.allgemein, thema.problem

**Unterkunft** (`unterkunft` · SQL `unterkunft` · 37)
- Sonder (voller Schlüssel) (1): sonder.uk_suche_sehen
- `schreiben.*` (12): abwesenheit, akte, anschlaege, dokument-senden, dokumentation, dossier, koordination, lesequittung, meldungen, nachrichten, nichtkonformitaet_melden, unterkunft
- `ansicht.*` (Menüs) (17): abweichungen, abwesenheiten, assistent, bilanz, datencenter, dokumentation, fahrgemeinschaft, konto, lage, monat, msgs, plan, postfach, quartal, showroom, todos, unterkunft
- `lesen.*` (7): bilanz.01, bilanz.02, bilanz.03, bilanz.05, bilanz.09, thema.allgemein, thema.problem

**Fahrgemeinschaft** (`fahrgemeinschaft` · SQL `fahrgemeinschaft` · 37)
- `schreiben.*` (11): abwesenheit, akte, dokument-senden, dokumentation, dossier, fahrgemeinschaft, koordination, lesequittung, meldungen, nachrichten, nichtkonformitaet_melden
- `ansicht.*` (Menüs) (19): abweichungen, abwesenheiten, assistent, bilanz, datencenter, dokumentation, fahrgemeinschaft, fzliste, fzzuord, konto, lage, monat, msgs, plan, postfach, quartal, showroom, todos, unterkunft
- `lesen.*` (7): bilanz.01, bilanz.02, bilanz.03, bilanz.05, bilanz.09, thema.allgemein, thema.problem

**Statistiker** (`statistiker` · SQL `statistiker` · 42)
- `schreiben.*` (13): akte, checkliste_abzeichnen, dokument-senden, dokumentation, dossier, entscheidung_vorschlag, koordination, kosten, lesequittung, meldungen, nachrichten, nichtkonformitaet_melden, projekte
- `ansicht.*` (Menüs) (20): abweichungen, assistent, bilanz, datencenter, defizit, dokumentation, finanzen, konto, lage, monat, msgs, plan, postfach, projekte, quartal, rentab, showroom, statkosten, statzuord, todos
- `lesen.*` (9): bilanz.01, bilanz.02, bilanz.03, bilanz.04, bilanz.05, bilanz.06, bilanz.07, bilanz.08, bilanz.09

**Projektmanager** (`projektmanager` · SQL `projektmanager` · 36)
- `schreiben.*` (13): akte, anschlaege, checkliste_abzeichnen, dokument-senden, dokumentation, dossier, koordination, lesequittung, meldungen, nachrichten, nachtrag, nichtkonformitaet_melden, projekte
- `ansicht.*` (Menüs) (16): abweichungen, assistent, bilanz, datencenter, dokumentation, konto, lage, monat, msgs, plan, postfach, projekte, quartal, rentab, showroom, todos
- `lesen.*` (7): bilanz.01, bilanz.02, bilanz.03, bilanz.05, bilanz.09, thema.allgemein, thema.problem

**Lohnbuchhaltung** (`lohn` · SQL `lohn` · 55)
- Sonder (voller Schlüssel) (6): lohn.vertragsstunden_pflegen, sonder.antraege_alle_sehen, sonder.antrag_urlaub, sonder.ist_freigabe, sonder.verdienst_je_person, sonder.zeit_abrechnen
- `schreiben.*` (20): abschluss, abwesenheit, akte, antraege, buero, dateien, dokument-senden, dokumentation, dossier, durchfuehrung, koordination, lesequittung, lohn, lohn_abzuege, lohn_export, lohnkosten_ablage, meldungen, nachrichten, nichtkonformitaet_melden, zeitbefund
- `ansicht.*` (Menüs) (23): abweichungen, abwesenheiten, antr, assistent, bilanz, datencenter, dokumentation, durchfuehrung, fuel, konto, lage, loehne, lohn, lohnauto, lohnmonat, monat, msgs, plan, postfach, quartal, showroom, todos, unbest
- `lesen.*` (6): bilanz.01, bilanz.02, bilanz.03, bilanz.05, bilanz.09, thema.lohn

**Kraftstoff** (`kraftstoff` · SQL `kraftstoff` · 48)
- Sonder (voller Schlüssel) (3): sonder.fehlendes_geld_buchen, sonder.plan_mit_auto, sonder.postfach_tankbeleg
- `schreiben.*` (12): akte, dateien, dokument-senden, dokumentation, dossier, koordination, kraftstoff, lesequittung, meldungen, nachrichten, nichtkonformitaet_melden, tankbeleg_zuordnung
- `ansicht.*` (Menüs) (26): abweichungen, assistent, bilanz, datencenter, dokumentation, fuel, fzadac, fzereignis, fzfahrten, fzfuehrerschein, fzkosten, fzliste, fzpostfach, fzprotokoll, fzversicherung, fzwartung, fzzuord, konto, lage, monat, msgs, plan, postfach, quartal, showroom, todos
- `lesen.*` (7): bilanz.01, bilanz.02, bilanz.03, bilanz.04, bilanz.05, bilanz.09, thema.kraftstoff

**Fuhrpark** (`fuhrpark` · SQL `fuhrpark` · 47)
- Sonder (voller Schlüssel) (1): sonder.fuehrerschein_pflegen
- `schreiben.*` (12): akte, dateien, dokument-senden, dokumentation, dossier, fahrgemeinschaft, fuhrpark, koordination, lesequittung, meldungen, nachrichten, nichtkonformitaet_melden
- `ansicht.*` (Menüs) (26): abweichungen, assistent, bilanz, datencenter, dokumentation, fahrgemeinschaft, fzadac, fzereignis, fzfahrten, fzfuehrerschein, fzkosten, fzliste, fzpostfach, fzprotokoll, fzversicherung, fzwartung, fzzuord, konto, lage, monat, msgs, plan, postfach, quartal, showroom, todos
- `lesen.*` (8): bilanz.01, bilanz.02, bilanz.03, bilanz.04, bilanz.05, bilanz.09, thema.allgemein, thema.problem

**Verwaltung** (`verwaltung` · SQL `verwaltung` · 55)
- Sonder (voller Schlüssel) (6): mitarbeiter.write, sonder.antraege_alle_sehen, sonder.dokumentregel, sonder.mitarbeiter_einladen, sonder.papierkorb_lesen, sonder.verwaltung_rueckweg
- `schreiben.*` (15): abwesenheit, akte, anschlaege, antraege, dateien, dokument-senden, dokumentation, dossier, koordination, lesequittung, meldungen, nachrichten, nichtkonformitaet_melden, unterkunft, verwaltung
- `ansicht.*` (Menüs) (27): abweichungen, abwesenheiten, antr, assistent, bestaetigungen, bilanz, datencenter, dokumentation, dokumente, fzkosten, fzversicherung, konto, kosten, lage, medizinisch, monat, msgs, plan, postfach, psakleidung, quartal, schulungen, showroom, stamm, todos, unterkunft, urlaubverw
- `lesen.*` (7): bilanz.01, bilanz.02, bilanz.03, bilanz.05, bilanz.09, thema.allgemein, thema.problem

**Materialwirtschaft** (`material` · SQL `materialwirtschaft` · 35)
- `schreiben.*` (12): akte, anschlaege, checkliste_abzeichnen, dokument-senden, dokumentation, dossier, koordination, lesequittung, material, meldungen, nachrichten, nichtkonformitaet_melden
- `ansicht.*` (Menüs) (16): abweichungen, assistent, bilanz, datencenter, dokumentation, konto, lage, material, matverfolgung, monat, msgs, plan, postfach, quartal, showroom, todos
- `lesen.*` (7): bilanz.01, bilanz.02, bilanz.03, bilanz.05, bilanz.06, bilanz.09, thema.material

**LN-Management** (`lnb` · SQL `ln_manager` · 43)
- Sonder (voller Schlüssel) (4): sonder.ist_freigabe, sonder.postfach_ln, sonder.postfach_rechnung, sonder.postfach_tankbeleg
- `schreiben.*` (15): akte, dateien, dokument-senden, dokumentation, dossier, koordination, lesequittung, ln, ln_anforderung, meldungen, nachrichten, nichtkonformitaet_melden, sakra, tankbeleg_zuordnung, zeitbefund
- `ansicht.*` (Menüs) (16): abweichungen, assistent, bilanz, datencenter, dokumentation, konto, lage, ln, monat, msgs, plan, postfach, quartal, showroom, speicher, todos
- `lesen.*` (8): bilanz.01, bilanz.02, bilanz.03, bilanz.05, bilanz.07, bilanz.08, bilanz.09, thema.ln

**Qualitätsmanagement** (`qm` · SQL `qualitaetsmanagement` · 92)
- Sonder (voller Schlüssel) (1): sonder.josan_bilanz
- `schreiben.*` (13): audit_mappe, berichte_lesen, checkliste_abzeichnen, dokumentation, koordination, lesequittung, meldungen, nachfassen, nachrichten, nichtkonformitaet, nichtkonformitaet_massnahme, nichtkonformitaet_melden, qm_freigabe
- `ansicht.*` (Menüs) (68): abweichungen, abwesenheiten, antr, assistent, auditmappe, berichte, bestaetigungen, bilanz, cockpit, datencenter, defizit, diagnose, dokumentation, dokumente, durchfuehrung, entscheidungen, fahrgemeinschaft, finanzen, fuel, fzadac, fzereignis, fzfahrten, fzfuehrerschein, fzkosten, fzliste, fzpostfach, fzprotokoll, fzversicherung, fzwartung, fzzuord, gfcockpit, konto, koord, kosten, lage, ln, loehne, lohn, lohnauto, lohnmonat, material, matverfolgung, medizinisch, monat, msgs, notation, plan, postfach, projekte, psakleidung, qmcockpit, quartal, rentab, schulungen, showroom, speicher, stamm, statkosten, statzuord, todos, todosall, ueberwachung, unbest, unterkunft, urlaubverw, verlauf, wa, ziele
- `lesen.*` (10): bilanz.01, bilanz.02, bilanz.03, bilanz.05, bilanz.06, bilanz.07, bilanz.08, bilanz.09, thema.allgemein, thema.problem

**Mitarbeiter** (`mitarbeiter` · SQL `mitarbeiter` · 1)
- Sonder (voller Schlüssel) (1): sonder.verdienst_eigen

