# W4 · Die 16 Rollen gegen Release 3.1 (Stand 27.10.2026)

Prüfauftrag des Inhabers: berücksichtigt alles, was in Release 3 / 3.1 gebaut wurde
(Migrationen, Tabellen, RLS, Client-Garden), wirklich die **16 Rollen** der App?

- Basis: `release/3` = `17e3996d7` (Release 3.1). Abgleich lesend: `fix/w4-rechte` @ `236a1cec6` (Release 3.2).
- Messung: alle 237 Migrationen in PGlite, je Rolle ein echtes Konto (`profiles.role/drole`),
  Sitzung `authenticated` mit RLS; gemessen werden die **Server-Funktionen selbst**
  (`aktuelle_rollen`, `app_state_lesbar`, `app_state_schreibbar`, `app_state_eigen_lesen`,
  `role_permissions`), keine Nachbildung.
- Bank: `src/__tests__/w4/rollen-16-pglite.test.js` hält diese Tabelle fest (Drift → rot),
  die Abweichungen unten stehen dort als `it.fails` mit ihrer Nummer. Stand `17e3996d7`:
  16 grün, 9 `it.fails` (A4–A10, S1, S2; A1 seit `7d1bf477a`, A2/A2b/A3 seit `fix/r31-stammdaten-pin` grün), jedes scheitert aus dem hier beschriebenen Grund.

## 1. Die 16 Rollen — Client → Server

| # | Client `drole` | Server `rolle` (`rolle_aus_drole`) | `app_state_dispo_profil` | Rechte (role_permissions) |
|---|---|---|---|---|
| 1 | `master` | `administrator` | ja | 115 |
| 2 | `chefin` | `geschaeftsfuehrung` | ja | 101 |
| 3 | `teamleiter` | `teamleiter` | ja | 72 |
| 4 | `einsatzleiter` | `einsatzleiter` | ja | 59 |
| 5 | `unterkunft` | `unterkunft` | ja | 16 |
| 6 | `fahrgemeinschaft` | `fahrgemeinschaft` | ja | 17 |
| 7 | `statistiker` | `statistiker` | ja | 32 |
| 8 | `projektmanager` | `projektmanager` | ja | 16 |
| 9 | `lohn` | `lohn` | ja | 33 |
| 10 | `kraftstoff` | `kraftstoff` | ja | 20 |
| 11 | `fuhrpark` | `fuhrpark` | ja | 22 |
| 12 | `verwaltung` | `verwaltung` | ja | 51 |
| 13 | `material` | `materialwirtschaft` | ja | 19 |
| 14 | `lnb` | `ln_manager` | ja | 28 |
| 15 | `qm` | `qualitaetsmanagement` | ja | 9 |
| 16 | `(role=mitarbeiter)` | `mitarbeiter` | – (kein Dispo-Profil) | 0 |

Ergebnis: **keine Rolle fällt auf `else null`**. Alle 15 Dispo-Profile werden von
`rolle_aus_drole` (letzte Fassung `20261001120100`) abgebildet, `aktuelle_rollen()` liefert
für jedes Konto genau seine Serverrolle, `app_state_dispo_profil` kennt alle 15, der
Mitarbeiter bekommt `{mitarbeiter}`. Der Mitarbeiter hat **0** Zeilen in `role_permissions` —
gewollt: er liest über `app_state_eigen_lesen` (Projektion) und schreibt über
`app_state_eigen_schreiben` / trg_15 (Eintrag für Eintrag).
Rest im Enum: `einsatzplaner` (31 Rechte) wird von keinem `drole` erreicht (Altlast, harmlos, A9).

## 2. Tabelle Rolle × Domäne (Release 3.1)

Zelle = **Lesen · Schreiben · Menü**:

- Lesen: `L` = ganze Zeile (`app_state_lesbar` = wahr; bei Domänen ohne Schlüssel: Tabellenrecht),
  `l` = nur ein Teil der Schlüssel, `e` = nur die eigene Projektion (`app_state_eigen_lesen`), `–` = nichts.
- Schreiben: `S` = `app_state_schreibbar` wahr (ganze Zeile), `s` = nur Teilrecht
  (Dispo: trg_16 `app_state_teilrecht`; Mitarbeiter: trg_15 `app_state_ma_schreibregel`, Eintrag für Eintrag), `–` = nein.
- Menü: `M` = eine Ansicht der Domäne steht in `DISPO_ALLOW[drole]` (`src/lib/roles.js`), `–` = nein,
  `·` = Mitarbeiter-App (eigene Bildschirme, nicht `DISPO_ALLOW`).
- `ᵗ` = Menü sichtbar, aber das **Tabellen**-Leserecht der Domäne (`*.select`, RLS der Prozesstabellen)
  fehlt. In 3.1 liest das Menü den KV (dann folgenlos) — sichtbar wird es, sobald die Ansicht
  Tabellen liest (`read_from = tables`, siehe A5/A6).

| Domäne (Schlüssel) | master | chefin | teamleiter | einsatzleiter | unterkunft | fahrgemeinschaft | statistiker | kraftstoff | fuhrpark | verwaltung | lohn | material | lnb | projektmanager | qm | MA |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Planung (Wochenplan) <sub>plan:week:x</sub> | LSM | LSM | LSM | LSM | LSM | LSM | LSM | LSM | LSM | LSM | LSM | LSM | LSM | LSM | LSMᵗ | Ls· |
| Stammdaten (Personal-Fiche) <sub>app:stammdaten</sub> | LSM | LSM | eSM | eSM | eS– | e–– | e–– | e–– | e–– | eSM | e–– | e–– | e–– | e–– | e–– | es· |
| Personalakte <sub>state:personalakte</sub> | LS– | LS– | ––– | ––– | ––– | ––– | ––– | ––– | ––– | LS– | ––– | ––– | ––– | ––– | ––– | ––· |
| Verwaltung (Dossiers, Urlaub, Schulung, PSA) <sub>state:verwaltung</sub> | LSM | LSM | eS– | eS– | e–– | e–– | e–– | e–– | e–– | LSM | eSM | e–– | e–– | e–– | e–Mᵗ | e–· |
| Gesundheit (AU/medizinisch) <sub>–</sub> | L–M | L–M | L–– | L–– | ––– | ––– | ––– | ––– | ––– | L–M | ––– | ––– | ––– | ––– | ––– | ––· |
| Lohn (Freigabe, Nachweis, Konfig) <sub>state:lohnfreigabe, state:nachweis, state:lohnkonfig</sub> | LSM | LSM | ––– | l–M | ––– | ––– | ––– | ––– | ––– | ––– | LSM | ––– | ––– | ––– | L–M | ––· |
| Lohnsätze (Stundensätze je Person) <sub>state:lohnsaetze, state:lohnkonditionen</sub> | LS– | LS– | ––– | l–– | ––– | ––– | ––– | ––– | ––– | ––– | LS– | ––– | ––– | ––– | L–– | ––· |
| € je Person (Monatsabschluss, Zeitbefunde) <sub>state:monatsabschluss, state:zeitbefunde</sub> | LS– | LS– | e–– | e–– | e–– | e–– | e–– | e–– | e–– | e–– | LS– | e–– | e–– | e–– | e–– | e–· |
| Lohnkosten (aggregiert) <sub>state:lohnkosten</sub> | LSM | LSM | ––– | L–– | ––– | ––– | L–M | ––– | ––– | ––– | LS– | ––– | ––– | L–– | L–M | ––· |
| Büro-Stunden <sub>state:buero</sub> | LS– | LS– | ––– | L–– | ––– | ––– | ––– | ––– | ––– | ––– | LS– | ––– | ––– | ––– | L–– | ––· |
| Kraftstoff <sub>state:fuelreq</sub> | LsM | LsM | esM | es– | e–– | e–– | e–– | LsM | es– | es– | LsMᵗ | e–– | es– | e–– | e–Mᵗ | es· |
| Fuhrpark (Führerscheine, Protokolle) <sub>state:fuhrpark</sub> | LSM | LSM | e–– | LSMᵗ | e–– | L–M | e–– | L–M | LSM | LSM | L–– | e–– | e–– | e–– | L–Mᵗ | es· |
| Notation (Bewertungen, Stellungnahmen) <sub>state:notation</sub> | LSM | LSM | LSM | LSM | e–– | e–– | e–– | e–– | e–– | e–– | LS– | e–– | e–– | e–– | L–– | es· |
| Verlauf (Journal) <sub>state:eventlog</sub> | LSM | LSM | LSM | LS– | LS– | LS– | LS– | LS– | LS– | LS– | LS– | LS– | LS– | LS– | LSMᵗ | Ls· |
| Leistungsnachweise <sub>state:ln</sub> | LSM | LSM | LSM | LS– | L–– | L–– | L–– | LS– | LS– | LS– | LS– | L–– | LSM | L–– | L–Mᵗ | es· |
| Material <sub>state:material</sub> | LSM | LSM | L–M | LSM | L–– | L–– | L–– | L–– | L–– | LS– | L–– | LSM | L–– | L–– | L–Mᵗ | es· |
| Unterkunft <sub>state:unterkunft_zuordnungen</sub> | LSM | LSM | L–M | LSM | LSM | L–M | L–– | L–– | L–– | LSM | L–– | L–– | L–– | L–– | L–Mᵗ | e–· |
| Fahrgemeinschaft <sub>state:fahrgemeinschaft_vorschlaege</sub> | LSM | LSM | L–M | LSM | L–M | LSM | L–– | L–– | LSM | L–– | L–– | L–– | L–– | L–– | L–Mᵗ | e–· |
| Projekte & Nachträge <sub>state:projekte</sub> | LSM | LSM | L–M | L–– | L–– | L–– | LSM | L–– | L–– | L–– | L–– | L–– | L–– | LSM | L–Mᵗ | ––· |
| Statistik & Kosten <sub>state:statistik</sub> | LsM | LsM | LsM | Ls– | Ls– | Ls– | LsM | Ls– | Ls– | Ls– | Ls– | Ls– | Ls– | LsMᵗ | Ls– | L–· |
| Finanzen (Erlöse) <sub>state:finanzen</sub> | LSM | LSM | L–M | LS– | L–– | L–– | L–M | L–– | L–– | L–– | L–– | L–– | L–– | L–– | L–– | ––· |
| Anträge & Abwesenheiten <sub>state:antraege</sub> | LSM | LSM | eSM | eSM | eSM | eSM | eS– | eS– | eS– | eSM | eSM | eS– | eS– | eS– | eSM | es· |
| Durchführung <sub>state:durchfuehrung</sub> | LSM | LSM | LSM | LSM | LS– | LS– | LS– | LS– | LS– | LS– | LSM | LS– | LS– | LS– | LSMᵗ | es· |
| WhatsApp-Rückmeldungen <sub>state:wa</sub> | LSM | LSM | LSM | LSM | LS– | LS– | LS– | LS– | LS– | LS– | LS– | LS– | LS– | LS– | LS– | es· |
| Nachrichten <sub>state:msgs</sub> | LSM | LSM | LSM | LSM | LSM | LSM | LSM | LSM | LSM | LSM | LSM | LSM | LSM | LSM | LSM | es· |
| Benachrichtigungen (Glocke) <sub>state:notifv2</sub> | LS– | LS– | LS– | LS– | LS– | LS– | LS– | LS– | LS– | LS– | LS– | LS– | LS– | LS– | LS– | Ls· |
| Koordination & Aufgaben <sub>state:koordination</sub> | LSM | LSM | LSM | LSM | LSM | LSM | LSM | LSM | LSM | LSM | LSM | LSM | LSM | LSM | LSM | L–· |
| QM (Nichtkonformitäten, Freigaben) <sub>state:nichtkonformitaeten</sub> | LsM | LsM | LsM | LsM | LsM | LsM | LsM | LsM | LsM | LsM | LsM | LsM | LsM | LsM | LsM | Ls· |
| Berichte <sub>–</sub> | L–M | L–M | L–– | ––– | ––– | ––– | ––– | ––– | ––– | ––– | ––– | ––– | ––– | ––– | ––Mᵗ | ––· |
| Entscheidungen <sub>state:statistik_entscheidungen</sub> | LSM | LSM | LS– | L–– | L–– | L–– | LS– | L–– | L–– | L–– | L–– | L–– | L–– | L–– | L–M | L–· |
| Dateien & Datencenter <sub>state:datencenter</sub> | LSM | LSM | LSM | LSM | L–M | L–M | L–M | LSM | LSM | LSM | LSM | L–M | LSM | L–M | L–M | L–· |
| Bestätigungen <sub>state:conf2</sub> | LSM | LSM | LS– | LS– | LS– | LS– | LS– | LS– | LS– | LSM | LS– | LS– | LS– | LS– | LSMᵗ | es· |
| Diagnose / Sicherungen <sub>backup:x</sub> | LSM | LS– | ––– | ––– | ––– | ––– | ––– | ––– | ––– | ––– | ––– | ––– | ––– | ––– | ––– | ––· |

> r35 (27.10.2026, Migration 20261029180500, Release 3.5) — A4: notation, fuhrpark und verwaltung liest ganz nur, wer das Menü hat (*.daten_lesen auf die Menü-Inhaber zurückgeschnitten, Kopplung Menü ⇒ Recht über `ansicht_rechte`). Ohne Menü: `e` = die benannte Dispo-Projektion (ganzer Wert minus Kosten ohne Statistik-/Cockpit-Menü, Gesundheit, Urlaubskonto, PSA). Benannte Ausnahmen am Recht (Lesezeile `a|b`): `schreiben.durchfuehrung` (bucht Bewertungen in notation) und `schreiben.abschluss` (Monatsabschluss archiviert alle Bücher) — heute nur lohn.

> r35 (27.10.2026, Migration 20261029180600, Release 3.5) — der Mitarbeiter sieht nur sich selbst: plan:week, msgs, material, anwesen, ln, psaq und fahrgemeinschaften liest die MA-Sitzung nur noch als Projektion (`e`), antraege und stammdaten mit enger MA-Teil-Spec. Ausnahmen (Entscheid E1–E9): Kollegen derselben Schicht im Plan, Sakra-Team am selben Block und Tag (Anwesenheit st/grund, Abwesenheit nur „abwesend“), LN-Kasten der eigenen Schicht, eigene Fahrten; andere in stammdaten nur {id, name}. chat:konv:* nur bei Beteiligung. Bank: r35-ma-nur-eigene-zeilen-pglite.

> r35 Nachzug (27.10.2026, Migration 20261029180700, Release 3.5) — die drei Schwesterschlüssel der Fahrgemeinschaft: state:fahrgemeinschaft nur die eigenen Fahrten (Fahrer oder Mitfahrer), state:fahrgemeinschaft_vorschlaege nichts (ungeprüfte Vorschläge), state:fahrgemeinschaft_probleme nur die selbst gemeldeten (Melden hängt an). Bank: r35-fahrgemeinschaft-nachzug-pglite.

Lesart einiger Zeilen:

- **€ je Person** (`state:monatsabschluss`, `state:zeitbefunde`, Datei-Schalter `#lohndateien`, Recht
  `lohn.betraege_lesen`): ganze Zeile nur master, chefin, lohn — alle anderen nur Projektion `e`. ✔
- **Gesundheit** (`personal.gesundheit_lesen`): master, chefin, verwaltung, teamleiter, einsatzleiter
  (Saat 3.1 `17e3996d7`, qm bewusst nicht). Schalter `#gesundheitsdateien` in 3.1 **scharf = false**
  (Release 3.2 armiert). Menü `medizinisch` nur master/chefin/verwaltung — teamleiter/einsatzleiter
  lesen ohne Menü (Inhaber-Entscheid 3.1, Einsatzfähigkeit im Plan).
- **Personalakte** (`personal.select`): master, chefin, verwaltung. ✔
- **Diagnose/Sicherungen** (`config.write`): master, chefin; Menü nur master. ✔

## 3. Server-Rechte je Rolle (role_permissions nach allen Migrationen, 3.1)

Die Daten-Rechte, die über personenbezogene Zeilen entscheiden (`X` = in role_permissions):

| Recht | admin | GF | team | einsatz | unterk | fahrg | stat | proj | lohn | kraft | fuhrp | verw | mat | lnb | qm | MA |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `kraftstoff.daten_lesen` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | · |
| `fuhrpark.daten_lesen` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | · |
| `notation.daten_lesen` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | · |
| `verwaltung.daten_lesen` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | · |
| `verlauf.alle_lesen` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | · |
| `lohn.select` | X | X | · | X | · | · | · | · | X | · | · | · | · | · | X | · |
| `lohnsatz.select` | X | X | · | · | · | · | · | · | X | · | · | · | · | · | X | · |
| `lohn.saetze_lesen` | X | X | · | X | · | · | · | · | X | · | · | · | · | · | X | · |
| `lohn.betraege_lesen` | X | X | · | · | · | · | · | · | X | · | · | · | · | · | · | · |
| `personal.select` | X | X | · | · | · | · | · | · | · | · | · | X | · | · | · | · |
| `personal.gesundheit_lesen` | X | X | X | X | · | · | · | · | · | · | · | X | · | · | · | · |
| `personalkosten.select` | · | · | · | · | · | · | X | X | · | · | · | · | · | · | · | · |
| `rentabilitaet.select` | X | X | X | · | · | · | X | X | X | · | · | · | · | · | · | · |
| `config.write` | X | X | · | · | · | · | · | · | · | · | · | · | · | · | · | · |
| `abschluss.write` | X | X | · | · | · | · | · | · | X | · | · | · | · | · | · | · |
| `verwaltung.write` | X | X | X | X | · | · | · | · | X | · | · | X | · | · | · | · |
| `lohn.write` | X | X | · | · | · | · | · | · | X | · | · | · | · | · | · | · |
| `plan.select` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | · | · |
| `plan.write` | X | X | X | X | · | · | · | · | · | X | X | · | X | X | · | · |
| `mitarbeiter.select` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | · | · |
| `mitarbeiter.write` | X | X | X | · | · | · | · | · | · | · | · | X | · | · | · | · |
| `kraftstoff.select` | X | X | X | · | · | · | X | · | · | X | · | · | · | X | · | · |
| `fuhrpark.select` | X | X | X | · | · | X | X | · | · | X | X | X | · | · | · | · |
| `verlauf.select` | X | X | X | · | · | · | · | · | · | · | · | · | · | · | · | · |
| `dokumentation.select` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | · | · |

Vollständige Liste je Serverrolle: Anhang A.

## 4. Abweichungen (3.1)

Nummern = Verweise in der Bank (`it.fails("A…")`). Schwere: **hoch** = Daten anderer Personen
les- oder überschreibbar ohne Bedarf; **mittel** = Rolle vergessen / Menü ohne Recht;
**niedrig** = Altlast, bekannt oder désarmé.

| Nr | Schwere | Datei:Zeile | Rolle(n) | Befund | Vorschlag | an |
|---|---|---|---|---|---|---|
| A1 | hoch · **behoben in integration/r31** (7d1bf477a) für notation/fuhrpark/material/anschlaege; offen: plan:week/index/praesenz, conf/conf2, durchfuehrung, koordination.ziele u. a. | `supabase/migrations/20261016090000_bugs947_001_app_state_rechte_serverseitig.sql:665` (`app_state_schreibbar`, Zweig `else public.app_state_lesbar(p_key)`); Client `src/lib/roles.js:1571` (notation), `:1098` (fuhrpark), `:1097` (material), `:1569` (ziele), `:1372` (anschlaege) | alle Dispo-Rollen außerhalb des Client-Bereichs: für `state:notation` 12 Rollen (alle außer master/chefin/einsatzleiter), `state:fuhrpark` 12, `state:material` 11, `state:ziele` 12, `state:anschlaege` 7 | Schlüssel ohne Zeile in `app_state_schreibmatrix` fallen auf „wer lesen darf, darf schreiben“. **Gemessen:** 54 Paare Rolle × Schlüssel schreiben durch; z. B. ein `material`-Konto überschreibt per REST `state:notation` (alle Bewertungen) und `state:fuhrpark` (Führerscheine, Zuordnungen) mit beliebigem Inhalt. (Korrektur 27.10.: einen Schlüssel `state:ziele` gibt es nicht — Ziele liegen in `state:koordination`, das alle 15 schreiben; der Teilbereich `ziele` ist nur Client-Tür, bleibt in 3.1 offen.) Ebenso für **alle 15** schreibbar ohne Schreibmatrix-Zeile: `plan:week:*` (gemessen: material überschreibt den Wochenplan-KV), `state:conf`/`state:conf2`, `state:durchfuehrung` (gemessen), `state:koordination`, `state:todos`, `state:unterkunft`, `state:psaq`, `state:wa`, `state:ist` u. a. (Liste an RLS-Schreiben). Der Client sperrt nur die Oberfläche (`darfSchreiben`). | Zeilen in `app_state_schreibmatrix` + `app_state_bereich_standard` mit dem Client-Standard (`notation`, `fuhrpark`, `material`, `ziele`, `anschlaege`); vorher die Schreiber messen, die heute fremd schreiben (PlanEdit → Stellungnahme, Kraftstoff → Fahrzeug-km) und als trg_16-Teilrecht führen. | RLS-Schreiben |
| A2 | hoch · **behoben** (`fix/r31-stammdaten-pin`, 040770) | `supabase/migrations/20261027040150_app_state_lese_rechte_benannt.sql:21-27` (Saat `kraftstoff.daten_lesen` an alle 16 Serverrollen); Regel `src/lib/roles.js:966` (`LOHN_JE_PERSON`) | unterkunft, fahrgemeinschaft, statistiker, projektmanager, material, qm (ohne Menü); auch fuhrpark, verwaltung, lnb, teamleiter, einsatzleiter | `state:fuelreq` trägt **€ je Person** (`lohnabzuege[].betrag`, `konten[maId].saldo`, `bewegungen`); jede Dispo-Rolle liest die ganze Zeile. Gemessen: 11 Rollen außerhalb master/chefin/lohn/kraftstoff lesen `lohnabzuege` mit Betrag. Widerspricht „€ je Person nur master/chefin/lohn“. | `lohnabzuege`/`konten`/`bewegungen` ohne `lohn.betraege_lesen` ausblenden (Dispo-Projektion wie `state:monatsabschluss`), oder `kraftstoff.daten_lesen` auf master, chefin, kraftstoff, lohn, lnb (Tankbeleg) begrenzen. Fachentscheid. | RLS-Lesen |
| A2b | hoch · **behoben** (`7d29406fb`) | `fix/r31-stammdaten-pin:supabase/migrations/20261027040770_app_state_lesen_antraege_kraftstoff_ma.sql:346-352` (`ohne` für `state:fuelreq` nennt `bewegungen`, `lohnabzuege`, `rueckzahlungen`, nicht `konten`) | alle Dispo außer master, chefin, kraftstoff, lohn | Rest von A2 nach dem Fix: die Projektion von `state:fuelreq` zeigt `konten[maId].saldo` (€-Saldo je Person) weiter allen Dispo-Rollen. Gemessen auf `63f96c63b`. Offen als Frage: `anfragen[].betragFreigegeben` (Freigabebetrag je Anfrage), heute sichtbar für alle. | `["konten", "*fremd", "saldo"]` in denselben `ohne`-Block (Recht `kraftstoff.bearbeiten\|lohn.betraege_lesen`). | RLS-Lesen |
| A3 | hoch · **behoben** (040770, 040785) | `state:antraege`, `state:sonstige_antraege`: keine Zeile in `app_state_lesematrix` (→ `app_state_lesbar` = wahr) und keine `app_state_eigen_spec` | **mitarbeiter**; daneben alle 15 Dispo | Der Mitarbeiter liest die Anträge **aller** Kollegen: Urlaub, Krank/AU-Bezug (`src/modules/datencenter/quellenTeil.js:117` `au → state:antraege`), Tausch, Vorschuss mit Betrag. Gesundheitsnahe und €-Daten je Person. | Lesematrix-Zeilen `state:antraege` / `state:sonstige_antraege` (Recht z. B. `urlaub.select` ∪ `antraege.sonstige.select`) + Eigen-Projektion (eigene Anträge, wie `state:verwaltung`) für den Mitarbeiter. | RLS-Lesen |
| A4 | mittel | `supabase/migrations/20261027040150_app_state_lese_rechte_benannt.sql:21-27` (`notation.daten_lesen`, `verwaltung.daten_lesen`, `fuhrpark.daten_lesen`, `verlauf.alle_lesen` an alle 16 Serverrollen) | Leserecht ohne Menü: notation → 11 Rollen (alle außer master/chefin/teamleiter/einsatzleiter), verwaltung → 12, fuhrpark → 8, verlauf → 11 | Bewertungen/Noten, Urlaubskonten, Dokument-Metadaten, Führerscheine sind für material, statistiker, projektmanager, kraftstoff … lesbar. Begründet in der Lesematrix-Notiz (Schale: PlanEdit, Lage, Postfach, StellungnahmeBanner lesen für alle). „Leserecht ohne Bedarf“. | Die Schalen-Leser auf eine Dispo-Projektion umstellen (nur Ampel/Status, keine Noten/Beträge), dann die Rechte in der Rechte-Matrix den Rollen ohne Menü entziehen. Fachentscheid. | RLS-Lesen, Rechte-Einheit |
| A5 | mittel | `supabase/migrations/20261001120200_qm1_lohn_lesen_qualitaetsmanagement.sql:48-51`, `supabase/migrations/20261027040600_verlauf_betraege_lohn_saetze.sql:24-27`, `supabase/migrations/20260902190000_q23_lohn_lesen_einsatzleitung.sql` | qm, einsatzleiter | qm liest Stundensätze **je Person** (`state:lohnsaetze`, `state:lohnkonditionen`) und Lohn-Prozessschlüssel; einsatzleiter liest `state:lohnkonditionen`, `state:lohnfreigabe`, `state:lohnkosten`. Kollidiert mit W3 „€ je Person nur master/chefin/lohn“. qm ist Inhaber-Entscheid vom 01.10 („nn il doit lire ca“); 040600 sagt selbst „l'Administrator la retire … (qm, einsatzleiter…)“. | Fachentscheid: schmale Variante aus 120200 (qm nur `lohn.select`, „OHNE SATZ“ sichtbar; `lohnsatz.select` + `lohn.saetze_lesen` weg); einsatzleiter `lohn.saetze_lesen` weg. | Rechte-Einheit |
| A6 | mittel | Saat ohne qm: `supabase/migrations/20260903090000_q13_drei_profile_rechte.sql:94-112` (`plan.select`, `mitarbeiter.select`), `supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1132-1145` (`dokumentation.select/.write`); qm angelegt erst `20261001120000` ohne Nachzug | **qm** | qm fehlen 4 Rechte, die **alle anderen 14** Dispo-Rollen haben: `plan.select`, `mitarbeiter.select`, `dokumentation.select`, `dokumentation.write` (qm hat insgesamt 9 Rechte). Wochenplan steht im Menü (`STATS_BASE`), `plan_woche_lesen` antwortet `kein_recht` (Prod: `read_from.planung = tables`), der Client fällt auf den KV zurück. | Saat-Nachzug der vier Zeilen für `qualitaetsmanagement`. | Rechte-Einheit |
| A7 | mittel | Menü-Kopplung `fix/w4-rechte:src/lib/rechteSpeicher.js:30` (`ANSICHT_BRAUCHT` kennt nur `fuel`, `verlauf`) | einsatzleiter (fz* ohne `fuhrpark.select`), projektmanager (`rentab` ohne `statistik.select`), qm (plan, projekte, ln, unterkunft, fahrgemeinschaft, material, fzliste, dokumente, schulungen, psakleidung, durchfuehrung, berichte, bestaetigungen ohne das Tabellenrecht), lohn/qm `fuel`, qm `verlauf` (in 3.2 behoben) | Menü sichtbar, Tabellen-Leserecht fehlt (`ᵗ` in der Tabelle). Heute liest die Ansicht den KV → folgenlos; mit `read_from.<domäne> = tables` wird sie leer / „Keine Berechtigung“ — genau der Fall lohn/Kraftstoff. | `ANSICHT_BRAUCHT` um die Tabellenrechte je Domäne erweitern (Abbildung Abschnitt 8), dann gilt Kopplung „Menü ⇒ Recht“ für alle. | Rechte-Einheit, Lese-Umstellung |
| A8 | niedrig | `app_state_lesematrix`: `state:eventlog*` (verlauf.alle_lesen), `app:stammdaten` (personal.select), `state:finanzen` (rentabilitaet.select) — alle `scharf = false` | mitarbeiter (und alle Dispo) | Mitarbeiter liest das ganze Journal, die Stammdaten aller (PIN, Telefon, Notfall) und die Erlöse. Bekannt und bewusst désarmé (Notizen in der Lesematrix). Ebenfalls ohne Lesematrix-Zeile und für den Mitarbeiter ganz lesbar: `state:projekte`, `state:nachtraege`, `state:kundenkataloge` (Preise), `state:unterkunft_vertraege/_zahlungen`, `state:statistik*`. | Nach der Bascule armieren (Reihenfolge laut Notizen); Preis-/Vertragsschlüssel in die Lesematrix (`projekte.select`, `unterkunft.select`). | RLS-Lesen, Lese-Umstellung |
| A9 | niedrig | `supabase/migrations/20260724160000_p9g_jwt_multi_rollen.sql:32` (`rolle_v2`, ausführbar für `authenticated`) | unterkunft, fahrgemeinschaft, projektmanager, qm | Tote Zuordnungsfunktion mit **11** Rollen (`else null` für die vier jüngeren). Von keiner Funktion/keinem Client mehr gerufen; der Token-Hook nutzt `rolle_aus_drole`. Dazu Enum-Rest `einsatzplaner` (31 Rechte, kein drole). | `rolle_v2` auf `rolle_aus_drole('dispo', p_v1)` umleiten oder löschen; `einsatzplaner`-Zeilen stehen lassen (Enum-Werte sind nicht löschbar), im Rechte-Katalog als „ohne Profil“ ausweisen. | Rechte-Einheit |
| A10 | niedrig | `src/lib/roles.js:7` (`ROLLEN_DEF` ohne `qm`), `src/lib/roles.js:1030` (`ROLE_TOPICS.statistiker = []`) | qm, statistiker | `ROLLEN_DEF` (Demo-PIN je Profil, Saat der `stammdaten.rollen`) kennt 13 Profile — `qm` fehlt (master gewollt). Statistiker hat das Menü `msgs`, aber keine Nachrichtenthemen. | `qm:""` in `ROLLEN_DEF`; Themen für statistiker festlegen (Fachentscheid, z. B. `allgemein`). roles.js nicht von mir geändert. | Rechte-Einheit |

Bekannt und vergeben (nicht doppelt gezählt): master „Verlauf Zugriff verweigert“ — in der
PGlite-Messung hat `administrator` `verlauf.select` und liest `state:eventlog`; die Ursache liegt
nicht in der 3.1-Saat (Staging-Konto prüfen: `profiles.role/drole/droles` des master). lohn sieht
Kraftstoff ohne `kraftstoff.select` → A7, in 3.2 behoben.

## 5. Abgleich 3.1 → 3.2 (`fix/w4-rechte` @ `236a1cec6`, lesend)

Gleiche Messung auf dem 3.2-Stand (alle Migrationen bis `20261028030200`):

- `app_state_lesbar` / `app_state_schreibbar`: **keine einzige Zelle** ändert sich (16 Rollen × 129 Schlüssel).
  A1, A2, A3, A4, A8 bleiben in 3.2 offen.
- `role_permissions` wächst nur (keine Zeile entfällt). Neu außerhalb der Sonderrechte
  (`sonder.*`, `schreiben.*`, `ansicht.*`, `lesen.thema.*`, `lesen.bilanz.*` — 1:1 aus den Client-Listen):

| Rolle | Rechte 3.1 → 3.2 | neu (Daten-/Tabellenrechte) | behebt |
|---|---|---|---|
| administrator | 115 → 293 | `kraftstoff.doppelbeleg_freigeben` `lohn.vertragsstunden_pflegen` `lohnklaerung.antworten` `material.status` `personalkosten.select` | „master hat alles“ |
| geschaeftsfuehrung | 101 → 267 | – | – |
| teamleiter | 72 → 164 | – | – |
| einsatzleiter | 59 → 138 | – | – |
| unterkunft | 16 → 52 | – | – |
| fahrgemeinschaft | 17 → 53 | – | – |
| statistiker | 32 → 72 | – | – |
| projektmanager | 16 → 50 | – | – |
| lohn | 33 → 86 | `kraftstoff.select` | A7 (fuel) |
| kraftstoff | 20 → 67 | – | – |
| fuhrpark | 22 → 68 | – | – |
| verwaltung | 51 → 103 | – | – |
| materialwirtschaft | 19 → 52 | – | – |
| ln_manager | 28 → 70 | – | – |
| qualitaetsmanagement | 9 → 72 | `kraftstoff.select` `verlauf.select` | A7 (fuel, verlauf) |
| mitarbeiter | 0 → 0 | – | – |

Offen nach 3.2: A1–A6, A8–A10 vollständig; A7 nur für `fuel` (lohn, qm) und `verlauf` (qm) behoben,
nicht für einsatzleiter/fz*, projektmanager/rentab und die übrigen qm-Menüs. A6 (qm ohne
`plan.select`, `mitarbeiter.select`, `dokumentation.*`) bleibt — die 3.2-Kopplung gibt nur, was
`ANSICHT_BRAUCHT` nennt.

## 6. Abgleich mit dem Browser-Smoke des Deploy-Agenten (Staging = Prod-Frontend `106cb2bac`)

`src/lib/roles.js` ist in `106cb2bac` und `17e3996d7` bis auf eine Zeile gleich; `DISPO_ALLOW` identisch.

**Menügrößen.** Das Menü ist `NAVG` (`src/legacy/App.jsx:3426`) gefiltert nach `DISPO_ALLOW`
(`App.jsx:4040`). Jede Ansicht aus `DISPO_ALLOW` steht in `NAVG`, keine doppelt — die Zahl der
Menüpunkte ist also genau `DISPO_ALLOW[drole].length`:

| Rolle | DISPO_ALLOW = NAVG-Treffer | Smoke | Δ |
|---|---|---|---|
| master | 68 | 69 | +1 |
| chefin | 67 | 68 | +1 |
| teamleiter | 36 | 37 | +1 |
| qm | 35 | 37 | +2 |
| einsatzleiter | 36 | 36 | 0 |
| verwaltung | 27 | 28 | +1 |
| kraftstoff | 26 | 26 | 0 |
| fuhrpark | 26 | 26 | 0 |
| lohn | 23 | 24 | +1 |
| statistiker | 20 | 21 | +1 |
| fahrgemeinschaft | 19 | 20 | +1 |
| material | 16 | 18 | +2 |
| unterkunft | 17 | 18 | +1 |
| projektmanager | 16 | 17 | +1 |
| lnb | 16 | 17 | +1 |

Die Differenz kommt nicht aus der Rollenmatrix (keine Ansicht außerhalb von `DISPO_ALLOW` erreicht
das Menü). Vermutlich zählt der Smoke Schalen-Einträge außerhalb `NAVG` mit (Δ 0 genau bei den drei
Profilen mit Fuhrpark-Gruppe, Δ 2 bei material/qm).

**Nachtrag (Namensliste des Deploy-Agenten, 5 Rollen):** Die Rohzahl enthält Pseudo-Einträge
(„<SMART“, „☰Mehr“, Schnellleisten-Duplikate mit Zähler wie „Material19“). Nach deren Abzug
**fehlen** dem Smoke echte Einträge gegenüber `DISPO_ALLOW`, gemessen über die NAVG-Beschriftung:

| Rolle | DISPO_ALLOW | Smoke echt | im Smoke nicht gefunden |
|---|---|---|---|
| material | 16 | 15 | `showroom` (Showroom) |
| qm | 35 | 34 | `showroom` |
| einsatzleiter | 36 | 34 | `fzadac` (ADAC), `showroom` |
| kraftstoff | 26 | 24 | `fzadac`, `showroom` |
| fuhrpark | 26 | 24 | `fzadac`, `showroom` |

Kein Eintrag erscheint, der nicht in `DISPO_ALLOW` steht. Der Code rendert beide (`App.jsx:3470`
FUHRPARK, `:3500` TEAM, Schleife `:5354`, kein Sonderfilter). Wahrscheinlich hat sie der Selektor
des Smokes nicht erfasst (Gruppe TEAM/Fuhrpark-Ende zugeklappt oder außerhalb des Sichtbereichs) —
zuverlässiger Selektor: `button[data-view]` im Menü, eindeutig je Ansicht. Kein Rechtebefund.

**„Menü sichtbar, Ansicht verweigert“ — Ursache je Paar** (Menü-Regel ist immer `DISPO_ALLOW`, Zeilen siehe `src/lib/roles.js:198ff`):

| Rolle · Ansicht | Server (PGlite, 3.1) | Ursache im Client | Einordnung |
|---|---|---|---|
| master, chefin · Verlauf | liest: `verlauf.select`, `verlauf.alle_lesen`, `state:eventlog` lesbar | Der Verlauf zeigt **Einträge** der Aktion `zugriff_verweigert` mit Text „Zugriff verweigert“ (`src/modules/verlauf/aktionen.js:926`), geschrieben bei jedem abgelehnten Geste/`go()` (`src/lib/torwache.js:82`, `src/lib/verlauf.js:775`) — u. a. von den Smoke-Läufen selbst. | sehr wahrscheinlich Text-Fehlalarm des Smokes; Staging-Profil trotzdem prüfen (vergeben) |
| teamleiter · Verlauf | wie master | wie master | Fehlalarm (wahrscheinlich) |
| qm · Verlauf | `verlauf.select` fehlt (A7), Journal lesbar | wie master + Tabellenrecht | 3.2 behoben |
| teamleiter · Kraftstoff | `kraftstoff.select` ✔, `state:fuelreq` ✔ | Hinweis „Keine Berechtigung: eine Erinnerung schickt nur, wer das Nachfassen schreiben darf.“ (`src/modules/kraftstoff/components/LeitstandAnfragen.jsx:478`); Bereich `nachfassen` = master, chefin, qm | Schreibhinweis, keine Leseverweigerung |
| lohn · Kraftstoff | `kraftstoff.select` fehlt (A7) | Leitstand ohne Tabellenrecht + derselbe Nachfassen-Hinweis | 3.2 behoben |
| projektmanager, material, fahrgemeinschaft, unterkunft, statistiker, qm · Baustellen-Postfach | `state:datencenter`/Dokumentationen lesbar | Genau die 6 Profile **außerhalb** Bereich `dateien` (Client `SCHREIB_BEREICHE.dateien` = Server `app_state_bereich_standard`). `BaustellenPostfach.jsx:690` `useSchreibWache("dateien")` zeigt den Motivtext; die Ansicht bleibt lesend (§3.3) | Lesemodus richtig, Text liest sich wie Verweigerung |
| verwaltung · Stammdaten | `app:stammdaten` lesbar/schreibbar, `mitarbeiter.write` ✔ (→ `stammdaten_fichen_lesen` erlaubt), `personal.select` ✔ | aus Saat/RLS nicht erklärbar. Kandidaten: `app_state_schreibrechte_garde` (Feld `schreibrechte` nur master/chefin) beim Speichern, oder Hinweis einer Teil-Sektion | **offen** — Netz-/Konsolen-Log des Smokes nötig |
| qm · Dokumente & Scheine, Schulungen, PSA & Kleidung | `state:verwaltung` lesbar; Tabellenrechte fehlen (A7) | qm ist nicht im Bereich `verwaltung`; Schreibwache/`verwaltung/repository.js:3766` („Rolle „qm“ darf im Bereich „Verwaltung“ nicht schreiben“) | Lesemodus = SOLL (qm nur lesend); Tabellenrechte A7 |
| qm · Stundenlöhne | liest sogar Sätze je Person (A5) | € je Person ist im Client nur für `LOHN_JE_PERSON` (`roles.js:966`) → maskiert | Maske = SOLL; Server-Leserecht zu weit (A5) |

## 7. SOLL (Inhaber-Entscheide 27.10.2026) gegen Ist 3.1

| Entscheid | Ist 3.1 (gemessen) | Befund |
|---|---|---|
| Administrator: nichts verweigert, alle Rechte, sieht alles | Menü: alle 68 Ansichten. KV: jeder der 129 Schlüssel lesbar und schreibbar. `role_permissions`: es fehlen `lohnklaerung.antworten`, `material.status`, `personalkosten.select` | **S1** — 3 Rechte fehlen (3.2: keines fehlt, „Admin hat alles“ per Trigger). Verlauf-Verweigerung siehe §6 |
| Verwaltung legt Mitarbeiter an und verschickt Einladungen | Client `einladeRollen()` ⊇ verwaltung (`roles.js:873`), Edge-Funktion `EINLADE_ROLLEN` = master, chefin, verwaltung (`supabase/functions/admin-accounts/index.ts:128`), Server `mitarbeiter.write`, `personal.write` ✔ | konform; „Stammdaten verweigert“ offen (§6) |
| QM: alle Menüs sichtbar | 35 von 68. Es fehlen: cockpit, gfcockpit, koord, todosall, ziele, ueberwachung, finanzen, rentab, statzuord, statkosten, defizit, fzzuord, fzprotokoll, fzpostfach, fzfuehrerschein, fzadac, fzwartung, fzereignis, fzfahrten, fzversicherung, fzkosten, matverfolgung, wa, unbest, lohn, lohnmonat, speicher, diagnose, stamm, urlaubverw, kosten, medizinisch, notation (33) | **S2** — `DISPO_ALLOW.qm` (`roles.js`) um 33 Ansichten; Frage: auch `diagnose` (laut CORRECTION 3 „exklusiv Administrator“)? |
| QM: nur lesend | Server: qm hat keine `*.write`-Rechte, aber 54 KV-Schlüssel schreibbar (A1-Fallthrough, plus Bereiche `nichtkonformitaet*`, `qm_freigabe`, `nachfassen`, `ln_anforderung`, `dokumentation`). Client: qm in 15 `SCHREIB_BEREICHE` (u. a. `qm_freigabe`, `nichtkonformitaet`, `audit_mappe`, `nachfassen`, `nachrichten`, `koordination`, `meldungen`) | **S3** — kollidiert mit dem QM-Konzept (Wortlaut 287: drei Schreibgesten — Vorlage freigeben, Abweichung eröffnen, Nachweis vorbereiten). Fachentscheid: „nur lesend“ = ohne diese drei? Server-Teil löst A1 |
| QM: € je Person maskiert | qm liest `state:lohnsaetze`, `state:lohnkonditionen` ganz (A5); `state:monatsabschluss`/`state:zeitbefunde` nur Projektion ✔ | **S4** = A5 für qm |
| QM: Gesundheit maskiert | kein `personal.gesundheit_lesen` ✔; aber `state:antraege` (Krank/AU-Bezug) ganz lesbar wie alle (A3) | konform bis auf A3 |
| QM: alle Menüs ⇒ Leserechte | qm hat 9 Rechte; mit allen Menüs fehlen Tabellenrechte für ~20 Domänen (A6, A7) | **S5** — Kopplung „Menü ⇒ Recht“ (3.2) mit `KOPPLUNG_NIE` erzeugt das, sobald `ANSICHT_BRAUCHT` vollständig ist |

## 8. Abbildung Menü → Daten (für Bank und Kopplung)

Die Bank prüft für jede Rolle jede Ansicht ihres Menüs gegen diese Abbildung (KV-Schlüssel
müssen lesbar sein oder eine Eigen-Projektion haben; das Tabellenrecht wird als `ᵗ` gemeldet):

| Ansicht(en) | KV-Schlüssel | Tabellenrecht |
|---|---|---|
| `fuel` | `state:fuelreq` | `kraftstoff.select` |
| `fzliste` `fzzuord` `fzprotokoll` `fzpostfach` `fzfuehrerschein` `fzadac` `fzwartung` `fzereignis` `fzfahrten` `fzversicherung` `fzkosten` | `state:fuhrpark` | `fuhrpark.select` |
| `lohn` | `state:lohnfreigabe` `state:lohnkonfig` `state:nachweis` | `lohn.select` |
| `lohnmonat` | `state:lohnfreigabe` `state:nachweis` | `lohn.select` |
| `loehne` | `state:lohnkonfig` `state:nachweis` | `lohn.select` |
| `lohnauto` | `state:buero` `state:nachweis` | `lohn.select` |
| `verlauf` | `state:eventlog` | `verlauf.select` |
| `notation` | `state:notation` | `stellungnahmen.select` `bewertung.select` |
| `medizinisch` | – | `personal.gesundheit_lesen` `dokumente.medizinisch.select` |
| `stamm` | `app:stammdaten` | `mitarbeiter.select` |
| `dokumente` | `state:verwaltung` | `dokumente.select` |
| `schulungen` | `state:verwaltung` | `schulungen.select` |
| `urlaubverw` | `state:verwaltung` | `urlaub.select` |
| `psakleidung` | `state:verwaltung` | `psa.select` |
| `kosten` | `state:verwaltung` | `kosten.select` |
| `bestaetigungen` | `state:conf2` | `plan.select` |
| `unterkunft` | `state:unterkunft_zuordnungen` `state:unterkunft_vertraege` | `unterkunft.select` |
| `fahrgemeinschaft` | `state:fahrgemeinschaft_vorschlaege` | `fahrgemeinschaft.select` |
| `material` `matverfolgung` | `state:material` | `material.select` |
| `ln` | `state:ln` `state:lnanfragen` | `ln.select` |
| `speicher` | `state:ln` | `ln.select` |
| `projekte` | `state:projekte` `state:nachtraege` | `projekte.select` |
| `rentab` | `state:statistik` `state:finanzen` | `statistik.select` |
| `statzuord` | `state:statistik` | `kosten.select` |
| `statkosten` | `state:statistik` `state:lohnkosten` | `kosten.select` |
| `defizit` | `state:statistik` | `statistik.select` |
| `finanzen` | `state:finanzen` | `rentabilitaet.select` |
| `antr` | `state:antraege` `state:sonstige_antraege` | – |
| `abwesenheiten` | `state:antraege` | – |
| `durchfuehrung` | `state:durchfuehrung` `state:elkontrolle` | `durchfuehrung.select` |
| `unbest` | `state:durchfuehrung` | `durchfuehrung.select` |
| `wa` | `state:wa` | `whatsapp.select` |
| `msgs` | `state:msgs` `state:dispomsgs` | – |
| `todosall` | `state:koordination` `state:todos` | `todos.uebersicht` |
| `koord` `ueberwachung` | `state:koordination` | – |
| `ziele` | `state:ziele` | – |
| `todos` | `state:todos` | – |
| `qmcockpit` `auditmappe` | `state:nichtkonformitaeten` `state:qm_freigaben` | – |
| `abweichungen` | `state:nichtkonformitaeten` | – |
| `berichte` | – | `berichte.select` |
| `entscheidungen` | `state:statistik_entscheidungen` | – |
| `diagnose` | `backup:admin_reset:latest` | `config.write` |
| `plan` | `plan:week:x` `plan:index` | `plan.select` |
| `quartal` `bilanz` `cockpit` `gfcockpit` | `plan:index` | `plan.select` |
| `monat` | `state:monatsabschluss` (Projektion genügt) | – |
| `postfach` | `state:datencenter` `state:dokumentationen` | – |
| `datencenter` | `state:datencenter` | – |
| `dokumentation` | `state:dokumentationen` | – |

Ohne Daten-Bedarf: `lage`, `assistent`, `konto`, `showroom`.

## Anhang A — role_permissions je Serverrolle (3.1, nach allen Migrationen)

- **administrator** (115): `abschluss.select` `abschluss.summen_lesen` `abschluss.write` `anschlaege.select` `anschlaege.write` `antraege.sonstige.select` `antraege.sonstige.write` `anzeige.write` `barem.write` `baustellen.write` `berichte.select` `bewertung.select` `bewertung.write` `chat.archiv.select` `config.write` `dateien.select` `dateien.write` `distanz.write` `dokumentation.regeln.write` `dokumentation.select` `dokumentation.write` `dokumente.medizinisch.select` `dokumente.meta.select` `dokumente.select` `dokumente.write` `dokumentregel.write` `dsgvo.export` `durchfuehrung.select` `durchfuehrung.write` `einsatzsteuerung.select` `erinnerungen.select` `fahrgemeinschaft.regeln.write` `fahrgemeinschaft.select` `fahrgemeinschaft.write` `fuhrpark.daten_lesen` `fuhrpark.kosten.write` `fuhrpark.select` `fuhrpark.write` `funktionen.write` `interne_post.write` `katalog.write` `kosten.select` `kosten.write` `kosten.zuordnen` `kraftstoff.bearbeiten` `kraftstoff.daten_lesen` `kraftstoff.select` `ln.bearbeiten` `ln.kanal.select` `ln.klaerung.antworten` `ln.select` `lohn.betraege_lesen` `lohn.saetze_lesen` `lohn.select` `lohn.write` `lohnsatz.select` `material.katalog.write` `material.planen` `material.select` `mitarbeiter.select` `mitarbeiter.write` `mitteilungen.select` `mitteilungen.write` `nachtrag.entscheiden` `nachtrag.write` `nachweise.select` `nachweise.write` `notation.daten_lesen` `notation.regeln.write` `personal.gesundheit_lesen` `personal.select` `personal.write` `plan.anlegen` `plan.select` `plan.write` `planungsfaelle.schreiben` `planungsfaelle.select` `presence.select` `presence.write` `projekte.select` `projekte.write` `psa.select` `psa.write` `rechnung.register.import` `rechte.write` `rentabilitaet.select` `rueckmeldung.entscheiden` `schulungen.select` `schulungen.write` `showroom.moderieren` `statistik.regeln.write` `statistik.select` `statistik.write` `stellungnahmen.select` `stellungnahmen.write` `todos.uebersicht` `todos.zuweisen` `unterkunft.regeln.write` `unterkunft.select` `unterkunft.write` `urlaub.freigabe.select` `urlaub.freigabe.write` `urlaub.select` `urlaub.write` `verlauf.alle_lesen` `verlauf.select` `verwaltung.daten_lesen` `verwaltung.write` `whatsapp.erfassen` `whatsapp.select` `whatsapp.validieren` `woerterbuch.write` `zeitbefund.select` `zeitbefund.write` `ziele.write`
- **geschaeftsfuehrung** (101): `abschluss.select` `abschluss.summen_lesen` `abschluss.write` `anschlaege.select` `anschlaege.write` `antraege.sonstige.select` `barem.write` `baustellen.write` `berichte.select` `bewertung.select` `bewertung.write` `chat.archiv.select` `config.write` `dateien.select` `dateien.write` `distanz.write` `dokumentation.regeln.write` `dokumentation.select` `dokumentation.write` `dokumente.medizinisch.select` `dokumente.meta.select` `dokumente.select` `dokumentregel.write` `dsgvo.export` `durchfuehrung.select` `durchfuehrung.write` `einsatzsteuerung.select` `erinnerungen.select` `fahrgemeinschaft.regeln.write` `fahrgemeinschaft.select` `fahrgemeinschaft.write` `fuhrpark.daten_lesen` `fuhrpark.select` `funktionen.write` `interne_post.write` `katalog.write` `kosten.select` `kraftstoff.bearbeiten` `kraftstoff.daten_lesen` `kraftstoff.select` `ln.kanal.select` `ln.klaerung.antworten` `ln.select` `lohn.betraege_lesen` `lohn.saetze_lesen` `lohn.select` `lohn.write` `lohnsatz.select` `material.planen` `material.select` `mitarbeiter.select` `mitarbeiter.write` `mitteilungen.select` `mitteilungen.write` `nachtrag.entscheiden` `nachtrag.write` `nachweise.select` `notation.daten_lesen` `notation.regeln.write` `personal.gesundheit_lesen` `personal.select` `plan.anlegen` `plan.select` `plan.write` `planungsfaelle.schreiben` `planungsfaelle.select` `presence.select` `presence.write` `projekte.select` `projekte.write` `psa.select` `psa.write` `rechnung.register.import` `rechte.write` `rentabilitaet.select` `rueckmeldung.entscheiden` `schulungen.select` `showroom.moderieren` `statistik.regeln.write` `statistik.select` `statistik.write` `stellungnahmen.select` `stellungnahmen.write` `todos.uebersicht` `todos.zuweisen` `unterkunft.regeln.write` `unterkunft.select` `unterkunft.write` `urlaub.freigabe.select` `urlaub.freigabe.write` `urlaub.select` `verlauf.alle_lesen` `verlauf.select` `verwaltung.daten_lesen` `verwaltung.write` `whatsapp.erfassen` `whatsapp.select` `whatsapp.validieren` `zeitbefund.select` `zeitbefund.write` `ziele.write`
- **teamleiter** (72): `abschluss.select` `abschluss.summen_lesen` `anschlaege.select` `anschlaege.write` `antraege.sonstige.select` `baustellen.write` `berichte.select` `bewertung.select` `bewertung.write` `chat.archiv.select` `dateien.select` `dateien.write` `dokumentation.select` `dokumentation.write` `dokumente.meta.select` `dokumentregel.write` `durchfuehrung.select` `durchfuehrung.write` `einsatzsteuerung.select` `erinnerungen.select` `fahrgemeinschaft.select` `fuhrpark.daten_lesen` `fuhrpark.select` `interne_post.write` `kosten.select` `kraftstoff.daten_lesen` `kraftstoff.select` `ln.kanal.select` `ln.select` `material.planen` `material.select` `mitarbeiter.select` `mitarbeiter.write` `mitteilungen.select` `mitteilungen.write` `nachtrag.write` `nachweise.select` `notation.daten_lesen` `notation.regeln.write` `personal.gesundheit_lesen` `plan.anlegen` `plan.select` `plan.write` `planungsfaelle.schreiben` `planungsfaelle.select` `presence.select` `presence.write` `projekte.select` `psa.select` `rechte.write` `rentabilitaet.select` `schulungen.select` `showroom.moderieren` `statistik.select` `stellungnahmen.select` `stellungnahmen.write` `todos.uebersicht` `todos.zuweisen` `unterkunft.select` `urlaub.freigabe.select` `urlaub.freigabe.write` `urlaub.select` `verlauf.alle_lesen` `verlauf.select` `verwaltung.daten_lesen` `verwaltung.write` `whatsapp.erfassen` `whatsapp.select` `whatsapp.validieren` `zeitbefund.select` `zeitbefund.write` `ziele.write`
- **einsatzplaner** (31): `abschluss.summen_lesen` `anschlaege.select` `anschlaege.write` `baustellen.write` `chat.archiv.select` `dateien.write` `distanz.write` `durchfuehrung.select` `durchfuehrung.write` `einsatzsteuerung.select` `erinnerungen.select` `fuhrpark.daten_lesen` `interne_post.write` `kraftstoff.daten_lesen` `material.planen` `material.select` `mitarbeiter.select` `mitteilungen.select` `mitteilungen.write` `nachweise.select` `notation.daten_lesen` `plan.anlegen` `plan.select` `plan.write` `presence.select` `verlauf.alle_lesen` `verwaltung.daten_lesen` `verwaltung.write` `whatsapp.erfassen` `whatsapp.select` `zeitbefund.select`
- **einsatzleiter** (59): `abschluss.select` `abschluss.summen_lesen` `anschlaege.select` `anschlaege.write` `antraege.sonstige.select` `antraege.sonstige.write` `baustellen.write` `bewertung.select` `bewertung.write` `chat.archiv.select` `dateien.write` `distanz.write` `dokumentation.select` `dokumentation.write` `dokumente.meta.select` `durchfuehrung.select` `durchfuehrung.write` `einsatzsteuerung.select` `erinnerungen.select` `fahrgemeinschaft.select` `fahrgemeinschaft.write` `fuhrpark.daten_lesen` `interne_post.write` `kraftstoff.daten_lesen` `ln.klaerung.antworten` `lohn.saetze_lesen` `lohn.select` `lohnklaerung.antworten` `material.planen` `material.select` `mitarbeiter.select` `mitteilungen.select` `mitteilungen.write` `nachweise.select` `nachweise.write` `notation.daten_lesen` `personal.gesundheit_lesen` `plan.anlegen` `plan.select` `plan.write` `planungsfaelle.schreiben` `planungsfaelle.select` `presence.select` `projekte.select` `rueckmeldung.entscheiden` `stellungnahmen.select` `stellungnahmen.write` `unterkunft.select` `unterkunft.write` `urlaub.freigabe.select` `urlaub.freigabe.write` `verlauf.alle_lesen` `verwaltung.daten_lesen` `verwaltung.write` `whatsapp.erfassen` `whatsapp.select` `whatsapp.validieren` `zeitbefund.select` `zeitbefund.write`
- **statistiker** (32): `abschluss.select` `abschluss.summen_lesen` `chat.archiv.select` `dokumentation.select` `dokumentation.write` `durchfuehrung.select` `fahrgemeinschaft.select` `fuhrpark.daten_lesen` `fuhrpark.select` `interne_post.write` `kosten.select` `kosten.write` `kosten.zuordnen` `kraftstoff.daten_lesen` `kraftstoff.select` `ln.select` `material.select` `mitarbeiter.select` `mitteilungen.select` `notation.daten_lesen` `personalkosten.select` `plan.select` `projekte.select` `psa.select` `rentabilitaet.select` `schulungen.select` `statistik.select` `statistik.write` `unterkunft.select` `verlauf.alle_lesen` `verwaltung.daten_lesen` `zeitbefund.select`
- **kraftstoff** (20): `abschluss.summen_lesen` `dateien.select` `dateien.write` `dokumentation.select` `dokumentation.write` `fuhrpark.daten_lesen` `fuhrpark.select` `interne_post.write` `kraftstoff.bearbeiten` `kraftstoff.daten_lesen` `kraftstoff.select` `material.select` `mitarbeiter.select` `mitteilungen.select` `mitteilungen.write` `notation.daten_lesen` `plan.select` `plan.write` `verlauf.alle_lesen` `verwaltung.daten_lesen`
- **fuhrpark** (22): `abschluss.summen_lesen` `dateien.select` `dateien.write` `dokumentation.select` `dokumentation.write` `fahrgemeinschaft.select` `fahrgemeinschaft.write` `fuhrpark.daten_lesen` `fuhrpark.kosten.write` `fuhrpark.select` `fuhrpark.write` `interne_post.write` `kraftstoff.daten_lesen` `material.select` `mitarbeiter.select` `mitteilungen.select` `mitteilungen.write` `notation.daten_lesen` `plan.select` `plan.write` `verlauf.alle_lesen` `verwaltung.daten_lesen`
- **verwaltung** (51): `abschluss.summen_lesen` `anschlaege.select` `anschlaege.write` `antraege.sonstige.select` `antraege.sonstige.write` `dateien.select` `dateien.write` `dokumentation.select` `dokumentation.write` `dokumente.medizinisch.select` `dokumente.meta.select` `dokumente.select` `dokumente.write` `dokumentregel.write` `dsgvo.export` `durchfuehrung.select` `fuhrpark.daten_lesen` `fuhrpark.kosten.write` `fuhrpark.select` `funktionen.write` `interne_post.write` `kosten.select` `kosten.write` `kraftstoff.daten_lesen` `material.select` `mitarbeiter.select` `mitarbeiter.write` `mitteilungen.select` `mitteilungen.write` `nachweise.select` `nachweise.write` `notation.daten_lesen` `personal.gesundheit_lesen` `personal.select` `personal.write` `plan.select` `presence.select` `presence.write` `psa.select` `psa.write` `schulungen.select` `schulungen.write` `unterkunft.select` `unterkunft.write` `urlaub.freigabe.select` `urlaub.select` `urlaub.write` `verlauf.alle_lesen` `verwaltung.daten_lesen` `verwaltung.write` `zeitbefund.select`
- **lohn** (33): `abschluss.select` `abschluss.summen_lesen` `abschluss.write` `antraege.sonstige.select` `antraege.sonstige.write` `dateien.write` `dokumentation.select` `dokumentation.write` `durchfuehrung.select` `fuhrpark.daten_lesen` `interne_post.write` `kraftstoff.daten_lesen` `lohn.betraege_lesen` `lohn.saetze_lesen` `lohn.select` `lohn.write` `lohnsatz.select` `material.select` `mitarbeiter.select` `mitteilungen.select` `mitteilungen.write` `notation.daten_lesen` `plan.select` `presence.select` `projekte.select` `rentabilitaet.select` `statistik.select` `urlaub.select` `verlauf.alle_lesen` `verwaltung.daten_lesen` `verwaltung.write` `zeitbefund.select` `zeitbefund.write`
- **materialwirtschaft** (19): `abschluss.summen_lesen` `dateien.write` `dokumentation.select` `dokumentation.write` `fuhrpark.daten_lesen` `interne_post.write` `kraftstoff.daten_lesen` `material.katalog.write` `material.select` `material.status` `mitarbeiter.select` `mitteilungen.select` `mitteilungen.write` `notation.daten_lesen` `plan.select` `plan.write` `psa.select` `verlauf.alle_lesen` `verwaltung.daten_lesen`
- **ln_manager** (28): `abschluss.select` `abschluss.summen_lesen` `chat.archiv.select` `dateien.select` `dateien.write` `dokumentation.select` `dokumentation.write` `durchfuehrung.select` `fuhrpark.daten_lesen` `interne_post.write` `kraftstoff.daten_lesen` `kraftstoff.select` `ln.bearbeiten` `ln.kanal.select` `ln.select` `material.select` `mitarbeiter.select` `mitteilungen.select` `mitteilungen.write` `notation.daten_lesen` `plan.select` `plan.write` `projekte.select` `rechnung.register.import` `verlauf.alle_lesen` `verwaltung.daten_lesen` `zeitbefund.select` `zeitbefund.write`
- **mitarbeiter** (0): 
- **unterkunft** (16): `abschluss.summen_lesen` `dokumentation.select` `dokumentation.write` `einsatzsteuerung.select` `fahrgemeinschaft.select` `fuhrpark.daten_lesen` `kraftstoff.daten_lesen` `mitarbeiter.select` `notation.daten_lesen` `plan.select` `presence.select` `unterkunft.regeln.write` `unterkunft.select` `unterkunft.write` `verlauf.alle_lesen` `verwaltung.daten_lesen`
- **fahrgemeinschaft** (17): `abschluss.summen_lesen` `dokumentation.select` `dokumentation.write` `einsatzsteuerung.select` `fahrgemeinschaft.regeln.write` `fahrgemeinschaft.select` `fahrgemeinschaft.write` `fuhrpark.daten_lesen` `fuhrpark.select` `kraftstoff.daten_lesen` `mitarbeiter.select` `notation.daten_lesen` `plan.select` `presence.select` `unterkunft.select` `verlauf.alle_lesen` `verwaltung.daten_lesen`
- **projektmanager** (16): `abschluss.summen_lesen` `dokumentation.select` `dokumentation.write` `fuhrpark.daten_lesen` `katalog.write` `kraftstoff.daten_lesen` `mitarbeiter.select` `nachtrag.write` `notation.daten_lesen` `personalkosten.select` `plan.select` `projekte.select` `projekte.write` `rentabilitaet.select` `verlauf.alle_lesen` `verwaltung.daten_lesen`
- **qualitaetsmanagement** (9): `abschluss.summen_lesen` `fuhrpark.daten_lesen` `kraftstoff.daten_lesen` `lohn.saetze_lesen` `lohn.select` `lohnsatz.select` `notation.daten_lesen` `verlauf.alle_lesen` `verwaltung.daten_lesen`

## Anhang B — Prüfung der Korrektur-Branches

| Branch @ Hash | Befund | Ergebnis der Bank | Übergabe |
|---|---|---|---|
| `fix/r31-schreibmatrix-luecken` @ `12436c2d7` | A1 | Ohne Änderung genau 3 rot, alles andere unverändert: ② (nur S-Spalte von Fuhrpark, Notation, Material), Wächter „A1 · mesuré“, „A1 · hoch“ erfüllt. Mit den 3 neuen Zeilen, Wächter auf `false` und `it.fails`→`it`: **13 grün, 11 erwartet rot** (A2–A10, S1, S2 unverändert). Schreibende Bereiche wie im Fix gewollt: notation ∪ durchfuehrung ∪ plan, fuhrpark/material ∪ verwaltung ∪ plan (Client-Wege geprüft: `fuhrpark/repository.js:1651` torWache „fuhrpark“, Ausnahme `mitarbeiterEntfernt`; Material-Saat nur mit `darfSchreiben`). | 3 Zeilen + 2 Umkehrungen an RLS-Schreiben |
| `fix/r31-stammdaten-pin` @ `63f96c63b` (geprüft als lokaler Merge mit `integration/r31` `754094be4`) | A2, A3, A8 (teilweise) | A2 und A3 **behoben**: die ganze Zeile `state:fuelreq` nur noch für master, chefin, kraftstoff, lohn; alle anderen bekommen eine Projektion ohne Lohnabzüge/Bewegungen/Rückzahlungen in €; Anträge: der Mitarbeiter sieht die eigenen ganz, bei anderen nur die Abwesenheit (Krank → „abwesend“, ohne Detail/fileId/Betrag), Krank-Details nur mit `personal.gesundheit_lesen`, € nur mit `lohn.betraege_lesen`. Stammdaten ohne PIN, ohne Personalteil fremder Fichen. A8: `app:stammdaten` und `state:finanzen` erledigt, `state:eventlog` bleibt désarmé → A8 bleibt `it.fails`. Neue Restlücke **A2b** (`konten[].saldo`). Meine Bank war in ③ zu streng: der Client liest für **jedes** Konto die Projektion, wenn die Zeile verborgen ist (`src/supabase.js:204`, `src/lib/kvEigen.js`). Korrigiert: ③ zählt eine Projektion als lesbar. Mit 5 neuen Tabellenzeilen, angepasster A2-Prüfung und A2/A3 `it.fails`→`it`: **15 grün, 10 erwartet rot**; im Merge-Baum `src/__tests__/w4/r31-ma-kraftstoff-alltag` grün. Merge-Konflikte: `src/__tests__/w4/rls-lesen-smoke-pglite.test.js` (beide Seiten hängen neue Tests ans Ende → beide behalten) und erzeugte Dateien (`manifest-abweichungen.json`, LIENS-*.json → neu erzeugen). | 5 Zeilen + 3 Änderungen an den Koordinator (für RLS-Lesen) |
| Merge `fix/r31-stammdaten-pin` @ `7d29406fb` auf `integration/r31` `8e6253fd4` (dieser Branch) | A2, A2b, A3 | Alle drei behoben; Bank mit 5 neuen Tabellenzeilen, A2-Prüfung auf die vier ganzen Leser, A2/A2b/A3 `it.fails`→`it`: **16 grün, 9 erwartet rot**. Konflikte gelöst: `rls-lesen-smoke-pglite.test.js` = ihre Fassung + unser A1-Block (als ⑦), Manifest als Vereinigung, LIENS neu erzeugt. | Merge-Commit auf `fix/r31-rollen-16` |

## Anhang C — 3.2-Fassung der Bank (`fix/r32-rollen-16`, ab `integration/r32` `3080d9751`: 3.1-Endstand + Rechte-Einheit)

Haupttext (§1–§8, Anhang A/B): Stand 3.1. Hier nur, was sich in 3.2 ändert. Die 3.1-Übergaben (A1, A2, A2b, A3,
③ mit Projektion, Zeilen mit `e`) gelten auch in 3.2.

**Messweise.** Die Spalte *Menü* folgt in 3.2 der lebenden Rechte-Tabelle: `roles.js#ansichtenVon`
(`ansicht.<vue>` aus `role_permissions` + `ANSICHT_BRAUCHT`), nicht mehr `DISPO_ALLOW`. Die Bank setzt die
gemessene `role_permissions` per `setRechteZeilen` und misst so das Menü, das die App zeigt.
Menügrößen: master 68, chefin 67, teamleiter/einsatzleiter 36, verwaltung 27, kraftstoff/fuhrpark 26,
lohn 23, statistiker 20, fahrgemeinschaft 19, unterkunft 17, material/lnb/projektmanager 16, **qm 68**.

**④ Gesundheit:** `#gesundheitsdateien` ist **scharf** (`20261027040800`). Wer `personal.gesundheit_lesen`
hat: administrator, geschaeftsfuehrung, teamleiter, einsatzleiter, verwaltung.

### Status der Abweichungen in 3.2

| Nr | 3.2 | Beleg |
|----|-----|-------|
| A1 | behoben (`it`) | Schreibmatrix-Lücken, schon in r32 |
| A2, A2b, A3 | behoben (`it`) | 3.1-Endstand in r32 (`3080d9751`), wie Anhang B |
| A4 | offen (`it.fails`) | notation/fuhrpark/verwaltung/Journal ohne Menübedarf lesbar (Rechte-Einheit: dokumentiert, dbfee4144) |
| A5 | **behoben** | Stundensätze nur master/chefin/lohn (030300 ②b) |
| A6 | **behoben** | qm hat plan.select, mitarbeiter.select, dokumentation.select. Es fehlen ihm nur noch 4 Schreibrechte (dokumentation.write, schreiben.dokument-senden/dokumentation/koordination), und das ist gewollt (Wortlaut 287, 030300 ③) |
| A7 | fast behoben (`it.fails`) | Es bleibt nur qm `todosall` ohne `todos.uebersicht`. Gewollt: qm `medizinisch` (Werte maskiert, Inhaber) und `diagnose` (`config.write` ist ein Schreibrecht; die Ansicht ist nurLesen) |
| A8 | offen (`it.fails`) | unverändert |
| A9 | **behoben** | `rolle_v2` kennt die 15 Profile |
| A10 | offen (`it.fails`) | `ROLLEN_DEF` ohne qm |
| S1 | **behoben** | Administrator hat alle Rechte |
| S2 | **behoben** | QM sieht alle 68 Menüs, nur lesend |
| **A11** | **neu** (`it.fails`), niedrig | siehe unten |

**A11 (neu, niedrig, Rechte-Einheit).** Die qm-Diagnose (`DiagnoseView` nurLesen) lädt beim Öffnen
`letztesResetBackup()` (`src/modules/diagnose/components/DiagnoseView.jsx:341`), also `backup:admin_reset:latest`.
Der Server verbirgt diese Zeile vor qm, und das ist richtig, weil € je Person darin stehen. Die Ansicht zeigt dann
„keine Sicherung“, obwohl eine existiert.
*Vorschlag:* in nurLesen nur die Metadaten anzeigen (Datum, Quelle) oder den Text „Sicherung nur für den
Administrator sichtbar“. Die Zeile nicht für qm öffnen.

**A7-Rest (Rechte-Einheit).** `todos.uebersicht` ist kein `lesen`-Recht im Katalog, deshalb hat
030300 ② es qm nicht gegeben, obwohl qm das Menü `todosall` sieht.
*Vorschlag:* `todos.uebersicht` für qm säen oder `art='lesen'` setzen.

**Inhaber-Entscheid (27.10.2026): Personalakte für qm.** QM liest die Personalakte, aber ohne € und ohne
Gesundheit (Projektion). Gemessen in 3.2: qm liest die Zeile `state:personalakte` heute ganz (030300 ②).
- ④ erwartet weiterhin, dass qm die Akte lesen kann.
- Neu ④b (`it.fails`): Die Bank legt eine Akte mit AU-Eintrag, medizinischem Zugriff und Betrag an. qm muss die Akte
  sehen, aber nicht `2345`, `AU_Bert`, `f-au-bert`, `krank` und nicht den Zugriff `z2`.
- Die Rechte-Einheit baut die Projektion auf `fix/r32-rechte-integration`, zusammen mit dem A7-Rest
  (`todos.uebersicht`) und A11 (Diagnose-Metadaten). Mit deren Hash werden ④b, A7 und A11 zu `it`.

### Tabelle: was sich gegenüber 3.1 ändert (Rolle → Zelle 3.1 ⇒ 3.2)

- **qm:**
  - Menü in fast allen Domänen. Das ᵗ fällt weg, außer bei Gesundheit, Koordination und Diagnose
    (dort `––Mᵗ`/`L–Mᵗ`, gewollt bzw. A7-Rest).
  - Personalakte `–––` ⇒ `L––`.
  - Lohnsätze `L––` ⇒ `–––`.
  - Koordination `LSM` ⇒ `L–Mᵗ`, weil qm dort nicht mehr schreibt.
  - Stammdaten, Lohnkosten, Notation, Statistik, Finanzen, WhatsApp und Berichte bekommen jeweils `M`.
- **einsatzleiter:**
  - Lohnsätze `l––` ⇒ `–––` (A5).
  - Fuhrpark `LSMᵗ` ⇒ `LSM` (A7).
  - Lohn (Freigabe, Nachweis, Konfig) `L–M` ⇒ `l–M` (07.11.2026, lohn-mineurs L-D7, Migration 20261107155100) : `state:lohnfreigabe` liest das EL ohne den freigegebenen Brutto je Person (Projektion, wie `state:bueroabschluss`) ; Status, Monat und Freigabe bleiben lesbar.
- **lohn:** Kraftstoff `LsMᵗ` ⇒ `LsM` (A7).
- **projektmanager:** Statistik `LsMᵗ` ⇒ `LsM` (A7).

Die vollständige 3.2-Tabelle steht in `ERWARTET` der Bank (`src/__tests__/w4/rollen-16-pglite.test.js`).

### Nachtrag: zusammen mit `fix/r32-rechte-integration` `117734d79` und `fix/r32-personalakte-qm` `70d52e3e6`

Branch `fix/r32-rollen-16-auf-rechte`. Grün nur zusammen mit diesen beiden Branches; allein auf `integration/r32` ist er rot.
- **A7 behoben:** `todosall` liest über das reine Leserecht `todos.alle_lesen` (030700, mit A03-Form
  `= any(aktuelle_rollen())`). `todos.uebersicht` öffnet auch Schreibzugriffe und bleibt qm verwehrt.
  Gewollt bleiben qm `medizinisch` und `diagnose`.
- **A11 behoben:** Der Server verbirgt `backup:*` vor qm weiterhin (gewollt). Die Diagnose sagt in nurLesen
  „Inhalt nur für den Administrator“ (Test `w4-diagnose-sicherung-nur-admin.test.jsx`).
- **④b behoben:** qm liest `state:personalakte` über die Projektion (`personal.akte_lesen` 030800, 040820).
  - Entfernt werden: Dokumente vom Typ „au“, mit medizinisch:true oder mit unbekanntem Typ, alle `betrag` und
    `medizinischZugriffe`.
  - Die ganze Zeile lesen weiter nur master, chefin, verwaltung (④). Alle anderen Profile bekommen auch über die
    Projektion nichts.
- **Messweise `e`:** `e` steht nur noch, wenn die Projektion für die Rolle wirklich einen Teil liefert. Die Bank legt
  dafür eine leere Zeile je projiziertem Schlüssel an. Das ändert nur die Personalakte-Zeile (qm `e––`, sonst `–––`).
- **Koordination qm:** `L–Mᵗ` ⇒ `L–M`.
- **Ergebnis Bank:** 24 grün, 3 `it.fails` (A4, A8, A10).

### Nachtrag: gegen `fix/r32-rechte-integration` `3b7963886` (auf `integration/r32` `bbfb60996`, Akte-Projektion enthalten)

- **Koordinator-Entscheid QM:**
  - QM behält `schreiben.dokumentation` und `schreiben.koordination` (Audit-Probe, Nachfassen), aber nicht
    `ln_anforderung` und nicht `dokument-senden`. Koordination qm `L–M` ⇒ `LSM`.
  - A6 misst jetzt nur noch `dokumentation.write` und `schreiben.dokument-senden`. `dokumentation.write` ist das
    Recht der Spiegel-Tabelle; qm schreibt den KV-Schlüssel.
- **QM ohne personenbezogene Ganz-Zeilen-Rechte** (`personal.*`, `lohn.*`, Gesundheit). Die Zeilen Lohn, Lohnkosten
  und Büro-Stunden zeigen für qm jetzt `–`.
- **A12 (neu, mittel, Fachentscheid):** qm behält die Menüs `lohn`, `lohnmonat`, `loehne`, `lohnauto` und
  `statkosten` (`ansicht.*`), bekommt aber keine Daten.
  - `lohn.select` fehlt; die KV-Schlüssel `state:lohnfreigabe`, `nachweis`, `lohnkonfig`, `buero` und
    `state:lohnkosten` werden verweigert.
  - Auch das *Aggregat* `state:lohnkosten` ist betroffen, obwohl statistiker es liest (es ist nicht personenbezogen).
  - *Vorschlag:* entweder die Menüs für qm entfernen (`ansicht.lohn*`, `ansicht.statkosten`) oder eine maskierte
    Lesung (Projektion ohne € je Person), wie bei der Personalakte. Für `state:lohnkosten` reicht das Leserecht,
    mit dem statistiker es liest.
- **Ergebnis Bank:** 24 grün, 4 `it.fails` (A4, A8, A10, A12).

**A12, Koordinator-Entscheid (27.10.2026):** QM behält die Lohn-Menüs. Die Seiten mit Daten je Person zeigen einen
klaren Hinweis statt Daten (gewollt, keine maskierte Lohn-Projektion in 3.2). Das Aggregat `state:lohnkosten` liest
qm wie der Statistiker.
- Die Bank prüft in A12 nur noch das Aggregat (`it.fails` bis zur Umsetzung durch die Rechte-Einheit).
- Beim Umdrehen auf `it` ändert sich zusätzlich:
  - ③ ohne `qm:statkosten state:lohnkosten` (aus `A12_KV` streichen);
  - ② Lohnkosten qm `––M` ⇒ `L–M`.

**DROITS-FUITES (06.11.2026).** B1 (20261106120000) : le Mitarbeiter lit `state:ist`, `conf`, `conf2`, `verf`, `wa`,
`qualis` et `durchfuehrung` par sa part (« e »), plus la ligne entière. B2 (20261106120500, décision de Wilfrid) :
`state:verwaltung` entière seulement avec `dokumente.medizinisch.select` (administrator, geschaeftsfuehrung,
verwaltung) ; les autres profils Dispo lisent la part « dispo », sans aucune pièce médicale, et la
planifiabilité médicale se demande au serveur (`planbar_medizinisch`).
