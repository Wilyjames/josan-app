# Runbook · Schalter `chat_nebendaten` — Reaktionen, Umfragen, Termine und Sprachnachrichten folgen ihrem Faden (rev-chat D3)

11.11.2026. Migration `20261111308000_chat_faeden_nebendaten_verschieben.sql` (NICHT angewendet), Client
`src/modules/chat/repository.js#bloeckeVerschieben`. Bank: `src/__tests__/rev-chat-1111/d3-nebendaten-verschieben-pglite.test.js`.

## Was der Schalter tut

Wird ein Kasten dupliziert, rücken die Chat-Fäden der Woche ab dem neuen Block um +1 (`bloeckeVerschieben`). Die
KV-Schlüssel `chat:konv:*` wandern mit; die Daten NEBEN dem Faden (Tabellen `team_reaktionen`, `ma_chat_umfragen`,
`ma_chat_termine`, `ma_chat_sprachnachrichten`, Spalte `schluessel`) blieben bisher unter dem alten Schlüssel.
Danach ruft der Client `chat_faeden_nebendaten_verschieben(p_paare)` mit denselben Paaren (absteigend).

- Schalter AUS (Standard, kein Eintrag): die Funktion prüft Recht und Paare, ändert nichts, antwortet `{aus: true}`.
- Schalter EIN: `schluessel` wird von `chat:konv:<von>` auf `chat:konv:<nach>` umgestellt (Präfix `demo:` bleibt).
  Eine Reaktion, die unter dem Ziel schon existiert (gleiche Nachricht, gleiches Profil), bleibt, wo sie ist.
  Keine Zeile wird gelöscht.

Recht: `plan.write` (wer den Kasten dupliziert). Kein Recht wird entzogen oder vergeben.

## Einschalten

Reihenfolge: Code in Produktion → Migration Staging → Migration Produktion → Schalter EIN → Beobachtung.
Der Client verträgt jeden Zwischenstand (Funktion fehlt: PGRST202/42883, still wie heute).

```sql
update public.app_config set value = value || '{"chat_nebendaten": "ein"}'::jsonb where key = 'read_from';
```

## Rücksprung

```sql
update public.app_config set value = value - 'chat_nebendaten' where key = 'read_from';
```

Bereits verschobene Schlüssel bleiben bei ihrem Faden (zurückschieben würde sie wieder verwaisen lassen).

## Beobachtung

PostgREST-Protokoll: `chat_faeden_nebendaten_verschieben` nach einer Kasten-Duplizierung mit 200 ; `verschoben` > 0 nur
in Wochen mit Reaktionen/Umfragen/Terminen/Sprachnachrichten in den verschobenen Fäden.
