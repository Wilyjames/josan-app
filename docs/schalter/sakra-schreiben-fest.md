# Schalter `read_from["sakra:schreiben_fest"]` — Sakra-Kanal : Anheften und « gelesen »

M2.s-chantier, 11.11.2026. Fehler S-CHANTIER-18 (ln-09, ln-09bis).
Migration `20261111421800_s_chantier_sakra_schreiben_fest_schalter.sql`.
Bank : `src/__tests__/m2-s-chantier/sakra-schreiben-fest-pglite.test.js`.

## Was der Schalter tut

Ort : `public.app_config`, `key = 'read_from'`, Eintrag `"sakra:schreiben_fest"`. Server : `public.sakra_schreiben_fest_an()`.

| | AUS (**Standard**) = heute | `"an"` |
|---|---|---|
| Nachricht anlegen mit `gepinnt = true` | jeder, der anlegen darf (auch ein Mitarbeiter) | nur `ln.bearbeiten` |
| « gelesen » setzen (`sakra_kanal_lesungen`) | auf jede Nachricht | nur auf eine Nachricht, die man lesen darf |

Kein Bildschirm schreibt diese Tafeln direkt. Unabhängig vom Schalter `sakra:empfaenger_nur` (wer welche Nachricht liest).

## Umlegen

```sql
update public.app_config set value = value || '{"sakra:schreiben_fest": "an"}'::jsonb where key = 'read_from';
```

## Zurück (sofort)

```sql
update public.app_config set value = value - 'sakra:schreiben_fest' where key = 'read_from';
```

## Rollback ganz (heutige Form)

```sql
drop policy sakra_kanal_nachrichten_insert on public.sakra_kanal_nachrichten;
create policy sakra_kanal_nachrichten_insert on public.sakra_kanal_nachrichten for insert to authenticated with check (autor_id = (select auth.uid()) and ((select public.authorize('ln.kanal.select')) or (select public.eigene_mitarbeiter_id()) is not null));
drop policy sakra_kanal_lesungen_eigene on public.sakra_kanal_lesungen;
create policy sakra_kanal_lesungen_eigene on public.sakra_kanal_lesungen for insert to authenticated with check (leser_id = (select auth.uid()));
drop function if exists public.sakra_schreiben_fest_an();
```


## Pour A — contrôle avant d'allumer (12.11.2026, M2.t-urgent)
Clé `app_config.read_from["sakra:schreiben_fest"]`, valeur lue par le code : **`"an"`** (toute autre valeur = AUS).

Comptage (lecture seule) :
```sql
select coalesce((select value ->> 'sakra:schreiben_fest' from public.app_config where key = 'read_from'), '(absent = AUS)') as schalter;
select count(*) as nachrichten, count(*) filter (where gepinnt) as gepinnt from public.sakra_kanal_nachrichten;
select count(*) as lesungen from public.sakra_kanal_lesungen;
```
EIN :
```sql
update public.app_config set value = value || '{"sakra:schreiben_fest": "an"}'::jsonb where key = 'read_from';
```
RETOUR :
```sql
update public.app_config set value = value - 'sakra:schreiben_fest' where key = 'read_from';
```
Contrôle staging : après EIN, un compte avec `ln.bearbeiten` épingle → passe ; un Mitarbeiter crée un message épinglé → refusé ; « lu » sur un message qu'on ne lit pas → refusé.

Droit retiré : sans `ln.bearbeiten` : créer un message déjà épinglé ; marquer lu un message qu'on ne peut pas lire.
