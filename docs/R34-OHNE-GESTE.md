# R3.4 · fix/r34-ohne-geste — Schreibungen beim Öffnen einer Ansicht

Auftrag (Koordinator, Inhaber 27.10.2026): beim bloßen Öffnen jeder Ansicht für jede Rolle
0 Schreibversuche. Grundlage: lesender Prod-3.3-Rundgang (Deploy-Agent, 16 Rollen, jeder
Nicht-GET gesperrt und gezählt). `glocke_senden` und `state:dokumente`/`dokument_setzen`
liegen beim Perf-Agenten und sind hier nicht angefasst.

## Je Endpunkt: Quelle → Fix → Bank

| Prod 3.3 | Quelle | Fix | Bank |
|---|---|---|---|
| „Bündel“ master/chefin (PATCH baustelle_delete_audit, kaskade_journal, eventlog, dispoprofiles, lohnkosten …) + `baustellen_loeschlauf_oeffnen` 2 + `divergenz_setzen` 2 | Offene Baustellen-Kaskade in Prod; `OfflineLeiste` spielt sie bei jedem `setVerlaufAkteur` (App.jsx-Effekt auf dispoProfiles/stammdaten → fast jede Navigation). Die Abklingzeit stand nur im Journal; ein gesperrter/abgebrochener PATCH löst sich in der Warteschlange auf, die Marke kam nie an. | `lib/kaskade-journal.js`: Sperre im Speicher je Seite (Journalstand unverändert → schläft bis zur Abklingzeit). Koordinator-Entscheid: keine Geste (Inhaber-Order 16./22.10 „automatisch, ohne OK“), höchstens 1 Versuch je Seite und Kaskade, benannte Ausnahme `kaskade_wiederaufnahme` in der Wächter-Bank. | `src/lib/__tests__/r34-kaskade-sturm-ohne-journalmarke.test.js` ①–③ |
| `app_state_eigen_schreiben[state:dispoprofiles]` 137, PATCH dispoprofiles | Selbst-Eintragung ins Dispo-Verzeichnis (App.jsx `dispoEintragFaellig`): die Testkonten haben keinen Eintrag; gesperrt → jede neu geladene Liste schreibt erneut. | Koordinator-Entscheid: keine Client-Ausnahme. Der Eintrag entsteht SERVERSEITIG: Migration `20261029165000` (Trigger `trg_96_dispo_verzeichnis` auf `profiles`, insert/update von drole/email; rejouierbarer Backfill für bestehende Konten ohne Eintrag; kein neues Recht). App.jsx schreibt beim Öffnen nicht mehr (zeilenneutral); `roles.js` meldet zusätzlich „versucht“ statt erneut. | `src/__tests__/r34-dispo-verzeichnis-serverseitig-pglite.test.js` ①–⑤; `src/lib/__tests__/r34-dispo-verzeichnis-einmal-je-sitzung.test.js`; n307, axe-r06 |
| POST app_state `geo:<hash>` 70 | `lib/geo.js` cacheSchreiben füllt den Geocoding-Cache beim Rendern (Fahrgemeinschaft, Unterkunft, Kraftstoff-km …). | Koordinator-Entscheid (2+): nur mit Dispo-Profil (MA: nur Speicher), 1 Versuch je Adresse und Seite (`GEO_VERSUCHT`, auch bei Fehlschlag/gleichzeitig); benannte Ausnahme `cache_fuellung` (≤ 1 POST je neuer Adresse). | `src/lib/__tests__/r34-geo-cache-ein-versuch-je-adresse.test.js` |
| `plan_woche_schreiben` 2 (einsatzleiter Start, teamleiter abweichungen) | Read-Repair `planung.js#tabellenAbgleichen` („KV gewinnt“) auf dem LESEWEG. | Abgeschaltet (`quellenRegister` planung.abgleichBeimLesen.aktiv = false). Siehe Karlsruhe unten. | `src/data/__tests__/r34-plan-ohne-read-repair.test.js` |
| `app_speicher_statistik` 2, `app_state_praefix_marken` 23 | Lese-RPCs per POST (Diagnose › Speicher; Plan/Unterkunft Archiv-Marken). | Benannt in `src/lib/leseAufrufe.js` (LESE_RPCS); Bank liest die Liste. | `src/__tests__/r34-lese-aufrufe-pglite.test.js`: jede genannte RPC ist STABLE/IMMUTABLE |
| `admin-accounts` 8 | Edge-Funktion `action: "list"` (Diagnose, Konto, Stamm) — Lesen per POST. | Benannt (`LESE_FUNKTIONEN`); alle anderen Aktionen zählen. | dito ③ |
| Wächter-Welt: PATCH `state:msgs` 468 (alle MA am Geburtstag) | App.jsx-Effekt legte den Geburtstagsgruß beim Öffnen in die Boîte. | Der Gruß wird nur ANGEZEIGT (`msgsSicht`) und entsteht beim ersten Griff in die Boîte (`setMsgsSicht`); `dispoUnread` zählt ihn mit. Zeilenneutral. | s023-4-geburtstag, n302, n303 (angepasst) |
| Wächter ohne Vorlauf: PATCH `state:conf`/`wa`/`conf2`/`durchfuehrung` je Boot | `confGeladen` & Co. schrieben die normalisierte Schlüsselkarte zurück (`if(n!==v)sSet`). | Normalisierung nur im Speicher; die Karte geht mit der nächsten Geste. | `src/lib/__tests__/r34-waechter-ohne-vorlauf.test.js` ③ |
| Wächter ohne Vorlauf: POST `state:anschlaege` (MA, lohn) + `zugriff_verweigert` | `migriereVomLegacy` beim Boot: Akteur noch unbekannt → jeder migrierte; nach dem Profil fragte lohn die Porte (Refus = eventlog-Zeile). | Ohne Profil WARTET die Migration (`aufAkteur`); danach dieselbe stille Frage wie `bootVorab` (`brettMigrationErlaubt`). Mit Recht (teamleiter …) bleibt es `erststart`. | dito ①② |
| Wächter ohne Vorlauf: `zugriff_verweigert` unterkunft/`kandidatHinzufuegen` (teamleiter, lohn) | `UnterkunftWaechter` inscrivait des candidats pour tout profil; la porte refusait et écrivait sa trace. | Stille Frage `torWache("unterkunft").still(…)`: ohne Recht keine Inscription, kein Retrait. | dito ④ |
| POST `state:smart-bilanz` (Wochenbild) | Momentaufnahme der Lage (App.jsx `bilanzGefragt`); bei Fehlschlag fragte jeder Render erneut. | Koordinator 28.10: benannte Ausnahme `wochenbild` — 1 Versuch je Seite und KALENDERWOCHE (`wocheVon`), nur `sonder.josan_bilanz`, nur ohne Foto der Woche (`wochenbildFaellig`). | `src/modules/statistik/__tests__/r34-ausnahmen-wochenbild-lohnablage.test.js` ②③ |
| POST `state:lohnkosten` (+ eventlog `lohnkosten_hinterlegt`) | Eröffnungs-Dépôt der Rentabilität (`lohnkostenAblegen`); rechnete jeder Render neu, kam ein gesperrter PATCH immer wieder. | Koordinator 28.10 (Option A): benannte Ausnahme `lohnkosten_ablage` — nur mit `schreiben.lohnkosten_ablage` (still), nur bei Änderung (`gleich`), 1 Versuch je Periode, Inhalt (Hash) und Seite (`ABLAGE_VERSUCHT`). | dito ①③; r33-e2-lohnablage (angepasst) |
| ECRAN-TEST (4)–(6): `glocke_senden` beim Öffnen (qm/abweichungen 8, auditmappe 4, projekte 3, postfach 1, msgs 1; Statistik/Rentabilität 4; Start nach Login 1 bei chefin, verwaltung, teamleiter, projektmanager, fahrgemeinschaft, qm) | Nicht die Ansichten (dort nur Gesten), sondern (a) die sechs Wächter der Shell (Material, Fuhrpark, Kraftstoff, Abwesenheit, Koordination, Unterkunft): erster Tour jeder Seite sendete das ganze Soll — die Session-Mitte `schonGesendet` war leer; ein Refus wurde mit Backoff in der gerade offenen Ansicht wiederholt; (b) `WirtschaftCockpit`: jede Alarm-Zeile ein eigenes `sende` bei jeder Neuberechnung; (c) Ablauf-Pass nach dem Login (`dokumentAblaufMelden`, nur Profile mit `meldungen` — daher nicht fuhrpark). | `sendeAlle(lot, { nurNeue: true })`: zuerst lesen, was der Server schon hat (`glocke_meldungen`, benannte Lese-RPC), senden NUR Neues/Geändertes — im eingeschwungenen Zustand 0. Ein Rechte-Refus (42501/403/Porte) wird nicht automatisch wiederholt (`waechterTor`, Material, Koordination). Wirtschafts-Alarme: ein Lot je Inhalt und Seite. Ablauf-Pass: `melde(…, { nurNeue })`. Bank: Prod-Lage mit `read_from.notifications = tables` (vorher sah die Bank nur `state:notifv2`). Kein neues Recht, keine Migration. | `src/modules/notifications/__tests__/r34-glocke-ohne-geste.test.js` ①–⑤; agenten-r17, k322, perf-wp1-ablauf (angepasst) |
| Vorlauf (master, frische Welt): 27 Einmal-Migrationen | Brett → Anschläge, Lesungen, Unterkunft-Entscheidungen, notifv2, Geburt der Plan-Dokumente, ihre Spuren. | Koordinator: benannte Ausnahme `erststart` — läuft nur, wenn die Marke fehlt, nur mit Recht, idempotent; zählt NUR im Vorlauf. Danach (Prod-Lage, Marken gesetzt) jede Rolle 0. | Bank-Vorlauf (Ausgabe „Erststart N, sonstige M“) |

## Zusatz-Los Karlsruhe (Koordinator)

Befund Prod: 20:15:03Z „( FSG ) Karlsruhe“ gelöscht, 20:16:13 `plan_tabellen_nachgezogen`
für 12.10–18.10.26 fügt alles wieder ein; gleiches Muster 25.10 „( FSG ) Bruchsal“; Kaskade
BEENDET 20:15:05, `kaskade_wiederaufgenommen` 20:15:06.

Ursache: `baustelle_tabellen_loeschen` löscht aus den Tabellen ALLER Wochen, die Geste
schreibt nur die geladenen Wochen (Startfenster) neu. Die KV-Kopie `plan:week:12.10-18.10.26`
behielt die Baustelle; die nächste Lesung (Read-Repair „KV gewinnt“) schrieb sie zurück.
Die „Wiederaufnahme“ um :06 hatte die Liste während der Geste gelesen (Intention noch offen),
ausgelöst über `aufAkteur`, als die Geste dispoprofiles schrieb.

1. (1a) ZURÜCKGENOMMEN (Inventar 27.10): Kästen aus KV-Wochen außerhalb des Fensters zu
   entfernen, ohne ihre `tag|bi`-Nebendaten neu zu nummerieren, hätte Bezüge auf Nachbar-
   Kästen verschoben. Die Wiederkehr ist durch das Abschalten des Read-Repairs gestoppt; die
   veraltete KV-Kopie dieser Wochen wird nie mehr in die Tabellen geschrieben. Die vollständige
   Lösung (alle Wochen im Löschplan, Umnummerierung inklusive) gehört zum Los „alles der Baustelle“.
2. (2) Eine geschlossene Kaskade wird nie wieder aufgenommen: Relesen vor dem Lauf, und die
   Geste dieser Seite meldet sich (`kaskadeLaeuftHier`). Bank: r34-kaskade ④a/④b.
3. (3) Löschen → Lesen → bleibt weg: r34-plan-ohne-read-repair ①+② (Baustelle nur im KV: Lesen zeigt die Tabellen, schreibt nichts).
4. Read-Repair beim Lesen für planung AUS — unter den drei Bedingungen des Koordinators:
   - (i) Schreiber, die nur den KV `plan:week:*` schreiben (Inventar):
     - App, Tabellen-Modus: `writeWeek`/`writeWeekZusammengefuehrt` → `plan_woche_schreiben` + KV-Kopie (beides). Offline wirft der Tabellenweg; KEIN reiner KV-Weg.
     - App, Dernier-Souffle `vormerkenWeek` → Warteschlange → Rejeu nur KV. **Nachgezogen:** `storage.js#aufRejeu` (zeilenneutral) + `planung.js#rejeuInDieTabellen` (nur bei Abweichung, nie ärmer). Bank r34-plan-ohne-read-repair ③.
     - Excel-Import am Schirm (`dispoSchreiben`) → `planungRepository.writeWeek` → beides.
     - Kaskade: Fenster-Wochen über die Geste (beides), Tabellen aller Wochen über `baustelle_tabellen_loeschen`; KV außerhalb des Fensters bleibt veraltet (siehe 1a).
     - `scripts/dispo/woche-ersetzen.mjs` (inkl. `--wiederherstellen`) und `scripts/v10/balayage/excel-import-zuruecknehmen.mjs` (inkl. Rückbau): nur KV. **Nachgezogen** über `scripts/dispo/plan-tabellen.mjs` (plan_woche_lesen → plan_woche_schreiben unter einem master-Profil, kein neues Recht; nichts ausgeführt). Bank `src/__tests__/r34-werkzeug-kv-gleich-tabellen-pglite.test.js`.
     - Backup/Wiederherstellung (`backup.js`): Tabellen per `tabellenWiederherstellen` bzw. Divergenzmarke — unverändert.
     - Demo/Werksreset: eigene Welt bzw. eigener zweiter Stock — unverändert. Edge-Funktionen: kein `plan:week`-Schreiber.
     - Clients < 3.3: seit 10.10 liest jeder Client `read_from.planung = tables` und schreibt über `plan_woche_schreiben` + KV-Kopie; ein Tab von vor der Bascule ist nicht mehr realistisch (Chunk-Neuladen).
   - (ii) Lesende Prüfung: `node scripts/r34/plan-divergenz.mjs --welt=prod [--namen] [--json f]` — Wochen mit KV ≠ Tabellen und Grund (`baustelle_nur_im_kv`, `nur_kv`, `kaesten_zahl`, `inhalt` …). Schreibt nichts, repariert nichts.
   - Prod-Lauf (Deploy, 27.10): 19 Wochen, keine inhaltliche Abweichung; 8 leere Wochen nur im KV (keine Schichten, daher nicht in den Tabellen).
   - (iii) Warum `plan_woche_schreiben` beim Öffnen trotz „0 Abweichungen auf 11 Wochen“: die Versuche des Rundgangs (teamleiter ~20:08, einsatzleiter ~20:11Z) erreichten die Datenbank nie (im Browser abgefangen) und lagen VOR der Löschung. Sie zeigen nur, dass der Lesepfad schreibt, sobald KV und Tabellen differieren (auch qm/konto auf Staging 0440fc7d9: 403). Die Karlsruhe-Wiederkehr selbst: event_log 20:16:13Z, Konto des Inhabers, `plan_tabellen_nachgezogen` 12.10-18.10.26 — der Read-Repair seines EIGENEN Clients 70 s nach der Löschung (KV der Woche außerhalb des Fensters trug die Baustelle noch). Prod-Lauf `plan-divergenz.mjs` danach: keine inhaltliche Abweichung.

## Wächter-Bank (bleibend)

`node scripts/r33/boot-bank/bank.mjs --waechter` — gebaute App, PGlite-Double, alle 16 Rollen,
Boot + zwei Rundgänge (mit Neuladen), jeder Nicht-GET an `/rest/v1/` und `/functions/v1/`
gesperrt und gezählt, außer `src/lib/leseAufrufe.js` (Lese-RPCs, Lese-Aktionen, benannte
Ausnahmen mit Obergrenze). Exit 1 = eine Ansicht schreibt beim Öffnen. Der Vorlauf (master,
ungesperrt) trägt die Einmal-Nachzüge der frischen Welt.

## Baustelle löschen = alles (Koordinator „Baustelle alles“ E1–E5, P1–P5)

Inventar und Lücken: `docs/R34-BAUSTELLE-ALLES-INVENTAR.md` (Abschnitte P1–P5).

| Migration | Inhalt | Bank |
|---|---|---|
| `20261029165000_r34_dispo_verzeichnis_serverseitig` | Trigger `trg_96_dispo_verzeichnis` auf `profiles` + rejouierbarer Backfill (security definer, revoke; kein neues Recht) | r34-dispo-verzeichnis-serverseitig-pglite ①–⑤ |
| `20261029165100_r34_kaskade_kastenschluessel_exakt` | ④ Kastenschlüssel exakt (Ziffern-Grenzen, `~ any`): `…|1` trifft nicht mehr `…|10`/`…|11` | r34-kaskade-kastenschluessel-exakt-pglite (ohne Migration rot) |
| `20261029165200_r34_kaskade_lohnmonat_serverseitig` | Lese-RPC `baustelle_lohnmonate_gesperrt` (STABLE, INVOKER); die Lösch-RPC verweigert bei abgeschlossenem Lohnmonat (23514), der Trockenlauf nennt ihn | r34-kaskade-lohnmonat-serverseitig-pglite; Client ⑦ (auch SaatPanel) |
| `20261029165300_r34_kaskade_no_action_abhaengige` | NO-ACTION/RESTRICT-Halter der ①-Tabellen (Kraftstoff-Anfrage, Lohn-Klärungsfall) gehen benannt mit; Nicht-Betriebstabelle → 23503, eine Transaktion, nichts getan | r34-kaskade-no-action-abhaengige-pglite (ohne Migration rot) |
| `20261029165400_r34_kaskade_vorschau_name_glocke` | Name ohne Groß/Klein; `dokument_archiv` und append-only-Journale bleiben; Glocken der Tabelle per Feld → `zurueckgezogen_am`; Lese-RPC `baustelle_loeschen_vorschau` (STABLE, INVOKER) | r34-kaskade-vorschau-pglite ①–⑤; r34-kaskade-jede-tabelle-null-pglite (≥ 60 Tabellen gesät, Ziel 0, Nachbar byte-identisch) |

Client: Löschplan über ALLE Wochen (`baustellenLoeschplanAlle`, unlesbare Woche = Stopp vor jeder Schreibung), Tabellen-Branche vor dem Lot, Wochen außerhalb des Fensters werden umnummeriert geschrieben, Dokumente archiviert bzw. folgen ihrem Kasten, 12 weitere Speicher (TIEF_SPEICHER) und markierte Register (Akten, Auditmappen). Banken: r34-kaskade-alle-wochen-nachbar-identisch ①–⑦, r34-kaskade-jede-domaene-null ①–③. Lese-RPCs in `LESE_RPCS`: `baustelle_lohnmonate_gesperrt`, `baustelle_loeschen_vorschau`; `meine_lohnabrechnungen` (MA, STABLE, nur lesend) fällt unter die Hausregel `^meine_` und ist damit benannt.

## Ergebnis (End-RENDU 28.10.2026)

| Lauf | Welt | Schreibversuche ohne Geste |
|---|---|---|
| Vorher: b2271c3a4 (Prod 3.3) | Wächter, Prod-Lage, 16 Rollen | **5099** (lohn: dispoprofiles 3983, eventlog 1057, sentinelle 59) |
| Nachher: b125ac5c4 | Wächter, Prod-Lage (+ notifications = tables), 16 Rollen, Boot + 2 Rundgänge | **0** je Rolle; Vorlauf: nur `erststart` (38), sonstige 0; benannte Ausnahmen 0 → **WÄCHTER GRÜN, exit 0** |
| Nachher: 17a4a96e1 | Mitarbeiter mit Tabbar-Rundgang (vorher besuchte die Bank 0 MA-Ansichten) | **0** — Heute, Plan, Stunden, Chat, Material, Anträge, Profil, je 2× |
| Glocken: 407506d38 | 8 Rollen (master, chefin, teamleiter, einsatzleiter, qm, projektmanager, lnb, mitarbeiter), notifications = tables | **0** je Rolle |

Die Ansichten je Rolle (Menüpunkte je Rundgang): teamleiter 64, chefin 107, master 110, einsatzleiter 60, statistiker 42, kraftstoff 46, fuhrpark 48, lohn 43, verwaltung 53, material 34, lnb 36, projektmanager 38, unterkunft 37, mitarbeiter 7, fahrgemeinschaft 41, qm 104 — überall 0.

**Behobene Ansichten / Pfade:** Start (Dispo-Verzeichnis, Kaskaden-Sturm, Brett-Migration, Schlüsselkarten, Ablauf-Glocken, Wächter-Glocken, Sentinelle), Plan (Read-Repair), jede Ansicht mit Geo-Cache, Diagnose › Speicher / Konto / Stamm (Lese-RPCs), MA Heute/Chat (Geburtstag), Lage (Wochenbild), Statistik › Rentabilität (Lohn-Ablage, Wirtschafts-Alarme), Unterkunft (Kandidaten ohne Recht), qm/abweichungen, auditmappe, projekte, postfach, msgs (Glocken der Shell-Wächter), Dispo-FG (Aktualität, benannt).

**Benannte Ausnahmen** (`src/lib/leseAufrufe.js`, Obergrenze je Seitenladung): `cache_fuellung`, `kaskade_wiederaufnahme`, `erststart` (nur Vorlauf), `wochenbild`, `lohnkosten_ablage`, `fg_aktualitaet`, `glocken_waechter` (K4-NOTIF-WERKZEUGE, 29.10.2026 : nur der Rückzug hinfälliger Glocken, höchstens 5 je Seite).

**Offen → 3.5 (benannt):**
- `state:dokumente` / `dokument_setzen` und `state:notifv2` (KV-Copy): Perf.
- MA ~12 s `PATCH state:eventlog` (Perf-Welt): die Sentinelle schreibt nicht mehr beim Laden; die eventlog-Zeile selbst reproduziert die Wächter-Welt nicht (MA 0) — Quelle in Perfs Welt messen.
- Schreibmatrix: `state:conf`/`state:conf2` bleiben im Code-Abgleich benannte Ausnahme (Lade-Schreibung entfernt, Server-Matrix unverändert — Rechte-Entscheid).
- Zeitgetriebene Glocken (TÜV-Frist, Rückgabe fällig, AU fehlt …) entstehen weiter im Client-Wächter beim ERSTEN Öffnen nach Eintritt des Fakts (danach 0); die vollständige Lösung ist ein Server-Cron.
- Bank-Double: `GET notifications` mit Einbettung `notification_gelesen(...)` → 400 im PGlite-Double (nur Lesen; Glocken-Liste im Double leer).


## R3.5 · fix/r35-ohne-geste — Plankasten öffnen schreibt keinen Verlauf

| Retest 3.4 Stufe 2 | Quelle | Fix | Bank |
|---|---|---|---|
| einsatzleiter › Schicht-Details › Checkliste öffnen → 1× `POST rpc/verlauf_anhaengen` „plan_kasten_uebernommen“, ref „02.11-08.11.26“ | `planungRepository.praesenzSetzen` (App.jsx, Präsenz-Effekt auf `offenerKasten`): ein GEÖFFNETER Kasten schrieb sofort das Akt „übernommen“ (und beim Schließen „freigegeben“). | Das Akt wird in der Porte FORMULIERT und beim ERSTEN Schreiben der Woche bei offenem Kasten gespielt (`planGeschriebenMelden` → `kastenUebernahmeNotieren`), einmal je geöffnetem Kasten; „freigegeben“ nur, wenn „übernommen“ notiert war. Öffnen/Schließen ohne Schreiben: 0 Verlauf. Die Präsenz-Pastille selbst bleibt (`plan:praesenz:<tag>`). | `src/__tests__/r33-praesenz-nur-mit-kasten.test.js` ② (ohne Fix rot) ③ ④; w2-zwei-planer ④ |

### R3.5 (d) · Geburtstagsgruß nach 403 — kein Kreis (Prod-Sicherheit 3.4)

Perf (Stand OHNE 3.4): PATCH state:msgs → 403 → Relesen 72 KB → bdNeu wahr → PATCH … ≈ 194 PATCH / 605 Anfragen.
Auf 2168e92e2 (3.4) sind App.jsx, storage.js und sentinelle.js identisch mit diesem Stand (`git diff 2168e92e2 -- …` leer).

Bank: `node scripts/r33/boot-bank/bank.mjs --rollen mitarbeiter --blockieren --geburtstag --griff --griff-ms 60000 --vorlauf nein`
(`--geburtstag`: der MA des Kontos hat heute Geburtstag; `--griff`: Chat › Disposition antippen, dann zählen.)

| Lauf | Boot (ohne Geste) | Griff Chat › Disposition, 60 s |
|---|---|---|
| jede Schreibung 403 (42501) | 0 Schreibungen, Gruß sichtbar | 7,3 s 403 PATCH state:msgs · 7,6 s GET state:msgs · 12,7 s 403 PATCH state:msgs (EIN Rejeu der Ausstand-Datei) · 13,8 s 403 POST eventlog (`ausstand_automatisch_beiseitegelegt`) — danach Ruhe; 84 Anfragen / 181 KB |
| ohne Sperre (Zeuge) | 0 | 1× 200 PATCH state:msgs; 64 Anfragen / 93 KB |

Warum kein Kreis: der Gruß entsteht nur in `setMsgsSicht` (Geste); der einzige Effekt mit setMsgs (MaChat „gelesen“) hängt an `[seg,msgs.length,quittiert]`, und das Relesen ändert die angezeigte Länge nicht; ein Refus von Rechts wegen wird von der Ausstand-Datei genau einmal wiederholt und dann beiseitegelegt. Höchstens 2 PATCH je Griff (Schreiben + dokumentierter Rejeu), nicht endlos. Anker: `src/__tests__/r35-geburtstagsgruss-ohne-schleife.test.js`.

### R3.5 (Prod-Rundgang 3.4) · Rentabilität-Glocke und Geocode-Cache

**(1) Rentabilität öffnen → 1 Glocke je Rolle.** Quelle: `WirtschaftCockpit.jsx`, Effekt auf `alarme` → `alarmGlockenSenden` (Hotfix 3.3.1: ein Lot, Signatur je Tab). Beim ersten Öffnen einer neuen Lage kennt `serverHatSchon` (glocke_unveraendert_lesen) den Lot nicht → 1 `glocke_senden`. Fix: gestengebunden. Der Effekt merkt den Lot nur vor (`alarmGlockenVormerken`); die erste Geste IM Cockpit (pointerdown/keydown an der Wurzel) sendet ihn über `alarmGlockenSenden` → `sendeAlle` → `serverHatSchon` — derselbe eine Mechanismus. Kein Wortlaut verlangt die Glocke beim ersten Sehen (n°60: Empfänger Statistiker + GF; §P: deterministische id); die Alarme bleiben im Cockpit sichtbar.
Bank (`--waechter --vorlauf nein --rollen master,chefin,teamleiter,projektmanager --ansichten Rentab`): ohne Fix 12× `rpc/glocke_senden` (1 je Rolle beim Öffnen + je Neustart), mit Fix 0. Anker: `src/modules/statistik/__tests__/r35-rentab-glocke-erst-mit-geste.test.js` (ohne Fix rot).

**(2) Geocode-Cache unter Sperre.** Quelle: `sSet` legt jede Schreibung vor dem Netz in die Ausstand-Datei; für `geo:/route:/geoadr:` hieß das: Refus → ein Rejeu, Abbruch (`netz`) → bei JEDEM Nachsenden neu (Test: 6 Versuche in 5 Runden). Gewählt: die benannte Ausnahme `cache_fuellung` bleibt (idempotenter Cache, einmal je Adresse und Seite; Geste wäre größer: die Entfernungen sind Anzeige), dazu (a) `storage.js` `CACHE_WARTET_NICHT` — nur diese drei Präfixe gehen nicht in die Datei (zeilenneutral, andere Schlüssel unverändert) ; (b) `geo.js`: ein Refus von Rechts wegen parkt die Sitzung (sessionStorage), auch über ein Neuladen. Unter Sperre: höchstens 1 Versuch je Sitzung. Anker: `src/lib/__tests__/r35-geo-cache-ohne-wiederholung.test.js` ①②④ ohne Fix rot. Bank: neu `--geo` (Nominatim/Photon/OSRM antworten erfunden) zählt `geo` je Schlüssel; die Bank-Welt geokodiert beim Öffnen nichts (0 Fragen in 16 Rollen) — der Beleg ist der Speicher-Test.
