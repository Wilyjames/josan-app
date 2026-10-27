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

| Menü | gekoppeltes Leserecht | durch 030200 gegeben an |
|---|---|---|
| Kraftstoff (`fuel`) | `kraftstoff.select` | Lohn, Qualitätsmanagement |
| Verlauf (`verlauf`) | `verlauf.select` | Qualitätsmanagement |
| — (Administrator hat alles) | `kraftstoff.doppelbeleg_freigeben`, `lohn.saetze_lesen`, `lohn.vertragsstunden_pflegen`, `lohnklaerung.antworten`, `material.status`, `personalkosten.select`, `sonder.plan_mit_auto`, `sonder.uk_suche_sehen`, `sonder.zeit_nachtrag` | Administrator |

Rückroll der Kopplung: `delete from public.role_permissions where (rolle, permission) in (('lohn','kraftstoff.select'), ('qualitaetsmanagement','kraftstoff.select'), ('qualitaetsmanagement','verlauf.select'));` (oder in der Matrix die drei Haken entfernen — das Menü geht dann mit).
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
