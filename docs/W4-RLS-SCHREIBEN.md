# W4 „RLS-Schreiben“ — Inhalt geteilter KV-Schlüssel (27.10.2026)

Migration `supabase/migrations/20261027035900_w4_rls_schreiben_eigene_eintraege.sql`,
Bank `src/__tests__/w4/rls-schreiben-eigene-eintraege-pglite.test.js`.

## Befund

`app_state` speichert den ganzen Wert eines Schlüssels; `app_state_schreibbar`
prüft nur den Schlüssel. Für ein Konto mit `profiles.role = 'mitarbeiter'`
liefert `aktuelle_rollen()` `['mitarbeiter']` — eine Rolle **ohne jede
Permission**. Sein drole („mitarbeiter“ oder leer) ist kein Dispo-Profil, die
Schreibmatrix schweigt, `app_state_lesbar` endet mit `else true`. Gemessen am
Bank (ohne Migration): ein MA ersetzt per REST die ganze Karte
`state:tankbelegzuordnung` durch `{}`. Dasselbe galt für fast jeden Schlüssel —
Geld (`state:fuelreq`), Plan, Stammdaten aller Kollegen.

## Entscheidung: Variante (c) — Inhalts-Trigger, eine Regel je Schlüssel

| Variante | Urteil |
|---|---|
| (a) Tabelle je Entität + RLS „eigene Zeile“ | ~30 Schlüssel, je Schreibpfad + Offline-Warteschlange umbauen; KV bleibt Lesequelle. Zu breit für einen Auftrag, Risiko für die Warteschlange. |
| (b) SECURITY-DEFINER-RPC + KV sperren | Offline-Schreiben (Warteschlange spielt JSON nach) ginge verloren; jeder Pfad im Client zu ändern. |
| **(c) BEFORE-Trigger, Diff alt/neu je Eintrag** | **Gewählt.** Der Client schreibt weiter den ganzen Wert per CAS; der Trigger lässt genau die Änderungen durch, die die App macht. Kein Client-Pfad, keine Warteschlange ändert sich. |

`trg_15_app_state_ma_eigene` (BEFORE INSERT OR UPDATE auf `app_state`):

* greift nur, wenn `app_state_ma_sitzung()`: JWT-Client (kein service_role,
  keine SQL-Sitzung), dessen Rollen **keine** Permission tragen — Mitarbeiter
  (auch Sakra), deaktivierte Konten, Konten ohne Profil. Jede Dispo-Rolle hat
  Permissions und wird weiter von der Schreibmatrix beurteilt.
* Identität (`app_state_ma_akte()`): wie `eigeneAkte` (src/lib/profil-laden.js):
  `profiles.mitarbeiter_id`, sonst E-Mail, in `app:stammdaten.mitarbeiter`;
  Rückfall Tabelle `mitarbeiter`. Name normalisiert wie `namensSchluessel`.
* Schlüssel **ohne Regel** → für den MA abgelehnt (42501).
* Schlüssel umbenennen → abgelehnt; Version nur gleich oder +1 (CAS aller Geräte).
* Regel je Schlüssel in `app_state_ma_schreibregel` (JSON: `liste`, `karte`,
  `objekt`, `menge`, `anhaengen` …; „eigen“ = Feld = eigene ID / eigener Name /
  eigene Planzelle / eigener Beleg).
* Drei Schlüssel normalisiert der Client bei **jedem** Schreiben komplett
  (Sortierung, Defaults, Repack): `app:stammdaten`, `plan:week:*`,
  `state:dokumente`. Ein Eintrags-Diff würde legitime Gesten ablehnen. Dort
  **projiziert** der Server: Grundlage ist der Wert in der DB, übernommen wird
  nur, was dem MA gehört; echte Fremdänderungen (fremde Fiche, fremder Block,
  Mitarbeiter/Dokumente anlegen oder entfernen) werden abgelehnt.

Hebel ohne Migration:

```sql
update public.app_state_ma_schalter set scharf = false;             -- alles aus
update public.app_state_ma_schalter set unbekannt_sperren = false;  -- Schlüssel ohne Regel: durchlassen
update public.app_state_ma_schreibregel set scharf = false where muster = '<schlüssel>';
```

## Inventar (Mitarbeiter-Konto)

Schreibpfade aus `src/legacy/App.jsx` (MA, MaPlan, MaProfil, MaChat, FirstLogin)
und den Modulen, die die MA-Welt einbindet.

| Schlüssel | App-Pfad(e) | Was gehört dem MA | Regel | Risiko vorher |
|---|---|---|---|---|
| `state:tankbelegzuordnung` | kraftstoff/repository.js `zuordnungAendern` ← `belegEinreichen` (MeineAnfragen.jsx:498) | `z[belegId]` für Belege seiner Anfragen (fuelreq belege→transaktionen→anfragen.maId) | karte, Schlüssel `tankbeleg` | **hoch**: ganze Karte ersetzbar |
| `state:fuelreq` | `einreichen`, `belegEinreichen`, `belegErgaenzen`, `chatSenden` | eigene `anfragen` (maId; neu nur `eingereicht`, Änderung nur → `beleg_erhalten`), eigene `belege` (Status nur → `eingereicht`), neue `bewegungen` (maId, grund `tankbeleg_differenz`/`korrektur`), neue `chats` (eigene Transaktion, `von: ma`), neue `doppelVersuche` der eigenen Transaktion, an einer `doppelFreigaben` der eigenen Transaktion nur der Verbrauch (`verbrauchtVon`/`verbrauchtAm`, R3.2, Migration 20261027120000); Rest unverändert | objekt | **hoch**: Geld, Saldo, Transaktionen |
| `app:stammdaten` | MaProfil `updMe`, FirstLogin | eigene Fiche: `start, tel, geburtstag, notfallName, notfallTel, setupOk` | Projektion | **hoch**: alle Fichen, Firmendaten |
| `plan:week:<tag>` | MaterialMaBereich → `writeWeekZusammengefuehrt` | Materialmenge (`blocks[bi].m[mi][2]`) in eigenem Block | Projektion | **hoch**: ganzer Plan |
| `state:dokumente` | ablage.js `geoeffnet`, `unterschreiben`, `korrekturAnfordern`, `anManagerZurueck` | eigene umlauf/unterschriften (maId), entscheidungen/verlauf (Name), Abschluss seiner Unterschrift | Projektion | hoch |
| `state:antraege` | `abwesenheitTor.erfassen` | eigene Anträge (`name`) | liste | mittel |
| `state:conf`, `state:conf2` | Bestätigung v1/v2 | Schlüssel `<tag>_<eigener Name>`; Normalisierung der Schlüssel beim Start | karte (norm) | mittel |
| `state:wa`, `state:durchfuehrung` | nur Schlüssel-Normalisierung beim Start | nichts | karte (norm) | hoch (Konstat) |
| `state:msgs` | MA-Chat, Absage, Problem, Geburtstag | eigene Nachrichten (`maId`, `from: ma`); Dispo-Nachrichten seines Fadens nur `rm/rd`; `bday-<id>` | liste | mittel |
| `state:qualis` | MaProfil | eigene (`maId`) | liste | mittel |
| `state:verf` | MaProfil | Unterkarte `<eigene id>` | karte | niedrig |
| `state:ist`, `state:psaq` | MaPlan | eigene Schicht (`<tag>_<bi>_<d>_<pi>`, Planzelle) | karte `schicht` | mittel (Lohn) |
| `state:anwesen` | MaPlan, Sakra (zeitbefund `melden`) | Schichten seines Block-Tags (Team) | karte `schicht_team` | mittel |
| `state:zeitbefunde` | Sakra `melden` | Einträge mit `ort` in seinem Block-Tag | karte `ort_team` | mittel |
| `state:ln` | MaPlan, SakraLnBereich | `<tag>\|<bi>\|<d>` seines Block-Tags (Team) | karte `blocktag` | mittel |
| `foto:<id>` | MaProfil | `foto:<eigene id>` | ganz | niedrig |
| `file:<id>` | `saveFile` (Anhänge, LN, Quali) | neue Datei; ändern/leeren nur selbst angelegte (`app_state_ma_dateiautor`) oder von eigenem LN/Quali/Antrag referenzierte | datei | hoch (fremde Dokumente leeren) |
| `state:fileindex`, `state:chatindex` | Index | nur anhängen | anhaengen | niedrig |
| `state:notifstatus` | Glocke | Namensraum `ma:<id>`; anderswo nur Löschen (statusVergessen) | karte | niedrig |
| `state:notifv2` | `sende`, `zurueckziehen`, `erinnern`, `kuerzen` | anlegen; eigene (`an: ma:<id>`); Entfernen/Neusenden nur Präfixe seiner Gesten (`beleg-fehlt:`, `antrag:`, `tausch-`, `chat:` …); Kürzen ab 2000 | liste | mittel |
| `state:eventlog`, `…_tag_*`, `…_archiv_tag_*`, Zähler | `logEreignis` (KV-Modus) | anhängen; Rotation/Deckel entfernen nur die ältesten | anhaengen | mittel (Audit) |
| `chat:konv:*` | MaChatSchichten | eigene Nachrichten (`vonId`); fremde nur `gelesenVon` ± eigene id; Deckel 300; Archiv-Flags entfernen | objekt | mittel |
| `state:anschlag_lesungen` | MaAnschlaege | eigene Lesemarke je Aushang | karte | niedrig |
| `state:material` | MaterialMaBereich | eigene Bewegungen (empfaengerId/empfaenger/wer), Rückgaben, Audit anhängen; Inventar unverändert | objekt | mittel |
| `state:notation` | MaStellungnahme, Check-in | eigene Antwort `antworten[<id>]`; eigener Pünktlichkeitsvorschlag (status vorgeschlagen) | objekt | mittel |
| `state:sonstige_antraege` | MaSonstigeAntraege | eigene Anträge (neu: kollege/beantragt; Rückzug → entfallen), Tausch-Antwort wenn `zielMitarbeiterId` = er, eigene Check-ins | objekt | mittel (Vorschuss) |
| `state:nichtkonformitaeten` | MaAbweichungMelden, MaNkErklaerungen | neue Meldung (`erfasstVon` er, Rolle mitarbeiter); eigene Erklärung `antwort` | liste | mittel |
| `state:fahrgemeinschaften`, `…_probleme` | MA-Panel | `empfangen/empfangZurueckgezogen/absagen[<id>]`, Status → Problem; Problem melden | objekt | niedrig |
| `state:fuhrpark` | FahrzeugProtokollSheet | eigene Anfragen/Protokolle/Pannen; Fahrzeug auf sich nehmen/zurückgeben; vorige Zuordnung schließen | objekt | mittel |
| **alle anderen** | — | — | abgelehnt | vorher: frei schreibbar |

Nicht für den MA geregelt (bewusst abgelehnt): `state:lohnklaerung` (war schon
gesperrt: lohn.write / Trigger trg_20), `state:anschlaege` (Altmigration
`migriereVomLegacy` beim Start — Fehler wird gefangen, Dispo migriert).

## Restrisiken (bewusst, mit Grund)

* **Team-Ebene statt Sakra-Funktion** (`anwesen`, `zeitbefunde`, `ln`): der
  Server prüft „gleicher Block-Tag“, nicht „ist Sakra“ — Sakra ist keine
  Rolle, sondern eine Planfunktion; ein Teamkollege kann also die Anwesenheit
  seines eigenen Teams melden (vorher: jede Schicht im ganzen Plan).
* **Eventlog im KV-Modus**: ältestes Element darf entfernt werden (Rotation).
  Volle Unveränderlichkeit bietet der Tabellenmodus des Verlaufs.
* **notifv2**: MA darf Benachrichtigungen anlegen (die App sendet an Dispo);
  Inhalte fremder Benachrichtigungen kann er nicht ändern.
* **Projektion** (stammdaten/plan/dokumente): Fremdanteile einer MA-Schreibung
  werden verworfen statt abgelehnt, wo der Client sie selbst durch
  Normalisierung erzeugt.
* Die Normalisierungen beim Start (`confGeladen` …) bleiben erlaubt, aber nur
  als reine Umbenennung.

## Dispo-Rollen (einsatzleiter, fuhrpark, lohn, projektmanager …)

Nicht Teil dieses Triggers. Sie werden von der Schreibmatrix je Domäne
beurteilt (20261016090000). Bekannte Unschärfe dort: die Matrix gibt je
Schlüssel die **Vereinigung** der Domänen, z. B. `state:fuelreq` und
`state:tankbelegzuordnung` auch für die Domäne `dateien` (teamleiter,
einsatzleiter, fuhrpark, verwaltung, lohn). → Fachentscheidung an den
Koordinator gemeldet (Vorschlag: dieselbe Regeltabelle mit einer Spalte
„drole“ für Teil-Schreibrechte je Domäne).

## Phase 2 — Teil-Schreibrechte je Domäne (Migration 20261027050000)

`app_state_teilrecht (grundschluessel, bereich, recht, regel)`: je geteiltem
Schlüssel eine Zeile pro Schreibdomäne der Matrix mit der Regel IHRES Teils
(Sprache der Phase 1). `trg_16_app_state_teilrecht` (Dispo- und andere
Client-Sitzungen; Mitarbeiter bleibt bei trg_15): eine Schreibung geht durch,
wenn EINE gehaltene Zeile sie zulässt. „Gehalten“ = Dispo-Profil in der Domäne
(`app_state_bereich_droles`, also auch die In-App-Einstellung Schreibrechte)
ODER Domänenrecht `schreiben.<bereich>` (Modell der Rechte-Einheit,
20261027100000; `authorize`, Mehrfachrollen-Union). Spalte `recht` nur für
Zeilen außerhalb der Matrix (`sicherung` → config.write). Eine Tabellen-Permission
(z. B. kosten.write) erweitert den Teil einer Domäne NICHT. Keine Rollennamen.

| Schlüssel | Domäne (Recht schreiben.&lt;domäne&gt;) | Teil |
|---|---|---|
| state:fuelreq | kraftstoff | alles |
| | lohn_abzuege | `lohnabzuege` bestätigen/ablehnen/stornieren (id, maId fest), neue `bewegungen` lohnabzug/lohnabzug_storno |
| | dateien | Direkt-Beleg (ohne Transaktion) anlegen/Papierkorb; Datei eines Belegs lösen |
| | plan (nur Domäne*) | Kaskade Baustelle löschen: Einträge mit Baustellenbezug entfernen, Schlüssel umschlüsseln |
| state:tankbelegzuordnung | kraftstoff | alles |
| | tankbeleg_zuordnung | eine Zuordnung je Schreibvorgang |
| | dateien | eine Zuordnung je Schreibvorgang (Postfach) |
| | plan (nur Domäne*) | Kaskade: entfernen/umschlüsseln |

Ungenutzte Matrix-Paare (kein Pfad): (fuelreq, ln), (fuelreq,
tankbeleg_zuordnung), (tankbelegzuordnung, lohn_abzuege) — ohne Zeile, also
gesperrt. Gleichheitsbank: `src/__tests__/w4/rls-schreiben-teilrechte-pglite.test.js`
(je Profil echte Gesten ok, Fremdteil und Ganz-Ersetzen abgelehnt, rot ohne
Migration). Hebel: `app_state_ma_schalter.teil_scharf`, `app_state_teilrecht.scharf`.
\* Kaskade nur über die Domäne `plan` (master, chefin, einsatzleiter; in der App
einstellbar): die Permission `baustellen.write` hielte auch teamleiter/einsatzplaner.
Sitzungen ohne Dispo-Profil, die keine Zeile halten: Trigger schweigt (wie die Matrix).

### Phase 2b — weitere Schlüssel

| Schlüssel | Domäne (Recht schreiben.&lt;domäne&gt;) | Teil |
|---|---|---|
| state:dokumentationen | dokumentation | Eintrag anhängen, Zähler außer `akte\|*` |
| | projekte | nur Zähler `akte\|*` |
| state:lnklaerung | ln | alles |
| | durchfuehrung | Antwort (antwort, antwortVon, antwortTs, status → beantwortet) |
| | plan (Domäne) | Kaskade: entfernen, ref.bi umschlüsseln |
| state:nichtkonformitaeten | nichtkonformitaet | bewertung, ursache, wirksamkeit, erklaerungen |
| | nichtkonformitaet_melden | neue Meldung; Antwort auf Erklärung |
| | nichtkonformitaet_massnahme | sofortmassnahme, massnahmen |
| | nichtkonformitaet_abschluss | abschluss, wirksamkeit |
| state:statistik | kosten | alles |
| | verwaltung | eine `zuordnungen`-Zeile je Schreibvorgang |
| | plan (Domäne) | Kaskade: eigeneKosten/zuordnungen entfernen |
| state:warueck | bestaetigung | alles |
| | plan (Domäne) | Kaskade: entfernen |
| alle sieben | sicherung (config.write) | alles (Wiederherstellung, Werksreset) |

Mehrfach-Union über Domänen: wer mehrere Domänen hält (Profil oder
`schreiben.<bereich>`), darf jeden ihrer Teile.

**Nicht teilbar** (Legacy-Bildschirme ohne Domänenprüfung schreiben den ganzen
Wert für mehrere Profile): `app:stammdaten`, `state:antraege`, `state:qualis`,
`state:ln`, `state:rechnungzuordnung` → Fachentscheidung (Projektion je Feld
nach Permission, wie Phase 1 für den MA).

Korrektur Phase 1 (in 20261027050000): MA-Regel `state:nichtkonformitaeten` —
`erklaerungen` ist eine Liste, keine Karte.

## R3.2 — Projektion je Feld (Migrationen 20261028020000–020400)

Für die fünf nicht teilbaren Schlüssel lehnt der Server nicht ab, sondern
**projiziert**: Der Wert kommt aus der DB, übernommen werden nur die Feldgruppen,
die die Sitzung hält. Grund: Diese Bildschirme schreiben den ganzen Wert aus
einem React-Schnappschuss oder normalisiert (normSd). Eine Ablehnung träfe
Felder, die der Nutzer gar nicht angefasst hat.

* Tabellen `app_state_feldgruppe` (Gruppe → Domänen ∪ benannte Rechte, `oeffnet`)
  und `app_state_feldprojektion` (Form des Werts). Trigger
  `trg_17_app_state_feldprojektion` läuft nach trg_15/trg_16. MA-Sitzungen
  bleiben bei trg_15; service_role und Nicht-Dispo-Sitzungen ohne Recht bleiben
  unberührt.
* Ergebnis = Schreiben → durch. Ergebnis = DB, obwohl sich etwas ändert → 42501.
  Ausnahme app:stammdaten: Fügt das Schreiben nur fehlende Schlüssel hinzu
  (normSd), passiert es still. Sonst wird der projizierte Wert geschrieben.
  Version, CAS und Offline-Queue bleiben unverändert.
* Listen werden je `id` gepaart, Karten je Schlüssel. `verschieben`: Ein
  Umschlüsseln `tag|bi|…` mit gleichem Wert ist plan-Anteil.

| Schlüssel | Gruppe | Recht | Felder / Gesten |
|---|---|---|---|
| state:qualis | nachweise | nachweise.write ∪ plan/verwaltung | Titel anlegen/entfernen, Felder |
| | archiv | verwaltung | deletedAt, archiviertGrund |
| | saat, ganz | config.write | saat-*, ganzer Wert |
| state:antraege | abwesenheit | abwesenheit | Büro-Antrag anlegen, status/grund/entschieden, AU-Datei (fileId nur setzen) |
| | zeitbefund | zeitbefund | Büro-Abwesenheit anlegen/entfernen |
| | archiv | verwaltung | deletedAt, archiviertGrund |
| | umbenennen | mitarbeiter.write ∪ plan/verwaltung | name |
| | plan | plan | Kaskade: entfernen (Baustellenbezug), Schlüssel umschreiben |
| | speicher, ganz | config.write | fileId→leer, freigegeben; ganzer Wert |
| state:rechnungzuordnung | ln | ln | ganzer Eintrag |
| | dateien | dateien | Eintrag nur als bestätigte manuelle Zeitraum-/ANR-Zuordnung; aufheben |
| | plan | plan | nur Duplizieren: umschlüsseln zu höherem bi |
| state:ln | ln | ln | ganzer Eintrag |
| | dateien | dateien | Hochladen (ln_manager, auch über geprüften LN), Box manuell, Datei lösen |
| | plan | plan | nur Duplizieren: umschlüsseln zu höherem bi |
| app:stammdaten | mitarbeiter | mitarbeiter.write ∪ plan/verwaltung | MA anlegen/entfernen/Felder, austritte |
| | stamm | plan/verwaltung | alles Übrige (PSA, Social, kunden, baustellenAdr …) |
| | lohn (öffnet) | lohn.write | vertrag, steuerklasse, vertragStunden, pausenregel, absenzRegeln, nachweisSaetze |
| | kraftstoff (öffnet) | kraftstoff.bearbeiten | verbrauch, verbrauchBus, preis, fuelBudget |
| | funktionen | funktionen.write | funktionen, doppelfunktionen, kombinationen, mitarbeiter[].funktionen |
| | email | mitarbeiter.write | mitarbeiter[].email (E2) |
| | dokumentregel | dokumentregel.write | dokumentRegel |
| | config, ganz | config.write | schreibrechte, dispoPin (E2), saat-*, ganzer Wert |
| | — | niemand | loehne, zuschlaege, funktionsZusaetze, vma |

„öffnet“: Die Rechte der Gruppe öffnen auch den Schlüssel
(`app_state_schreibbar` → `app_state_feld_oeffnet`). Lohn und Kraftstoff
schreiben app:stammdaten jetzt also, aber nur ihre Felder (E1).

Bewusste Verhaltensänderungen gegenüber heute, laut Entscheid:
* Einsatzleiter: E-Mail, Fuel-Parameter (PARAMETER-Maske) und Funktionskatalog
  werden verworfen.
* Die Domäne meldungen schreibt state:qualis/state:antraege nicht mehr.
* Teamleiter: ZertPflege und Antrag-Entscheid bleiben abgelehnt.

Inhaber-Präzisierung (27.10.2026) zu E3: Bei state:ln und state:rechnungzuordnung
verschiebt der Plan Einträge nur beim Duplizieren (Umschlüsseln zu einem
höheren bi in derselben Woche, Wert gleich). Er entfernt und setzt nichts.
Eine Baustellen-Kaskade, die LN entfernt, wird für plan abgelehnt. Zeitraum-
und Baustellen-Ziele übernimmt die besitzende Domäne (ln, dateien) als ganzen
Eintrag.

**Kein halber Zustand bei der Baustellen-Kaskade** (20261028020500, `app_state_probe`):
Vor dem Journal und vor dem ersten Schreiben berechnet `baustelleSidecarsLoeschen`
die neuen Werte für state:ln, state:rechnungzuordnung, state:tankbelegzuordnung
und state:fuelreq. Diese Werte gehen an `app_state_probe`: Der Server spielt das
Schreiben mit den Rechten der Sitzung durch und rollt es zurück. Liefert ein
Schlüssel nicht „ok“, bricht die Kaskade ab, bevor etwas gelöscht ist. Die
Meldung nennt dann, wie viele Einträge welchem Bereich gehören („… erst umhängen
lassen oder mit deren Recht löschen“). Ohne Server (Demo, lokal) oder ohne
lesbare Antwort wird nicht blockiert.
Folge der strengen Lesart: Löscht die Einsatzleitung einen Kasten, rücken die
LN der folgenden Kästen derselben Woche nach unten (bi−1). Auch das gilt als
Verschieben ohne Duplizieren und wird abgelehnt.

Restrisiko: Ein veralteter Schnappschuss kann *innerhalb* einer gehaltenen
Gruppe zurücksetzen, wie heute. dateien darf jeden Eintrag von
state:rechnungzuordnung aufheben; aus einem Umschlüsseln ohne plan bleibt daher
nur das Entfernen übrig.

Hebel: `app_state_ma_schalter.feld_scharf` (alle Schlüssel),
`app_state_feldprojektion.scharf` (je Schlüssel),
`app_state_feldgruppe.oeffnet` (Öffnung des Schlüssels).
Bänke: `src/__tests__/w4/r32-feldprojektion-*-pglite.test.js`. Je Profil und
Geste gibt es eine Erwartung, außerdem Projektionsfälle und einen roten Lauf
ohne die Migration.

## Prüfung

* `npx vitest run src/__tests__/w4/` — je Schlüssel: eigener Eintrag ok,
  fremder abgelehnt, Ganz-Ersetzen abgelehnt; Dispo unberührt; Version;
  Hebel; **rot ohne Migration** (MA leert `state:tankbelegzuordnung`).
* `npm run test:db`, volle Suite `npx vitest run`.
* Ausführung auf Staging/Prod nur durch den Deploy-Agenten; auf Staging zuerst
  mit einem MA-Testkonto die MA-Welt durchklicken (Profil, Kraftstoff-Beleg,
  Bestätigung, Chat, Dokument unterschreiben, Material) und die Postgres-Logs
  auf `42501 … Mitarbeiterkonto` prüfen; bei unerwarteter Ablehnung den
  Schlüssel per Hebel freigeben und melden.

## R3.2 · Ein offener Tausch je Schicht (27.10.2026)

Seit 040770 liest der MA in `state:sonstige_antraege` nur noch eigene Anträge,
Tausch-Anfragen an ihn und eigene Check-ins. Die Client-Regel
`SCHICHT_HAT_SCHON_ANTRAG` (antraege/repository.js) sieht den Tausch eines
Kollegen also nicht mehr. Deshalb prüft jetzt der Server:

- **Wo:** `trg_15_app_state_ma_tausch` (Migration `20261028020600`), nur in
  einer Mitarbeiter-Sitzung.
- **Was abgelehnt wird (42501):** ein neuer Antrag mit `typ` `tausch`, wenn auf
  derselben Schicht schon ein offener Tausch liegt.
  - Schicht-Schlüssel: wie `schichtOrt`, also `weekTag|block|tag`.
  - Offen heißt: nicht `geloescht` und Status nicht in `ANTRAG_ERLEDIGT`.
    `genehmigt` gilt noch als offen.
- **Was durchgeht:** eine unlesbare Schicht-Referenz wird nicht abgelehnt
  (n°245).
- **Test:** `src/__tests__/w4/r32-ma-tausch-je-schicht-pglite.test.js`.

## R3.2 · Lese- und Feldprojektion ergänzen sich (Migration 20261028020700)

Seit 3.1 (040750–040790) sind `state:antraege`, `state:sonstige_antraege` und
`app:stammdaten` für die meisten Profile als Zeile verborgen. Der Client liest
und schreibt dann über `app_state_eigen_lesen` / `app_state_eigen_schreiben`.

- **Verborgenes Feld beim Schreiben:** bleibt vom Server, wie bisher. Zwei
  Ausnahmen gelten nur bei scharfer Feldprojektion:
  - „durch“: Krank-Details eines anderen in `state:antraege`. Schickt der
    Client sie mit, urteilt `trg_17`. So kommen Ablehnungsgrund und AU der
    Abwesenheits-Rollen an.
  - „streng“: `dispoPin` und `rollen` in `app:stammdaten`. Ein abweichender
    Wert ergibt 42501.
- **PIN einer Fiche:** fällt weiterhin still weg.
- **Tor der RPC:** Matrix oder `app_state_feld_oeffnet`. Damit schreiben
  Kraftstoff und Lohn ihren Teil der Stammdaten, gleich wie
  `app_state_schreibbar`.
- **Projektion vor dem UPDATE:** Die RPC projiziert den Wert vorher, wie der
  REST-Upsert. So urteilt die Schreibrechte-Garde nur über den eigenen Teil.
- **Ohne Sitzung:** Ohne claims, mit service_role oder ohne `sub` schweigt
  `trg_17`. Ein Skript schreibt die ganze Zeile.
- **Reihenfolge beim Einspielen:** 20261027040820 vor 20261028020700.
- **Bänke:**
  - `r32-feldprojektion-*`, `r32-ma-tausch-je-schicht`: schreiben auf dem echten
    Weg (`_ma-schreiben.js`: verborgene Zeile → eigen-RPC).
  - `stammdaten-projektion` ④, `rls-lesen-smoke` ⑤–⑦.
