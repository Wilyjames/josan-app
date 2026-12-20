# Schalter `material_teilannahme_fehlt` — fehlender Rest einer Teilannahme kommt gesperrt ins Lager

M1.ba-05 · 12.11.2026 · Entscheidung M1 « Teilannahme fehlt » · keine Migration.

## Worum es geht

Ein MA nimmt eine Depot-Übergabe aus dem Lager nur teilweise an (z. B. 2 von 3). Heute (Lastenheft §8, Bloc 21) bucht `uebergabeBestaetigen` den Rest **als einsatzbereit zurück ins Lager**: das Lager glaubt eine Pièce zurück, die fehlt.

Ohne Schalter, schon jetzt (nur Anzeige): Ausgabe · Rückgabe zeigt den Grund des MA auf der Ausgabe und auf der Gegenbuchung (« 1 fehlt laut MA: fehlt im Container »).

## Zwei Stellungen

`app_config.read_from["material_teilannahme_fehlt"] = "an"`

| Zustand | Rest einer Teilannahme, vom MA als **fehlend** gemeldet |
|---|---|
| fehlt / anderer Wert (**Standard, AUS**) | wie heute: zurück ins Lager, verfügbar |
| `"an"` | zurück ins Lager **gesperrt** (`zustand: "defekt"`, `fehltLautMa: true`): zählt im Bestand, nicht im verfügbaren Bestand; Marke « fehlt laut MA · gesperrt » |

« Fehlend gemeldet » = Option `restFehlt: true` an `uebergabeBestaetigen`, oder der Grund enthält « fehlt / fehlen / fehlend ». Eine echte Rückgabe (Grund ohne dieses Wort, MA gibt das Stück zurück) bleibt « zurück ins Lager ». Vollständige Ablehnung und Transfers (S42, `transfer_strittig`) sind unverändert.

Das Lager entscheidet mit der bestehenden Geste `defektErledigen`: `repariert` = wiedergefunden → verfügbar ; `verschrottet` = verloren → verlässt den Bestand. `annahmeKorrigieren` behält die Sperre bei und lehnt ab, wenn der gesperrte Rest schon entschieden wurde.

Grenze: die Geste heißt am Schirm noch « Reparatur / Verschrotten ». Eigene Wörter (« wiedergefunden / verloren ») = Folgeschritt, wenn A einschaltet.

## Einschalten / Zurück

- Einschalten (Geste von A, nach Beweis im Staging): Wert `"an"` setzen.
- Zurück: Wert entfernen — neue Teilannahmen wieder wie heute. Schon gesperrt gebuchte Reste bleiben gesperrt, bis das Lager entscheidet (kein gespeicherter Wert wird umgeschrieben).

Bank: `src/modules/material/__tests__/ba05-teilannahme-fehlt-schalter.test.js` (Anzeige, AUS, AN Grund, AN Kästchen, AN echte Rückgabe, Entscheidung Lager, Korrektur).

## Nachtrag 28.11.2026 (APP-AUDIT MAT) — die schmale Tür
Mit `material:uebergabe_tuer` = `"an"` geht die Antwort des Mitarbeiters über `material_uebergabe_beantworten`. Deren
Liste der erlaubten Felder ließ `empfangRestFehlt` (Übergabe) und `fehltLautMa` (Rest) fallen : die Marke
« fehlt laut MA · gesperrt » verschwand, und `annahmeKorrigieren` machte den fehlenden Rest wieder verfügbar.
Migration `20261128280000_material_teilannahme_fehlt_tuer.sql` : der Server setzt beide Marken selbst, nur bei
Teilannahme einer Ausgabe aus dem Lager (kein Transfer), mit einem Rest `teilannahme`, und nur bei diesem Schalter `"an"`.
Banc : `src/__tests__/app-audit-mat/teilannahme-fehlt-tuer-pglite.test.js`.
