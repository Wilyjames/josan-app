# Schalter `zwilling:funktion_regler_1204` — Funktion einstellen (Los T7)

04.12.2026, M10-A8 (Los T7, Branche `m10/a-t7-1204`). Lücke T7 des Konzepts: Steuerung, Zeile « Funktion | Hauptperson,
Vertretungen, Höchstlast pro Tag » — jede Änderung versioniert, vorher vom Zwilling durchgespielt, mit einem Klick zurück.
Migration `20261204200900_netz_funktion_last.sql`, Inverse `supabase/rollback/20261204200900_netz_funktion_last_inverse.sql`
(nie automatisch). Standard **AUS** (Schlüssel fehlt). Schlüssel **Server und Client** (`read_from`, nur « an » schaltet ein).

## Was AN liefert — nur die Leitung
Im Cockpit, direkt unter « 🔮 Was wäre, wenn? », die Karte **« 👥 Funktion einstellen »**, zugeklappt. Sie existiert nur, wenn
`funktionReglerHier` (`src/modules/tagesbericht/zwillingFunktionRegler.js`) wahr ist: der Schlüssel, `tagesbericht:netz`, die Karte
« Was wäre » (`zwilling:was_waere_1203` + Leitung — nur dann kommen die Zuordnungen aus dem Stamm ins Cockpit), das Recht der
Steuerung (`zwilling:steuerung_1201`) und `wasWaereDarf` (Leitung). Montiert mit **einer** Zeile in `NetzCockpit.jsx`.

1. **Zugeklappt**: Titel, ein Satz, « Öffnen » — nichts gelesen, nichts gerechnet.
2. **Öffnen**: **eine** Lesung `netz_funktion_last_lesen()` (geltende Höchstlasten, letzte 50 Versionen). Unlesbar → « nicht
   gelesen »: Durchspielen geht, Übernehmen nicht. Darunter « Lage heute »: offene Schritte der Funktion in den laufenden
   Abläufen gegen die gespeicherte Höchstlast.
3. **Durchspielen** (beim Klick, im Speicher, `funktionRegler.js`, rein): **Der Zwilling liest die Regel D1** — wer eine Funktion an
   einem Tag trägt, fragt er `traegerAm` (`traegerAm.js`, die Zwillingsfunktion von `tagesbericht_traeger_am`): Hauptperson
   anwesend, sonst die Vertretung mit dem kleinsten Rang, selbst anwesend; geteilte Funktion; zwei Hauptpersonen ohne die
   Markierung = Konflikt; Wochenende und Feiertage RP. Eine Funktion ohne Hauptperson geht **an die Vertretung**, statt « ohne
   Träger » zu zählen (RAPPORT-QR §5.1). Angenommen werden kann (nie geschrieben):
   - **Hauptperson / Vertretung**: « wie eingetragen », « keine », oder « die Hauptperson von ‹Funktion Y› » — eine simulierte
     Zuordnung; eine Person wird nie genannt, nur die Funktion, die sie trägt;
   - **Ausfall**: die Hauptperson(en) der Funktion fehlen ab Tag J für n Tage — ein simuliertes Abwesenheitsfenster **je Person**:
     andere Funktionen derselben Person sind mitbetroffen (Liste « Auch betroffen »);
   - **Höchstlast pro Tag** (der Parameter `kapazitaet` von T9, bisher ohne Bildschirm): höchstens n Schritt-Beginne je Werktag
     und Funktion; darüber wartet der Schritt. Laufende Abläufe und vom Netz verfolgte Schritte (`netz_zwilling_verlauf(28)`,
     schon bestehende Lesung, **einmal** beim ersten Klick): eine Warteschlange dieser Datei; zusätzliche Abläufe:
     `simuliereSignal` mit `kapazitaet` (T9) unverändert. Zwei getrennte Warteschlangen — die Karte sagt es.
   - Ein Schritt beginnt erst, wenn seine Funktion für seine ganze Dauer getragen ist (wie T9).
   « vorher » = Zuordnungen wie eingetragen, kein Ausfall, gespeicherte Höchstlasten; « nachher » = die Annahmen.
   Gezeigt: ein Satz, wer trägt (Werktage Hauptperson / Vertretung / ohne Träger, Rang), laufende Abläufe (Ende vorher → nachher,
   « die Vertretung übernimmt »), mehr Arbeit (Ende, ausgeschöpfte Tage), blockiert oder verschoben (mit Grund), auch betroffen,
   Annahmen. Höchstens 12 Zeilen je Liste (« und weitere »).
4. **Übernehmen** — der einzige schreibende Geste, **nur die Höchstlast**: `netz_funktion_last_anwenden(p_entwurf, p_grund,
   p_stand, p_ergebnis)` — **1 Aufruf**, danach eine Lesung. Entwurf geschlossen `{ art: "funktion_last", funktion, wert }`
   (0–50, ganze Zahl, 0 = keine Grenze), Grund 3–300 Zeichen, die vor der Simulation gelesene Version (PT409), die Zusammenfassung
   der Simulation **desselben** Entwurfs (sonst 55000). Hauptperson und Vertretung werden **nicht** übernommen: sie werden in
   Stamm › Zuordnungen eingetragen (bestehender Bildschirm); die Karte sagt es.
5. **Verwerfen**: nichts wird gesendet.
6. **Zurücksetzen**: ein Klick auf die geltende Version: `netz_funktion_last_zurueck(p_version, p_grund)` — die Höchstlast von
   vorher gilt wieder, als **neue** Version (PT409, wenn sie inzwischen anders ist).

**Die Höchstlast bremst den Motor heute NICHT.** Keine Funktion des Motors liest sie (deren Körper gehören anderen Losen);
`netz_funktion_last_wert(p_funktion)` (service_role) steht für einen späteren Leser bereit. Der Zwilling rechnet damit und zeigt
sie an. Frage an die Eigentümerin: soll der Motor sie beachten?

**Nicht gelesen** (bewusst, nie geraten): echte Abwesenheiten, « Kann nicht », inaktive Konten — die Karte sagt es bei jedem
Ergebnis. Lohn: keine Tabelle, keine Funktion, kein Lohn-Link wird gelesen; keine Stufe wird berührt. Keine Namen, keine
E-Mails, keine Profil-Ids im Ergebnis (`geaendert_von` wird nie zurückgegeben; nur « von mir »).

## Server (20261204200900)
- Tabellen `netz_funktion_last` (geltender Stand je Funktion) und `netz_funktion_last_versionen` (eine Zeile je Änderung: alt, neu,
  wer, wann, warum, Zusammenfassung der Simulation; nie geändert, nie gelöscht). RLS ohne Policy, alles entzogen, service_role
  allein; Klasse `system`.
- Funktionen **neu** (SECURITY DEFINER, `search_path ''`): `netz_funktion_last_an`, `_leitung` (55000 Schlüssel AUS, dann 42501
  ausser `tagesbericht_ablauf_konto() = 'leitung'`), `_wert`, `_anwenden`, `_zurueck`, `_lesen`. **Keine bestehende Funktion
  wird neu definiert** (Motor, Leitstand, Verlauf, D1 = gestern).
- 0 DELETE. Simulation verlangt = Schutz gegen Versehen, keine Garantie des Servers (wie Los R, F2): der Server prüft die Form der
  Zusammenfassung und dass sie zu diesem Entwurf gehört, rechnet aber nicht selbst nach.

## AUS
Keine Karte, keine Lesung, kein Aufruf; das Cockpit ist Byte für Byte das von gestern (md5-Bank gegen die Basis 0f97a0f99a).
Server: die drei RPC antworten 55000 vor jedem Lesen; `netz_funktion_last_wert` gibt 0; nichts wird geschrieben.

## Einschalten (M3)
Nach der Pose von 20261204200900 (staging → prod): `read_from` `zwilling:funktion_regler_1204` = `an` (staging, dann prod).
Voraussetzungen (alle schon AN in prod): `tagesbericht:netz`, `zwilling:was_waere_1203`, `zwilling:steuerung_1201`,
`netz:cockpit_1202`. Optional für die Schritte des Motors: `netz:zwilling_verlauf_1201` (sonst « nicht gelesen »).
Kontrolle: Leitung sieht « Funktion einstellen » unter « Was wäre »; Öffnen = 1 Lesung; Durchspielen = 0 Schreiben; ein
Übernehmen zum Test, dann Zurücksetzen (2 Versionen); ein Büro-Konto → 42501.

## Zurück
Schlüssel AUS (sofort). Inverse: verweigert 55000 unter dem Schlüssel; entfernt die 6 Funktionen; die zwei Tabellen bleiben
(Geschichte behalten). 0 DELETE.

## Bänke
- `src/modules/tagesbericht/__tests__/zwilling-funktion-regler-1204-aus.test.jsx` — AUS Byte für Byte (md5 der Basis 0f97a0f99a,
  vor jeder Änderung genommen): Cockpit in 5 Formen × Schlüssel absent / « aus » / « AN » / « true » / « »; « an » ohne Netz, ohne
  Steuerung, ohne « Was wäre »; die reinen Rechnungen von gestern; AN: einziger Zusatz = die zugeklappte Karte.
- `src/modules/tagesbericht/__tests__/zwilling-funktion-regler-1204.test.js` — die reine Rechnung: D1 (Vertretung, Rang, geteilt,
  Konflikt, Wochenende / Feiertage, gleich `traegerAm`), simulierte Besetzung, Höchstlast (laufend, gespeicherte Grenzen, mehr
  Arbeit), nicht gelesen, keine Personen-Id, Eingaben, Tempo.
- `src/modules/tagesbericht/__tests__/zwilling-funktion-regler-1204-karte.test.jsx` — die Karte (Mini-Rendu): zugeklappt 0,
  Öffnen 1 Lesung, Durchspielen 0 Schreiben, Übernehmen 1, Verwerfen 0, Zurücksetzen 1, nicht gelesen, PT409, 42501, Schlüssel, Dépôt.
- `src/modules/tagesbericht/__tests__/netz-funktion-last-1204-pglite.test.js` — Server: AUS 55000, Rechte, Simulation verlangt,
  geschlossene Form (22023), PT409, Versionen, Zurücksetzen, Objekte, Inverse, Zeit.
- `src/modules/tagesbericht/__tests__/zwilling-funktion-regler-1204-browser.test.js` — Chromium 390 / 1280 × hell / dunkel.
