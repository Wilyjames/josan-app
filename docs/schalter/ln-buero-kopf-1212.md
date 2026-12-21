# Schalter `ln:buero_kopf_1212` — Kopf des Büro-LN: LN-Nr. und Projekt-Nr. auf jedem Blatt, A-Nr. ersetzt (12.12.2026)

Befund (Prod, nur gelesen): die 4 Büro-LN der Offenbach-Projekte (LNW-INFRAGO, `lnProjekt` offenbach-g0115130xx, `lnNummer`
F/K/L/M-2026-0001, Kunde Infrago), geboren am 11.12, führen in `zuErgaenzen` Kopffelder, die die App schon kennt: `anr`, `b1_lnNr`,
`b1_projektNr`, `b2_lnNr` … (je Blatt). Die Nummer steht am Dokument (`lnNummer`), die Projekt-Nr. am Projekt und (seit
`dispo:g_projektnr_1211`) an den Plantagen (`pnr`). Regel der Eigentümerin: « G0115130xx c'est le nr du projet, ça remplace le Anummer ».

Schlüssel CLIENT (`read_from`, gelesen über den reinen Leser `lib/schalterKarte.js`), Standard AUS. Keine Migration, keine Edge, kein Bildschirm.
Code: `src/lib/dokument/lnBueroKopf1212.js` (rein) ; Aufrufer `src/lib/lnw.js#lnwVorbereiten` (Büro-Zweig),
`src/lib/dokument/ablage.js#nachfuehren` (Geburt, Vergleich, neue Version) und `#nachfuehrenUnveraendert`,
`src/lib/dokument/fassungInhalt.js#fassungInhaltlichVeraltet` (derselbe Vergleich für die Signatur). Banc:
`src/lib/dokument/__tests__/ln-buero-kopf-1212.test.js`.

## AUS
Wie gestern, aufs Byte: `lnwVorbereiten` liefert dieselben Entwürfe (Büro, InfraGO ohne Projekt, FWD — Prüfsummen der Basis
`m3/glocke-leicht-1210`, UTC und Berlin) ; die Tür legt dieselben Dokumente an.

## AN — nur Büro-LN (Vorlage LNW-INFRAGO mit `lnProjekt` oder Variante `infrago_buero`)
- **Projekt-Nr.** (`b<n>_projektNr`) auf jedem Blatt: aus dem Kopf des Plans, sonst aus den Plantagen (`pnr`), sonst aus dem Büro-Projekt
  (`projekte.pnr`). Schicht « plan », Herkunft « projekt » (wenn aus dem Projekt).
- **LN-Nr.** (`b<n>_lnNr`) auf jedem Blatt = `lnNummer` (Form F-2026-0001), Schicht « plan », Herkunft « lnNummer » — bei der Geburt
  (Nummer vom Server), bei einer neuen Version, deren Nummer nachgezogen wird, und bei jeder vom Plan neu zusammengesetzten Fassung.
- **A-Nr.**: der InfraGO-Vordruck hat KEIN Feld A-Nr. (Kopf: LN-Nr., Stand, Monat, Jahr, Objekt-Nr., Auftraggeber, Projekt, Einsatzort,
  Projekt-Nr. — `INFRAGO_KOPFFELDER`). Die Projekt-Nr. ersetzt sie: `anr` verlässt `zuErgaenzen`, sobald eine Projekt-Nr. gesetzt ist.
  Das Feld `anr` wird NICHT mit der Projekt-Nr. gefüllt — Postfach (Gruppierung nach A-Nummer) und Zuordnung (`projektBuero.js#dokumentZiel`)
  lesen es als A-Nummer.
- **Handkorrekturen gewinnen**: ein Wert, den das LN-Management von Hand gesetzt hat (Schicht befund/beleg oder Herkunft « ln-manager »,
  `korrektur.js`) wird nie überschrieben; auf einer vom Plan neu zusammengesetzten Fassung wird er für diese Kopffelder übernommen.
- Nichts anderes: Zeiten, Sakra, Material bleiben « zu ergänzen », bis die Woche gearbeitet ist. Nicht-Büro-LN unverändert.

## Bestehende LN (die 4 Offenbach-LN)
Mit `dokument:nachfuehren_auf_kommando` AN: der nächste Plan-Durchgang markiert sie « Plan geändert » (der Vergleich sieht den neuen Kopf) ;
« Nach Plan aktualisieren » legt EINE neue Version mit gefülltem Kopf an (gleiche `lnNummer`, keine neue Nummer). Danach ist der Vergleich
stabil (keine Dauer-Markierung). Eine unterschriebene Fassung bleibt, wie sie ist (die neue Version ist eine neue Fassung, wie bei jeder
Plan-Aktualisierung) ; bereits abgelegte PDFs bleiben unverändert.

## Kontrolle (M3, Staging)
Schlüssel AN → Büro-LN öffnen → « Nach Plan aktualisieren » → Kopf jedes Blatts: « Leistungsnachweis - Nr.: F-… », « Projekt-Nr.: G0115130… » ;
« Zu ergänzen » ohne A-Nr./LN-Nr./Projekt-Nr. ; Zeiten/Sakra weiterhin offen. Ein InfraGO-LN ohne Büro-Projekt: unverändert.

## Rückweg
Schlüssel AUS (sofort) : neue Entwürfe wie gestern. Bereits angelegte Versionen mit gefülltem Kopf bleiben (Daten, kein Schaden) ;
ein späteres « Nach Plan aktualisieren » unter AUS setzt den Kopf von gestern als neue Version.
