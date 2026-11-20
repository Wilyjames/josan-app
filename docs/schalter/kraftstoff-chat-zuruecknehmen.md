# Schalter `kraftstoff:chat_zuruecknehmen` — eine Nachricht im Faden eines Tankbelegs zurücknehmen

M3.tuto37 · 13.11.2026 · T50 voie (i), für den Chef des 38 (M1.ba-24) zur Wahl : nehmen oder liegen lassen. Vorbild : T49 (`docs/schalter/komm-zuruecknehmen.md`).

## Worum es geht

`kraftstoffRepository.chatSenden` (Faden je Transaktion, `state:fuelreq`, Feld `chats`) fügt seit dem 17.07.2026 immer eine Nachricht an — es gab keine Gegenbewegung. Der Gate Sweep sah das nicht (blinder Fleck `[...(` von `IDIOM.anhaengen`, siehe `docs/t50/T50-38.md`). Neu : `kraftstoffRepository.chatZuruecknehmen` — wer die Nachricht geschrieben hat (Seite `von` = `"kraftstoff"` oder `"ma"` ; beim Mitarbeiter muss `maId` der der Anfrage sein), nimmt sie zurück, innerhalb von 30 Minuten (`chat/logic.js#BEARBEITEN_FENSTER_MIN`), mit **Grund (Pflicht)**.

## Zwei Stellungen

`app_config.read_from["kraftstoff:chat_zuruecknehmen"] = "an"`

| Zustand | Tor | Daten |
|---|---|---|
| fehlt / anderer Wert (**Standard, AUS**) | refusé « noch nicht eingeschaltet » | wie heute |
| `"an"` | Autor + 30 Min. + Grund ; idempotent | die Nachricht **bleibt** in `chats`, markiert `zurueckgenommen` {am, von, grund} ; Verlauf `kraftstoff` / `nachricht_zurueckgenommen` (Anfang des Textes, Grund) |

Kein Recht wird entzogen : die Marke gibt es vorher nicht. Gelöscht wird nichts. Ausschalten nimmt keine Marke zurück.

## Grenzen (offen, bewusst klein gehalten)

- **Kein Knopf am Bildschirm** und keine geänderte Anzeige (TransaktionsChat zeigt eine markierte Nachricht weiter mit Text). Ein Knopf und « Nachricht zurückgenommen » wie bei T49 wären ein eigener Schritt, wenn der Chef die Voie (i) nimmt.
- **Kein Server-Auslöser** (keine Migration) : die Autorprüfung steht nur im Client-Tor. T49 hat dafür `20261112418500` ; hier bräuchte es eine Nummer von A.mig.
- Die Seite `"kraftstoff"` ist eine Rolle, kein Konto : zwei Konten des Kraftstoff-Managers sind für das Tor derselbe Autor (wie `drole:<Rolle>` bei T49).
- Inhaltlich : der Faden ist das Kontradiktorische einer Geldentscheidung (Kommentar n°158 in `chatSenden`). Ob ein Zurücknehmen dort gewollt ist, entscheidet der Chef ; die Alternative ist die Voie (ii) (`@feststellung`, R3), siehe `docs/t50/T50-38.md`.

## Gate Sweep

- Neue Tür `kraftstoffRepository.chatZuruecknehmen` (Fassade + `kv`) : GOOD/WRONG ACTOR und LIVE RIGHT REMOVED grün (torWache „kraftstoff“), MISSING REASON grün, DOUBLE CLICK und IDEMPOTENCE grün, AUDIT grün, RÜCKWEG `ohne` R0 (« ist ein Rückweg »).
- Unter der erweiterten Regex : `chatSenden` RÜCKWEG → grün « Symmetrisches Tor: chatZuruecknehmen » (statt rot R1).
- **Eine neue Tür verlangt die Gate-Sweep-Kette** (gate-sweep.json, BEWEIS, drehbuch) : das macht nur der Chef des Zuges, beim Einschmelzen. Die Zeilen von `src/modules/kraftstoff/repository.js` ab 2485 verschieben sich (kv-Methode + Fassadenzeile).

## Reihenfolge / Einschalten / Zurück

1. Code in Produktion (AUS : nichts ändert sich). 2. Schalter : `update public.app_config set value = value || '{"kraftstoff:chat_zuruecknehmen": "an"}'::jsonb where key = 'read_from';`
Zurück : `update public.app_config set value = value - 'kraftstoff:chat_zuruecknehmen' where key = 'read_from';` — sofort.

## Bank

`src/modules/kraftstoff/__tests__/t50-chat-zuruecknehmen.test.js` (5) : AUS = Tor zu, Nachricht unverändert ; EIN Autor Kraftstoff ; andere Seite refusé (beide Richtungen, fremde maId) ; Grund Pflicht, unbekannt refusé, idempotent ; 30 Minuten. Ohne den Commit : rot (die Tür existiert nicht).
