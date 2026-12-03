# Schalter `zwilling:qv2_entlastung_1203` — QV-2 « Mein Teil des Netzes » und « Entlastung Einsatzleitung »

03.12.2026, M10 (Los QV-2, Branche `m10/zw-qv2-1203`). **Nur Client** (`src/modules/tagesbericht/zwillingQv2.js`,
`qv2An()` über `schalterAn`, zusätzlich zu `tagesbericht:netz`). Standard AUS (Schlüssel fehlt). Nur « an » schaltet ein;
fehlt, « aus », « AN », Karte unlesbar: AUS.

**Keine neue Migration.** Die reservierten Nummern 20261203110000–20261203110090 bleiben frei. Beide Teile lesen nur
vorhandene, serverseitig gefilterte Funktionen. Keine Zeile in `ETAT-CIBLE.json` (keine Migration liest den Schlüssel).

## 1. « Mein Teil des Netzes » (Einsatzleitung und jede Abteilung, nur lesen)
Ort: « Mein Tagesbericht » → unter « Meine Ablauf-Schritte » (`MeineAblaufSchritte.jsx`, eine Bedingung), für ein
Büro-Profil **außerhalb** der Leitung (die Leitung hat das ganze Cockpit unter « Tagesberichte · Team »).
- Eine Lesung nach dem ersten Zeichnen: `netz_leitstand()` (20261201002000) und der Stamm (nur Funktionsnamen).
- **Der Server filtert**, mit denselben Richtern wie der Q-V in Produktion (`tagesbericht_ablauf_konto()`,
  `aktuelle_rollen()`, `rolle_aus_drole` auf `tagesbericht_funktion_abteilungen`): Einsatzleitung = der Planungsteil (jeder
  Ablauf, in dem die Einsatzleitung einen Schritt hat), eine Abteilung = die Schritte ihrer Funktionen. Der Client kann
  nichts erweitern.
- Anrede « du » wie im Cockpit (Revue M3 n°8, 04.12): « In deinem Teil des Netzes … », « Du siehst … ».
- Zeigt: einen Satz, drei Zahlen (laufend, verspätet, blockiert), « Probleme », « Läuft gerade » (je höchstens 8), wie viele
  Vorschläge auf die Geschäftsführung warten, Anteil in der Frist. **Kein Knopf, keine Geste, nichts wird geschrieben.**
- Büro ohne Funktion: 42501 → nichts wird gezeigt. Server-Schlüssel `netz:leitstand_1201` aus (55000), Netz, unlesbar:
  « Mein Teil des Netzes: nicht gelesen. », nie « in Ordnung ».

## 2. « Entlastung Einsatzleitung » (GF / Leitung)
Ort: im Cockpit, am Ende der Leitungszone (`NetzCockpit.jsx`: ein Import, eine Zeile), nur mit dem Recht der Steuerung
und für die Leitung (`wasWaereDarf`: sonder.vollzugriff, GF, Administration).
- Zusammengeklappt: Titel, ein Satz, « Durchspielen ». Erst beim Klick: die Messung des Cockpits (sonst **eine** Lesung
  `netz_messung(30)`), dann `entlastung.js` im Speicher.
- Kriterien (reine Funktion `entlastungSzenario`): ① Schritt der Einsatzleitung, im Katalog des Zwillings eingestuft und
  dieselbe Funktion, sonst « noch nicht eingestuft »; ② **kein** Schutz §7 (Lohn, Geld, Person, Unterschrift, Kunde,
  unumkehrbar) und kein Wort Lohn / Geld / Wochenplan / Plansperre im Schritt- oder Ablaufnamen — sonst « geschützt,
  bleibt » (Lohn und Geld werden nie vorgeschlagen); ③ Ziel Sicherung oder Fuhrpark-Übergabe: zuerst der Nachbarschritt
  (« eine Weitergabe weniger »), sonst ein Schritt derselben Funktion im Ablauf, sonst « ohne passende Stelle ».
- Je Schritt: Ablauf, Vorschlag, Wirkung (durchgespielt: offene Schritte vorher → nachher je Funktion), gemessener Beleg
  (Fälle in 30 Tagen, Median Werktage hier und in der Zielfunktion; ohne Messung « nicht gelesen », ohne Fälle « nicht
  gemessen »).
- « Simulieren und entscheiden » = `entwurfNeu({ art: "traeger", quelle: "entlastung", ablaufId, nr, wert, alt, beleg })`
  und `entwurfOeffnen()` (Vertrag `zwillingEntwurf.js`, Los R). Hört niemand zu: « Simulieren ist nicht verfügbar. »
  **Nichts automatisch, nichts geschrieben.** Höchstens 200 Abläufe, Liste höchstens 40.
- Stand 28.11 (Katalog, 48 Abläufe): 38 Schritte der Einsatzleitung, 17 Kandidaten, 6 geschützt, 15 ohne Ziel.

## AUS
Das App von gestern, Byte für Byte (md5-Paare für Leitung, Einsatzleitung, Abteilung, Büro unter fehlend / « aus » / « AN »),
kein neuer Aufruf.

## Zurück
Schlüssel AUS (sofort). Keine Migration, keine Inverse.

## Grenzen (offen für M3)
- QV-2 braucht `netz:leitstand_1201` AN auf dem Server, sonst « nicht gelesen » (laut M3, 04.12: in Produktion AN).
- Die Einstufung des Servers (« plan », Schutzklassen) ist im Client nicht sichtbar: Katalog + Wörter. Das Urteil beim
  Übernehmen bleibt beim Los R / Server.
- Die Wirkung ist hypothetisch: laufende Dossiers behalten ihre eingefrorene Schrittkopie.
- Los L (`verschiebbareSchritte`) verlangt ≥ 5 gemessene Fälle; diese Karte zeigt alle Kandidaten mit « nicht gemessen ».
  Ausgabeform und Schutz angeglichen (`grund`: « nachbar » / « ablauf »). Entscheidung M3 (04.12): beide Kriterien bleiben.

## Bancs
- `src/modules/tagesbericht/__tests__/zwilling-qv2-entlastung-1203-aus.test.jsx` (md5-Paare, Fixture vom Basis-Commit fc3f77f57a).
- `src/modules/tagesbericht/__tests__/zwilling-qv2-entlastung-1203.test.jsx` (Kriterien, Katalog-Stand, Satz, Lesungen,
  Rechte, Entwurf an Los R, nicht gelesen / nicht verfügbar).
- `src/modules/tagesbericht/__tests__/zwilling-qv2-entlastung-1203-pglite.test.js` (Server-Lesungen bei 48 Abläufen,
  300 Dossiers, 3 000 Aufgaben: < 1 s gemessen, Filter, 42501 / 55000, nichts geschrieben).
- `src/modules/tagesbericht/__tests__/zwilling-qv2-entlastung-1203-browser.test.js` (Chromium 390 / 1280 × hell / dunkel:
  kein Überlauf, Ziele ≥ 44 px, Kontrast AA, kein Aufruf beim Klick).
