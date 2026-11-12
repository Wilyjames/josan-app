# Schalter `read_from["dispo:nachricht_grenze"]` — Dispo-Direktnachricht : Grenzen beim Senden

M2.s-chantier, 11.11.2026. Fehler S-KOMM-32 (gefunden von M2.s-komm).
Migration `20261111423420_s_chantier_dispo_senden_grenze_reagieren_an.sql`.
Bank : `src/__tests__/m2-s-chantier/dispo-senden-reagieren-pglite.test.js`.

## Was der Schalter tut

Ort : `public.app_config`, `key = 'read_from'`, Eintrag `"dispo:nachricht_grenze"`. Server : `public.dispo_nachricht_grenze_an()`,
geprüft in `public.dispo_nachricht_grenze_pruefen(p_msg)` am Anfang von `dispo_nachricht_senden`.

| | AUS (**Standard**) = heute | `"an"` |
|---|---|---|
| Größe der ganzen Nachricht | ohne Grenze (2 Mo angenommen) | ≤ 65 536 Bytes, sonst 22023 « Nachricht zu groß » |
| `ts` des Clients | beliebig | lesbares Datum, höchstens 10 min in der Zukunft (Vergangenheit erlaubt : ohne Netz) |
| `to` | beliebig | ≤ 200 Texte zu je ≤ 254 Zeichen |
| `toIds` | beliebig | ≤ 200 uuid |

Text ≤ 4 000 und Titel ≤ 140 gelten schon heute, mit und ohne Schalter. Audio und Anhänge gehen über `dateiId`,
nicht im Körper. Nicht geprüft : ob ein Empfänger existiert (Entscheidung offen).

Die neue Überladung `dispo_gruppe_reagieren(p_id, p_emoji, p_an)` (S-KOMM-33) hängt NICHT an diesem Schalter :
sie ist neu, die alte bleibt gleich.

## Vor dem Umlegen (A, in Zahlen)

Auf Staging, dann Produktion : wie viele Einträge in `state:dispomsgs` wären heute abgelehnt worden
(Größe > 65 536, `ts` > jetzt + 10 min, `to` / `toIds` > 200) ? Erwartet : 0.

## Umlegen

```sql
update public.app_config set value = value || '{"dispo:nachricht_grenze": "an"}'::jsonb where key = 'read_from';
```

## Zurück (sofort)

```sql
update public.app_config set value = value - 'dispo:nachricht_grenze' where key = 'read_from';
```

## Rollback ganz

Den Körper von `dispo_nachricht_senden` aus der Migration davor wieder einspielen (ohne die Zeile
`perform public.dispo_nachricht_grenze_pruefen(p_msg);`), dann
`drop function public.dispo_nachricht_grenze_pruefen(jsonb); drop function public.dispo_nachricht_grenze_an();`
und `drop function public.dispo_gruppe_reagieren(text, text, boolean);`.


## Pour A — contrôle avant d'allumer (12.11.2026, M2.t-urgent)
Clé `app_config.read_from["dispo:nachricht_grenze"]`, valeur lue par le code : **`"an"`** (toute autre valeur = AUS).

Comptage (lecture seule) :
```sql
select coalesce((select value ->> 'dispo:nachricht_grenze' from public.app_config where key = 'read_from'), '(absent = AUS)') as schalter;
```
EIN :
```sql
update public.app_config set value = value || '{"dispo:nachricht_grenze": "an"}'::jsonb where key = 'read_from';
```
RETOUR :
```sql
update public.app_config set value = value - 'dispo:nachricht_grenze' where key = 'read_from';
```
Contrôle staging : après EIN, un message Dispo normal s'envoie ; un envoi de plus de 65 536 octets ou daté de plus de 10 min dans le futur → 22023.

Droit retiré : aucun droit retiré ; seuls les envois hors bornes (taille, date) sont refusés. Rien d'autre à compter : la règle porte sur les envois futurs.
