# 38 · Sicherheit und RLS gegen Rechte

- **Bereich:** Abgleich der Client-Rechte (`src/lib/roles.js`, `rechteKatalog.js`, `DISPO_ALLOW`, `DARF_RECHTE_AENDERN`) mit den Server-Rechten (RLS, `authorize()`, `role_permissions`, Lesematrix `docs/W4-RLS-LESEN.md`, Edge Functions, `security definer`).
- **Betroffene Rollen:** alle 16 Serverrollen (15 Dispo-Profile + Mitarbeiter), dazu `anon`.
- **Basis:** `ad11ace5f` (`ext/train-r363`), **nur lesend**. Kein Prod- oder Staging-Zugriff.
- **Methode:** Code-Lesung der 6 Edge Functions und der Rechte-Module. PGlite-Probe über **alle 381 Migrationen** mit Supabase-Standardrechten (Dekor `migrations-bootstrap`), unter dem Lock. Je Rolle: Lesen, Schreiben und Löschen von 58 KV-Schlüsseln, Anlegen von 7 neuen Schlüsseln, Katalog aller `security definer`-Funktionen mit ihren EXECUTE-Rechten, Policies auf `true`, Views, `anon`-Pfade. Dazu ein Missbrauchsversuch an der Glocke als MA.

## Urteil

**Mit Einschränkungen.** Jede Rolle kann ihre Tagesarbeit erledigen; kein Server-Recht fehlt dem Bildschirm. Umgekehrt **liefert und erlaubt der Server aber an vielen Stellen mehr, als der Client zeigt**:
- Ein Mitarbeiter kann fremde Glocken überschreiben.
- Ein Mitarbeiter liest Dispo-Interna und Personaldokumente im Klartext.
- Jedes Dispo-Profil kann `plan:week:*` und die Audit-Journale schreiben.
- 36 der 44 Sonderrechte prüft der Server nie.

Alle Punkte unten sind **Entscheidungen für den Inhaber**. Kein Vorschlag entzieht ein Recht.

## Befunde

Risiko = welche Daten · welche Rolle · ausnutzbar? „Gemessen“ heißt: PGlite lokal, alle Migrationen, kein Prod-Wert.

| Nr | Schwere | Datei:Zeile | Beleg (1 Satz) | Vorschlag (Entscheidung Inhaber) | Aufwand |
|---|---|---|---|---|---|
| 1 | hoch | `supabase/migrations/20261027030300_glocke_ohne_konto_an_dispo.sql:82,137`; `supabase/functions/notify/index.ts:164-196` | **Gemessen.** Ein MA ruft `glocke_senden` mit `an: "konto:<Fuhrpark>"` und der `quelle_id` einer bestehenden Warnung auf. Die Warnung „TÜV fällig“ (`kritisch`) wird dadurch zu „erledigt / nichts zu tun“ (`info`), `gelesen`/`bestätigt` werden zurückgesetzt und der MA steht als Absender. **Risiko:** Glocken aller Profile · jeder aktive MA · ausnutzbar mit der eigenen Sitzung über die Konsole, denn die `quelle_id` sind deterministisch (`fz-tuev:<fz>:<stufe>`, `ziel:<id>:<r>`). | Entscheiden: Darf ein Nicht-Dispo-Konto fremde Empfänger adressieren? Darf ein `on conflict` eine Zeile eines anderen Absenders überschreiben, etwa nur bei gleichem `absender_id`? Kein Recht wird entzogen, es kommt eine Prüfung dazu. | M, 3 h |
| 2 | hoch | `supabase/functions/admin-accounts/index.ts:234-328`; `supabase/migrations/20261027040100_app_state_eigen.sql:70` | `invite` prüft nicht, ob die Fiche (`mitarbeiter_id`) schon ein Konto hat. Die Eigen-Identität `app_state_eigene_ids()` nimmt `profiles.mitarbeiter_id` als Text; die UUID-Sperre aus `profil_mitarbeiter_ziel` greift dort nicht. Ein zweites Konto auf dieselbe Fiche liest deshalb deren Lohnabrechnungs-PDFs (`#lohndateien`, Eigen-Zweig in `app_state_datei_urteil`) sowie die eigenen €- und Anträge-Teile. **Risiko:** Lohn-PDFs einer Person · Verwaltung (`sonder.mitarbeiter_einladen`, ohne `lohn.betraege_lesen`) · ausnutzbar mit eigener E-Mail-Adresse, sichtbar in der Kontenliste. Hergeleitet aus dem Code, nicht live gemessen. | Entscheiden: Darf eine Fiche mehrere Konten tragen? Wenn nein, fehlen eine Serverprüfung „Fiche hat schon ein Konto“ und eine Eindeutigkeit auf `profiles.mitarbeiter_id`. | S, 2 h |
| 3 | hoch | `supabase/migrations/20261029180700_r35_ma_fahrgemeinschaft_nachzug.sql:157` (`app_state_lesbar … else true`) | **Gemessen.** Der MA liest diese Schlüssel ganz: `state:dispomsgs` (interne Dispo-Nachrichten), `state:notifv2` (Glocken aller Profile), `state:koordination`, `state:statistik`, `state:akten`, `state:nichtkonformitaeten`, `state:dokumente`, `state:qualis`, `state:conf2`, `state:ist`, `state:wa`, `state:erinner`, `state:unterkunft`, `state:admin_reset_audit`, `file:*` außer Lohn und Gesundheit (also auch `file:dokp-*`, nicht-medizinische Personalakte-Stücke), `foto:*`. Ein `select key … like 'file:dokp-%'` zählt sie auf. **Risiko:** Personendaten von Kollegen und Dispo-Interna · jeder MA · ausnutzbar per REST mit dem eigenen Token. Teilweise als „Phase 2“ in W4 §9 bekannt, an `ad11ace5f` noch offen. | Entscheiden: Reihenfolge der Phase 2. Zuerst `state:dispomsgs`, `state:notifv2` und `file:dokp-*`, die heute keine MA-Funktion braucht. | L, 16 h |
| 4 | hoch | `supabase/migrations/20260902190000_q23_lohn_lesen_einsatzleitung.sql:43` | **Bekannt (K3-PRÜFER-D), gemessen erweitert.** Mit `lohn.select` liest das Einsatzleiter-Profil ganz: `state:lohn`, `state:buero`, `state:nachweis`, **dazu** `state:lohnabschluss`, `state:bueroabschluss`, `state:lohnfreigabe`, `state:azkkorrektur`, `state:lohnkosten`, `state:lohnklaerung`. Die €-Maske (`sonder.verdienst_je_person`) wirkt nur im Client. **Risiko:** Lohn je Person · Einsatzleitung · ausnutzbar per REST. | Entscheiden: Soll die Einsatzleitung diese Schlüssel ganz lesen? Eine Alternative ist eine Projektion ohne € wie `040400`; sie entzieht kein Recht, sondern verengt nur die Form. | M, 6 h |
| 5 | hoch | `supabase/migrations/20261029140000_r33_lohnkosten_ablage_recht.sql:100` (`app_state_schreibbar … else app_state_lesbar`); Absicht dokumentiert in `20261027110000_w4_schreibmatrix_luecken.sql:24-28` | **Gemessen.** Ein Schlüssel ohne Zeile in der Schreibmatrix ist für jedes Profil schreibbar, das ihn lesen kann. Betroffen sind `plan:week:*`, `chat:konv:*`, `state:msgs`, `state:dispomsgs`, `state:notifv2`, `state:eventlog`, `state:koordination`, `state:conf2`, `state:ist`, `state:anwesen`, `state:wa`, `state:dossiers`, `file:*`, `foto:*` sowie **`state:admin_reset_audit` und `state:kaskade_journal`**. Jedes Dispo-Profil kann außerdem neue, beliebige Schlüssel anlegen. Damit schreiben QM, Statistiker, Lohn, Verwaltung, PM, Unterkunft und Fahrgemeinschaft den Wochenplan, obwohl sie `plan.write` **nicht** haben; laut Konzept schreibt QM nur drei Dinge. **Risiko:** Plan und Audit-Spur · 7 bis 15 Dispo-Rollen · ausnutzbar per REST. Für den Plan hängt die Wirkung davon ab, ob Prod über `read_from` den KV oder die Tabellen liest; das ist nicht gemessen. | Entscheiden: Bekommen `plan:week:*` (`plan.write`) und die beiden Journale (nur anhängen) eine Zeile in der Schreibmatrix? Oder bleibt der Standard „erlaubt“ für 3.x bewusst so? | M, 4 h |
| 6 | mittel | `src/modules/chat/logic.js:560,654` | **Gemessen.** `chat:konv:a_<abteilung>_*` (Abteilungs-Postfächer, etwa Lohn ↔ MA) ist für alle 15 Dispo-Profile les- und schreibbar. Der Client zeigt fremde Abteilungen nur mit `sonder.chat_alle_abteilungen` (master, chefin). **Risiko:** Nachrichten von MA an Lohn oder Verwaltung · jedes Dispo-Profil · ausnutzbar per REST. | Entscheiden: Soll der Server die Abteilungs-Postfächer nach `chatAbteilungenFuer` trennen? | M, 5 h |
| 7 | mittel | `supabase/migrations/20260912370000_k4d_der_werksreset_zerstoert_nicht_was_er_schuetzen_soll.sql:54`; `src/lib/backup.js:1042` | `werksreset_tabellen`, `wiederherstellung_tabellen` und `baustelle_tabellen_loeschen` verlangen serverseitig `config.write` (administrator **und** geschaeftsfuehrung). Der Client gibt Werksreset und Zurückspielen nur mit `sonder.werksreset` frei (Saat: nur administrator). **Risiko:** alle Betriebstabellen · Geschäftsführung · ausnutzbar per RPC. Wer `sonder.werksreset` ohne `config.write` erhält, sieht umgekehrt einen Knopf, den der Server verweigert. | Entscheiden: Welches Recht gilt für den Werksreset, `sonder.werksreset` oder `config.write`? Die beiden Seiten sollten dasselbe Recht prüfen. | S, 1 h |
| 8 | mittel | `src/legacy/App.jsx:6460` (`sonder.gewinn_sehen`) | **Gemessen.** `state:finanzen` (Erlöse) lesen alle 15 Dispo-Profile, auch die 8 ohne `rentabilitaet.select` (EL, UK, FG, KS, FP, Vw, Mat, LN). Die Einsatzleitung kann den Schlüssel sogar schreiben. Der Client blendet Gewinn und Rentabilität aus. **Risiko:** Umsatz je Baustelle · 8 Dispo-Profile · per REST. | Entscheiden: eine Lesematrix-Zeile `state:finanzen` → `rentabilitaet.select` (Zeile vorbereitet unter dem Namen `finanzen.daten_lesen`, W4 §6.17)? | S, 2 h |
| 9 | mittel | `src/lib/rechteKatalog.js:79-160`; `supabase/migrations/20261028030000_w4_rechte_einheit.sql:384-495` | Von den 44 Sonderrechten des Katalogs prüft der Server nur 8 (`rechte.write`, `sonder.vollzugriff`, `mitarbeiter.write`, `sonder.mitarbeiter_einladen`, `sonder.fuehrerschein_pflegen`, `sonder.zeit_abrechnen`, `sonder.papierkorb_lesen`, `lohn.vertragsstunden_pflegen`). Die übrigen, etwa `sonder.antrag_krank`/`_urlaub`/`_sonstige`, `woche_abrechnen`, `note_korrigieren`, `schicht_nachbearbeiten`, `fehlendes_geld_buchen`, `datencenter_alles`, `chat_alle_abteilungen`, `alle_postfaecher`, `verdienst_je_person`, `gewinn_sehen` und `werksreset`, stehen in SQL nur als Saat. Ein Entzug in der Rechte-Tabelle **versteckt** also nur den Knopf. Für Anträge prüft der Server nur `antraege.vorschuss_entscheiden`. | Entscheiden: Soll der Rechte-Editor kennzeichnen, welche Rechte „nur Bildschirm“ sind? Und welche Sonderrechte bekommen eine Serverprüfung (Vorrang: Anträge entscheiden, Woche abrechnen)? | M, 3 h für die Kennzeichnung |
| 10 | klein | `supabase/migrations/20261027120000_kraftstoff_doppelbeleg_sperre.sql:106,115,269` | **Gemessen.** `tankbeleg_doppel_sha(p_datei)` ist `security definer` und als einzige Funktion **für `anon` ausführbar**: Das `revoke` in Zeile 269 nennt nur `tankbeleg_doppel_pruefen`. Sie liest `file:<id>` an der RLS vorbei und gibt den sha256 zurück. **Risiko:** Existenz und Prüfsumme jeder Datei, auch Lohn- und Gesundheitsdateien · ohne Anmeldung (der anon-Key steht im Bundle) · Inhalt nicht lesbar. | Entscheiden: `revoke execute … from public, anon, authenticated` nachziehen, denn der Trigger ruft die Funktion als Eigentümer. | S, 0,5 h |
| 11 | klein | `src/lib/roles.js:967-980` (`BILANZ_SECS`) | **Gemessen.** Statistiker und Fuhrpark haben Wochenbilanz-Block 04 („Kraftstoff (Euro-Beträge)“), können `state:fuelreq` aber nicht lesen (`kraftstoff.bearbeiten|lohn.betraege_lesen`). Der Block bleibt deshalb ohne Hinweis leer. Dazu kommt das bekannte, nirgends genutzte `sonder.verdienst_eigen`. | Entscheiden: entweder Block 04 für diese Profile oder ein Leserecht für die Kraftstoff-€. Bis dahin einen Hinweis „keine Berechtigung“ statt 0. | S, 1 h |
| 12 | klein | `supabase/functions/assistent-ki/index.ts:67-78` | Jedes aktive Konto, auch ein MA, kann die KI rufen. Der Server prüft `ansicht.assistent` nicht. Das Limit gilt je Isolat im Speicher und nicht global. **Risiko:** nur Kosten, keine Daten. | Entscheiden: `ansicht.assistent` auch am Server prüfen? | S, 0,5 h |
| 13 | klein | `supabase/functions/admin-accounts/index.ts:325-328` | Lädt die Verwaltung einen Mitarbeiter ein, schreibt `invite` den vom Aufrufer gelieferten `drole` ungeprüft in das MA-Profil. Nur `master` ist gesperrt, `drole: "chefin"` an einem MA-Konto geht durch. Keine Wirkung auf die Serverrolle, da `role = mitarbeiter` gilt; Clients, die `drole` lesen, könnten sich aber irren. | Entscheiden: `drole = null` erzwingen, wenn `role = mitarbeiter`? | S, 0,5 h |
| 14 | klein | Policies `… using (true)`: `role_permissions`, `rechte_katalog`, `ansicht_rechte`, `profilbilder`, `fahrzeuge` u. a. (17 Stück); `betriebsdaten_zaehlen()` | Jedes Konto, auch ein MA, liest die ganze Rechte-Matrix, alle Profilbilder und die Zeilenzahl jeder Betriebstabelle. `fahrzeuge` ist bekannt (W4 §6.3). **Risiko:** gering, Strukturwissen. | Entscheiden: belassen, weil der Client die Matrix braucht, oder auf Dispo begrenzen. | S, 1 h |
| 15 | klein | `supabase/functions/notify/index.ts:171` | Der PostgREST-Filter wird per String gebaut (`drole.eq.${drole}`). Ein präpariertes `an: "dispo:x,…"` erweitert das `or`. Das vorangestellte `role = disposition` begrenzt die Wirkung auf Dispo-Konten, die ohnehin adressierbar sind. | Entscheiden: `drole` gegen `ALLOWED` prüfen. | S, 0,5 h |

**Ohne Befund (positiv geprüft):**
- **service_role:** Weder in `src/` noch in `dist/` steht ein service_role-Schlüssel oder ein JWT. Alle 6 Edge Functions halten den Schlüssel serverseitig.
- **anon:**
  - Keine Tabellenrechte (`permission denied` für `app_state`, `profiles`, `app_config`, `role_permissions`, `fahrzeuge`).
  - Von 788 Funktionen ist nur eine ausführbar (Nr. 10).
  - `push-dispatch` (`verify_jwt=false`) prüft die Signatur in der Datenbank.
- **Rechte ändern:** `DARF_RECHTE_AENDERN = ["master"]` deckt sich mit dem Server: `rechte.write` hat nur administrator. `rechte_setzen` verlangt es.
  - Direktes `insert into role_permissions` scheitert für MA und EL an der RLS.
  - `admin-accounts` sperrt das Vergeben und Entziehen von `master` ohne `rechte.write`.
- **profiles:** Keine Update-Policy; ein MA kann sich nicht selbst zu `disposition`/`master` machen.
- **Sonstige Server-Funktionen:**
  - `hat_recht_fuer` ist für Clients nicht ausführbar.
  - `admin-accounts`, `backfill` und `konfig` prüfen `aktiv` und die benannten Rechte (`sonder.vollzugriff`, `sonder.mitarbeiter_einladen`, `ansicht.diagnose`).
  - Die vier `security_barrier`-Views tragen `authorize()` im `where`.
- **security definer:** 626 von 788 Funktionen in `public`. 126 davon sind für `authenticated` ausführbar; 22 zeigen keine sichtbare Prüfung. Durchgesehen: Hilfsprädikate, Delegationen (`schicht_*` → `rpc_schicht_antwort`), Zähler. Datenwirkung hatten nur Nr. 10 und Nr. 14.

## Fehlende Bildschirme (Bereich Rechte und Sicherheit)

1. **Rechte-Editor ohne Kennzeichnung „nur Bildschirm“ und „Server prüft“** (Nr. 9). Der Inhaber kann nicht sehen, dass ein Entzug von 36 Sonderrechten und aller `ansicht.*` nur Menüs versteckt.
2. **Kein Bildschirm für die Lese- und Schreibmatrix** (`app_state_lesematrix`, `scharf`-Schalter, Schreibmatrix-Lücken). Scharfschalten und Rückweg gehen nur per SQL.
3. **Kein Hinweis „Diese Fiche hat schon ein Konto“** in der Server-Antwort von `invite` (Nr. 2). Nur die Liste im Client schützt.
4. **Kein Absender- oder Änderungsverlauf an der Glocke** (Nr. 1). Ein überschriebener Alarm ist für den Empfänger nicht als überschrieben erkennbar.
5. **Kein leerer Zustand „keine Berechtigung“** in Wochenbilanz-Block 04 für Statistiker und Fuhrpark (Nr. 11).

## Messungen

Alle Werte sind **lokal gemessen (PGlite, 381 Migrationen, Supabase-Standardrechte), kein Prod-Wert.** Einen Staging-Token gab es nicht in der Umgebung; Staging wurde deshalb nicht gelesen.

KV je Rolle (Auszug; V = ganze Zeile lesbar, W = schreibbar, x = Schreiben verweigert, - = nicht sichtbar bzw. 0 Zeilen):

| Schlüssel | Adm | GF | TL | EL | UK | FG | St | PM | Lo | KS | FP | Vw | Mat | LN | QM | MA |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `state:lohn`, `buero`, `nachweis`, `lohnabschluss`, `bueroabschluss`, `lohnfreigabe`, `azkkorrektur` | VW | VW | - | **V** | - | - | - | - | VW | - | - | - | - | - | - | - |
| `state:lohnkosten` | VW | VW | - | V | - | - | V | V | VW | - | - | - | - | - | V | - |
| `state:finanzen` | VW | VW | V | **VW** | V | V | V | V | V | V | V | V | V | V | V | - |
| `plan:week:*` | VW | VW | VW | VW | **VW** | **VW** | **VW** | **VW** | **VW** | VW | VW | **VW** | VW | VW | **VW** | - |
| `chat:konv:a_lohn_*` | VW | VW | VW | VW | VW | VW | VW | VW | VW | VW | VW | VW | VW | VW | VW | - |
| `state:dispomsgs`, `state:notifv2` | VW | VW | VW | VW | VW | VW | VW | VW | VW | VW | VW | VW | VW | VW | VW | **V** |
| `state:admin_reset_audit`, `state:kaskade_journal` | VW | VW | **VW** | **VW** | **VW** | **VW** | **VW** | **VW** | **VW** | **VW** | **VW** | **VW** | **VW** | **VW** | **VW** | V |
| `file:dokp-*` (nicht medizinisch) | VW | VW | VW | VW | VW | VW | VW | VW | VW | VW | VW | VW | VW | VW | VW | **V** |
| neuer Schlüssel `state:*`/`app:*` | I | I | I | I | I | I | I | I | I | I | I | I | I | I | I | x |

- **Server-Rechte (Saat):**
  - `lohn.select`: administrator, geschaeftsfuehrung, einsatzleiter, lohn.
  - `config.write`: administrator, geschaeftsfuehrung.
  - `plan.write`: 9 Rollen, ohne UK, FG, St, PM, Lo, Vw, QM.
  - `rentabilitaet.select`: 7 Rollen.
- **Funktionen:** 788 Funktionen in `public`, 626 `security definer`, 126 für `authenticated` und 1 für `anon` ausführbar.
- **Glocken-Probe (MA → Fuhrpark-Konto, `quelle_id` einer bestehenden Warnung):** 1 Zeile überschrieben. Vorher `kritisch` / „TÜV faellig“, nachher `info` / „erledigt“; neuer Absender ist der MA.

## Nicht geprüft / unsicher

- **Prod- und Staging-Stand:** nicht gelesen. Die Migrationen sind als „alle eingespielt“ angenommen, ebenso die `read_from`-Schalter (wichtig für Nr. 5, Wochenplan aus KV oder aus Tabellen) und der Stand der Lesematrix-Schalter `scharf`. Die Saat in `role_permissions` kann in Prod per Rechte-Editor abweichen.
- **PGlite-Dekor:** Es gibt alle Tabellen an `authenticated`, wie der Supabase-Standard vor dem 12.09. Tabellen, die danach ohne `grant` angelegt wurden, sind in Prod womöglich stummer als gemessen. Das betrifft nur die Tabellen, nicht `app_state`.
- **Probewerte:** Die KV-Werte waren `{"probe":1}`. Schreib-Wächter, die einzelne Felder vergleichen (Eigen-Spec, `teilrecht_garde`), können bei echten Formen strenger sein. Gemessen ist das Ganz-Überschreiben.
- **Nr. 2:** nicht live durchgespielt (Edge Function, Auth). Der Befund folgt aus `app_state_eigene_ids()` und `app_state_datei_urteil()`.
- **Realtime-Kanäle, Storage-Buckets und Supabase-Auth-Einstellungen** (Redirect-Allowlist für `redirectTo` in `invite`/`reinvite`): nicht geprüft.
- **Tabellen-RLS:** nicht je Tabelle und Rolle gemessen. Gemessen sind nur Policies auf `true`, Views und `anon`; W4 §5 bewertet die Spiegeltabellen bereits.
