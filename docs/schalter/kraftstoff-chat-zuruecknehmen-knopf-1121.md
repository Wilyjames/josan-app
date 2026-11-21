# Schalter `kraftstoff:chat_zuruecknehmen_knopf_1121` — der Knopf « Zurücknehmen » im Faden eines Tankbelegs

M8.fuhrpark · Nacht 20./21.11.2026 · Entscheid M6 (56dn) : programmieren JA, einschalten entscheidet der Inhaber (Aufnahmen AUS / AN, 1280 + 390, hell + dunkel).

## Worum es geht

Das Tor `kraftstoffRepository.chatZuruecknehmen` (T50, 13.11., Fiche `kraftstoff-chat-zuruecknehmen.md`) ist in Produktion offen (`kraftstoff:chat_zuruecknehmen` = `"an"`), aber kein Bildschirm ruft es. Dieser Schalter ZEIGT den Knopf. Der alte Schalter bleibt das Tor ; der neue wirkt nur, wenn das Tor offen ist.

## Zwei Stellungen

`app_config.read_from["kraftstoff:chat_zuruecknehmen_knopf_1121"] = "an"`

| Zustand | Bildschirm (TransaktionsChat : Leitstand › Belege, Anträge › Kraftstoff, Tank-Blatt) | Tor |
|---|---|---|
| fehlt / anderer Wert (**Standard, AUS**) | wie heute, Byte für Byte : kein Knopf, eine markierte Nachricht zeigt ihren Text, zählt im roten Punkt | wie heute (keine Glocke wird berührt) |
| `"an"` (und Tor offen) | **Leitstand › Belege (Kraftstoff-Manager)** : Knopf « Zurücknehmen » nur an den EIGENEN Nachrichten der letzten 30 Minuten (nie in der Nur-Lesen-Ansicht) ; Frage « Nachricht zurücknehmen — Grund ist Pflicht » ; danach steht bei beiden Seiten « Nachricht zurückgenommen » statt des Textes ; die zurückgenommene Nachricht zählt nicht mehr im roten Punkt | nach dem Zurücknehmen der LETZTEN Nachricht einer Seite wird die Glocke des Fadens (`ks-chat:<tx>` bzw. `ks-chat-ma:<tx>`) im Hintergrund zurückgezogen ; das Tor wartet nicht darauf und bekommt keinen Fehler |

Gelöscht wird nichts : die Nachricht bleibt in `chats` mit `zurueckgenommen` {am, von, grund}, der Verlauf behält den Anfang des Textes und den Grund.

## Grenzen (offen)

- **Der Mitarbeiter hat KEINEN Knopf** (Anträge › Kraftstoff, Tank-Blatt) : er SIEHT « Nachricht zurückgenommen », wenn der Manager zurücknimmt. Gemessen am 21.11. in der Bankwelt (PGlite, alle Migrationen, Chromium) : der Server lässt ihn im Faden nur ANHÄNGEN (`chats` : « nur_neu » / « anhaengen ») ; seine Marke würde nicht gespeichert, obwohl das Tor « ok » meldet. Sein Knopf kommt mit dem Server-Los (eigene Migration, eigene Nummer).

- **Kein Server-Auslöser** : die Autorprüfung steht nur im Client-Tor (wie in der Fiche des Tors). Eigenes Los, eigene Nummer — vor dem Einschalten in Produktion zu entscheiden.
- Die Seite `"kraftstoff"` ist eine Rolle, kein Konto : jeder Kraftstoff-Manager sieht den Knopf an den Nachrichten seiner Seite. Die Glocke an den Mitarbeiter zieht nur das Konto zurück, das sie gesendet hat ; scheitert das, bleibt die Glocke stehen (still, das Zurücknehmen selbst gilt).
- Wird eine ältere Nachricht zurückgenommen, bleibt die Glocke (sie trägt die jüngere).
- 30 Minuten gelten ab dem Senden ; der Knopf verschwindet beim nächsten Zeichnen, das Tor lehnt in jedem Fall ab (« Zurücknehmen geht nur in den ersten 30 Minuten »).

## Einschalten / Zurück

`update public.app_config set value = value || '{"kraftstoff:chat_zuruecknehmen_knopf_1121": "an"}'::jsonb where key = 'read_from';`
Zurück : `update public.app_config set value = value - 'kraftstoff:chat_zuruecknehmen_knopf_1121' where key = 'read_from';` — sofort ; bereits zurückgenommene Nachrichten zeigen dann wieder ihren Text (die Marke bleibt).

## Bank

`src/__tests__/m8-nuit-1121/ks-chat-zuruecknehmen-knopf.test.jsx` (17) : ① AUS = heute (Byte für Byte) ; ② AN : Knopf, Anzeige, roter Punkt ; ③ Geste (Grund Pflicht, Tor, Ablehnung wörtlich) ; ④ Glocke im Hintergrund (stumme Tür, werfende Tür).

## Complément du 21.11 (ordre de M6 4rfb) — la porte relit

Sous cette même clé, `kraftstoffRepository.chatZuruecknehmen` relit le serveur après son écriture (lecture de l'hôte,
pas `sGet` : le poste se ressert sa propre saisie tant qu'elle attend en file). La marque `zurueckgenommen` n'y est
pas → la porte lève « Zurücknehmen wurde nicht gespeichert – die Nachricht steht weiter im Faden », n'écrit rien au
Verlauf et ne retire aucune cloche. Cas visé : le Mitarbeiter, dont la part « chats » de `state:fuelreq` est en ajout
seul au serveur (20261027035900, 20261027040100). « Déjà retiré » se vérifie de la même façon. Relecture tombée
(hors ligne, réseau), démo, poste seul : la porte d'avant. Clé AUS : la porte n'a aucun appelant à l'écran et son
code est celui du 13.11. Banc : `src/__tests__/m8-nuit-1121/ks-chat-zuruecknehmen-relit-pglite.test.js` (PGlite,
toutes les migrations). Limite : la saisie refusée du Mitarbeiter reste dans la file d'attente de son poste (elle
repart au démarrage et retombe) ; le remède est au serveur (droit de marquer son message), lot séparé.
La relecture est bornée à 4 s (`CHAT_ZURUECKNEHMEN_LESE_FRIST_MS`) : muette ou tombée, la porte d'avant — le geste ne
pend pas. Banc : `src/__tests__/m8-nuit-1121/ks-chat-zuruecknehmen-relit-borne.test.js`.
