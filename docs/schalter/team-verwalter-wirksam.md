# Schalter `team:verwalter_wirksam` (M2.s-komm, S-KOMM-06, 11.11.2026)

## Worum es geht
Eine Team-Gruppe verwaltet nur, wer als Verwalter angehakt ist UND das Recht `schreiben.chat_gruppen` trägt. Die Wache „mindestens ein Verwalter“ zählte bisher jede angehakte Zeile. Wird als einziger Verwalter ein Mitarbeiter (oder ein deaktiviertes Konto) angehakt, kann niemand mehr die Gruppe umbenennen oder Mitglieder ändern — ohne Rückweg in der App.

Mit dem Schalter AN verlangen `team_gruppe_mitglieder_setzen` und `team_gruppe_verlassen`, dass ein Verwalter bleibt, der wirklich verwalten darf. Sonst: Fehler 22023 „Eine Gruppe braucht mindestens einen Verwalter“ (derselbe Text wie bisher), nichts wird geschrieben.

## Schalter
- `app_config.read_from["team:verwalter_wirksam"] = "an"` → AN.
- fehlt / jeder andere Wert → AUS (Standard, Prod): Verhalten wie bisher, Byte für Byte.
- Migration: `20261111423030_s_komm_gruppe_verwalter_wirksam.sql` (Leser `public.komm_schalter_an(text)`).

## Einschalten / Zurück
- Ein: `setzeReadFrom("team:verwalter_wirksam", "an")` oder Eintrag in `app_config.read_from`. Sofort wirksam (der Server liest bei jedem Aufruf).
- Aus: Wert entfernen. Kein Redeploy, keine Daten werden zurückgeschrieben.

## Vor dem Einschalten (Zählung, nur A)
Gruppen, die heute schon verwaist sind (kein Verwalter, der verwalten darf) — der Schalter repariert sie NICHT:
```sql
select count(*) from public.team_gruppen g
 where not exists (select 1 from public.team_gruppen_mitglieder m
                    where m.gruppe = g.id and m.verwalter and m.ausgetreten_am is null
                      and public.team_gruppe_darf_verwalten(g.id, m.profil));
```
Ergebnis > 0 → an M2.s-komm melden (Reparatur über die App-Regel, nicht per SQL-Handgriff).

## Was sich für wen ändert
Nur wer verwalten darf (Dispo-Konto mit `schreiben.chat_gruppen`): er kann die Gruppe nicht mehr ohne wirksamen Verwalter zurücklassen. Mitarbeiter: nichts.

Bank: `src/__tests__/m2-s-komm/lot1-gruppen-pglite.test.js` (S-KOMM-06).


## Pour A — contrôle avant d'allumer (12.11.2026, M2.t-urgent)
Clé `app_config.read_from["team:verwalter_wirksam"]`, valeur lue par le code : **`"an"`** (toute autre valeur = AUS).

Comptage (lecture seule) :
```sql
select coalesce((select value ->> 'team:verwalter_wirksam' from public.app_config where key = 'read_from'), '(absent = AUS)') as schalter;
```
EIN :
```sql
update public.app_config set value = value || '{"team:verwalter_wirksam": "an"}'::jsonb where key = 'read_from';
```
RETOUR :
```sql
update public.app_config set value = value - 'team:verwalter_wirksam' where key = 'read_from';
```
Contrôle staging : après EIN, retirer le dernier Verwalter qui a `schreiben.chat_gruppen` d'une Team-Gruppe → 22023 ; avec un autre Verwalter valable → passe.

Droit retiré : aucun droit retiré ; un geste refusé : laisser une Team-Gruppe sans Verwalter qui peut gérer.
