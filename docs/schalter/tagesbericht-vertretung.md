# tagesbericht:vertretung

**Schlüssel:** `app_config.read_from["tagesbericht:vertretung"]` — nur der Wert `"an"` schaltet ein; fehlend, `"aus"` oder jeder andere Wert = **AUS**. Wirkt nur zusammen mit `read_from["tagesbericht:modul"] = "an"` (`docs/schalter/tagesbericht-modul.md`).
**Leser:**
- Client, D3 (Bildschirme): `src/modules/tagesbericht/schalter.js` — `tagesberichtVertretungAn()` = `tagesberichtAn()` und `schalterAn("tagesbericht:vertretung")`; gelesen von `components/MeinTagesbericht.jsx` (Block „Meine Vertretung“ über dem Tag) und `components/TagesberichteTeam.jsx` (Reiter „Vertretung“ = Vertretungsplan).
- Server, D1 (M8.ctrl, Migration `20261125200000_tagesbericht_vertretung`): folgt. **Der Eintrag in `docs/schalter/ETAT-CIBLE.json` kommt mit dieser Migration** (der Prüfstand T12 verlangt, dass ETAT-CIBLE genau die von Migrationen gelesenen Schlüssel enthält).
**Vertrag für den Client:** `docs/tagesbericht/D3-VERTRAG-ENTWURF.md` (vorläufig), danach `docs/tagesbericht/VERTRAG-STUFE-A.md` §D.

## Stand bei der Lieferung (D3)

- Keine Migration, kein Seed: jede Datenbank ist **AUS**. Bei AN ohne Server D1 ruft der Client **keine** RPC; die Bildschirme schweigen („noch nicht angeschlossen“ nur im Vertretungsplan).
- Im Demo-Modus (`?demo=`) zeigt der Client die Vertretung mit erfundenen Daten, wenn der Schlüssel in der Demo-Karte auf `"an"` steht.
- Vorgeschlagener ETAT-CIBLE-Eintrag (mit D1): `{ "quelle": "read_from", "cle": "tagesbericht:vertretung", "prod": null, "staging": null, "valeur_ein": "an", "fiche": "docs/schalter/tagesbericht-vertretung.md", "migration": "20261125200000_tagesbericht_vertretung.sql" }`.

## Warum

Konzept v7 §4 „D · Fonctions vivantes“ (Inhaber-Entscheid §0 Q6 und Q8): jede Funktion hat an jedem Arbeitstag genau eine tragende Person oder ist „ungedeckt“; die Vertretung sieht **nie** den Grund einer Abwesenheit. Ein eigener Schalter, damit D ohne Deploy ein- und ausgeschaltet werden kann.

## AUS (Schlüssel fehlt, `"aus"` oder ein anderer Wert)

- „Mein Tagesbericht“ und „Tagesberichte · Team“ wie gestern, bitgenau: kein Block, kein Reiter, kein Hook der Vertretung, keine Abfrage.

## AN (`"an"`, und `tagesbericht:modul` = `"an"`)

- **Meine Vertretung** (Reiter Tag, nur der eigene Bericht): Block „Funktion zu vertreten: <Funktion>“ (Informationsfarbe), Zeitraum, Themen, Übergabe; „Kann nicht vertreten“ (ohne Grund); zugeklappt „Vertretung (nicht dran)“ für einen nicht aufgerufenen Rang (schreiben bleibt möglich); „Demnächst“; „Meine Abwesenheiten“ (wer meine Funktionen trägt; nach der Rückkehr nur die Rückgabe-Notiz); „Ich bin abwesend“ (von, bis oder Ende offen — **kein Feld für einen Grund**).
- **Vertretungsplan** (Leitung, `sonder.vollzugriff`, kein neues Recht): Funktion × Arbeitstag (gehalten / vertreten durch X mit Rang / **ungedeckt** in Alarmfarbe), Hinweise (ungedeckt, ohne Inhaber, ohne Ende), Last = Anzahl getragener Funktionen je Person und Tag, Abwesenheiten, „Heute vertreten“ (die Leitung trägt eine Abwesenheit ohne Grund ein).
- **Nie:** ein Status des Tages einer anderen Person, ein Grund, die Quelle einer Abwesenheit oder ihr Anlagedatum im Bildschirm einer Vertretung. **Lohn: kein Bezug.**

## Beweise

- `src/modules/tagesbericht/__tests__/d3-vertretung.test.jsx` — ① Regel des Trägers (Rang, geteilte Funktion, inaktiv, ohne Inhaber, Kann nicht, ungedeckt), ② Demo und jede Ablehnung, ③ kein RPC ohne Server, Weißliste, ④ keine Daten-Lücke, ⑤ **Bildschirm-Prüfstand: kein Statuswort einer anderen Person im DOM einer Vertretung** (mit positivem Zeugen), ⑥ Vertretungsplan.
- `src/modules/tagesbericht/__tests__/d3-vertretung-schirme.test.jsx` — Schlüssel AUS = gleicher Baum, AN = Block und Reiter.
- `src/modules/tagesbericht/__tests__/styles.test.js` ⑧ — Klassen §18, Kontrast hell/dunkel, 44 px.
