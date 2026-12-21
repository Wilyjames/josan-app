# Runbook · Schalter `chat:teamchat_id_drossel` — die Id einer Team-Chat-Nachricht beginnt mit der Konto-Id (A21, Client-Teil)

14.11.2026, Couloir RAPPELS (Client-Teil von P2 A21).
Server : `supabase/migrations/20261113433740_a21_teamchat_id_und_drossel.sql` (A.mig) —
Trigger `trg_15_a21_teamchat_garde` BEFORE INSERT auf `public.team_gruppen_nachrichten`,
Funktion `public.team_gruppe_a21_garde()`.
Client : `src/modules/chat/gruppen.js#neueGruppenNachrichtId` (`TEAMCHAT_ID_SCHALTER`).
Bank : `src/__tests__/rappels-1114/p101-a21-client-id-prefixee.test.js` (12 Klauseln).
DERSELBE Schalter auf beiden Seiten : eine Seite allein anzünden geht nicht (siehe « Anzünden »).

## Was der Schalter tut

AUS (Standard, und so fährt der Zug los; der Schlüssel fehlt heute in `read_from`) :
`neueGruppenNachrichtId()` rendet `"g_" + <Zeit in 36> + "_" + <acht Zeichen>` — die Form von heute,
Zeichen für Zeichen. Die Ids, die schon in der Tabelle stehen, ändern sich nicht. Der Server-Wächter
rendet `new`, ohne irgendetwas anderes als den Schalter zu lesen. Der Bildschirm ändert sich um kein Zeichen.

EIN : der Client rendet `<auth.uid()>_<Zeit>_<Zufall>` (≤ 80 Zeichen, was der Check der Spalte erlaubt),
und der Server verlangt genau das : eine Id, die nicht mit `auth.uid()::text` beginnt, wird mit 42501
abgewiesen (« die Nachrichten-Id muss mit der Konto-Id beginnen »). Dazu die Drossel : höchstens N
Nachrichten je Minute und Konto (`read_from["chat:teamchat_drossel_max"]`, 1…200, sonst 20), gezählt von
`public.edge_drossel_zaehlen(uid, 'teamchat', N, 60)`.

## Warum überhaupt

Die drei Sendungen des Team-Chats (`team_gruppe_senden` 260300, `team_gruppe_zitat_senden`,
`team_gruppe_dringend_senden` 270300) nehmen die Id des Clients in einem Raum, der ALLEN Gruppen gemeinsam
ist (Primärschlüssel). Ein Mitglied konnte die Id, die ein anderes senden wird, im Voraus besetzen : die
Sendung des anderen wurde dann abgewiesen. Und es gab keine Drossel : ein Konto sandte ohne Ende.

## Was der Client NICHT tut

Die Drossel ist ganz beim Server. Der Client liest `chat:teamchat_drossel_max` nicht, zählt nichts und
rät nichts — die Bank hält das fest (Klausel ④).
Ohne Sitzung (`window.storage.kontoId()` rendet null), auch unter EIN : die Form von heute. Der Trigger
rendet `new` ohne Urteil, wenn `auth.uid()` null ist; `null_…` zu bauen schriebe ein falsches Konto in den
Primärschlüssel.

## Anzünden — der Client ZUERST, dann der Server, Staging voran

Der Client muss im Zug sein, bevor der Schlüssel gesetzt wird : sonst weist der Server JEDE Sendung des
Team-Chats ab. Zug 43, Staging zuerst.

```sql
update public.app_config set value = value || '{"chat:teamchat_id_drossel": "an"}'::jsonb where key = 'read_from';
-- optional, sonst 20 :
update public.app_config set value = value || '{"chat:teamchat_drossel_max": "20"}'::jsonb where key = 'read_from';
```

## Löschen

```sql
update public.app_config set value = value - 'chat:teamchat_id_drossel' where key = 'read_from';
```

Sofort und ohne Migration : der Server-Wächter rendet wieder `new`, der Client wieder `g_…`. Ids, die unter
EIN geschrieben wurden, bleiben gültig (der Check der Spalte ist derselbe) und werden von nichts neu gelesen.
