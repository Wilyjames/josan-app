# EXT – Domänen E/F: Bestand der `app_state`-Schlüssel, Plan E und Plan F

Stand 29.10.2026, Zweig `ext/domaenen-ef` (Basis `de20c45fb` = Prod 3.5.5), Agent K3-DOMAENEN (Konto 3).
Auftrag: #20 6491415913. Kanal: #36. Muster: `docs/W4-LESE-UMSTELLUNG.md` §5 (Formtabelle `kv4` + Hülle `kvs_<d>_voll`),
`docs/EXT-28-STORAGE.md` (Retest auf Staging, Erlaubnisliste, Rückweg).
Staging und Prod sind **nicht angefasst**. Grundlage sind nur Code, Migrationen und PGlite.

## 0. Methode

| Spalte | Quelle |
|---|---|
| Schlüssel | Vereinigung von `src/lib/echtzeitKarte.js` (generiert), den Literalen `state:/app:/plan:/chat:` in `src/` (ohne Tests, ohne Kommentarschlüssel), `kv_spiegel_quellen`, `kv_lese_quellen`, `app_state_schreibmatrix` |
| Weg | `kv_lese_quellen` + `src/data/kvLeseQuellen.js` (Tür `kvs:<d>`), eigene Zweige (`read_from.planung/lohn/verwaltung/notifications`, Storage S1/S2), Verlauf = Z |
| Lesen | `app_state_lesbar(key)` je Rolle, PGlite mit **allen** Migrationen + `seed.sql`, 16 echte Konten (15 Dispo-`drole` + Mitarbeiter) |
| Schreiben frei | **echte Schreibprobe** je Rolle (`insert … on conflict do update`, ganze Ersetzung, in einer Transaktion, danach `rollback`): RLS, Matrix, MA-Garde `trg_15` und Listen-Wachen urteilen |
| Schreiben teilweise | `app_state_schreibbar` = ja, aber die ganze Ersetzung wird abgewiesen: Feld-/Teilrechte (z. B. Stammdaten-Felder, Dokument-Wache) oder MA mit Regel in `app_state_ma_schreibregel` (nur eigene Teile) |
| Größe · Version | nur vorhandene **Prod-Messungen** (nur lesend): `docs/deploy-2026-10-26/supabase/KV-PLAN.md` (26.10, Versionen = Zuwachs 22.→26.10), #36 6478931754 (28.10, Dateien), #36 6491124274 (29.10, dokumente). Sonst **offen** → `scripts/domaenen/bestand.mjs` (unten) |

**Grenze:** Das Rechte-Urteil ist der Seed-Stand. Prod weicht davon ab, wo der Inhaber in der App geändert hat
(`role_permissions`, Stand 29.10: QM −14 Ansichten; Stammdaten-Überschreibung `schreibrechte`). Für E/F wird **kein Recht geändert**,
die Tür urteilt je Schlüssel mit `app_state_lesbar` und folgt damit automatisch dem Prod-Stand.

**Messung Größe/Version für alle Schlüssel (Deploy-Agent, nur lesend):**

```
# im Repo-Stamm auf ext/domaenen-ef; SUPABASE_ACCESS_TOKEN aus der Deploy-Umgebung, wird nie ausgegeben
node scripts/domaenen/bestand.mjs --ref uvtruhrykxkvjutbzkup          # Prod, Tabelle
node scripts/domaenen/bestand.mjs --ref uvtruhrykxkvjutbzkup --json   # dito als JSON (nicht committen)
```
Jede Abfrage `begin transaction read only … rollback`, `read_only: true`. Ausgabe nur Namen bzw. Familien (`plan:praesenz:*`, `file:*`),
Zähler, Bytes, `max(version)`, `Σ version`, Tag der letzten Schreibung, Spiegel an/aus, Lese-Modus je `kvs:<d>`. Kein Wert, keine Kennung
aus einem Schlüsselnamen. Bank `ext-domaenen/bestand-pglite` (rot → grün: der erste Lauf fand `state:eventlog_tag_<Datum>` als
Klarnamen; behoben, Datum und IDs erscheinen nicht mehr).

## 1. Bestand

### 1.0 Korrektur 29.10 (#36 6493041660)

Der Schalterstand `read_from` steht in `app_config`, nicht im Repo. §1 und §3 hatten ihn aus `docs/W4-LESE-UMSTELLUNG.md` §2 (Stand vor dem 27.10.) abgeleitet
und **nicht gemessen**. Gemessen hat der Deploy-Agent (`lese-schalter status`, 29.10. ~09:50Z, #36 6493118864): 47 von 49 Domänen stehen in beiden
Welten auf `tables`, darunter alle 33 von F0 außer `tankbelegzuordnung`, sowie `dossiers` und `praesenz` aus Plan E.

Der Weg der **79 Schlüssel ohne Tabellenweg** (§1.2) wurde neu geprüft, nur lesend: `src/data/kvLeseQuellen.js`, Zeilen von `kv_lese_quellen` und
`kv_spiegel_quellen` in allen Migrationen, `src/__tests__/w4/lese-faelle.json`, Funktionen `kvs_<d>`. Geprüft wurden der Stand `de20c45fb` (= Prod 3.5.5) und **jeder
Remote-Zweig mit Commit seit dem 27.10.** (222 Zweige). Ergebnis: **keiner der 79 hat einen Weg**, weder Spiegel noch Tür noch Schalter. Die Zahl 79 bleibt.
Einzige Bewegung bei den drei Sonderfällen: `state:monatsabschluss` bekommt seine Lesequelle auf `ext/f1-monatsabschluss` (`ed0e31d56`, K3-KOLLISION-SPUR) → F1 ist dort gebaut.

### 1.1 Überblick (143 Schlüssel bzw. Familien)

| Weg | Zahl | Bemerkung |
|---|---|---|
| Tür `kvs:<d>` vorhanden (Spiegel + Lesequelle) | 48 | **Korrigiert 29.10 (#36 6493118864):** in Prod und Staging stehen 47 der 49 Domänen von `lese-schalter status` auf `tables`, seit den Umstellungen vom 27.10. Auf `kv`: nur `dokumente` (beide, D2) und `tankbelegzuordnung` (Prod `kv`, Staging `tables`). Die frühere Angabe „13 auf tables, 35 nur `kv`“ war falsch, siehe §1.0 |
| eigener Zweig | 6 | `plan:week:*` (planung), `app:stammdaten` (verwaltung), `state:lohnsaetze` (lohn), `state:notifv2` (notifications), `file:*` (S1), `foto:*` (S2) |
| Z – Verlauf (`state:eventlog*`) | 7 | **nicht anfassen**, kommt zuletzt |
| gesperrt (Spiegel trägt den Wert nicht) | 2 | `state:dokumente` → D2 (K3-D2), `state:verwaltung` (Teilspiegel, Inhaber-Entscheid `trg_60_planbar`) |
| nur Spiegel, keine Lesequelle | 1 | `state:monatsabschluss` (`kvs_monatsabschluss`, R3.5); Lesequelle gebaut auf `ext/f1-monatsabschluss` (`ed0e31d56`), noch nicht im Train |
| **ohne Tabellenweg** | 79 | §1.2 |

### 1.2 Schlüssel ohne Tabellenweg (und die zwei gesperrten, der eine ohne Lesequelle)

`L` = lesen, `S frei` = ganze Ersetzung angenommen, `S teilweise` = nur Teile/Felder (siehe §0). „alle außer …“ bei ≥ 11 Rollen.

| Schlüssel | Größe · Version (Prod) | L | S frei | S teilweise |
|---|---|---|---|---|
| `app:aufgabenfilter` | offen | alle 16 | alle außer mitarbeiter | – |
| `app:berichtleser` | offen | alle 16 | alle außer mitarbeiter | – |
| `app:demoglobal` | offen | alle 16 | alle außer mitarbeiter | – |
| `app:ui` | offen | alle 16 | master | – |
| `backup:*` | 5,3 MB (26.10) | master, chefin | master, chefin | – |
| `backup:excel-import:latest` | offen | master, chefin, teamleiter, einsatzleiter, kraftstoff, fuhrpark, material, lnb | master, chefin, teamleiter, einsatzleiter, kraftstoff, fuhrpark, material, lnb | – |
| `chat:bilanz` | offen | alle 16 | alle außer mitarbeiter | – |
| `chat:schreiben` | offen | alle 16 | alle außer mitarbeiter | – |
| `demo:*` | offen | alle 16 | alle außer mitarbeiter | – |
| `demo:push` | offen | alle 16 | alle außer mitarbeiter | – |
| `ln:*` | offen | alle 16 | alle außer mitarbeiter | – |
| `ln:sakra:*` | offen | alle 16 | alle außer mitarbeiter | – |
| `plan:index` | offen | alle 16 | alle außer mitarbeiter | – |
| `state:abschluss` | offen | alle 16 | alle außer mitarbeiter | – |
| `state:admin_reset_audit` | offen | alle 16 | alle außer mitarbeiter | – |
| `state:anschlaege` | offen | alle 16 | master, chefin, teamleiter, einsatzleiter, unterkunft, projektmanager, verwaltung, material | – |
| `state:anschlag_lesungen` | offen | alle 16 | alle außer mitarbeiter | mitarbeiter |
| `state:anwesen` | offen | alle 16 | alle außer mitarbeiter | mitarbeiter |
| `state:auditmappen` | offen | alle 16 | master, chefin, qm | – |
| `state:aufgabenerinnerung` | offen | alle 16 | alle außer mitarbeiter | – |
| `state:aufgabenerinnerung-zurueck` | offen | alle 16 | alle außer mitarbeiter | – |
| `state:azkkorrektur` | offen | master, chefin, einsatzleiter, lohn | master, chefin, lohn | – |
| `state:baustelle_delete_audit` | offen | alle 16 | master, chefin, einsatzleiter | – |
| `state:baustellenfotos` | offen | alle 16 | master, chefin, teamleiter, einsatzleiter, lohn, kraftstoff, fuhrpark, verwaltung, lnb | – |
| `state:baustellenfotos_papierkorb` | offen | alle 16 | master, chefin, teamleiter, einsatzleiter, lohn, kraftstoff, fuhrpark, verwaltung, lnb | – |
| `state:brett` | offen | alle 16 | alle außer mitarbeiter | – |
| `state:brettack` | offen | alle 16 | alle außer mitarbeiter | – |
| `state:buero` | offen | master, chefin, einsatzleiter, lohn | master, chefin, lohn | – |
| `state:bueroabschluss` | offen | master, chefin, einsatzleiter, lohn | master, chefin, lohn | – |
| `state:buerokonfig` | offen | master, chefin, einsatzleiter, lohn | master, chefin, lohn | – |
| `state:chatindex` | v8 (26.10) | alle 16 | alle außer mitarbeiter | mitarbeiter |
| `state:dateien_archiv` | offen | alle 16 | master, chefin, teamleiter, einsatzleiter, lohn, kraftstoff, fuhrpark, verwaltung, lnb | – |
| `state:dateien_status` | offen | alle 16 | alle außer fahrgemeinschaft, statistiker, qm, mitarbeiter | – |
| `state:datencenter` | offen | alle 16 | master, chefin, teamleiter, einsatzleiter, lohn, kraftstoff, fuhrpark, verwaltung, lnb | – |
| `state:distanzmatrix` | offen | alle 16 | master, chefin, einsatzleiter | – |
| `state:dokumentation_regeln` | offen | alle 16 | alle außer mitarbeiter | – |
| `state:dokumente` (gesperrt kvs:dokumente) | 3,7 MB · v5207 (29.10) | alle 16 | master, chefin | teamleiter, einsatzleiter, unterkunft, fahrgemeinschaft, statistiker, projektmanager, lohn, kraftstoff, fuhrpark, verwaltung, material, lnb, qm, mitarbeiter |
| `state:dokumentkatalog` | offen | alle 16 | master, chefin, teamleiter, einsatzleiter, lohn, kraftstoff, fuhrpark, verwaltung, lnb | – |
| `state:durchfuehrung` | offen | alle 16 | alle außer mitarbeiter | mitarbeiter |
| `state:fahrgemeinschaft` | offen | alle 16 | master, chefin, einsatzleiter, fahrgemeinschaft, fuhrpark, verwaltung | – |
| `state:fahrgemeinschaft_papierkorb` | offen | alle 16 | master, chefin, einsatzleiter, fahrgemeinschaft, fuhrpark | – |
| `state:fahrgemeinschaft_probleme` | offen | alle 16 | master, chefin, einsatzleiter, fahrgemeinschaft, fuhrpark | mitarbeiter |
| `state:fahrgemeinschaft_regeln` | offen | alle 16 | master, chefin, einsatzleiter, fahrgemeinschaft, fuhrpark | – |
| `state:fahrgemeinschaft_vorschlaege` | offen | alle 16 | master, chefin, einsatzleiter, fahrgemeinschaft, fuhrpark | – |
| `state:fahrgemeinschaften` | offen | alle 16 | alle außer mitarbeiter | mitarbeiter |
| `state:fileindex` | v25 (26.10) | alle 16 | alle außer mitarbeiter | mitarbeiter |
| `state:finanzen` | offen | alle außer mitarbeiter | master, chefin, einsatzleiter | – |
| `state:ketten` | offen | alle 16 | master, chefin, teamleiter, einsatzleiter | – |
| `state:kundenkataloge` | offen | alle außer mitarbeiter | master, chefin, statistiker, projektmanager | – |
| `state:lehren` | offen | alle 16 | master, chefin, teamleiter | – |
| `state:ln_postfach` | offen | alle 16 | master, chefin, teamleiter, einsatzleiter, lohn, kraftstoff, fuhrpark, verwaltung, lnb | – |
| `state:lnklaerung` | offen | alle 16 | master, chefin, lnb | teamleiter, einsatzleiter, lohn |
| `state:lohn` | offen | master, chefin, einsatzleiter, lohn | master, chefin, lohn | – |
| `state:lohnexporte` | offen | master, chefin, einsatzleiter, lohn | master, chefin, lohn | – |
| `state:lohnfreigabe` | offen | master, chefin, einsatzleiter, lohn | master, chefin, lohn | – |
| `state:lohnkonditionen` | offen | master, chefin, lohn | master, chefin, lohn | – |
| `state:lohnsonderfall` | offen | master, chefin, einsatzleiter, lohn | master, chefin, lohn | – |
| `state:monatsabschluss` (nur Spiegel monatsabschluss) | offen | master, chefin, lohn | master, chefin, lohn | – |
| `state:nachfassen` | offen | alle 16 | master, chefin, qm | – |
| `state:nachtraege` | offen | alle 16 | master, chefin, statistiker, projektmanager | – |
| `state:nachweis` | offen | master, chefin, einsatzleiter, lohn | master, chefin, lohn | – |
| `state:nichtkonformitaeten` | offen | alle 16 | master, chefin | teamleiter, einsatzleiter, unterkunft, fahrgemeinschaft, statistiker, projektmanager, lohn, kraftstoff, fuhrpark, verwaltung, material, lnb, qm, mitarbeiter |
| `state:planungsfaelle` | offen | alle 16 | master, chefin, einsatzleiter | – |
| `state:projekte` | offen | alle außer mitarbeiter | master, chefin, statistiker, projektmanager | – |
| `state:qm_freigaben` | offen | alle 16 | master, chefin, teamleiter, qm | – |
| `state:sakrakanal` | offen | alle 16 | master, chefin, teamleiter, einsatzleiter, lnb | – |
| `state:showroom` | offen | alle 16 | alle außer mitarbeiter | – |
| `state:smart-bilanz` | offen | alle 16 | alle außer mitarbeiter | – |
| `state:statistik` | offen | alle 16 | master, chefin, statistiker | teamleiter, einsatzleiter, unterkunft, fahrgemeinschaft, projektmanager, lohn, kraftstoff, fuhrpark, verwaltung, material, lnb, qm |
| `state:statistik_befunde` | offen | alle 16 | master, chefin, statistiker | – |
| `state:statistik_entscheidungen` | offen | alle 16 | master, chefin, teamleiter, statistiker | – |
| `state:statistik_wirtschaftregeln` | offen | alle 16 | master, chefin, statistiker | – |
| `state:steuerfaelle` | offen | alle 16 | master, chefin, einsatzleiter | – |
| `state:unterkunft` | offen | alle 16 | master, chefin, einsatzleiter, unterkunft, verwaltung | – |
| `state:unterkunft:elmarke` | offen | alle 16 | alle außer mitarbeiter | – |
| `state:unterkunft_entscheidung_regeln` | offen | alle 16 | master, chefin, einsatzleiter, unterkunft, verwaltung | – |
| `state:unterkunft_regeln` | offen | alle 16 | master, chefin, einsatzleiter, unterkunft, verwaltung | – |
| `state:unterkunft_vertraege` | offen | alle 16 | master, chefin, einsatzleiter, unterkunft, verwaltung | – |
| `state:unterkunft_zahlungen` | offen | alle außer mitarbeiter | master, chefin, einsatzleiter, unterkunft, verwaltung | – |
| `state:unterkunft_zuordnungen` | offen | alle 16 | master, chefin, einsatzleiter, unterkunft, verwaltung | – |
| `state:verwaltung` (gesperrt kvs:verwaltung) | 188 KB · v1055 (26.10) | master, chefin, teamleiter, einsatzleiter, lohn, verwaltung, qm | master, chefin, teamleiter, einsatzleiter, lohn, verwaltung | – |
| `state:woerterbuch` | offen | alle 16 | master | – |

### 1.3 Schlüssel mit Tabellenweg (zur Vollständigkeit)

| Schlüssel | Weg | Größe · Version (Prod) | S frei |
|---|---|---|---|
| `app:stammdaten` | eigener Zweig: verwaltung (read_from.verwaltung, Prod tables) | 87 Fiches · v3144 (26.10) | master, chefin |
| `chat:konv:*` | Tür kvs:chat (kv4) | offen | alle außer mitarbeiter |
| `file:*` | eigener Zweig: Storage S1 (dateien_file) | 27 · 13,7 MB (28.10) | alle 16 |
| `foto:*` | eigener Zweig: Storage S2 (dateien_foto) | 10 · 0,25 MB (28.10) | alle außer mitarbeiter |
| `geo:*` | Tür kvs:geo (eigen) | offen | alle außer mitarbeiter |
| `geoadr:*` | Tür kvs:geoadr (eigen) | offen | alle außer mitarbeiter |
| `plan:praesenz:*` | Tür kvs:praesenz (eigen) | 11 Schlüssel · v9448 (26.10) | alle außer mitarbeiter |
| `plan:week:*` | eigener Zweig: planung (read_from.planung, Prod tables) | 19 Schlüssel · v2791 (26.10) | alle außer mitarbeiter |
| `route:*` | Tür kvs:route (eigen) | offen | alle außer mitarbeiter |
| `state:akten` | Tür kvs:akten (eigen) | offen | master, chefin, statistiker, projektmanager |
| `state:antraege` | Tür kvs:antraege (kv4) | offen | master, chefin |
| `state:bareme` | Tür kvs:bareme (eigen) | offen | master, chefin, einsatzleiter |
| `state:conf` | Tür kvs:bestaetigungen_v1 (kv4) | offen | alle außer mitarbeiter |
| `state:conf2` | Tür kvs:bestaetigungen (kv4) | 110 KB · v375 (26.10) | alle außer mitarbeiter |
| `state:dispomsgs` | Tür kvs:dispomsgs (kv4) | offen | alle außer mitarbeiter |
| `state:dispoprofiles` | Tür kvs:dispoprofile (eigen) | 2,4 KB · v7198 (26.10) | master, chefin |
| `state:dokumentationen` | Tür kvs:dokumentationen (eigen) | offen | master, chefin |
| `state:dokumentregister` | Tür kvs:dokumentregister (eigen) | offen | master, chefin, teamleiter, einsatzleiter, lohn, kraftstoff, fuhrpark, verwaltung, lnb |
| `state:dokumentregister_zeiger` | Tür kvs:dokumentregister_zeiger (eigen) | offen | master, chefin, teamleiter, einsatzleiter, lohn, kraftstoff, fuhrpark, verwaltung, lnb |
| `state:dossiers` | Tür kvs:dossiers (eigen) | 14 KB · v3759 (26.10) | alle außer qm, mitarbeiter |
| `state:elkontrolle` | Tür kvs:elkontrolle (eigen) | offen | master, chefin, teamleiter, einsatzleiter, lohn |
| `state:erinner` | Tür kvs:erinner (eigen) | offen | master, chefin, einsatzleiter |
| `state:eventlog` | Z (Verlauf, event_log) – nicht anfassen | 202 KB · v66951 (26.10) | alle außer mitarbeiter |
| `state:eventlog_archiv` | Z (Verlauf, event_log) – nicht anfassen | offen | alle außer mitarbeiter |
| `state:eventlog_archiv_stand` | Z (Verlauf, event_log) – nicht anfassen | offen | alle 16 |
| `state:eventlog_archiv_tag_*` | Z (Verlauf, event_log) – nicht anfassen | offen | alle außer mitarbeiter |
| `state:eventlog_neu` | Z (Verlauf, event_log) – nicht anfassen | offen | alle außer mitarbeiter |
| `state:eventlog_stand` | Z (Verlauf, event_log) – nicht anfassen | v55898 (26.10) | alle 16 |
| `state:eventlog_tag_*` | Z (Verlauf, event_log) – nicht anfassen | offen | alle außer mitarbeiter |
| `state:fuelreq` | Tür kvs:fuelreq (kv4) | v17 (26.10) | master, chefin, kraftstoff |
| `state:fuelwk` | Tür kvs:fuelwk (eigen) | offen | alle außer mitarbeiter |
| `state:fuhrpark` | Tür kvs:fuhrpark (eigen) | v551 (26.10) | master, chefin, einsatzleiter, fuhrpark, verwaltung |
| `state:hinweise` | Tür kvs:hinweise (kv4) | offen | alle außer mitarbeiter |
| `state:ist` | Tür kvs:ist (eigen) | offen | alle außer mitarbeiter |
| `state:kaskade_journal` | Tür kvs:kaskaden (kv4) | 15 KB · v1918 (26.10) | alle außer mitarbeiter |
| `state:koordination` | Tür kvs:koordination (kv4) | offen | alle außer mitarbeiter |
| `state:ln` | Tür kvs:ln (kv4) | offen | master, chefin, lnb |
| `state:lnanfragen` | Tür kvs:lnanfragen (kv4) | offen | master, chefin, teamleiter, lnb |
| `state:lohnabschluss` | Tür kvs:lohnabschluss (eigen) | offen | master, chefin, lohn |
| `state:lohnklaerung` | Tür kvs:lohnklaerung (eigen) | offen | master, chefin, lohn |
| `state:lohnkonfig` | Tür kvs:lohnkonfig (eigen) | offen | master, chefin, lohn |
| `state:lohnkosten` | Tür kvs:lohnkosten (kv4) | offen | master, chefin, lohn |
| `state:lohnsaetze` | eigener Zweig: lohn (read_from.lohn, Prod tables + lohnAbgleichen) | 1549 Sätze · v2676 (26.10) | master, chefin, lohn |
| `state:material` | Tür kvs:material (kv4) | v401 (26.10) | master, chefin, einsatzleiter, verwaltung, material |
| `state:msgs` | Tür kvs:msgs (kv4) | 276 KB · v97 (26.10) | alle außer mitarbeiter |
| `state:notation` | Tür kvs:notation (kv4) | offen | master, chefin, teamleiter, einsatzleiter, lohn |
| `state:notifstatus` | Tür kvs:notifstatus (eigen) | offen | alle außer mitarbeiter |
| `state:notifv2` | eigener Zweig: notifications (Prod tables) | 272 KB · v5638 (26.10) | alle außer mitarbeiter |
| `state:personalakte` | Tür kvs:personalakte (eigen) | v777 (26.10) | master, chefin, verwaltung |
| `state:psaq` | Tür kvs:psaq (eigen) | offen | alle außer mitarbeiter |
| `state:qualis` | Tür kvs:qualis (kv4) | offen | master, chefin |
| `state:rechnreg` | Tür kvs:rechnreg (kv4) | offen | alle außer mitarbeiter |
| `state:rechnungzuordnung` | Tür kvs:rechnungzuordnung (kv4) | offen | master, chefin, lnb |
| `state:sentinelle` | Tür kvs:sentinelle (kv4) | 38 KB · v861 (26.10) | alle außer mitarbeiter |
| `state:sonstige_antraege` | Tür kvs:sonstige_antraege (kv4) | offen | master, chefin, lohn |
| `state:tankbelegzuordnung` | Tür kvs:tankbelegzuordnung (kv4) | offen | master, chefin, teamleiter, einsatzleiter, lohn, kraftstoff, fuhrpark, verwaltung, lnb |
| `state:unterkunft_entscheidungen` | Tür kvs:unterkunft_entscheidungen (eigen) | 66 KB · v324 (26.10) | master, chefin, einsatzleiter, unterkunft, verwaltung |
| `state:verf` | Tür kvs:verf (eigen) | offen | alle außer mitarbeiter |
| `state:wa` | Tür kvs:wa (eigen) | offen | alle außer mitarbeiter |
| `state:warueck` | Tür kvs:warueck (kv4) | offen | master, chefin, einsatzleiter |
| `state:zeitbefunde` | Tür kvs:zeitbefunde (eigen) | 76 KB · v443 (26.10) | master, chefin, lohn |

## 2. Plan E – dossiers, plan:praesenz:<Woche>, lohnsaetze

Muster für alle drei: Spiegel `kvs_*` (KV bleibt Schreibweg und Quelle) → Lesequelle in `kv_lese_quellen` und
`kvLeseQuellen.js` → Schalter `read_from["kvs:<d>"]`, **Standard fehlt = `kv`** (3.5.5) → `dual` (KV gilt, der Server misst) →
`tables`. Rückweg jederzeit `kv`. Schalten nur der Deploy-Agent mit `scripts/w4/lese-schalter.mjs`, je Schritt Inhaber-OK.

| | dossiers | praesenz | lohnsaetze |
|---|---|---|---|
| KV | `state:dossiers` (Liste, `id`) | `plan:praesenz:<Woche>` (Präfix, Objekt je Sitzung) | `state:lohnsaetze` (`loehne`, `funktionsZusaetze`, `zuschlaege`, `vma`) |
| Prod (26.10) | 14 KB · 3 Dossiers · v3759 in 4 Tagen | 11 Schlüssel · v9448 | 1549 Sätze · v2676; Blob ≈ 14 KB (`lib/lohnsaetze.js`) |
| Kollisionen 7 Tage (#36 6491124274) | 6 Nachsende-Abbrüche | 14 | 37 |
| Lesen / Schreiben frei | alle 16 / alle außer qm, MA | alle 16 / alle außer MA | master, chefin, lohn / dieselben |
| Spiegel | `kvs_dossiers` → `dossiers` (26.10, `230500`) | `kvs_praesenz` → `plan_praesenz` (`230200`) | `kvs_lohnsaetze` → `lohn_stundensaetze` (Zahlen, **nicht umkehrbar**) |
| Lesequelle vorher | `eigen` (`060000`), offen; **Prod und Staging schon `tables`** (27.10) | `eigen`, offen; **Prod und Staging schon `tables`** (27.10) | **gesperrt** |
| Was fehlte | nur der Schaltweg: Bank mit echten Formen × 16 Rollen × 3 Modi, Retest-Skript. Korrektur 29.10: geschaltet war schon; Bank und Retest dienen als Nachprüfung des Ist-Stands | dito | Formtabelle + Hülle + Lesequelle (neu), dann dito |
| E baut | Bank, Retest | Bank, Retest | Migration `20261031070000`, Client-Register, Bank, Retest |

**Reihenfolge des Schaltens:** dossiers → praesenz → lohnsaetze (Lohn zuletzt, wie beim Paket der 13).

**Ehrlich zum Gewinn:** Die Lese-Umstellung entlastet das **Lesen** (in `tables` wird der Blob nicht mehr gelesen).
Die **Kollisionen** (Nachsende-Abbrüche) entstehen beim **Schreiben**: Jede Geste ersetzt den ganzen Blob mit CAS auf die
Version (`dossierRepository.js` schreibt alle Dossiers neu). Daran ändert E nichts. Dafür braucht es einen zweiten Schritt
„Schreiben je Eintrag“, also eine RPC je Entität, wie `dokument_setzen` (R3.3) bzw. das schon vorhandene `lohnsatz_schreiben`.
Dieser Schritt entfernt KV-Schreibungen und braucht deshalb ein **eigenes Inhaber-OK**. Er wird hier nur benannt, nicht gebaut.

## 3. Plan F – der Rest (gleiches Muster)

| Welle | Domänen / Schlüssel | Was zu bauen ist |
|---|---|---|
| **F0** nur schalten (Spiegel + Tür da). **Korrektur 29.10:** 32 der 33 stehen seit 27.10. in Prod und Staging auf `tables`; offen ist nur `tankbelegzuordnung` (Staging `tables` seit 29.10., Prod wartet auf Inhaber-OK) | 33 (Stand der Liste): geo, geoadr, route, bareme, dokumentregister, dokumentregister_zeiger, qualis, dispoprofile, akten, dokumentationen, hinweise, koordination, rechnreg, rechnungzuordnung, chat, msgs, dispomsgs, notifstatus, wa, psaq, lnanfragen, ln, antraege, sonstige_antraege, elkontrolle, warueck, verf, ist, fuelwk, tankbelegzuordnung, erinner, personalakte, unterkunft_entscheidungen | kein Code. Je Domäne: `kv-spiegel.mjs paritaet` → `lese-schalter form/quittieren/dual` → `retest-e.mjs --dom <d> --modus dual` → `tables` → Retest. Reihenfolge W4 §2 (A → B → C) |
| **F1** Spiegel ohne Lesequelle — **gebaut** auf `ext/f1-monatsabschluss` (`ed0e31d56`, K3-KOLLISION-SPUR) | `state:monatsabschluss` (`kvs_monatsabschluss` → `monatsabschluesse.daten`, R3.5) | Lesequelle `eigen` (Zweig in `kvl_zeilen`, Kanal baustelle) oder `kv4`-Formtabelle; Bank, Retest |
| **F2** ohne Spiegel, mit Entitäten (Prüfung 29.10: keiner der Schlüssel hat einen Weg, auf keinem Zweig seit 27.10.; in Arbeit: Unterkunft + Fahrgemeinschaft `ext/f2-unterkunft`, Statistik + QM `ext/f2-statistik`, Planung + Kanäle `ext/f2-planung`, Dateien-Register und Legacy bei Konto 4) (Listen/Objekte) – je Fachbereich eine Formtabelle `<bereich>_kv_eintraege` (quelle, teil, eintrag_id) wie `material_kv_eintraege` | Unterkunft (7): `unterkunft`, `_regeln`, `_entscheidung_regeln`, `_vertraege`, `_zahlungen`, `_zuordnungen`, `unterkunft:elmarke` · Fahrgemeinschaft (6) · Statistik/Projekte (7): `statistik`, `_befunde`, `_entscheidungen`, `_wirtschaftregeln`, `projekte`, `nachtraege`, `kundenkataloge` · QM (4): `nichtkonformitaeten`, `qm_freigaben`, `auditmappen`, `nachfassen` · Planung/Koordination (8): `ketten`, `planungsfaelle`, `steuerfaelle`, `lehren`, `finanzen`, `distanzmatrix`, `aufgabenerinnerung`, `aufgabenerinnerung-zurueck` · Dateien-Register (9): `dateien_archiv`, `dateien_status`, `datencenter`, `dokumentkatalog`, `dokumentation_regeln`, `baustellenfotos`, `baustellenfotos_papierkorb`, `ln_postfach`, `fileindex` · Kanäle (6): `chatindex`, `sakrakanal`, `lnklaerung`, `ln:*`, `ln:sakra:*`, `smart-bilanz` · Legacy ohne Tor (`legacy/App.jsx`, BUGS-947 L15) (6): `anwesen`, `brett`, `brettack`, `durchfuehrung`, `anschlaege`, `anschlag_lesungen` · **Lohn/Büro zuletzt** (10): `lohn`, `lohnexporte`, `lohnfreigabe`, `lohnkonditionen`, `lohnsonderfall`, `nachweis`, `azkkorrektur`, `buero`, `bueroabschluss`, `buerokonfig` | je Fachbereich: Spezifikation aus dem Code (Form der Werte), Migration (Tabelle + `kvs_<d>` mit `kv4_spiegeln` + Spiegel-Register + Lesequelle `kv4`), Client-Register, Eintrag in `lese-faelle.json` (dann deckt `w4-lese-tabellen-pglite` die 16 Rollen mit ab), Retest `--dom`. Reihenfolge innerhalb F2 nach der Kollisions-Rangliste von K3-STORAGE (`ext/kollision-messung`) × Größe aus `bestand.mjs` |
| **F3** nicht migrieren (keine Entitäten: Einstellungen, Zähler, Index, Audit-Einzelwert, Demo, Sicherung) | `app:ui`, `app:aufgabenfilter`, `app:berichtleser`, `app:demoglobal`, `state:woerterbuch`, `plan:index`, `chat:bilanz`, `chat:schreiben`, `state:showroom`, `state:abschluss`, `state:admin_reset_audit`, `state:baustelle_delete_audit`, `demo:*`, `demo:push`, `backup:*`, `backup:excel-import:latest` (Aufbewahrung: Inhaber, KV-PLAN) | nichts; eine Tabelle brächte hier keinen Gewinn |
| gesperrt | `state:dokumente` → **D2 (K3-D2)**; `state:verwaltung` → Inhaber-Entscheid (`trg_60_planbar`, W4 §2) | nicht in E/F |
| Z | `state:eventlog*` (7 Familien) | **nicht anfassen**, kommt zuletzt |

Für jede F-Welle gilt dasselbe wie für E: Standard `kv`, Bank zuerst rot, dann grün, 16 Rollen, Retest auf Staging (Deploy-Agent),
eigenes Inhaber-OK je Schalter. Keine F-Migration berührt `role_permissions`.

## 4. Gebaut: Paket E (`ext/domaenen-ef`)

**Migration `20261031070000_ext_e_lohnsaetze_form.sql`** (nach allen Migrationen von 3.5.5 `…400100` und nach K3-STORAGE `…010000/010100`;
Bereich `0700xx` gehört K3-DOMAENEN):
- Tabelle `lohnsatz_kv_eintraege` (quelle, teil, eintrag_id, daten, kv_version), RLS: Lesen `app_state_lesbar(quelle)`, **keine Schreib-Policy**,
  Klasse `referenz` (wie `lohn_stundensaetze`), Realtime-Publikation.
- Hülle `kvs_lohnsaetze_voll`: zuerst `kvs_lohnsaetze` **unverändert** (gleiche Sätze, Garde PKV02), dann `kv4_spiegeln`; jeder Teil in eigenem
  Block, Fehler → `kv_spiegel_fehler`, der KV wird nie aufgehalten. Spiegel-Register zeigt auf die Hülle (gleiche Domäne, gleicher Schlüssel).
- Lesequelle `lohnsaetze` (`kv4`), Spezifikation: `loehne` objekt, `funktionsZusaetze`/`zuschlaege`/`vma` wert; der Rest (`_feld` …) in der Form.
- `kvs_lohnsaetze_form_fuellen()`: füllt **nur** die neue Tabelle aus dem aktuellen KV-Wert (idempotent, nur `service_role`). Läuft einmal in der
  Migration, wenn `kv_spiegel.lohnsaetze` an ist. Schreibt weder `app_state` noch `lohn_stundensaetze`/`lohn_funktionszusaetze`.
  (Das ist kein allgemeines kv4-Abgleichwerkzeug; das bleibt D bei K3-STORAGE.)
- Additiv: kein `drop`, kein `alter` an bestehenden Tabellen, keine Policy an bestehenden Tabellen, **`role_permissions` nicht berührt**.
  Rückweg im Kopf der Migration. Manifest: `ausstehend.20261031070000` (17 Einträge).

**Client:** `src/data/kvLeseQuellen.js` – `lohnsaetze` von gesperrt auf `kv4` (eine Zeile, Spezifikation = Server). `read_from.lohn` und
`lohnsaetze.js` unverändert. Ohne `read_from["kvs:lohnsaetze"]` ist der Leseweg jedes Schlüssels gleich 3.5.5 (Bank unten).

**Bänke** (`src/__tests__/ext-domaenen/`):

| Bank | Prüft | rot → grün |
|---|---|---|
| `e-domaenen-16-pglite` | ① je Domäne × Wert (anlegen, ändern/entfernen, leeren; Reihenfolge gegen die IDs, Umlaute, null, Nachkommastellen, Felder außerhalb der Spezifikation) × 16 Rollen: `tables` = KV (Wert und Version), verweigert = Part oder nichts; ② `dual`: Quelle kv, 0 Abweichungen; ③ Rückweg `kv`; ④ alter Spiegel schreibt die Sätze wie vorher, kv4-Parität 0; ⑤ `form_fuellen` nur die neue Tabelle, wiederholbar, nur service_role; ⑥ Register Client = Server, keine Schreib-Policy. 480 Fälle | ohne Migration EXIT=1 (5 rot, 2 grün: dossiers/praesenz waren schon gebaut) → EXIT=0, 7/7 |
| `e-standard-kv-355` | Standard kv = 3.5.5: `leseModusFuer`/`tabellenSchluessel` für jeden Schlüssel × 4 Schalterstände gleich `de20c45fb` (alte Module aus git); Mutationsprobe `kvs:lohnsaetze` = dual/tables öffnet nur diesen Schlüssel | EXIT=0, 3/3 |
| `retest-e-trocken-pglite` | Retest-Skript trocken: dual → tables → kv grün 16/16, Parität 0, **schreibt nichts**, keine Werte/Wochen im Log; Mutationsprobe (eine verfälschte Zeile) → genau master, chefin, lohn rot, Parität rot; Prod-Ref → EXIT 2 | EXIT=0, 3/3 |
| `bestand-pglite` | `bestand.mjs` nur lesend, Familien statt Kennungen | erster Lauf EXIT=1 (Datum im Eventlog-Namen), Fix → EXIT=0, 4/4 |

**Angepasste Zusicherung (bitte mitlesen):** `w4/w4-lese-tabellen-client` „die gesperrten Domänen öffnen sich nie“: `lohnsaetze` aus der Liste
genommen, datiert und begründet, nach dem Vorbild von tankbelegzuordnung (R3.4). `dokumente`, `stammdaten`, `verwaltung` bleiben gesperrt.

## 5. Weg auf Staging und Prod (Deploy-Agent, je Schritt Inhaber-OK; hier nichts geschaltet)

```
# 1 · Migration 20261031070000 einspielen (Staging); vorher/nachher nur lesend:
node scripts/w4/lese-schalter.mjs status --staging
node scripts/domaenen/bestand.mjs --ref sbiwnyrmfroabvnbjslj
# 2 · je Domäne d: nur noch lohnsaetze. dossiers und praesenz stehen schon auf tables (Korrektur 29.10, §1.0);
#     für sie nur der Retest als Nachprüfung: retest-e.mjs --dom <d> --modus tables
node scripts/w2-kv/kv-spiegel.mjs paritaet <d> --staging                         # Spiegel-Parität 0 (lesend)
node scripts/w4/lese-schalter.mjs form       --dom <d> --ref sbiwnyrmfroabvnbjslj --ja
node scripts/w4/lese-schalter.mjs quittieren --dom <d> --ref sbiwnyrmfroabvnbjslj --ja
node scripts/w4/lese-schalter.mjs schalten   --dom <d> --modus dual   --ref sbiwnyrmfroabvnbjslj --ja
node scripts/domaenen/retest-e.mjs --ref sbiwnyrmfroabvnbjslj --dom <d> --modus dual      # 16 Rollen, EXIT 0
node scripts/w4/lese-schalter.mjs schalten   --dom <d> --modus tables --ref sbiwnyrmfroabvnbjslj --ja
node scripts/domaenen/retest-e.mjs --ref sbiwnyrmfroabvnbjslj --dom <d> --modus tables    # EXIT 0
# Rückweg (jederzeit):
node scripts/w4/lese-schalter.mjs schalten   --dom <d> --modus kv     --ref sbiwnyrmfroabvnbjslj --ja
node scripts/domaenen/retest-e.mjs --ref sbiwnyrmfroabvnbjslj --dom <d> --modus kv        # EXIT 0, Client ohne Schalter-Tür
```
- `retest-e.mjs`: nur Staging (Erlaubnisliste), **schreibt nichts**. Konten aus `.env.staging.users`, anon-Schlüssel aus `SUPABASE_ANON_KEY`;
  mit `SUPABASE_ACCESS_TOKEN` zusätzlich die Parität (Lese- und Spiegel-Parität, `begin transaction read only … rollback`).
- lohnsaetze: Ist `kv_spiegel.lohnsaetze` beim Einspielen aus, füllt sich die Tabelle beim Einschalten (`kv_spiegel_angleichen`) bzw. mit
  `select public.kvs_lohnsaetze_form_fuellen()` (service_role, schreibt nur die neue Tabelle).
- Prod: dieselben Schritte mit `--ref uvtruhrykxkvjutbzkup`, aber **ohne** `retest-e.mjs` (Staging-only). Auf Prod reicht
  `lese-schalter status/paritaet` nur lesend plus der Smoke-Rundgang des Deploy-Agenten.

## 6. Grenzen

- Rechte-Spalten = Seed-Stand auf PGlite; Prod kann abweichen (Inhaber-Änderungen). Die Tür folgt Prod automatisch (`app_state_lesbar` je Schlüssel).
- Größe/Version für die meisten Schlüssel offen, bis `bestand.mjs` auf Prod gelaufen ist (nur lesend, Deploy-Agent).
- E entlastet das Lesen, nicht die Schreib-Kollisionen (§2).

## 7. Schreiben je Eintrag (Punkt 2, #20 6492572997) — Muster `docs/MUSTER-CAS-JE-EINTRAG.md` (K3-D2)

| Teil | E (dossiers, praesenz, lohnsaetze) |
|---|---|
| Schalter | `read_from["<d>:cas"] = "eintrag"`, je Domäne (`dossiers`, `praesenz`, `lohnsaetze`). Fehlt er oder steht er anders: der ganze Wert wie heute. Client: `backendFlag.casJeEintrag`; Server: `kv_eintrag_cas_modus` |
| Tür | `kv_eintraege_setzen(p_key, [{teil, id, alt, neu}], p_version)` (Migration `20261031070100`), INVOKER, RLS und Auslöser wie beim ganzen Wert. `neu` ist JSON-Text, damit der KV-Text der des Browsers bleibt. Antwort `cas: 'fiche'` wie `dokument_setzen` |
| Bedingungen bei bewegter Version | Schalter an; kein `demo:`; kein **neues** Dossier (Nummer/Idempotenz); jeder Eintrag noch = `alt`; Strukturfelder `nr`, `faktId`, `woche`, `vorgaenger` gleich (roh als jsonb, der Client normalisiert Dossiers nicht); **Gruppe** (Variante b, 6493839065): kein anderes Dossier derselben `faktId` existiert oder ändert sich im selben Aufruf, Löschen eingeschlossen — sonst `kollision` wie heute |
| Abweichung vom Muster | „unverändert“ am **Inhalt** (`alt`, bei `p_version` gelesen) statt an `kv_version` des Spiegels: hängt nicht am Spiegel, gilt auch für die Wert-Teile von lohnsaetze (`funktionsZusaetze`, `zuschlaege`, `vma`). Neue Objekt-Mitglieder (praesenz-Sitzung, lohnsaetze-Person) dürfen durch; dieselbe id gleichzeitig = Kollision über `alt = null` |
| Client | `src/lib/kvEintraege.js`: Änderungen aus Basis (zuletzt gelesener Wert dieser Version) und neuem Wert; nicht Ausdrückbares → null → ganzer Wert. `supabase.js` (am Dateiende): Basis merken, Tür nur bei Schalter + Basis = erwartete Version; `kollision` → der ganze Wert rejoue und nennt die Kollision wie heute; Tür fehlt → ganzer Wert. `storage.js`: dieselben zwei Zeilen wie K3-D2 (Neulesen nach `cas: "fiche"`), wortgleich |
| Bänke | `ext-domaenen/e-eintraege-setzen-pglite` (11, rot ohne Migration: 7/7; ④b Gruppe und ⑤ `vorgaenger` rot auf `a64a45ca7`), `ext-domaenen/e-eintraege-client-pglite` (6, rot ohne `supabase.js`-Teil: ②④, ohne `storage.js`-Zeilen: ②; R② Neulesen scheitert) |
| Grenze | Eine geteilte Lesung, die vor der Tür-Schreibung lief, kann den alten Wert liefern (wie `dokSetzen`): die Basis trägt dann die alte Version, die nächste Schreibung geht den ganzen Weg |

Schalten (Deploy-Agent, je Schritt Inhaber-OK, Staging zuerst): Migration `20261031070100` → `read_from["praesenz:cas"]="eintrag"` → Smoke zwei Planer
→ `lohnsaetze:cas` (Lohn zuletzt). Rückweg: Wert entfernen (Client nach ≤ 5 min, Server sofort).
