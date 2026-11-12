# Schalter `chat:tabellen_schutz` (M2.s-komm, S-KOMM-13/14/15, 11.11.2026)

## Worum es geht
Drei Tabellen des Chats lassen dem Teilnehmer per Policy ein UPDATE auf ALLE Spalten:
- `nachrichten`: ein Teilnehmer kann den Text der Nachricht eines ANDEREN umschreiben, ihren Autor ändern, sie zurückziehen — auch in einem archivierten Faden (die Sperre „nur Lesezugriff“ galt nur fürs Einfügen).
- `konversation_teilnehmer`: wer seine Zeile auf eine andere `konversation_id` setzt, lädt sich selbst in einen fremden Faden ein und liest ihn.
- `interne_post_empfaenger`: dasselbe mit `post_id` → fremde interne Post lesbar.

Mit dem Schalter AN (drei Trigger `trg_05_*`, nur für Sitzungen mit Rollen-Claim; Dienstwege bleiben frei):
- `nachrichten`: Identität (Faden, Autor, Zeit, Name, Sendeschlüssel) unveränderlich; wer nicht Autor ist, ändert nur `gepinnt`; archivierter Faden: keine Änderung.
- `konversation_teilnehmer`: nur `letzte_lesung_am`.
- `interne_post_empfaenger`: nur `gelesen`, `gelesen_am`.

## Schalter
- `app_config.read_from["chat:tabellen_schutz"] = "an"` → AN. Fehlt → AUS (Standard): wie bisher.
- Migration: `20261111423210_s_komm_chat_tabellen_schutz.sql`.

## Einschalten / Zurück
Ein: Wert setzen, sofort wirksam. Aus: Wert entfernen. Keine Daten werden geändert.

## Was sich für wen ändert
Die App korrigiert / zieht nur EIGENE Nachrichten zurück (`chat/repository.js`, `darfBearbeiten`) und schreibt an der Teilnehmerzeile nur `letzte_lesung_am`. Erwartet: keine sichtbare Änderung. Vor dem Einschalten bei M1.t-chat nachfragen, ob ein Büro-Profil fremde Nachrichten zurückziehen können soll (Moderation) — dann bräuchte es eine eigene Server-Tür.

## Offen (nicht in diesem Schalter)
Beim EINFÜGEN in `nachrichten` bleiben `von_name`, `von_rolle`, `von_ma_id`, `created_at`, `gepinnt` frei wählbar (RAPPORT, S-KOMM-13 Rest) ; deaktivierte Konten bleiben Teilnehmer (`ist_teilnehmer` prüft `aktiv` nicht).

Bank: `src/__tests__/m2-s-komm/lot3-chat-tabellen-pglite.test.js`.


## Pour A — contrôle avant d'allumer (12.11.2026, M2.t-urgent)
Clé `app_config.read_from["chat:tabellen_schutz"]`, valeur lue par le code : **`"an"`** (toute autre valeur = AUS).

Comptage (lecture seule) :
```sql
select coalesce((select value ->> 'chat:tabellen_schutz' from public.app_config where key = 'read_from'), '(absent = AUS)') as schalter;
select (select count(*) from public.nachrichten) as nachrichten,
       (select count(*) from public.nachrichten where zurueckgezogen) as zurueckgezogen,
       (select count(*) from public.konversation_teilnehmer) as teilnehmer_zeilen;
```
EIN :
```sql
update public.app_config set value = value || '{"chat:tabellen_schutz": "an"}'::jsonb where key = 'read_from';
```
RETOUR :
```sql
update public.app_config set value = value - 'chat:tabellen_schutz' where key = 'read_from';
```
Contrôle staging : avant EIN, un participant change par REST le texte du message d'un AUTRE → passe ; après EIN → refusé ; corriger son propre message, épingler, lire (`letzte_lesung_am`) → passent.

Droit retiré : le participant perd : modifier le message d'un autre (sauf `gepinnt`), changer l'identité d'un message, changer `konversation_id` de sa ligne de participant. Aucun droit nommé ne change ; l'app n'emprunte pas ces gestes.
