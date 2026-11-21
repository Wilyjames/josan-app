# Schalter `read_from["chat:bearbeitung_glocke_1121"]` — eine korrigierte Nachricht (✎) korrigiert ihre Glocken

M8, Nacht 21.11.2026 (n°146, von lnw übernommen). Bank: `src/__tests__/m8-nuit-1121/chat-bearbeitung-glocke.test.js`. Code: `src/modules/chat/bearbeitungGlocke.js` ; Leser: `src/modules/chat/repository.js` (`nachrichtBearbeiten`).

## Was der Schalter tut

| Wert | Verhalten |
|---|---|
| fehlt / alles ausser `"an"` (**Standard: AUS**) | wie heute: korrigiert jemand seine Nachricht (✎, 30-Minuten-Fenster), zeigt die Blase den neuen Text, die Glocke « Neue Nachricht: … » aber weiter die ALTE Vorschau. |
| `"an"` | Die Glocken der Nachricht werden unter DENSELBEN ids mit dem neuen Text neu gesendet (Text aus derselben Fabrik `chatNachrichtNotifs`: « <Autor>: <Vorschau> »). Glocken, die die Sitzung lesen kann: unverändert bis auf `text`. Glocken, die der Autor bei anderen gesetzt hat und nicht lesen kann (Mitarbeiter → Disposition): neu gebaut, an den ids, die `senden` berechnet hat (`nachrichtGlockenIds`, dieselbe Regel wie beim Zurücknehmen). Im Hintergrund (`void`): die Korrektur wartet nicht darauf. Unverändert / verboten / leer: nichts. |

Grenzen: eine neu gebaute (nicht lesbare) Glocke eines Baustellen-Fadens nimmt als Titel die Baustelle, die die Nachricht trägt (`msg.baustelle`), sonst « Baustelle ». Ob eine schon gelesene Glocke durch das erneute Senden wieder als ungelesen erscheint, entscheidet `sendeAlle` (siehe n°88, eigener Lot) — dieser Lot ändert daran nichts.

Kein Recht, kein Server, keine Migration geändert.

## Umlegen (Staging zuerst)

```sql
update public.app_config set value = value || '{"chat:bearbeitung_glocke_1121":"an"}'::jsonb where key = 'read_from';
```

## Zurück (sofort)

```sql
update public.app_config set value = value - 'chat:bearbeitung_glocke_1121' where key = 'read_from';
```
