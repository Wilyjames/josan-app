# tagesbericht:ungedeckt

**Schlüssel:** `app_config.read_from["tagesbericht:ungedeckt"]` — nur der Wert `"an"` schaltet ein; fehlend, `"aus"` oder jeder andere Wert = **AUS**. Wirkt nur zusammen mit `tagesbericht:modul`, `tagesbericht:vertretung` **und** `tagesbericht:design` = `"an"`: fehlt einer der vier, ist die Kachel AUS.
**Eigener Schlüssel** (R1 des k97p konzept-a, Entscheidung M8): `vertretung` und `design` sind in Produktion schon AN — ohne eigenen Schlüssel erschiene die Kachel mit dem Deploy, ohne Geste.
**Leser (nur Client):** `src/modules/tagesbericht/schalter.js` (`tagesberichtUngedecktKachelAn()`, unter try/catch → sonst falsch), gelesen von `components/TagesberichteTeam.jsx` (Cockpit) und `components/UngedecktKachel.jsx` (die Lesung). Logik rein: `vertretungQuelle.js` (`ungedecktJeFunktion`).
**Server:** keiner liest den Schlüssel. Keine Migration, keine neue RPC, kein Recht. Gelesen wird `tagesbericht_vertretungsplan` (D1, Leitung), dieselbe Lesung wie der Reiter „Vertretung“ (`useVertretungsplan(planZeitraum(heute))`, gleicher Cache-Schlüssel).
**Eintrag in `ETAT-CIBLE.json`:** keiner (nur Client; Bank t12) — Vermerk in `docs/schalter/ETAT-CIBLE.md`, Zustand bei der Lieferung = null (AUS).

## Warum

Konzept TB.2 v7 §4 D (D1 Rang: „ungedeckt“); Audit TB.2 (26.11) Nr. 1: „ungedeckt“ stand nur im Reiter Vertretung, keine Kachel im Cockpit.

## AUS (Schlüssel fehlt, `"aus"` oder ein anderer Wert — oder vertretung / design / modul AUS)

- Cockpit von gestern — **dieselben Bytes** (Bank `signale-ansicht.test.jsx` ①: sha256 der Basis 6b10f739f6, auch mit vertretung und design AN), keine Anfrage aus dem Cockpit (④).

## AN

- Unter dem Cockpit „Ungedeckte Funktionen“: Zahl der Funktionen, die **heute** und **diese Woche** (Arbeitstage der KW ab heute) ungedeckt sind — die Person, die die Funktion trägt, fehlt und niemand vertritt (Zelle `ungedeckt` ohne Konflikt; ein anwesender Vertreter ⇒ nicht ungedeckt). **Je Funktion, nie je Person** (kein Name, keine Profil-Kennung). Knopf „Zum Vertretungsplan“ (Reiter Vertretung).
- **Lohn: kein Bezug.** Keine Tabelle, keine Funktion von Lohn, Urlaub, Abwesenheit (HR), Zeitbefund oder Stundenzettel.

## Beweise

- `src/modules/tagesbericht/__tests__/signale.test.js` ⑤ (rein, Vertreter anwesend ⇒ nicht ungedeckt), `signale-ansicht.test.jsx` ① ④.

## Rückweg

`read_from["tagesbericht:ungedeckt"] = "aus"`: sofort das Cockpit von gestern; nichts wird gespeichert.

**Profil** : Sichtbar für: Geschäftsführung und Administrator (Recht „sonder.vollzugriff“) — Ansicht „tagesberichte_team“; Mitarbeiter sehen nichts. Beleg: `src/legacy/App.jsx:6127` (`view==="tagesberichte_team"`), `src/legacy/App.jsx:4037` (`istLeitung:istAdmin`), `src/modules/tagesbericht/schalter.js:335`, `src/lib/roles.js:833`.
