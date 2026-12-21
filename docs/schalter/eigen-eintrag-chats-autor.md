# Schalter `eigen_eintrag.chats_autor` — Server-Wache über `state:fuelreq.chats`

M8 · NUIT 21.11.2026 · n°143 (atju Punkt 10). Migration `supabase/migrations/20261121120000_n143_fuelreq_chats_garde.sql` — **nur als Datei geliefert, nie vom Los gespielt** : M6 spielt sie, Staging zuerst, CTRL. Die Nummer `20261121120000` ist ein Vorschlag des Loses ; M6 kann sie umnummerieren.

## Worum es geht

Der Faden eines Tankbelegs (`state:fuelreq`, Feld `chats`) wurde bisher nur im Client geprüft (`kraftstoffRepository.chatSenden` / `chatZuruecknehmen`, siehe `docs/schalter/kraftstoff-chat-zuruecknehmen.md` : « Kein Server-Auslöser »). Für den Mitarbeiter hält trg_15 (W4) schon « chats : nur_neu, kein_weg, von=ma » ; für das Büro gab es keine Wache. Neu : ein BEFORE-INSERT-OR-UPDATE-Auslöser `trg_18_fuelreq_chats_garde` auf `public.app_state`, nur `key = 'state:fuelreq'`.

## Zwei Stellungen

`app_config.read_from["eigen_eintrag.chats_autor"] = "an"` — **nur `"an"`** schaltet ein. Fehlt, `""`, `"aus"`, `"ein"`, `true`, `"AN"` → AUS (Hinweis : die übrigen `eigen_eintrag.*`-Schlüssel nehmen `"ein"` ; dieser neue folgt der Regel von M6 für neue Schlüssel).

| Zustand | Server | Daten |
|---|---|---|
| **AUS (Standard)** | Auslöser kehrt sofort zurück | wie heute, Byte für Byte |
| `"an"`, Sitzung eines Kontos | (a) eine Nachricht (id) verschwindet → refusé ; (b) neue Nachricht, deren `von` nicht die Seite der Sitzung ist → refusé ; (c) eine bestehende Nachricht ändert sich nur durch das Hinzufügen von `zurueckgenommen`, die Nachricht ist von der Seite der Sitzung, `createdAt` höchstens 30 Min. vor der **Server-Uhr** `now()` — sonst refusé | nichts wird geschrieben ; Fehler 42501, hint `chats_autor`, detail `chats/<id>/<retrait\|auteur\|frist\|geaendert>` |

Seite der Sitzung : `app_state_ma_sitzung()` → `"ma"`, sonst `"kraftstoff"`. Server-Sitzung (`auth.uid()` leer) : nicht geprüft. Unlesbarer Wert : nicht geprüft.

## Grenzen (bewusst)

- Der Mitarbeiter darf seine Nachricht weiterhin **nicht** markieren (trg_15 nur_neu) — das zu öffnen wäre eine Rechteänderung, nicht Teil von n°143.
- Ein in der Zukunft liegendes `createdAt` beim Anlegen wird nicht geprüft.
- Autor = Seite (wie im Client-Tor) : zwei Konten des Büros sind derselbe Autor.

## Reihenfolge / Einschalten / Zurück

1. M6 spielt die Migration (Staging, dann Prod, CTRL) — AUS : nichts ändert sich.
2. Einschalten : `update public.app_config set value = value || '{"eigen_eintrag.chats_autor": "an"}'::jsonb where key = 'read_from';`
Zurück : `update public.app_config set value = value - 'eigen_eintrag.chats_autor' where key = 'read_from';` — sofort.
Rollback der Migration : `drop trigger if exists trg_18_fuelreq_chats_garde on public.app_state; drop function if exists public.app_state_fuelreq_chats_garde(); drop function if exists public.fuelreq_chats_garde_an();`

## Bank

`src/__tests__/m8-nuit-1121/fuelreq-chats-garde-pglite.test.js` (6) : AN — ① richtiger Autor (Büro schreibt + markiert eigene < 30 Min., Mitarbeiter schreibt eigene) grün ; ② falscher Autor (Büro im Namen des MA, Büro markiert MA-Nachricht) 42501 ; ③ Marke > 30 Min. 42501 ; ④ Entfernen 42501. AUS = Basis ohne Migration, Byte für Byte (7 Gesten). Karte : nur `"an"`. Ohne die Migration : rot (②③④ gehen durch, Karte ohne Funktion).
