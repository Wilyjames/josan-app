# Schalter `kraftstoff:chat_zuruecknehmen_knopf_1121` — der Knopf « Zurücknehmen » im Faden eines Tankbelegs

M8.fuhrpark · Nacht 20./21.11.2026 · Entscheid M6 (56dn) : programmieren JA, einschalten entscheidet der Inhaber (Aufnahmen AUS / AN, 1280 + 390, hell + dunkel).

## Worum es geht

Das Tor `kraftstoffRepository.chatZuruecknehmen` (T50, 13.11., Fiche `kraftstoff-chat-zuruecknehmen.md`) ist in Produktion offen (`kraftstoff:chat_zuruecknehmen` = `"an"`), aber kein Bildschirm ruft es. Dieser Schalter ZEIGT den Knopf. Der alte Schalter bleibt das Tor ; der neue wirkt nur, wenn das Tor offen ist.

## Zwei Stellungen

`app_config.read_from["kraftstoff:chat_zuruecknehmen_knopf_1121"] = "an"`

| Zustand | Bildschirm (TransaktionsChat : Leitstand › Belege, Anträge › Kraftstoff, Tank-Blatt) | Tor |
|---|---|---|
| fehlt / anderer Wert (**Standard, AUS**) | wie heute, Byte für Byte : kein Knopf, eine markierte Nachricht zeigt ihren Text, zählt im roten Punkt | wie heute (keine Glocke wird berührt) |
| `"an"` (und Tor offen) | Knopf « Zurücknehmen » nur an den EIGENEN Nachrichten der letzten 30 Minuten (nie in der Nur-Lesen-Ansicht) ; Frage « Nachricht zurücknehmen — Grund ist Pflicht » ; danach steht bei beiden Seiten « Nachricht zurückgenommen » statt des Textes ; die zurückgenommene Nachricht zählt nicht mehr im roten Punkt | nach dem Zurücknehmen der LETZTEN Nachricht einer Seite wird die Glocke des Fadens (`ks-chat:<tx>` bzw. `ks-chat-ma:<tx>`) im Hintergrund zurückgezogen ; das Tor wartet nicht darauf und bekommt keinen Fehler |

Gelöscht wird nichts : die Nachricht bleibt in `chats` mit `zurueckgenommen` {am, von, grund}, der Verlauf behält den Anfang des Textes und den Grund.

## Grenzen (offen)

- **Kein Server-Auslöser** : die Autorprüfung steht nur im Client-Tor (wie in der Fiche des Tors). Eigenes Los, eigene Nummer — vor dem Einschalten in Produktion zu entscheiden.
- Die Seite `"kraftstoff"` ist eine Rolle, kein Konto : jeder Kraftstoff-Manager sieht den Knopf an den Nachrichten seiner Seite. Die Glocke an den Mitarbeiter zieht nur das Konto zurück, das sie gesendet hat ; scheitert das, bleibt die Glocke stehen (still, das Zurücknehmen selbst gilt).
- Wird eine ältere Nachricht zurückgenommen, bleibt die Glocke (sie trägt die jüngere).
- 30 Minuten gelten ab dem Senden ; der Knopf verschwindet beim nächsten Zeichnen, das Tor lehnt in jedem Fall ab (« Zurücknehmen geht nur in den ersten 30 Minuten »).

## Einschalten / Zurück

`update public.app_config set value = value || '{"kraftstoff:chat_zuruecknehmen_knopf_1121": "an"}'::jsonb where key = 'read_from';`
Zurück : `update public.app_config set value = value - 'kraftstoff:chat_zuruecknehmen_knopf_1121' where key = 'read_from';` — sofort ; bereits zurückgenommene Nachrichten zeigen dann wieder ihren Text (die Marke bleibt).

## Bank

`src/__tests__/m8-nuit-1121/ks-chat-zuruecknehmen-knopf.test.jsx` (17) : ① AUS = heute (Byte für Byte) ; ② AN : Knopf, Anzeige, roter Punkt ; ③ Geste (Grund Pflicht, Tor, Ablehnung wörtlich) ; ④ Glocke im Hintergrund (stumme Tür, werfende Tür).
