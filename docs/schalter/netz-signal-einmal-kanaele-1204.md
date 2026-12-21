# `netz:signal_einmal_kanaele_1204` — Schalter `netz:signal_einmal_kanaele_1204` — Ein Fakt, ein Signal, auf allen Kanälen (Los T3-bis)

- **Schlüssel** : `app_config.read_from["netz:signal_einmal_kanaele_1204"]`, **nur Client**. Nur `"an"` schaltet ein ; fehlend, `""`, `"aus"`, `"AN"`, `"true"`, `true` : AUS. Keine Migration, kein Edge, kein neuer Serveraufruf.
- **Konzept** : Josan-Netz §4, Regeln 2 und 3 (`travail/M10/CONCEPT-JUMEAU-INTEGRAL.md`) : « Glocke, file / Kompass, Tagesbericht, TodoEcke, Postfach et Radar affichent le même signal, avec le même état. Un fait ne sonne qu'une fois par personne. » Anforderung (39) « pas de doublons ni de bruit ».
- **Los** : M40-T3B, Zweig `m10/a-t3bis-1204`, Basis `m10/a-t3-1204` @710b83d430 (T3 noch nicht in Prod : T3-bis wird NACH T3 gesetzt). Entscheide M10 Nr. 74, 75, 76.
- **Eine Quelle** : `src/lib/zwilling/signalEinmal.js` (rein, ohne Import) — dieselbe Datei wie T3, Abschnitt « LOT T3-bis ».

## Was der Schalter tut (AN)

1. **Tagesbericht** (eine Zeile in `src/modules/tagesbericht/components/WochenVorrat.jsx`, auf der bestehenden Importzeile von `vorrat.js`, keine Zeile verschoben ; `vorrat.js` bleibt rein, seine zwei Importe unverändert — Bank vorrat ⑧) : `wochenvorrat` wird dort durch `einmalVorratZu(wochenvorrat, schalterAn)` ersetzt. Unter AN erhält jeder Fakt der KW-Reserve, der auf dem Weg von gestern (Regel (3) : refTabelle « entscheidungen », refId = Fakt-ID) KEINE Aufgabe hat, die Aufgabe der TodoEcke, die DENSELBEN Fakt sagt — gemeinsame Kennung `<signal>:<objekt>` (`kanalKennung("tagesbericht", …)` = `kanalKennung("todo", …)`). Die Zeile zeigt dann « Aufgabe läuft · <Status> » und bietet keine zweite Aufgabe (« Als Aufgabe ») mehr an. Kein Fakt hinzugefügt oder entfernt, keine Zahl geändert. Was der Kommentar von gestern (`vorrat.js` Regel (4) : « deviner par famille ou par texte ») ablehnte, wird nicht erraten : die gemeinsame Kennung, nur mit Kennungs-Objekt.
2. **TodoEcke : nur eine Kennung als Objekt** (Entscheid Nr. 76, `todoKennung`) : `auto:anfrage` / `auto:beleg` nur, wenn das Objekt GENAU die `refId` der Aufgabe ist (der Rückfall `x.id || x.mitarbeiter` von `todo/logic.js` setzt sonst einen Namen ein : verweigert) ; `auto:re` nur die Blockkennung `<Woche>|<Nr.>` (nie der Baustellenname). Freitext, Name, fremde refId, `#…` : nie zusammengeführt.
3. **Derselbe Stand** (`kanalStand` → `gemeinsamerStand`) : jeder angeschlossene Kanal sagt, was er vom Stand weiß (Aufgabe : ihr Status ; Datei/Tagesbericht : vorhanden = « neu », « nicht gemessen » = nicht gelesen ; unbekannter Status = nicht gelesen). Ein nicht gelesener Kanal verbietet « erledigt » (wie bei der Glocke in T3).

## Entscheid Nr. 75 (Schalter T3, nicht dieser)

`src/modules/notifications/ankunft.js` `neueAnkuenfte` (eine Zeile) : die Ankunftsschlüssel `signalEinmal.schluessel` (`id|created_at`) einer gefalteten Zeile zählen als gesehen. Rückt eine Schwester nach, wenn die gezeigte Zeile zurückgezogen wird, erscheint KEINE Karte « Neue Benachrichtigung » ; eine echte Ankunft (neue gezeigte Zeile, anderer Fakt, ersetzte Glocke mit neuem Datum) bleibt eine. Gefaltete Zeilen gibt es nur unter `netz:signal_einmal_1204` AN : unter AUS trägt keine Zeile `signalEinmal`, die Erkennung ist die von gestern. Bank : ROT auf der Basis (2 Fälle), GRÜN danach.

## Grenzen (Entscheid Nr. 74 : eine Zeile je Kanal, Module anderer Posten mit Schiedsspruch M3)

Angeschlossen ist nur der **Tagesbericht** (Netz/Zwilling). Datei/Kompass (`src/lib/kompass.js`), TodoEcke (`src/modules/todo/components/TodoEcke.jsx`), Postfach Kraftstoff (`src/modules/kraftstoff/kraftstoffPostfach.js`), Radar und Material (`src/modules/material/logic.js`) gehören anderen Posten : die vorgeschlagenen Zeilen stehen im Bericht `travail/M10/GRAND-CHANTIER/A/t3bis.md` (« pour arbitrage M3 »), mit den reinen, geprüften Bausteinen `einmalKanalMarkieren` (eine Zeile je Fakt, gemeinsame Kennung) und `einmalOhneAufgabe` (Spiegel der Tagesbericht-Zeile in der TodoEcke).
Befund : die Tabelle `postfach:tankgeld|beleg` des Registers (von T3 Zeile für Zeile übernommen, Bank ①) entspricht nicht der Form, die `kraftstoffPostfach` wirklich liefert (`{ art: "anfrage", id: "anf:<Anfrage>" }`, `{ art: "beleg_fehlt", id: "feh:<Anfrage>" }`). `kanalKennung("postfach", …)` liest die echte Form ; die Registerzeile bleibt unverändert.

## AUS

`einmalVorratZu` ruft `wochenvorrat` von gestern auf und gibt seine Antwort zurück (dasselbe Objekt) ; ohne gelesene Aufgaben ebenso. Beweis : Bank ① `signal-einmal-kanaele-1204-aus` — md5 der KW-Reserve (rein), des echten Renderings von « Wochenvorrat » (drei Aufgaben-Lagen) und der Ankunftserkennung, genommen auf der Basis 710b83d430 VOR jeder Änderung (`git diff` leer), unter 13 AUS-Formen (ohne Karte ; fehlend, « aus », « AN », « true », true, leer — jeweils mit den Prod-Schlüsseln, T3 aus und an) gleich ; UTC und Berlin dieselbe Prägung. Gegenprobe AN : anders (ROT auf der Basis).

## Kontrolle nach dem Einschalten (M3)

1. Konto Kraftstoff, Mein Tagesbericht › KW : ein Fakt « Tankbeleg fehlt » einer Anfrage, deren Vorschlag in der TodoEcke übernommen wurde → « Aufgabe läuft · <Status> », kein « Als Aufgabe ». Schalter kurz AUS : « Als Aufgabe » wieder da.
2. cmp Paie vor/nach : identisch (das Los liest und schreibt nichts aus der Paie ; `istLohnRegel` filtert vor der Zeile).

## Zurück

Schlüssel auf `"aus"` (sofort, nächster Render). Nichts zu entfernen : kein Serverobjekt.

## Bänke

- `src/modules/tagesbericht/__tests__/signal-einmal-kanaele-1204-aus.test.jsx` (① AUS md5 = Basis, 13 Formen ; Gegenprobe ; ② AN, echtes Rendering)
- `src/lib/zwilling/__tests__/signal-einmal-kanaele-1204.test.js` (① Entscheid 75, ROT auf der Basis ; ② Entscheid 76 ; ③ `gemeinsamerStand` der angeschlossenen Kanäle ; ④ ⑦ Tagesbericht-Zeile ; ⑤ ⑥ vorgeschlagene Zeilen)
- `src/lib/zwilling/__tests__/signal-einmal-kanaele-1204-browser.test.js` (Sichttor, Chromium 390/1280, hell/dunkel)
