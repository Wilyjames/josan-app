# ST-25 — « Personalbuch → Statistik » : Inventar, KEIN Schalter

Train 42, Korridor C2a, Zweig `m5/t42-st25-1114`. Kein Code, keine Migration, kein Schalter (es ändert sich nichts).
Bank (Zeuge) : `src/__tests__/t42-c2a/st25-personalbuch-in-statistik.test.js`.

Regel des Inhabers (QCM n°2, 10.11) : « die Beträge des Personalbuchs gehen in die Statistik ».
Jeder Betrag, den das Personalbuch zeigt (`dokumentation/buecher/verwaltung.js`), kommt aus einer Quelle,
die der Sammler der Statistik (`statistikDatenLaden` → `alleKosten`) SCHON liest :

| Personalbuch-Spalte | Quelle | Weg in die Statistik |
|---|---|---|
| Kostenpositionen der Verwaltung | `state:verwaltung.kostenPositionen` | `ausVerwaltung` (hooks.js) |
| PSA-Bestellungen (geliefert) | `psaBestellungLiefern` schreibt EINE Kostenposition (`kostenId`) | wie oben |
| Schulungen · Kosten | `state:verwaltung.schulungen[].kosten` | `kostenAusSchulungen` (sammler.js), `schulung:<id>` |
| Anträge · Betrag | Vorschuss (`state:sonstige_antraege`) | KEIN Kostenposten (Entscheidung M5 …x50o) : läuft über den Lohn |

Eine bestellte, noch nicht gelieferte PSA ist noch kein Kostenposten. Die andere Hälfte der Inhaber-Regel
(Leserecht der Beträge für Lohnbuchhaltung und GF, auch serverseitig) liegt NICHT im Korridor C2a.
