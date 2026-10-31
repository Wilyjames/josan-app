# W4 · Rechte-Einheit — eine Quelle für alle Rechte (27.10.2026)

Inhaber: „on doit pouvoir vraiment einstellen et régler tous les droits sans problèmes“.

## 1. Modell (Stand nach W4)

| Was | Wo | Wer entscheidet |
|---|---|---|
| Jedes Recht = eine Zeile `public.role_permissions (rolle, permission)` | Server | Daten, einstellbar |
| Prüfung Server | `public.hat_recht('<recht>')` (= `authorize`, Union aller Rollen des Kontos, live aus `profiles`, A03) | Policies, RPCs, `app_state`-Matrix |
| Prüfung Edge Functions | `public.hat_recht_fuer(uid, '<recht>')` (nur service_role) | admin-accounts, konfig, backfill |
| Prüfung Client | `hatRecht('<recht>', drole)` (`src/lib/rechte.js`); in `roles.js` lesen die bestehenden Helfer (`ansichtenVon`, `schreibRollen`, `istAdmin`, `siehtLohnJePerson`, `bilanzAbschnitte`, `themenVon`, `darfDokumentRegel`, `darfMitarbeiterEinladen`, `fichenServerLesbar`, `darfRechteAendern`) dieselbe Tabelle | `src/lib/rechteSpeicher.js`: eine Abfrage beim Login, Cache, Realtime-Neuladen |
| Katalog (Name, Gruppe, Art, deutscher Erklärtext, Standard, unentziehbar) | `public.rechte_katalog` ← `src/lib/rechteKatalog.js` (Saat: `node scripts/w4/rechte-saat.mjs`) | Code, Bank prüft Gleichheit |
| Ändern | **nur** `public.rechte_setzen([{rolle, recht, an}])` — REST-Schreibpolicy auf `role_permissions` entfernt | wer `rechte.write` hat |
| Oberfläche | Stammdaten → „ALLE RECHTE“ (`src/modules/rechte/RechteMatrix.jsx`): Rolle wählen, alle Rechte gruppiert (Sonder / Schreiben / Lesen / Menüs), ein Haken je Recht, Erklärtext, „Auch: …“, Vorschau „was hat Rolle X“; die alte Schreibrechte-Tabelle schreibt ebenfalls über die RPC | mobil: eine Spalte |

Namen: historische Server-Rechte `<bereich>.select|write` (unverändert), `schreiben.<bereich>` (die 49 Bereiche von `SCHREIB_BEREICHE`), `ansicht.<vue>` (68 Menüs), `lesen.bilanz.<nr>`, `lesen.thema.<thema>`, `sonder.<name>`; `rechte.write` = „Rechte ändern“.

Schutz in `rechte_setzen` (Bank ④): ohne `rechte.write` → 42501; Administrator verliert nie ein Recht; `unentziehbar` (Q9: Geschäftsführung bei ihren Standard-Bereichen); letzte Rolle eines Rechts bleibt; Selbstaussperrung (`rechte.write` oder `ansicht.stamm` des Aufrufers) unmöglich; jede Änderung → `event_log` `rechte.geaendert` (+ `trg_99_audit`).

Rückfall: Solange die Tabelle nicht geladen ist (Demo, offline, Bank) oder ein Recht serverseitig noch nicht gesät ist, gilt der Standard des Codes — nie „niemand“, nie „alle“.

## 2. Übergang 1:1, dann Inhaber-Entscheide

* `20261028030000_w4_rechte_einheit.sql`: sät alle Katalogrechte genau so, wie der Code sie heute gibt; `schreiben.*` übernimmt die **effektive** Liste inklusive der Stammdaten-Surcharge (Regel von `schreibRollen`). Bank `src/__tests__/w4/w4-rechte-einheit-pglite.test.js` ①②: Alt = Neu je Rolle (15 Profile + mitarbeiter) und Schlüssel; kein historisches Server-Recht ändert sich; der Client mit geladener Tabelle antwortet identisch.
* `20261028030100_w4_rechte_inhaber_entscheide.sql` (danach, als Daten): Verdienst € je Person nur Administrator/GF/Lohn; `sonder.verdienst_eigen` ohne `mitarbeiter` (Mitarbeiter sieht keine eigenen €); `sonder.fuehrerschein_pflegen` mit Fuhrpark; `rechte.write` nur Administrator; `personal.gesundheit_lesen` zusätzlich Teamleiter und Einsatzleiter (nicht QM).
* `20261028030200_w4_menue_gleich_recht.sql` (Menü = Recht, Inhaber 27.10.2026; Fachentscheid Koordination „GEBEN“, eigene, einzeln rückrollbare Daten-Migration): Administrator/master hat jedes Recht; jede Rolle mit einem Menü bekommt die Leserechte, die dieses Menü braucht (Tabelle `ansicht_rechte`, im Code `ANSICHT_BRAUCHT`). Kein Menü ohne Recht: `ansichtOffen` zeigt ein Menü nur mit diesen Leserechten; `rechte_setzen` gibt beim Freischalten eines Menüs die Leserechte mit und nimmt beim Entzug eines Leserechts das Menü weg. Bank ⑦.
* **Feste Ausnahme** (Koordination 27.10.2026): Die Kopplung gibt NIE `lohn.betraege_lesen`, `sonder.verdienst_je_person`, `lohn.saetze_lesen`, `personal.gesundheit_lesen`, `rechte.write`, `config.write` — und ebenso `lohn.select`/`lohnsatz.select` (dieselben Beträge und Sätze unter den alten Namen). Gesichert durch die Prüfregel `ansicht_rechte_kopplung_nie` (Code: `KOPPLUNG_NIE`). Lohn-, Löhne- und Medizinisch-Menüs öffnen sich ohne diese Rechte mit den Projektionen von RLS-Lesen (ohne Beträge/Gesundheitsdaten), statt das Recht zu geben.

Rollen-Prüfung A7 (Koordination 27.10.2026: „Menü = Recht bitte VOLLSTÄNDIG für alle 16 Rollen“): Die Kopplung kommt aus der vollständigen Modul-Karte (§11, Spalte „Lesen gibt“). 030200 gibt gemessen:

| Leserecht | durch 030200 gegeben an |
|---|---|
| `berichte.select` | qualitaetsmanagement |
| `dokumentation.select` | qualitaetsmanagement |
| `dokumente.select` | qualitaetsmanagement |
| `durchfuehrung.select` | qualitaetsmanagement |
| `fahrgemeinschaft.select` | qualitaetsmanagement |
| `fuhrpark.select` | einsatzleiter, qualitaetsmanagement |
| `kraftstoff.select` | lohn, qualitaetsmanagement |
| `ln.select` | qualitaetsmanagement |
| `material.select` | qualitaetsmanagement |
| `mitteilungen.select` | fahrgemeinschaft, projektmanager, qualitaetsmanagement, unterkunft |
| `plan.select` | qualitaetsmanagement |
| `projekte.select` | qualitaetsmanagement |
| `psa.select` | qualitaetsmanagement |
| `schulungen.select` | qualitaetsmanagement |
| `statistik.select` | projektmanager |
| `unterkunft.select` | qualitaetsmanagement |
| `verlauf.select` | qualitaetsmanagement |
| — (Administrator hat alles) | jedes Recht, das ihm fehlte |

Rückroll der Kopplung: das `delete … where (rolle, permission) in (…)` im Kopf von `20261028030200_w4_menue_gleich_recht.sql` (oder die Haken in der Matrix entfernen; das Menü geht dann mit).
* Alte Browser, die noch `app:stammdaten.schreibrechte` schreiben: der Trigger übersetzt eine **Änderung** dieser Surcharge in `role_permissions` (gleiche Regel); eine Stammdaten-Schreibung ohne Änderung der Surcharge ändert kein Recht.

## 3. Server-Inventar (gemessen: alle Migrationen in PGlite, `pg_proc` + `pg_policies`)

| Stelle | Recht | Entschied vorher | Einstellbar vorher | Client = Server vorher | Nach W4 |
|---|---|---|---|---|---|
| 439 von 523 Policies | `authorize('<x>.select/write')` | role_permissions | nur per SQL/REST ohne Schutz | teils (Client hatte Kopien) | unverändert, jetzt über RPC mit Schutz einstellbar |
| `app_state_matrix_urteil` / `app_state_bereich_droles` | Schreiben je Bereich in `app_state` | `app_state_bereich_standard` + Surcharge, **nur `profiles.drole`** | ja (Stammdaten) | nein bei Mehrfachrollen | `hat_recht('schreiben.<b>')`, Union |
| `app_state_schreibrechte_garde` | Schreibrechte ändern | `'master','chefin'` fest | nein | **nein**: Client `DARF_RECHTE_AENDERN` = master/chefin/teamleiter | `hat_recht('rechte.write')` |
| `app_speicher_statistik` | System-Health | `'administrator'` fest | nein | ja | `hat_recht('ansicht.diagnose')` |
| Policy `role_permissions_schreiben` | Rechte schreiben | `rechte.write`, ohne Schutz | – | – | entfernt → `rechte_setzen` |
| `app_state_lese_urteil`, `app_state_lesbar`, `app_state_schreibbar` (Namenszweige) | Lesen/Schreiben sensibler Schlüssel | Permission-Namen | per SQL | ja | unverändert (bereits Namen) |
| Edge `admin-accounts` (isAdmin, EINLADE_ROLLEN), `konfig`, `backfill` | Vollzugriff / MA einladen | Rollenlisten fest | nein | ja | `hat_recht_fuer('sonder.vollzugriff' / 'sonder.mitarbeiter_einladen')`, Liste nur Rückfall ohne Migration |
| `plan_spalten_rechte` / `spalte_erlaubt` | Spaltenrechte Plan | Tabelle je rolle | per SQL (`rechte.write`) | – | unverändert (eigene Daten-Matrix; nächster Schritt: in die Oberfläche) |
| Policies todos/ziele/berichte (`= ANY(aktuelle_rollen())`) | Eigentum „Aufgabe meiner Abteilung“ | Datenspalte | – | – | Adressierung, kein Recht — bleibt |
| `benachrichtige_rolle(...)`, `glocke_*`, `anfrage_annehmen`, `ln_einreichen`, `mitarbeiter_planbar_setzen` … | Empfänger von Glocken/Aufgaben | Rollenliterale | – | – | Adressierung, kein Recht — bleibt |

## 4. Konkrete Widersprüche (vorher)

1. **Mehrfachrollen**: Prod-Konto `drole=lohn`, `droles={lohn,verwaltung,teamleiter}`: `authorize()` gab die Union (A03), die `app_state`-Matrix nur `lohn` → die Oberfläche zeigte Verwaltung/Teamleiter-Schreiben, der Server lehnte `state:*` ab. Nach W4: Union überall (Bank ⑤).
2. **Rechte ändern**: Client `DARF_RECHTE_AENDERN` = master, chefin, teamleiter (Ordre 24.10); Server-Garde nur master/chefin → der Teamleiter änderte die Matrix, der Server verwarf die **ganze** Stammdaten-Schreibung. Server `rechte.write` hatte zugleich teamleiter (direkt per REST, ohne Schutz). Nach W4: ein Recht `rechte.write`.
3. Die Surcharge der Stammdaten galt im Browser für 49 Bereiche, der Server kannte Standardlisten nur für 33 Bereiche.
4. `role_permissions` per REST schreibbar: wer `rechte.write` hatte, konnte den Administrator oder sich selbst entfernen.
5. Client-Widersprüche (aus dem Inventar, **Fachentscheid offen**, 1:1 übernommen): Ist-Zeiten freigeben `App.jsx` [master,chefin,einsatzleiter] ↔ `zeitbefund/abrechnung.js` [lohn,chefin,master,lnb]; Anträge entscheiden `App.jsx:13168-13171` ↔ `antraege/logic.js:312`; `NACHTRAG_ROLLEN` [chefin] und LNW-Unterschrift [einsatzleiter,teamleiter,chefin] ohne master; unbekanntes Profil bekam in den Mitteilungen alle Themen.

## 5. Client-Inventar

Vollständige Liste (70 RECHT-, 4 SPIEGEL-Treffer, ~300 Bereichsaufrufe, ~655 Adress-Zeilen) im Anhang `docs/W4-RECHTE-INVENTAR-CLIENT.md`; Spalte „Nach W4“ unten.

## 6. Stand nach W4 (Client)

* Über die lebende Tabelle (einstellbar): alle 49 Schreib-Bereiche, 68 Menüs, 9 Wochenbilanz-Blöcke, 6 Mitteilungsthemen und 41 Sonderrechte. Darunter Vollzugriff, Verdienst € je Person bzw. eigener Verdienst, Mitarbeiter-Stammdaten, Einladen, Sperrregel, Führerscheine, Betriebsregeln, Josan-Bilanz, Datencenter alles, Schicht nachbearbeiten, Note korrigieren, Verwaltungs-Rückweg, Zeit abrechnen/Nachtrag, Ist-Freigabe, Korrektur gesehen, Chat aller Abteilungen, Koordination, Vorschläge, Postfach LN/Rechnung/Tankbeleg/Foto, Anträge sehen und entscheiden (krank/Urlaub/sonstige), Unterkunft-Suche, Doku aller Abteilungen, Wochenabschluss, Woche abrechnen, Ist bestätigen, Gewinn, Plan mit Auto, Lohnschätzung, WA-Bestätigung, fehlendes Geld, alle Postfächer und Werksreset.
* Test `src/lib/__tests__/w4-rechte-listen-gleich-katalog.test.js`: Jede Rückfall-Liste im Code entspricht dem Katalog-Standard, damit die Saat 1:1 bleibt.
* **Bewusst fest im Code** (durch Inhaber-Wortlaut-Tests gepinnt): Kraftstoff-Leitstand `kann`/`canParam` [master, chefin, kraftstoff] (Tankanfragen-Bänke), System-Health nur `drole==="master"` (n304), „Anzeige — Standard für alle“ nur master (Hausstandard; serverseitig `anzeige.write`). Für eine Umstellung braucht es einen Fachentscheid; die Bänke müssten dann angepasst werden.
* **Nicht umgestellt** (Unterschriftszonen und Identität, keine Rechte): LNW-Vorgesetzter, Checklisten-Signaturen, Sakra-Kanal-Mitglieder, Tutorial-Ansicht, Default-Rollen in Props.
* **Inhaber 27.10.2026**: „La modification des droits dans l'app doit être EXCLUSIVEMENT réservée à l'admin.“ `rechte.write` ist nur beim Administrator, fest, und `rechte_setzen` verweigert jede Änderung daran. Die Rolle Administrator vergibt oder entzieht nur der Administrator (Edge `admin-accounts`). Betriebsregeln (Funktionen, Kombinationen, Vorschau-Horizont) bleiben 1:1 bei master/chefin/teamleiter (`sonder.betriebsregeln`).
* Nachbar-Lose: Ihre Permission-Namen (RLS-Lesen, RLS-Schreiben, DB-2, W3, R3.2) kommen automatisch in den Katalog (Trigger `trg_rechte_katalog_nachziehen`); deutsche Texte stehen in der W4-Migration.

## 7. Ausführung

PGlite-Bänke grün. Staging und Prod setzt nur der Deploy-Agent um, in der Reihenfolge `20261028030000` → `20261028030100` → `20261028030200` (Basis `integration/r31`, Release 3.2), danach die Edge Functions `admin-accounts`, `konfig` und `backfill`. Der Client (Bundle) darf vorher oder nachher kommen: Ohne Server-Tabelle gilt der Code-Standard, ein noch nicht gesätes Recht fällt ebenfalls auf den Code-Standard zurück.

## 8. Rolle × Recht (alle 16 Rollen, nach 030000–030400)

Nachweis (Inhaber, 27.10.2026): Bank `src/__tests__/w4/w4-rechte-alle-rollen-pglite.test.js` (alle 16 Rollen × alle Katalog-Rechte: eine Entscheidung je Zelle, nie null; `hat_recht` = `hatRecht`; Menü = Recht je Rolle; `rechte_setzen` trifft jede Rolle, nur der Administrator ruft; KOPPLUNG_NIE hält) und `src/__tests__/w4/w4-rechte-matrix-16-rollen.test.jsx` (die Matrix zeigt alle 16 Rollen mit einem Haken je Recht). Die Tabelle unten ist aus der Datenbank erzeugt; die Bank vergleicht sie.

Gemessene Abweichungen (gemeldet, nicht geglättet):
* **Mitarbeiter hat 0 benannte Rechte.** Das letzte war `sonder.verdienst_eigen`, das nach Inhaber-Entscheid ② entfernt wurde. Seine eigenen Zeilen laufen über `auth.uid()` (RLS), nicht über `role_permissions`.
* **Das Enum `rolle` hat 17 Werte:** dazu kommt `einsatzplaner` (Rolle v1, 20260717000001) mit alten Zeilen (`plan.*`, `baustellen.write` …), aber ohne Bildschirm-Profil (`drole_aus_rolle` → null). Diese Rolle steht nicht in der Matrix.

<!-- >>> W4-ROLLEN-TABELLE (generiert: node scripts/w4/rollen-tabelle.mjs --schreiben) -->
| Recht | Art | Admin | GF | TL | EL | UK | FG | Stat | PM | Lohn | KS | FP | Verw | Mat | LN | QM | MA |
|---|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| `sonder.fuehrerschein_pflegen` Führerscheine pflegen | sonder | ✓ | · | · | · | · | · | · | · | · | · | ✓ | · | · | · | · | · |
| `sonder.alle_postfaecher` Alle Benachrichtigungs-Postfächer sehen | sonder | ✓ | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · |
| `sonder.antraege_alle_sehen` Alle Anträge sehen | sonder | ✓ | ✓ | ✓ | ✓ | · | · | · | · | ✓ | · | · | ✓ | · | · | · | · |
| `sonder.antrag_krank` Krankmeldung entscheiden | sonder | ✓ | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | · |
| `sonder.antrag_sonstige` Sonstige Anträge entscheiden | sonder | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | · | · |
| `sonder.antrag_urlaub` Urlaubsantrag entscheiden | sonder | ✓ | ✓ | ✓ | · | · | · | · | · | ✓ | · | · | · | · | · | · | · |
| `sonder.chat_alle_abteilungen` Post aller Abteilungen lesen | sonder | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | · | · | · |
| `sonder.schicht_nachbearbeiten` Abgeschlossene Schicht ändern | sonder | ✓ | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | · |
| `sonder.wa_bestaetigen` WhatsApp-Rückmeldungen als Bestätigung setzen | sonder | ✓ | ✓ | · | ✓ | · | · | · | · | · | · | · | · | · | · | · | · |
| `sonder.koordination_ueber` Aufgaben und Ziele aller prüfen | sonder | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | · | · | · |
| `sonder.vorschlaege_alle` Vorschläge aller Abteilungen sehen | sonder | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | · | · |
| `kraftstoff.doppelbeleg_freigeben` Doppelten Tankbeleg freigeben | sonder | ✓ | ✓ | · | · | · | · | · | · | · | ✓ | · | · | · | · | · | · |
| `sonder.fehlendes_geld_buchen` Fehlendes Geld / Belegverlust buchen | sonder | ✓ | · | · | · | · | · | · | · | · | ✓ | · | · | · | · | · | · |
| `sonder.postfach_tankbeleg` Baustellen-Postfach: Tankbeleg ablegen | sonder | ✓ | ✓ | ✓ | · | · | · | · | · | · | ✓ | · | · | · | ✓ | · | · |
| `sonder.postfach_ln` Baustellen-Postfach: LN ablegen | sonder | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | ✓ | · | · |
| `sonder.postfach_rechnung` Baustellen-Postfach: Rechnung ablegen | sonder | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | ✓ | · | · |
| `sonder.ist_freigabe` Ist-Zeiten freigeben (Zeiterfassung) | sonder | ✓ | ✓ | · | · | · | · | · | · | ✓ | · | · | · | · | ✓ | · | · |
| `sonder.korrektur_gesehen` Zeitkorrektur als gesehen markieren | sonder | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | · | · |
| `sonder.verdienst_eigen` Eigenen Verdienst in € sehen (Mitarbeiter-App) | sonder | ✓ | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · |
| `sonder.verdienst_je_person` Verdienst € je Person sehen | sonder | ✓ | ✓ | · | · | · | · | · | · | ✓ | · | · | · | · | · | · | · |
| `sonder.zeit_abrechnen` Zeiten abrechnen | sonder | ✓ | ✓ | · | · | · | · | · | · | ✓ | · | · | · | · | · | · | · |
| `sonder.zeit_nachtrag` Zeit-Nachtrag setzen | sonder | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | · | · | · |
| `mitarbeiter.write` Mitarbeiter-Stammdaten pflegen | sonder | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | ✓ | · | · | · | · |
| `sonder.dokumentregel` Sperrregel für Nachweise ändern | sonder | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | ✓ | · | · | · | · |
| `sonder.mitarbeiter_einladen` Mitarbeiter-Zugang einladen | sonder | ✓ | ✓ | · | · | · | · | · | · | · | · | · | ✓ | · | · | · | · |
| `sonder.verwaltung_rueckweg` Verwaltung: Rückweg in die Akte | sonder | ✓ | ✓ | · | · | · | · | · | · | · | · | · | ✓ | · | · | · | · |
| `sonder.datencenter_alles` Datencenter: alle Kategorien | sonder | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | · | · |
| `sonder.ist_bestaetigen` Ist-Zeiten bestätigen (Monat) | sonder | ✓ | ✓ | · | ✓ | · | · | · | · | · | · | · | · | · | · | · | · |
| `sonder.note_korrigieren` Notenpunkt korrigieren | sonder | ✓ | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | · |
| `sonder.plan_lohnschaetzung` Plan: Stunden und Lohnschätzung sehen | sonder | ✓ | ✓ | · | ✓ | · | · | · | · | · | · | · | · | · | · | · | · |
| `sonder.plan_mit_auto` Plan: Spalte „mit Auto“ bearbeiten | sonder | ✓ | · | · | · | · | · | · | · | · | ✓ | · | · | · | · | · | · |
| `sonder.postfach_foto` Baustellen-Postfach: Foto hochladen | sonder | ✓ | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | · |
| `sonder.woche_abrechnen` Woche als abgerechnet markieren | sonder | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | · | · | · |
| `sonder.wochenabschluss_sehen` Wochen-Abschluss sehen | sonder | ✓ | ✓ | · | ✓ | · | · | · | · | · | · | · | · | · | · | · | · |
| `sonder.doku_alle_abteilungen` Dokumentation aller Abteilungen | sonder | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | · | · | · |
| `sonder.doku_schwellen` Dokumentation: Schwellen regeln | sonder | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | · | · | · |
| `rechte.write` Rechte ändern | sonder | ✓ | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · |
| `sonder.betriebsregeln` Betriebsregeln einstellen | sonder | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | · | · |
| `sonder.vollzugriff` Voller Zugriff (Administrator-Ebene) | sonder | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | · | · | · |
| `sonder.josan_bilanz` Josan-Bilanz sehen und anlegen | sonder | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | ✓ | · |
| `sonder.gewinn_sehen` Gewinn je Woche sehen | sonder | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | · | · | · |
| `sonder.werksreset` Werksreset, Demo-Welt und Sicherung zurückspielen | sonder | ✓ | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · |
| `sonder.uk_suche_sehen` Unterkunft: Suchaufgaben sehen | sonder | ✓ | · | · | · | ✓ | · | · | · | · | · | · | · | · | · | · | · |
| `schreiben.checkliste_abzeichnen` Checkliste abzeichnen | schreiben | ✓ | ✓ | · | ✓ | · | · | ✓ | ✓ | · | · | · | · | ✓ | · | ✓ | · |
| `schreiben.dossier` Entscheidungs-Dossiers | schreiben | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · | · |
| `abschluss.write` abschluss.write | schreiben | ✓ | ✓ | · | · | · | · | · | · | ✓ | · | · | · | · | · | · | · |
| `anschlaege.write` anschlaege.write | schreiben | ✓ | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | ✓ | · | · | · | · |
| `antraege.daten_lesen` antraege.daten_lesen | schreiben | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · |
| `antraege.sonstige.write` antraege.sonstige.write | schreiben | ✓ | · | · | ✓ | · | · | · | · | ✓ | · | · | ✓ | · | · | · | · |
| `antraege.vorschuss_entscheiden` antraege.vorschuss_entscheiden | schreiben | ✓ | ✓ | · | · | · | · | · | · | ✓ | · | · | · | · | · | · | · |
| `anzeige.write` anzeige.write | schreiben | ✓ | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · |
| `barem.write` barem.write | schreiben | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | · | · | · |
| `baustellen.write` baustellen.write | schreiben | ✓ | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | · |
| `bewertung.write` bewertung.write | schreiben | ✓ | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | · |
| `config.write` config.write | schreiben | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | · | · | · |
| `dateien.write` dateien.write | schreiben | ✓ | ✓ | ✓ | ✓ | · | · | · | · | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · | · |
| `dispo.kollegen_lesen` dispo.kollegen_lesen | schreiben | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · |
| `distanz.write` distanz.write | schreiben | ✓ | ✓ | · | ✓ | · | · | · | · | · | · | · | · | · | · | · | · |
| `dokumentation.regeln.write` dokumentation.regeln.write | schreiben | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | · | · | · |
| `dokumentation.write` dokumentation.write | schreiben | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · | · |
| `dokumente.write` dokumente.write | schreiben | ✓ | · | · | · | · | · | · | · | · | · | · | ✓ | · | · | · | · |
| `dokumentregel.write` dokumentregel.write | schreiben | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | ✓ | · | · | · | · |
| `dsgvo.export` dsgvo.export | schreiben | ✓ | ✓ | · | · | · | · | · | · | · | · | · | ✓ | · | · | · | · |
| `durchfuehrung.write` durchfuehrung.write | schreiben | ✓ | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | · |
| `fahrgemeinschaft.regeln.write` fahrgemeinschaft.regeln.write | schreiben | ✓ | ✓ | · | · | · | ✓ | · | · | · | · | · | · | · | · | · | · |
| `fahrgemeinschaft.write` fahrgemeinschaft.write | schreiben | ✓ | ✓ | · | ✓ | · | ✓ | · | · | · | · | ✓ | · | · | · | · | · |
| `finanzen.daten_lesen` finanzen.daten_lesen | schreiben | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · |
| `fuhrpark.kosten.write` fuhrpark.kosten.write | schreiben | ✓ | · | · | · | · | · | · | · | · | · | ✓ | ✓ | · | · | · | · |
| `fuhrpark.write` fuhrpark.write | schreiben | ✓ | · | · | · | · | · | · | · | · | · | ✓ | · | · | · | · | · |
| `funktionen.write` funktionen.write | schreiben | ✓ | ✓ | · | · | · | · | · | · | · | · | · | ✓ | · | · | · | · |
| `interne_post.write` interne_post.write | schreiben | ✓ | ✓ | ✓ | ✓ | · | · | ✓ | · | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · | · |
| `katalog.write` katalog.write | schreiben | ✓ | ✓ | · | · | · | · | · | ✓ | · | · | · | · | · | · | · | · |
| `kosten.write` kosten.write | schreiben | ✓ | · | · | · | · | · | ✓ | · | · | · | · | ✓ | · | · | · | · |
| `kosten.zuordnen` kosten.zuordnen | schreiben | ✓ | · | · | · | · | · | ✓ | · | · | · | · | · | · | · | · | · |
| `kraftstoff.bearbeiten` kraftstoff.bearbeiten | schreiben | ✓ | ✓ | · | · | · | · | · | · | · | ✓ | · | · | · | · | · | · |
| `ln.bearbeiten` ln.bearbeiten | schreiben | ✓ | · | · | · | · | · | · | · | · | · | · | · | · | ✓ | · | · |
| `ln.klaerung.antworten` ln.klaerung.antworten | schreiben | ✓ | ✓ | · | ✓ | · | · | · | · | · | · | · | · | · | · | · | · |
| `lohn.write` lohn.write | schreiben | ✓ | ✓ | · | · | · | · | · | · | ✓ | · | · | · | · | · | · | · |
| `lohnklaerung.antworten` lohnklaerung.antworten | schreiben | ✓ | · | · | ✓ | · | · | · | · | · | · | · | · | · | · | · | · |
| `material.katalog.write` material.katalog.write | schreiben | ✓ | · | · | · | · | · | · | · | · | · | · | · | ✓ | · | · | · |
| `material.planen` material.planen | schreiben | ✓ | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | · |
| `material.status` material.status | schreiben | ✓ | · | · | · | · | · | · | · | · | · | · | · | ✓ | · | · | · |
| `mitteilungen.write` mitteilungen.write | schreiben | ✓ | ✓ | ✓ | ✓ | · | · | · | · | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · | · |
| `nachtrag.entscheiden` nachtrag.entscheiden | schreiben | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | · | · | · |
| `nachtrag.write` nachtrag.write | schreiben | ✓ | ✓ | ✓ | · | · | · | · | ✓ | · | · | · | · | · | · | · | · |
| `nachweise.write` nachweise.write | schreiben | ✓ | · | · | ✓ | · | · | · | · | · | · | · | ✓ | · | · | · | · |
| `notation.regeln.write` notation.regeln.write | schreiben | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | · | · |
| `personal.write` personal.write | schreiben | ✓ | · | · | · | · | · | · | · | · | · | · | ✓ | · | · | · | · |
| `plan.anlegen` plan.anlegen | schreiben | ✓ | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | · |
| `plan.write` plan.write | schreiben | ✓ | ✓ | ✓ | ✓ | · | · | · | · | · | ✓ | ✓ | · | ✓ | ✓ | · | · |
| `planungsfaelle.schreiben` planungsfaelle.schreiben | schreiben | ✓ | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | · |
| `presence.write` presence.write | schreiben | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | ✓ | · | · | · | · |
| `projekte.daten_lesen` projekte.daten_lesen | schreiben | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · |
| `projekte.write` projekte.write | schreiben | ✓ | ✓ | · | · | · | · | · | ✓ | · | · | · | · | · | · | · | · |
| `psa.write` psa.write | schreiben | ✓ | ✓ | · | · | · | · | · | · | · | · | · | ✓ | · | · | · | · |
| `rechnung.register.import` rechnung.register.import | schreiben | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | ✓ | · | · |
| `rueckmeldung.entscheiden` rueckmeldung.entscheiden | schreiben | ✓ | ✓ | · | ✓ | · | · | · | · | · | · | · | · | · | · | · | · |
| `schulungen.write` schulungen.write | schreiben | ✓ | · | · | · | · | · | · | · | · | · | · | ✓ | · | · | · | · |
| `showroom.moderieren` showroom.moderieren | schreiben | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | · | · |
| `stammdaten.adressen_lesen` stammdaten.adressen_lesen | schreiben | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · |
| `statistik.regeln.write` statistik.regeln.write | schreiben | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | · | · | · |
| `statistik.write` statistik.write | schreiben | ✓ | ✓ | · | · | · | · | ✓ | · | · | · | · | · | · | · | · | · |
| `stellungnahmen.write` stellungnahmen.write | schreiben | ✓ | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | · |
| `todos.uebersicht` todos.uebersicht | schreiben | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | · | · |
| `todos.zuweisen` todos.zuweisen | schreiben | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | · | · |
| `unterkunft.daten_lesen` unterkunft.daten_lesen | schreiben | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · |
| `unterkunft.regeln.write` unterkunft.regeln.write | schreiben | ✓ | ✓ | · | · | ✓ | · | · | · | · | · | · | · | · | · | · | · |
| `unterkunft.write` unterkunft.write | schreiben | ✓ | ✓ | · | ✓ | ✓ | · | · | · | · | · | · | ✓ | · | · | · | · |
| `urlaub.freigabe.write` urlaub.freigabe.write | schreiben | ✓ | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | · |
| `urlaub.write` urlaub.write | schreiben | ✓ | · | · | · | · | · | · | · | · | · | · | ✓ | · | · | · | · |
| `verwaltung.write` verwaltung.write | schreiben | ✓ | ✓ | ✓ | ✓ | · | · | · | · | ✓ | · | · | ✓ | · | · | · | · |
| `whatsapp.erfassen` whatsapp.erfassen | schreiben | ✓ | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | · |
| `whatsapp.validieren` whatsapp.validieren | schreiben | ✓ | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | · |
| `woerterbuch.write` woerterbuch.write | schreiben | ✓ | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · |
| `zeitbefund.write` zeitbefund.write | schreiben | ✓ | ✓ | ✓ | ✓ | · | · | · | · | ✓ | · | · | · | · | ✓ | · | · |
| `ziele.write` ziele.write | schreiben | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | · | · |
| `schreiben.fuhrpark` Fuhrpark | schreiben | ✓ | ✓ | · | · | · | · | · | · | · | · | ✓ | · | · | · | · | · |
| `schreiben.berichte_lesen` Berichte lesen | schreiben | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | ✓ | · |
| `schreiben.abwesenheit` Abwesenheiten | schreiben | ✓ | ✓ | · | ✓ | ✓ | ✓ | · | · | ✓ | · | · | ✓ | · | · | · | · |
| `schreiben.anschlaege` Schwarzes Brett (Aushänge) | schreiben | ✓ | ✓ | ✓ | ✓ | ✓ | · | · | ✓ | · | · | · | ✓ | ✓ | · | · | · |
| `schreiben.antraege` Anträge (Urlaub, Tausch, Vorschuss) | schreiben | ✓ | ✓ | ✓ | ✓ | · | · | · | · | ✓ | · | · | ✓ | · | · | · | · |
| `schreiben.bestaetigung` Bestätigungen (stellvertretend) | schreiben | ✓ | ✓ | · | ✓ | · | · | · | · | · | · | · | · | · | · | · | · |
| `schreiben.dateien` Dateien & Postfach | schreiben | ✓ | ✓ | ✓ | ✓ | · | · | · | · | ✓ | ✓ | ✓ | ✓ | · | ✓ | · | · |
| `schreiben.dokument-senden` Dokumente in der App senden | schreiben | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · | · |
| `schreiben.durchfuehrung` Durchführung | schreiben | ✓ | ✓ | ✓ | ✓ | · | · | · | · | ✓ | · | · | · | · | · | · | · |
| `schreiben.lesequittung` Lesebestätigungen | schreiben | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · |
| `schreiben.meldungen` Benachrichtigungen | schreiben | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · |
| `schreiben.nachrichten` Nachrichten & Abteilungs-Postfach | schreiben | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · |
| `schreiben.sakra` Sakra-Kanal | schreiben | ✓ | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | ✓ | · | · |
| `schreiben.erfahrung` Erfahrungsgedächtnis (Lehren) | schreiben | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | · | · |
| `schreiben.kette` Handlungsketten | schreiben | ✓ | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | · |
| `schreiben.koordination` Aufgaben & Berichte | schreiben | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · |
| `schreiben.ziele` Tages- & Wochenziele | schreiben | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | · | · |
| `schreiben.kraftstoff` Kraftstoff | schreiben | ✓ | ✓ | · | · | · | · | · | · | · | ✓ | · | · | · | · | · | · |
| `schreiben.tankbeleg_zuordnung` Tankbeleg zuordnen | schreiben | ✓ | ✓ | · | · | · | · | · | · | · | ✓ | · | · | · | ✓ | · | · |
| `schreiben.dokument_archivieren` Leistungsnachweis archivieren | schreiben | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | · | · | · |
| `schreiben.ln` Leistungsnachweise | schreiben | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | ✓ | · | · |
| `schreiben.ln_anforderung` LN anfordern | schreiben | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | ✓ | · | · |
| `lohn.vertragsstunden_pflegen` Vertragsstunden pflegen | schreiben | ✓ | ✓ | · | · | · | · | · | · | ✓ | · | · | · | · | · | · | · |
| `schreiben.abschluss` Monatsabschluss | schreiben | ✓ | ✓ | · | · | · | · | · | · | ✓ | · | · | · | · | · | · | · |
| `schreiben.buero` Büro-Stunden | schreiben | ✓ | ✓ | · | · | · | · | · | · | ✓ | · | · | · | · | · | · | · |
| `schreiben.lohn` Lohn-Freigabe | schreiben | ✓ | ✓ | · | · | · | · | · | · | ✓ | · | · | · | · | · | · | · |
| `schreiben.lohn_abzuege` Lohnabzüge | schreiben | ✓ | ✓ | · | · | · | · | · | · | ✓ | · | · | · | · | · | · | · |
| `schreiben.lohn_export` Lohn-Export | schreiben | ✓ | ✓ | · | · | · | · | · | · | ✓ | · | · | · | · | · | · | · |
| `schreiben.zeitbefund` Zeiterfassung | schreiben | ✓ | ✓ | ✓ | ✓ | · | · | · | · | ✓ | · | · | · | · | ✓ | · | · |
| `schreiben.material` Material | schreiben | ✓ | ✓ | · | ✓ | · | · | · | · | · | · | · | · | ✓ | · | · | · |
| `schreiben.akte` Akte anlegen | schreiben | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · | · |
| `schreiben.stammdaten_import` Stammdaten-Import (Excel, SharePoint) | schreiben | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | · | · |
| `schreiben.verwaltung` Personalakte & Verwaltung | schreiben | ✓ | ✓ | · | · | · | · | · | · | · | · | · | ✓ | · | · | · | · |
| `schreiben.einsatz_freigabe` Einsatz-Freigabe zurücknehmen | schreiben | ✓ | ✓ | · | ✓ | · | · | · | · | · | · | · | · | · | · | · | · |
| `schreiben.notation` Bewertungen & Schuldfrage | schreiben | ✓ | ✓ | · | ✓ | · | · | · | · | · | · | · | · | · | · | · | · |
| `schreiben.plan` Einsatztabelle | schreiben | ✓ | ✓ | · | ✓ | · | · | · | · | · | · | · | · | · | · | · | · |
| `schreiben.nachtrag` Nachträge einreichen | schreiben | ✓ | ✓ | · | · | · | · | · | ✓ | · | · | · | · | · | · | · | · |
| `schreiben.nachtrag_entscheiden` Nachträge entscheiden | schreiben | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | · | · | · |
| `schreiben.projekte` Projekte & Kataloge | schreiben | ✓ | ✓ | · | · | · | · | ✓ | ✓ | · | · | · | · | · | · | · | · |
| `schreiben.dokumentation` Dokumentation (erstellen & senden) | schreiben | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · |
| `schreiben.verlauf` Verlauf richtigstellen | schreiben | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | · | · |
| `schreiben.audit_mappe` Audit-Mappe vorbereiten | schreiben | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | · | ✓ | · |
| `schreiben.nachfassen` Nachfassen (Erinnerung ohne Entscheidung) | schreiben | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | · | ✓ | · |
| `schreiben.nichtkonformitaet` Nichtkonformitäten bewerten & Maßnahmen (QM-Register) | schreiben | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | ✓ | · |
| `schreiben.nichtkonformitaet_abschluss` Nichtkonformität abschließen | schreiben | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | · | · |
| `schreiben.nichtkonformitaet_massnahme` Maßnahmen zu Nichtkonformitäten erfassen & melden | schreiben | ✓ | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | ✓ | · |
| `schreiben.nichtkonformitaet_melden` Nichtkonformität melden | schreiben | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · |
| `schreiben.qm_freigabe` QM-Freigabe der Vorlagen | schreiben | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | ✓ | · |
| `schreiben.entscheidung` Entscheidungen umsetzen | schreiben | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | · | · |
| `schreiben.entscheidung_vorschlag` Entscheidungen vorschlagen & berichtigen | schreiben | ✓ | ✓ | ✓ | · | · | · | ✓ | · | · | · | · | · | · | · | · | · |
| `schreiben.kosten` Kosten-Zuordnung | schreiben | ✓ | ✓ | · | · | · | · | ✓ | · | · | · | · | · | · | · | · | · |
| `schreiben.lohnkosten_ablage` Lohnkosten-Ablage (Statistik) | schreiben | ✓ | ✓ | · | · | · | · | · | · | ✓ | · | · | · | · | · | · | · |
| `schreiben.fahrgemeinschaft` Fahrgemeinschaften | schreiben | ✓ | ✓ | · | ✓ | · | ✓ | · | · | · | · | ✓ | · | · | · | · | · |
| `schreiben.unterkunft` Unterkunft | schreiben | ✓ | ✓ | · | ✓ | ✓ | · | · | · | · | · | · | ✓ | · | · | · | · |
| `ansicht.fzadac` Menü: ADAC | ansicht | ✓ | ✓ | · | ✓ | · | · | · | · | · | ✓ | ✓ | · | · | · | ✓ | · |
| `ansicht.fzereignis` Menü: Ereignisse | ansicht | ✓ | ✓ | · | ✓ | · | · | · | · | · | ✓ | ✓ | · | · | · | ✓ | · |
| `ansicht.fzfahrten` Menü: Fahrten je Fahrzeug | ansicht | ✓ | ✓ | · | ✓ | · | · | · | · | · | ✓ | ✓ | · | · | · | ✓ | · |
| `ansicht.fzfuehrerschein` Menü: Führerscheine | ansicht | ✓ | ✓ | · | ✓ | · | · | · | · | · | ✓ | ✓ | · | · | · | ✓ | · |
| `ansicht.fzkosten` Menü: Kfz-Kosten | ansicht | ✓ | ✓ | · | · | · | · | · | · | · | ✓ | ✓ | ✓ | · | · | ✓ | · |
| `ansicht.fzliste` Menü: Fahrzeugliste | ansicht | ✓ | ✓ | · | ✓ | · | ✓ | · | · | · | ✓ | ✓ | · | · | · | ✓ | · |
| `ansicht.fzpostfach` Menü: Fahrzeugpostfach | ansicht | ✓ | ✓ | · | ✓ | · | · | · | · | · | ✓ | ✓ | · | · | · | ✓ | · |
| `ansicht.fzprotokoll` Menü: Übergabe-Protokolle | ansicht | ✓ | ✓ | · | ✓ | · | · | · | · | · | ✓ | ✓ | · | · | · | ✓ | · |
| `ansicht.fzversicherung` Menü: Versicherung | ansicht | ✓ | ✓ | · | · | · | · | · | · | · | ✓ | ✓ | ✓ | · | · | ✓ | · |
| `ansicht.fzwartung` Menü: TÜV & Wartung | ansicht | ✓ | ✓ | · | ✓ | · | · | · | · | · | ✓ | ✓ | · | · | · | ✓ | · |
| `ansicht.fzzuord` Menü: Auto ↔ Mitarbeiter | ansicht | ✓ | ✓ | · | ✓ | · | ✓ | · | · | · | ✓ | ✓ | · | · | · | ✓ | · |
| `ansicht.berichte` Menü: Berichte | ansicht | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | · | ✓ | · |
| `ansicht.gfcockpit` Menü: Zahlen-Cockpit | ansicht | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | · | ✓ | · |
| `ansicht.abwesenheiten` Menü: Abwesenheiten | ansicht | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · | · | ✓ | · | · | ✓ | · | · | ✓ | · |
| `ansicht.antr` Menü: Anträge | ansicht | ✓ | ✓ | ✓ | ✓ | · | · | · | · | ✓ | · | · | ✓ | · | · | ✓ | · |
| `ansicht.durchfuehrung` Menü: Durchführung | ansicht | ✓ | ✓ | ✓ | ✓ | · | · | · | · | ✓ | · | · | · | · | · | ✓ | · |
| `ansicht.msgs` Menü: Mitteilungen | ansicht | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · |
| `ansicht.unbest` Menü: Bestätigungen | ansicht | ✓ | ✓ | ✓ | ✓ | · | · | · | · | ✓ | · | · | · | · | · | ✓ | · |
| `ansicht.wa` Menü: WhatsApp | ansicht | ✓ | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | ✓ | · |
| `ansicht.koord` Menü: Koordination | ansicht | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | ✓ | · |
| `ansicht.todos` Menü: Meine Aufgaben | ansicht | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · |
| `ansicht.todosall` Menü: Alle Aufgaben | ansicht | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | ✓ | · |
| `ansicht.ueberwachung` Menü: Überwachung | ansicht | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | ✓ | · |
| `ansicht.ziele` Menü: Ziele | ansicht | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | ✓ | · |
| `ansicht.fuel` Menü: Kraftstoff | ansicht | ✓ | ✓ | ✓ | · | · | · | · | · | ✓ | ✓ | · | · | · | · | ✓ | · |
| `ansicht.ln` Menü: Leistungsnachweise | ansicht | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | ✓ | ✓ | · |
| `ansicht.loehne` Menü: Stundenlöhne | ansicht | ✓ | ✓ | · | · | · | · | · | · | ✓ | · | · | · | · | · | ✓ | · |
| `ansicht.lohn` Menü: Lohnabrechnungen | ansicht | ✓ | ✓ | · | · | · | · | · | · | ✓ | · | · | · | · | · | ✓ | · |
| `ansicht.lohnauto` Menü: Lohn (automatisch) | ansicht | ✓ | ✓ | · | ✓ | · | · | · | · | ✓ | · | · | · | · | · | ✓ | · |
| `ansicht.lohnmonat` Menü: Lohn-Monat | ansicht | ✓ | ✓ | · | · | · | · | · | · | ✓ | · | · | · | · | · | ✓ | · |
| `ansicht.material` Menü: Material | ansicht | ✓ | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | ✓ | · | ✓ | · |
| `ansicht.matverfolgung` Menü: Material-QR | ansicht | ✓ | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | ✓ | · | ✓ | · |
| `ansicht.bestaetigungen` Menü: Bestätigungen (Personal) | ansicht | ✓ | ✓ | · | · | · | · | · | · | · | · | · | ✓ | · | · | ✓ | · |
| `ansicht.dokumente` Menü: Dokumente & Scheine | ansicht | ✓ | ✓ | · | · | · | · | · | · | · | · | · | ✓ | · | · | ✓ | · |
| `ansicht.kosten` Menü: Kosten | ansicht | ✓ | ✓ | · | · | · | · | · | · | · | · | · | ✓ | · | · | ✓ | · |
| `ansicht.medizinisch` Menü: Medizin. Unterlagen | ansicht | ✓ | ✓ | · | · | · | · | · | · | · | · | · | ✓ | · | · | ✓ | · |
| `ansicht.psakleidung` Menü: PSA & Kleidung | ansicht | ✓ | ✓ | · | · | · | · | · | · | · | · | · | ✓ | · | · | ✓ | · |
| `ansicht.schulungen` Menü: Schulungen | ansicht | ✓ | ✓ | · | · | · | · | · | · | · | · | · | ✓ | · | · | ✓ | · |
| `ansicht.urlaubverw` Menü: Urlaub | ansicht | ✓ | ✓ | · | · | · | · | · | · | · | · | · | ✓ | · | · | ✓ | · |
| `ansicht.bilanz` Menü: Wochenbilanz | ansicht | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · |
| `ansicht.datencenter` Menü: Datencenter | ansicht | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · |
| `ansicht.notation` Menü: Notation & Stellungnahme | ansicht | ✓ | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | ✓ | · |
| `ansicht.plan` Menü: Wochenplan | ansicht | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · |
| `ansicht.postfach` Menü: Baustellen-Postfach | ansicht | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · |
| `ansicht.quartal` Menü: Wochen-Übersicht | ansicht | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · |
| `ansicht.projekte` Menü: Projekte & Nachträge | ansicht | ✓ | ✓ | ✓ | · | · | · | ✓ | ✓ | · | · | · | · | · | · | ✓ | · |
| `ansicht.dokumentation` Menü: Dokumentation | ansicht | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · |
| `ansicht.verlauf` Menü: Verlauf (wer hat was getan) | ansicht | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | ✓ | · |
| `ansicht.abweichungen` Menü: Abweichungen & Maßnahmen | ansicht | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · |
| `ansicht.auditmappe` Menü: Audit-Mappe | ansicht | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | · | ✓ | · |
| `ansicht.qmcockpit` Menü: QM-Übersicht | ansicht | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | · | ✓ | · |
| `ansicht.assistent` Menü: Josan-Assistent | ansicht | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · |
| `ansicht.entscheidungen` Menü: Entscheidungen | ansicht | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | · | ✓ | · |
| `ansicht.lage` Menü: Lage | ansicht | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · |
| `ansicht.defizit` Menü: Wirtschaft | ansicht | ✓ | ✓ | · | · | · | · | ✓ | · | · | · | · | · | · | · | ✓ | · |
| `ansicht.rentab` Menü: Rentabilität je Baustelle | ansicht | ✓ | ✓ | ✓ | · | · | · | ✓ | ✓ | · | · | · | · | · | · | ✓ | · |
| `ansicht.statkosten` Menü: Kostenmodell | ansicht | ✓ | ✓ | · | · | · | · | ✓ | · | · | · | · | · | · | · | ✓ | · |
| `ansicht.statzuord` Menü: Kosten-Zuordnung | ansicht | ✓ | ✓ | · | · | · | · | ✓ | · | · | · | · | · | · | · | ✓ | · |
| `ansicht.cockpit` Menü: Cockpit | ansicht | ✓ | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | ✓ | · |
| `ansicht.finanzen` Menü: Kosten & Erlöse | ansicht | ✓ | ✓ | ✓ | · | · | · | ✓ | · | · | · | · | · | · | · | ✓ | · |
| `ansicht.monat` Menü: Monat & Statistik | ansicht | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · |
| `ansicht.diagnose` Menü: System-Health | ansicht | ✓ | · | · | · | · | · | · | · | · | · | · | · | · | · | ✓ | · |
| `ansicht.speicher` Menü: Speicher | ansicht | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | ✓ | ✓ | · |
| `ansicht.konto` Menü: Mein Konto | ansicht | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · |
| `ansicht.showroom` Menü: Showroom | ansicht | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · |
| `ansicht.fahrgemeinschaft` Menü: Fahrgemeinschaft | ansicht | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · | · | · | · | ✓ | · | · | · | ✓ | · |
| `ansicht.unterkunft` Menü: Unterkunft | ansicht | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · | · | · | · | · | ✓ | · | · | ✓ | · |
| `ansicht.stamm` Menü: Stammdaten | ansicht | ✓ | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | ✓ | · | · | ✓ | · |
| `abschluss.select` abschluss.select | lesen | ✓ | ✓ | ✓ | ✓ | · | · | ✓ | · | ✓ | · | · | · | · | ✓ | ✓ | · |
| `anschlaege.select` anschlaege.select | lesen | ✓ | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | ✓ | · | · | ✓ | · |
| `antraege.sonstige.select` antraege.sonstige.select | lesen | ✓ | ✓ | ✓ | ✓ | · | · | · | · | ✓ | · | · | ✓ | · | · | ✓ | · |
| `berichte.select` berichte.select | lesen | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | ✓ | · |
| `bewertung.select` bewertung.select | lesen | ✓ | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | ✓ | · |
| `chat.archiv.select` chat.archiv.select | lesen | ✓ | ✓ | ✓ | ✓ | · | · | ✓ | · | · | · | · | · | · | ✓ | ✓ | · |
| `dateien.select` dateien.select | lesen | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · |
| `dokumentation.select` dokumentation.select | lesen | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · |
| `dokumente.medizinisch.select` dokumente.medizinisch.select | lesen | ✓ | ✓ | · | · | · | · | · | · | · | · | · | ✓ | · | · | · | · |
| `dokumente.meta.select` dokumente.meta.select | lesen | ✓ | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | ✓ | · | · | ✓ | · |
| `dokumente.select` dokumente.select | lesen | ✓ | ✓ | · | · | · | · | · | · | · | · | · | ✓ | · | · | ✓ | · |
| `durchfuehrung.select` durchfuehrung.select | lesen | ✓ | ✓ | ✓ | ✓ | · | · | ✓ | · | ✓ | · | · | ✓ | · | ✓ | ✓ | · |
| `einsatzsteuerung.select` einsatzsteuerung.select | lesen | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | ✓ | · |
| `erinnerungen.select` erinnerungen.select | lesen | ✓ | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | ✓ | · |
| `fahrgemeinschaft.select` fahrgemeinschaft.select | lesen | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · | · | · | ✓ | · | · | · | ✓ | · |
| `fuhrpark.select` fuhrpark.select | lesen | ✓ | ✓ | ✓ | ✓ | · | ✓ | ✓ | · | · | ✓ | ✓ | ✓ | · | · | ✓ | · |
| `kosten.select` kosten.select | lesen | ✓ | ✓ | ✓ | · | · | · | ✓ | · | · | · | · | ✓ | · | · | ✓ | · |
| `kraftstoff.select` kraftstoff.select | lesen | ✓ | ✓ | ✓ | · | · | · | ✓ | · | ✓ | ✓ | · | · | · | ✓ | ✓ | · |
| `ln.kanal.select` ln.kanal.select | lesen | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | ✓ | ✓ | · |
| `ln.select` ln.select | lesen | ✓ | ✓ | ✓ | · | · | · | ✓ | · | · | · | · | · | · | ✓ | ✓ | · |
| `lohn.select` lohn.select | lesen | ✓ | ✓ | · | ✓ | · | · | · | · | ✓ | · | · | · | · | · | · | · |
| `lohnsatz.select` lohnsatz.select | lesen | ✓ | ✓ | · | · | · | · | · | · | ✓ | · | · | · | · | · | · | · |
| `material.select` material.select | lesen | ✓ | ✓ | ✓ | ✓ | · | · | ✓ | · | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · |
| `mitarbeiter.select` mitarbeiter.select | lesen | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · |
| `mitteilungen.select` mitteilungen.select | lesen | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · |
| `nachweise.select` nachweise.select | lesen | ✓ | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | ✓ | · | · | ✓ | · |
| `personal.akte_lesen` personal.akte_lesen | lesen | ✓ | ✓ | · | · | · | · | · | · | · | · | · | ✓ | · | · | ✓ | · |
| `personal.select` personal.select | lesen | ✓ | ✓ | · | · | · | · | · | · | · | · | · | ✓ | · | · | · | · |
| `personalkosten.select` personalkosten.select | lesen | ✓ | · | · | · | · | · | ✓ | ✓ | · | · | · | · | · | · | ✓ | · |
| `plan.select` plan.select | lesen | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · |
| `planungsfaelle.select` planungsfaelle.select | lesen | ✓ | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | ✓ | · |
| `presence.select` presence.select | lesen | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · | · | ✓ | · | · | ✓ | · | · | ✓ | · |
| `projekte.select` projekte.select | lesen | ✓ | ✓ | ✓ | ✓ | · | · | ✓ | ✓ | ✓ | · | · | · | · | ✓ | ✓ | · |
| `psa.select` psa.select | lesen | ✓ | ✓ | ✓ | · | · | · | ✓ | · | · | · | · | ✓ | ✓ | · | ✓ | · |
| `rentabilitaet.select` rentabilitaet.select | lesen | ✓ | ✓ | ✓ | · | · | · | ✓ | ✓ | ✓ | · | · | · | · | · | ✓ | · |
| `schulungen.select` schulungen.select | lesen | ✓ | ✓ | ✓ | · | · | · | ✓ | · | · | · | · | ✓ | · | · | ✓ | · |
| `statistik.select` statistik.select | lesen | ✓ | ✓ | ✓ | · | · | · | ✓ | ✓ | ✓ | · | · | · | · | · | ✓ | · |
| `stellungnahmen.select` stellungnahmen.select | lesen | ✓ | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | ✓ | · |
| `todos.alle_lesen` todos.alle_lesen | lesen | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | ✓ | · |
| `unterkunft.select` unterkunft.select | lesen | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · | · | · | · | ✓ | · | · | ✓ | · |
| `urlaub.freigabe.select` urlaub.freigabe.select | lesen | ✓ | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | ✓ | · | · | ✓ | · |
| `urlaub.select` urlaub.select | lesen | ✓ | ✓ | ✓ | · | · | · | · | · | ✓ | · | · | ✓ | · | · | ✓ | · |
| `verlauf.select` verlauf.select | lesen | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | · | ✓ | · |
| `whatsapp.select` whatsapp.select | lesen | ✓ | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | ✓ | · |
| `zeitbefund.select` zeitbefund.select | lesen | ✓ | ✓ | ✓ | ✓ | · | · | ✓ | · | ✓ | · | · | ✓ | · | ✓ | ✓ | · |
| `fuhrpark.daten_lesen` Fuhrpark-Daten vollständig lesen | lesen | ✓ | ✓ | · | ✓ | · | ✓ | · | · | · | ✓ | ✓ | ✓ | · | · | ✓ | · |
| `lesen.thema.allgemein` Mitteilungen: Thema „Allgemein“ | lesen | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · | ✓ | · | · | ✓ | ✓ | · | · | ✓ | · |
| `lesen.thema.kraftstoff` Mitteilungen: Thema „Kraftstoff“ | lesen | ✓ | ✓ | ✓ | · | · | · | · | · | · | ✓ | · | · | · | · | ✓ | · |
| `lesen.thema.ln` Mitteilungen: Thema „LN“ | lesen | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | ✓ | ✓ | · |
| `lesen.thema.lohn` Mitteilungen: Thema „Lohn“ | lesen | ✓ | ✓ | ✓ | · | · | · | · | · | ✓ | · | · | · | · | · | · | · |
| `lesen.thema.material` Mitteilungen: Thema „Material“ | lesen | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | ✓ | · | ✓ | · |
| `lesen.thema.problem` Mitteilungen: Thema „Problem“ | lesen | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · | ✓ | · | · | ✓ | ✓ | · | · | ✓ | · |
| `kraftstoff.daten_lesen` Kraftstoff-Anfragen aller lesen | lesen | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · |
| `abschluss.summen_lesen` Monatssummen und Rentabilität lesen | lesen | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · |
| `lohn.betraege_lesen` Lohnbeträge je Person (Server) | lesen | ✓ | ✓ | · | · | · | · | · | · | ✓ | · | · | · | · | · | · | · |
| `lohn.saetze_lesen` Stundensätze und Lohnkonditionen lesen | lesen | ✓ | ✓ | · | · | · | · | · | · | ✓ | · | · | · | · | · | · | · |
| `personal.gesundheit_lesen` Gesundheitsunterlagen lesen | lesen | ✓ | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | ✓ | · | · | · | · |
| `verwaltung.daten_lesen` Verwaltungs-Daten vollständig lesen | lesen | ✓ | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | ✓ | · | · | ✓ | · |
| `lesen.bilanz.01` Wochenbilanz 01: Wochenübersicht | lesen | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · |
| `lesen.bilanz.02` Wochenbilanz 02: Stunden pro Funktion | lesen | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · |
| `lesen.bilanz.03` Wochenbilanz 03: Mitarbeiter der Woche | lesen | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · |
| `lesen.bilanz.04` Wochenbilanz 04: Kraftstoff (Euro-Beträge) | lesen | ✓ | ✓ | · | · | · | · | ✓ | · | · | ✓ | ✓ | · | · | · | ✓ | · |
| `lesen.bilanz.05` Wochenbilanz 05: Alle Einsätze pro Tag | lesen | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · |
| `lesen.bilanz.06` Wochenbilanz 06: Material im Einsatz | lesen | ✓ | ✓ | ✓ | ✓ | · | · | ✓ | · | · | · | · | · | ✓ | · | ✓ | · |
| `lesen.bilanz.07` Wochenbilanz 07: Ohne Leistungsnachweis | lesen | ✓ | ✓ | ✓ | ✓ | · | · | ✓ | · | · | · | · | · | · | ✓ | ✓ | · |
| `lesen.bilanz.08` Wochenbilanz 08: Ohne Rechnungsfreigabe | lesen | ✓ | ✓ | ✓ | ✓ | · | · | ✓ | · | · | · | · | · | · | ✓ | ✓ | · |
| `lesen.bilanz.09` Wochenbilanz 09: Doppelschichten | lesen | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · |
| `notation.daten_lesen` Notation vollständig lesen | lesen | ✓ | ✓ | ✓ | ✓ | · | · | · | · | · | · | · | · | · | · | ✓ | · |
| `verlauf.alle_lesen` Verlauf aller lesen | lesen | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | · |

Summe je Rolle: Admin 307 · GF 281 · TL 171 · EL 147 · UK 58 · FG 60 · Stat 78 · PM 58 · Lohn 94 · KS 73 · FP 73 · Verw 110 · Mat 58 · LN 74 · QM 149 · MA 0 (von 307).
<!-- <<< W4-ROLLEN-TABELLE -->

## 9. Smoke Staging 16 Rollen (27.10.2026): Menü sichtbar, Ansicht „Keine Berechtigung“

Gemessen im Staging-Verlauf (`event_log`, Aktion `zugriff_verweigert`, nur lesend): **keine einzige Lese-Sperre.** Jeder Eintrag war eine Schreib-Prüfung beim Öffnen. Es gab drei Arten:
* **Hintergrund-Schreibungen:** Präsenz des Plans, planFolger, FG-Aktualität.
* **Eine als Schreibung bewachte Lesung:** LN-Verlauf.
* **Schirme, die ihre Felder beim Öffnen sperren** (`useSchreibWache`): Sie schrieben bei jedem Öffnen einen Refus in den Verlauf.

Die Lösung kommt aus derselben Regel: `wache.still(porte)` urteilt wie die Wache, mit demselben Motiv, aber ohne Verlauf-Zeile. Ein Lesender versucht keine Hintergrund-Schreibung mehr. Die Handgeste bleibt voll bewacht (Spur + Motiv).

| # | Rolle | Ansicht | Ursache (gemessen) | Lösung | Test |
|---|---|---|---|---|---|
| 1 | master | Verlauf | keine Sperre: „Zugriff verweigert“ ist die Bezeichnung der Verlauf-Zeilen (Refus der anderen Rollen) | die Zeilen entstehen nicht mehr (siehe 3–17) | ⑩, hintergrund ①–⑤ |
| 2 | chefin | Verlauf | wie 1 | wie 1 | ⑩ |
| 3 | verwaltung | Stammdaten | `praesenzSetzen/-Verlassen` (plan) beim Öffnen | Präsenz `still`: nur wer planen darf, setzt die Pastille | ⑧, hintergrund ② |
| 4 | teamleiter | Kraftstoff | `praesenzSetzen` (plan) | wie 3; `kraftstoff.select` vorhanden | ⑩, hintergrund ② |
| 5 | teamleiter | Verlauf | `verlaufListe` (ln) als Schreibung bewacht; `aktualitaetPruefen` (FG) | `verlaufListe` ist Lesung (`ohneWache`); Aktualität `still` | hintergrund ③ |
| 6 | lohn | Kraftstoff | `praesenzSetzen` (plan) | wie 3; `kraftstoff.select` über 030200 | ⑩, hintergrund ② |
| 7–11 | projektmanager, material, fahrgemeinschaft, unterkunft, statistiker | Baustellen-Postfach | planFolger → `nachfuehren` (dateien) für jeden Entwurf | planFolger fragt still; der Refus wird gezählt, ohne Geste | hintergrund ④ |
| 12 | qm | Baustellen-Postfach | wie 7; dazu `fotoHinzufuegen` (Handgeste, richtig verweigert) | wie 7 | hintergrund ④ |
| 13 | qm | Dokumente & Scheine | `dokumentTypSpeichern`: Feldsperre beim Öffnen (useSchreibWache) | still; Felder bleiben gesperrt (nur lesen); `dokumente.select` über 030300 | hintergrund ⑤, ⑨ |
| 14 | qm | Schulungen | `schulungSpeichern` (Feldsperre) | wie 13; `schulungen.select` über 030300 | hintergrund ⑤, ⑨ |
| 15 | qm | PSA & Kleidung | `psaArtikelSpeichern`, `psaBestellungSpeichern` (Feldsperre) | wie 13; `psa.select` über 030300 | hintergrund ⑤, ⑨ |
| 16 | qm | Stundenlöhne | `lohnsaetzeSetzen`, `konditionenSetzen` (Feldsperre) | wie 13; Menü bleibt (Vorschlag „ausblenden“ zurückgezogen); `lohnsatz.select` war schon da | hintergrund ⑤, ⑨ |
| 17 | qm | Verlauf | `verlaufListe` (ln) | wie 5; `verlauf.select` vorhanden | hintergrund ③, ⑩ |

Der Hinweis „Keine Berechtigung: Rolle … darf im Bereich … nicht schreiben“ bleibt in den gesperrten Schirmen stehen: Er erklärt, warum die Felder grau sind (nur lesen). Der Wortlaut ist durch die LAUF-4-Kontrollen gepinnt.

## 10. Inhaber-Entscheide 27.10.2026 (Admin, Verwaltung, QM)

| Punkt | Vorher (gemessen) | Änderung | Migration / Code | Test |
|---|---|---|---|---|
| Administrator: nichts verweigert | alle Katalog-Rechte schon da (030200). Zwei RLS-Sperren, auch auf Staging: `profiles` nur „self read“; `interne_post` ↔ `interne_post_empfaenger` endlos rekursiv | `profiles`: Lesen mit `sonder.vollzugriff`; Rekursion über SECURITY-DEFINER-Funktionen aufgelöst (gleiche Regel); der Administrator liest alle interne Post | `20261028030400_w4_administrator_sieht_alles.sql` | alle-rollen ⑦ (jede Tabelle, jede Zeile), einheit ⑨ |
| Verwaltung: anlegen + einladen | Rechte waren schon da: `mitarbeiter.write`, `schreiben.verwaltung` (öffnet `app:stammdaten`), `sonder.mitarbeiter_einladen` (Edge admin-accounts: EINLADE_ROLLEN + Recht). Der „Keine Berechtigung“ war die Präsenz | Präsenz still (siehe §9) | torwache/planung | alle-rollen ⑧, hintergrund ② |
| QM: alle Menüs, nur lesend | 14 Menüs | jedes Menü, System-Health eingeschlossen (Koordination 27.10.: „auch System-Health/Diagnose lesend“; die Ansicht öffnet mit `nurLesen`, jede Geste ist gesperrt), und jedes Leserecht. Ausgenommen: `lohn.betraege_lesen`, `personalkosten.select`, `personal.gesundheit_lesen`, `dokumente.medizinisch.select`, `lesen.thema.lohn` (Ansicht offen, Werte maskiert), dazu `dateien.select` (das Datei-Register führt auch `au`-Zeilen; Frage an RLS-Lesen offen). A5: `lohnsatz.select` und `lohn.saetze_lesen` werden QM entzogen, `lohn.saetze_lesen` dem Einsatzleiter (keine Sätze je Person). **Kein** neues Schreibrecht | `20261028030300_w4_qm_alles_lesend.sql` | einheit ⑧ (nur Menü/Lesen), alle-rollen ⑨ |

Bestehende QM-Schreibrechte (unverändert, aus dem Code-Standard): Audit-Mappe, Nachfassen, Nichtkonformitäten (bewerten, Maßnahmen, melden), QM-Freigabe, LN anfordern, Berichte, Koordination, Dokumentation, Nachrichten, Meldungen, Lesequittung, Akte (seit `20261029144000_r33_qm_ohne_akte.sql` entzogen), Dokument senden. Ob „nur lesend“ auch diese eigenen QM-Werkzeuge schließen soll, ist ein Fachentscheid.

Weitere Punkte der Rollen-Prüfung (Koordination 27.10.2026, „A5, A9, A10: JA, sofort“):
* **A9:** `rolle_v2(text)` ist tot (von niemandem gerufen; kannte nur 11 Rollen). Sie leitet jetzt auf `rolle_aus_drole` weiter und ist für `authenticated` nicht mehr ausführbar. Migration `20261028030500_w4_rolle_v2_tot.sql`. `einsatzplaner` bleibt als Enum-Rest ohne Profil.
* **A4 (geklärt mit RLS-Lesen, 27.10.2026):** `verwaltung.daten_lesen`, `fuhrpark.daten_lesen` und `verlauf.alle_lesen` bleiben bei allen 15 Profilen. `state:verwaltung` und `state:fuhrpark` werden in JEDER Dispo-Sitzung global geladen (App.jsx: vwAssistent, Schale/Lage-Fakten, FuhrparkWaechter). Ein Entzug träfe die Schale (z. B. Plan-Sperre „Dokument fehlt“), nicht nur das Modul. `notation.daten_lesen` bleibt ebenfalls bei allen 15: plan, postfach und dokumentation lesen es mit, und diese Menüs haben alle 15. Erst wenn die globalen Lader auf benannte Teil-Lesungen umgestellt sind, kann die Saat auf die Modul-Rollen schrumpfen.
* **dateien.select:** RLS-Lesen bestätigt, dass die Tabelle `dateien` alle `file:*`-Inhalte spiegelt (auch AU, ärztliche Dokumente, Lohndateien), ungeschützt. Die Korrektur baut RLS-Lesen (Migration 040790 auf fix/r31-stammdaten-pin). Danach kommt `dateien.select` wieder an Postfach/Datencenter.
* **QM-Schreiben (Inhaber, 27.10.2026):** „QM behält seine eigenen QM-Schreibgesten laut Wortlaut 287 … Schreiben NUR diese QM-Bereiche“. Belegt aus Wortlaut 287 („il propose, il n'ordonne pas“), dem QM-Konzept §11 („trois domaines et pas un de plus“) und `roles.js`:
  * QM schreibt in seinen Bereichen `qm_freigabe`, `nichtkonformitaet`, `nichtkonformitaet_massnahme`, `nichtkonformitaet_melden`, `audit_mappe` und `nachfassen`. `akte` (Audit-Probe, Nachweis-Paket) nicht mehr: R3.3 (Inhaber, Etappe 2 Punkt 1) entzieht QM `schreiben.akte` — `20261029144000_r33_qm_ohne_akte.sql`, Bank `src/__tests__/w4/r33-qm-ohne-akte-pglite.test.js`.
  * Es bleiben die eigenen Kommunikations-Quittungen: `nachrichten`, `meldungen`, `lesequittung`, `berichte_lesen`.
  * Entzogen werden `ln_anforderung`, `dokumentation`, `koordination` und `dokument-senden` (030300 ③).
  * **Baustellenkontrolle (Inhaber 27.10.2026: „QM behält Baustellenkontrollen, QM bekommt NICHT durchfuehrung“):** Korrektur nach Messung (Wortlaut 236 / 250 ⑤): Die Baustellenkontrolle ist das Phase-C-Schirm der Akte — Knopf für alle Profile, „ouvrir la Kontrolle n’est PAS un domaine“; sie schreibt über `akte` (QM seit R3.3 nicht mehr: `20261029144000_r33_qm_ohne_akte.sql`; QM zeichnet über `checkliste_abzeichnen` ab), das Abzeichnen eines Checklisten-Punktes über `projekte`. `kontrolleRepository` (`state:elkontrolle`, `durchfuehrung`) ist die Präsenzkontrolle des Einsatzleiters — NICHT die Baustellenkontrolle. Der zwischenzeitliche Bereich `schreiben.baustellenkontrolle` (030600) ist deshalb zurückgenommen. Offen: QM ohne `projekte` kann Checklisten-Punkte nicht abzeichnen.
  * **A14 Checklisten-Punkt abzeichnen (Koordinator 27.10.2026, Note 29 „wer kontrolliert hat, zeichnet ab“):** eigener schmaler Bereich `schreiben.checkliste_abzeichnen` = heutige `projekte`-Halter (Administrator, GF, Statistiker, Projektmanager) + QM (Migration 20261028030900). `aktenRepository.punktGeprueft` und das Phase-C-Schirm prüfen diesen Bereich; Server-Matrix `state:akten` = projekte ∪ checkliste_abzeichnen (der Server sieht nur den Schlüssel). Die Ableitung der Matrix kennt die Hand-Garde als verifizierte Paarung (`HANDGARDE`, Beleg im Quelltext). Bank ⑨d: QM ja, Kraftstoff/Teamleiter nein, Projektmanager ja.
  * **QM ohne personenbezogene Ganz-Zeilen (Koordinator 27.10.2026):** 030300 ② gibt QM kein `personal.*`, `lohn.*`, `lohnsatz.*`, `*gesundheit*`, `*medizin*` (Menüs ausgenommen). Gemessen vorher: QM hatte `personal.select` (ganze Akte, Geburtstag/Notfall in den Stammdaten) und `lohn.select`. Die Akte liest QM über `personal.akte_lesen` (030800, Projektion 040820 von RLS-Lesen).
  * **A12 Lohn-Menüs für QM (Koordinator 27.10.2026):** QM behält die Menüs Lohn, Lohn-Monat, Löhne, Lohn automatisch und Kostenmodell, aber ohne Beträge je Person. `personalkosten.select` gehört wieder QM: `state:lohnkosten` ist das Aggregat (Kostenmodell hat Daten). In den vier Lohn-Ansichten steht oben „Beträge je Person nur für Lohn, Geschäftsführung und Administrator“ (`LohnBetragHinweis`, App.jsx zeilenneutral) für jeden ohne `lohn.betraege_lesen` und `lohn.select`. Keine maskierte Lohn-Projektion in 3.2. Bank: rollen-16 A12 (jetzt `it`).
  * **QM-Schreibbereiche (Koordinator 27.10.2026):** QM behält `dokumentation` und `koordination` (Audit-Probe, Nachfassen, Qualitätsbericht — gemessen: ohne sie brechen QM-eigene Gesten); ohne `ln_anforderung` und `dokument-senden`.
  * **dateien.select an Postfach/Datencenter (27.10.2026):** gekoppelt, seit 040790 (Register folgt den Dateiregeln) und 040800 (Gesundheit scharf) im Stand sind.
  * **Personalakte für QM (Inhaber, 27.10.2026, r32):** „LESEN, aber OHNE € und OHNE Gesundheit“. `personal.select` gibt heute die ganze Zeile `state:personalakte` — QM bekommt es daher NICHT (030300 ② Ausnahme + Löschen). Die Projektion (Akte ohne €/Gesundheit, eigenes Recht) baut RLS-Lesen in ihrer Lesematrix; danach wird QM mit diesem Recht gesät.
  * **A7-Rest „Alle Aufgaben“ (todosall):** `todos.uebersicht` ist KEIN Leserecht (gibt auch UPDATE auf alle Aufgaben und Schreiben in den fünf Tochtertabellen). Daher eigenes Leserecht `todos.alle_lesen` (Migration 20261028030700): nur die SELECT-Policies von `todos` und Töchtern nehmen es an; gekoppelt an das Menü `todosall`. Bank ⑨c: Menü-Halter = Leserecht-Halter, QM liest fremde Aufgabe, ändert sie nicht.
  * **A11 Diagnose (QM, nurLesen):** der Server verbirgt `backup:*` (config.write); die Ansicht sagt jetzt „Inhalt nur für den Administrator“ statt „—“. Bank: w4-diagnose-sicherung-nur-admin.
  * **Stundenkonto:** `lohn.vertragsstunden_pflegen` im Katalog (Gruppe Lohn); Saat 1:1 aus 20261028040000 (Administrator, GF, Lohn — wer heute `schreiben.lohn` hat; GF ist dort unentziehbar).
* **A10: nicht umgesetzt, Konflikt gemeldet.** (a) Der Statistiker ohne Themen ist ein früherer Entscheid (n°51, `audit.themen-leer`: „le Statistiker n'a AUCUN sujet — c'est le catalogue qui le dit“; ebenso `agenten-rollen-mitteilungs-themen`). (b) `qm` in `ROLLEN_DEF` lässt die Bank n°53 (`interaktion.cloche-tous-profils` ⑦) rot werden: QM ist nirgends Empfänger eines Ereignisses, seine Glocke läutet nie. Beides braucht einen Fachentscheid; eine Glocke für QM wäre ein eigenes Los.

## 11. Module je Profil — die Karte

Inhaber (über die Koordination, 27.10.2026): Der Administrator stellt je Profil jedes Modul auf **Kein Zugriff / Lesen / Schreiben / Lesen + Schreiben**. Ort: Stammdaten → „MODULE JE PROFIL“ (`src/modules/rechte/ModuleJeProfil.jsx`). Es ist keine zweite Quelle: Der Modus wird aus `role_permissions` gelesen und über `rechte_setzen` gespeichert (nur Administrator, mit Journal).
* **Lesen:** gibt `ansicht.<modul>` und die Leserechte der Spalte „Lesen gibt“.
* **Schreiben:** gibt die Schreib-Bereiche der letzten Spalte.
* **Kein Zugriff:** Das Menü geht weg. Ein Leserecht geht nur weg, wenn kein anderes sichtbares Modul des Profils es braucht. Ein Schreib-Bereich geht nur weg, wenn kein anderes Modul im Schreib-Modus ihn teilt; sonst zeigt die Vorschau „bleibt — auch Schreiben in …“.
* **Gemeinsame Schreib-Bereiche:** Die acht Verwaltungs-Module teilen `schreiben.verwaltung`, die elf Fuhrpark-Module `schreiben.fuhrpark`. „Schreiben“ gilt dort für die ganze Gruppe; die Vorschau sagt es.
* **„nie über Lesen“** (KOPPLUNG_NIE: Beträge, Sätze, Gesundheit, Rechte, Config): Diese Rechte bleiben ein eigener Haken in „ALLE RECHTE“. Die Ansicht öffnet maskiert.
* **Administrator:** jedes Modul, gesperrt.
* **Geschäftsführung:** Schreiben ist fest (alle Schreib-Bereiche sind für die GF nicht entziehbar). Angeboten werden nur „Schreiben“ und „Lesen + Schreiben“.
* **„Nur Schreiben“ ohne Menü:** Keine der 68 Ansichten ist ein reines Eingabe-Modul (Muster MA-Tankbeleg). Alle zeigen Liste und Eingabe im selben Schirm. „Schreiben“ ohne „Lesen“ heißt daher: Das Menü ist weg, die Schreib-Bereiche wirken dort, wo das Profil sie aus anderen Schirmen erreicht (z. B. Knöpfe in geteilten Ansichten). Ein eigener Eingabe-Schirm je Modul wäre ein Umbau. **Liste „geht nicht ohne Umbau“: alle Module mit Schreib-Bereich.**
* Grundlage der Spalte „Lesen gibt“ ist die Domänen-Tabelle der Rollen-Prüfung (`fix/r31-rollen-16`, docs/W4-ROLLEN-16.md §2). `monat` liest keine Tabelle (nur `istGeschlossen`, KV).
* Bank: `src/__tests__/w4/w4-module-je-profil-pglite.test.js` (15 Rollen × 68 Module × jeder mögliche Modus; Server `hat_recht` = Tabelle = Bildschirm `ansichtenVon`; danach Rückstellung) und Render-Test (alle 16 Rollen, ein Feld je Modul, Administrator gesperrt).

<!-- >>> W4-MODUL-TABELLE (generiert: node scripts/w4/rollen-tabelle.mjs --schreiben) -->
| Gruppe | Modul | Lesen gibt | nie über Lesen | Schreiben gibt |
|---|---|---|---|---|
| Planung | Wochenplan (`plan`) | `plan.select` | — | `schreiben.plan`, `schreiben.einsatz_freigabe` |
| Planung | Wochen-Übersicht (`quartal`) | `plan.select` | — | — (nur Lesen) |
| Planung | Wochenbilanz (`bilanz`) | `plan.select` | — | — (nur Lesen) |
| Planung | Datencenter (`datencenter`) | `dateien.select` | — | `schreiben.dateien` |
| Planung | Baustellen-Postfach (`postfach`) | `dateien.select` | — | `schreiben.dateien`, `schreiben.tankbeleg_zuordnung` |
| Planung | Notation & Stellungnahme (`notation`) | `stellungnahmen.select`, `notation.daten_lesen` | — | `schreiben.notation` |
| Steuerung | Cockpit (`cockpit`) | `plan.select` | — | — (nur Lesen) |
| Geschäftsführung | Zahlen-Cockpit (`gfcockpit`) | `plan.select` | — | — (nur Lesen) |
| Geschäftsführung | Berichte (`berichte`) | `berichte.select` | — | `schreiben.berichte_lesen` |
| Smart | Entscheidungen (`entscheidungen`) | — | — | `schreiben.entscheidung`, `schreiben.entscheidung_vorschlag` |
| Steuerung | Monat & Statistik (`monat`) | — | — | `schreiben.bestaetigung` |
| Steuerung | Kosten & Erlöse (`finanzen`) | `rentabilitaet.select` | — | — (nur Lesen) |
| Statistik | Rentabilität je Baustelle (`rentab`) | `statistik.select`, `rentabilitaet.select` | — | — (nur Lesen) |
| Statistik | Kosten-Zuordnung (`statzuord`) | `statistik.select` | — | `schreiben.kosten` |
| Statistik | Kostenmodell (`statkosten`) | — | — | — (nur Lesen) |
| Statistik | Wirtschaft (`defizit`) | `statistik.select` | — | — (nur Lesen) |
| Koordination | Koordination (`koord`) | — | — | `schreiben.koordination` |
| Koordination | Alle Aufgaben (`todosall`) | `todos.alle_lesen` | — | `schreiben.koordination` |
| Koordination | Ziele (`ziele`) | — | — | `schreiben.ziele` |
| Koordination | Überwachung (`ueberwachung`) | — | — | `schreiben.koordination` |
| Koordination | Meine Aufgaben (`todos`) | — | — | `schreiben.koordination` |
| Kraftstoff | Kraftstoff (`fuel`) | `kraftstoff.select` | — | `schreiben.kraftstoff` |
| Fuhrpark | Fahrzeugliste (`fzliste`) | `fuhrpark.select`, `fuhrpark.daten_lesen` | — | `schreiben.fuhrpark` |
| Fuhrpark | Auto ↔ Mitarbeiter (`fzzuord`) | `fuhrpark.select`, `fuhrpark.daten_lesen` | — | `schreiben.fuhrpark` |
| Fuhrpark | Übergabe-Protokolle (`fzprotokoll`) | `fuhrpark.select`, `fuhrpark.daten_lesen` | — | `schreiben.fuhrpark` |
| Fuhrpark | Fahrzeugpostfach (`fzpostfach`) | `fuhrpark.select`, `fuhrpark.daten_lesen` | — | `schreiben.fuhrpark` |
| Fuhrpark | Führerscheine (`fzfuehrerschein`) | `fuhrpark.select`, `fuhrpark.daten_lesen` | — | `schreiben.fuhrpark` |
| Fuhrpark | ADAC (`fzadac`) | `fuhrpark.select`, `fuhrpark.daten_lesen` | — | `schreiben.fuhrpark` |
| Fuhrpark | TÜV & Wartung (`fzwartung`) | `fuhrpark.select`, `fuhrpark.daten_lesen` | — | `schreiben.fuhrpark` |
| Fuhrpark | Ereignisse (`fzereignis`) | `fuhrpark.select`, `fuhrpark.daten_lesen` | — | `schreiben.fuhrpark` |
| Fuhrpark | Fahrten je Fahrzeug (`fzfahrten`) | `fuhrpark.select`, `fuhrpark.daten_lesen` | — | `schreiben.fuhrpark` |
| Fuhrpark | Versicherung (`fzversicherung`) | `fuhrpark.select`, `fuhrpark.daten_lesen` | — | `schreiben.fuhrpark` |
| Fuhrpark | Kfz-Kosten (`fzkosten`) | `fuhrpark.select`, `fuhrpark.daten_lesen` | — | `schreiben.fuhrpark` |
| Material | Material (`material`) | `material.select` | — | `schreiben.material` |
| Material | Material-QR (`matverfolgung`) | `material.select` | — | `schreiben.material` |
| Leistungsnachweise | Leistungsnachweise (`ln`) | `ln.select` | — | `schreiben.ln`, `schreiben.ln_anforderung`, `schreiben.dokument_archivieren` |
| System | Speicher (`speicher`) | `ln.select` | — | — (nur Lesen) |
| Kommunikation | WhatsApp (`wa`) | `whatsapp.select` | — | — (nur Lesen) |
| Kommunikation | Bestätigungen (`unbest`) | `durchfuehrung.select` | — | `schreiben.bestaetigung` |
| Kommunikation | Durchführung (`durchfuehrung`) | `durchfuehrung.select` | — | `schreiben.durchfuehrung` |
| Kommunikation | Mitteilungen (`msgs`) | `mitteilungen.select` | — | `schreiben.nachrichten` |
| Kommunikation | Anträge (`antr`) | — | — | `schreiben.antraege` |
| Kommunikation | Abwesenheiten (`abwesenheiten`) | — | — | `schreiben.abwesenheit` |
| Lohn | Lohn (automatisch) (`lohnauto`) | — | `lohn.select` | `schreiben.lohn` |
| Lohn | Lohnabrechnungen (`lohn`) | — | `lohn.select` | `schreiben.lohn`, `schreiben.lohn_abzuege`, `schreiben.lohn_export` |
| Lohn | Lohn-Monat (`lohnmonat`) | — | `lohn.select` | `schreiben.lohn`, `schreiben.buero`, `schreiben.zeitbefund` |
| Lohn | Stundenlöhne (`loehne`) | — | `lohnsatz.select` | `schreiben.lohn` |
| Protokoll | Dokumentation (`dokumentation`) | `dokumentation.select` | — | `schreiben.dokumentation` |
| Protokoll | Verlauf (wer hat was getan) (`verlauf`) | `verlauf.select` | — | `schreiben.verlauf` |
| Projekte | Projekte & Nachträge (`projekte`) | `projekte.select` | — | `schreiben.projekte`, `schreiben.nachtrag`, `schreiben.nachtrag_entscheiden` |
| System | System-Health (`diagnose`) | — | — | — (nur Lesen) |
| Verwaltung | Stammdaten (`stamm`) | `mitarbeiter.select`, `verwaltung.daten_lesen` | — | `schreiben.verwaltung`, `schreiben.stammdaten_import` |
| Personal & Kosten | Dokumente & Scheine (`dokumente`) | `dokumente.select`, `verwaltung.daten_lesen` | — | `schreiben.verwaltung` |
| Personal & Kosten | Schulungen (`schulungen`) | `schulungen.select`, `verwaltung.daten_lesen` | — | `schreiben.verwaltung` |
| Personal & Kosten | Urlaub (`urlaubverw`) | `urlaub.select`, `verwaltung.daten_lesen` | — | `schreiben.verwaltung`, `schreiben.abwesenheit` |
| Personal & Kosten | Bestätigungen (Personal) (`bestaetigungen`) | `plan.select` | — | `schreiben.verwaltung` |
| Personal & Kosten | Kosten (`kosten`) | `kosten.select`, `verwaltung.daten_lesen` | — | `schreiben.verwaltung` |
| Personal & Kosten | PSA & Kleidung (`psakleidung`) | `psa.select`, `verwaltung.daten_lesen` | — | `schreiben.verwaltung` |
| Personal & Kosten | Medizin. Unterlagen (`medizinisch`) | `verwaltung.daten_lesen` | `personal.gesundheit_lesen` | `schreiben.verwaltung` |
| Unterkunft & Fahrten | Unterkunft (`unterkunft`) | `unterkunft.select` | — | `schreiben.unterkunft` |
| Unterkunft & Fahrten | Fahrgemeinschaft (`fahrgemeinschaft`) | `fahrgemeinschaft.select` | — | `schreiben.fahrgemeinschaft` |
| Qualität | QM-Übersicht (`qmcockpit`) | — | — | `schreiben.qm_freigabe`, `schreiben.nachfassen` |
| Qualität | Abweichungen & Maßnahmen (`abweichungen`) | — | — | `schreiben.nichtkonformitaet`, `schreiben.nichtkonformitaet_massnahme`, `schreiben.nichtkonformitaet_abschluss`, `schreiben.nichtkonformitaet_melden` |
| Qualität | Audit-Mappe (`auditmappe`) | — | — | `schreiben.audit_mappe` |
| Team | Mein Konto (`konto`) | — | — | — (nur Lesen) |
| Team | Showroom (`showroom`) | — | — | — (nur Lesen) |
| Smart | Josan-Assistent (`assistent`) | — | — | — (nur Lesen) |
| Smart | Lage (`lage`) | — | — | — (nur Lesen) |
<!-- <<< W4-MODUL-TABELLE -->
