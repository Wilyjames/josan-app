# Schalter `read_from["chantier:ln_anfrage_empfaenger"]` — der Mitarbeiter sieht SEINE LN-Anforderung

M1.ba-02, 12.11.2026. Fehler S-CHANTIER ln-07. Entscheidung des Eigentümers (M2, 13:48Z) : « der Mitarbeiter, an den eine LN-Anforderung geht, sieht SEINE Anforderung, nichts sonst ».
Migration `20261112418560_s_chantier_ln_anfrage_empfaenger_schalter.sql`.
Bank : `src/__tests__/m2-s-chantier/ln-anfrage-empfaenger-pglite.test.js` (und ln-07 in `ln-rls-16-pglite.test.js`).

## Was der Schalter tut

Ort : `public.app_config`, Zeile `key = 'read_from'`, Eintrag `"chantier:ln_anfrage_empfaenger"`. Server : `public.chantier_ln_anfrage_empfaenger_an()`.
Policy : `ln_anfragen_select` auf `public.ln_anfragen`.

Heute vergleicht die Policy in ihrer Unterabfrage die Empfängertafel mit sich selbst (`e.anfrage_id = e.id`) : der Mitarbeiter liest seine Empfängerzeile, aber nie die Anforderung dazu.

| Wert | Wer liest `ln_anfragen` |
|---|---|
| fehlt / alles ausser `"an"` (**Standard : AUS**) | wie heute : wer `ln.select` hat (master, chefin, teamleiter, statistiker, lnb, qm). Der Mitarbeiter : 0 Zeilen. |
| `"an"` | wie heute für `ln.select`, UND der Mitarbeiter liest die Anforderungen, für die er als Empfänger eingetragen ist (`ln_anfrage_empfaenger.mitarbeiter_id = eigene_mitarbeiter_id()`) — keine andere. |

**EIN ist eine echte LESE-ÖFFNUNG** (Hinweis A.mig, Prüfung 418560, M2.mig-a 15:05Z) : die alte Policy vergleicht `e.anfrage_id = e.id`, eine Selbstreferenz — in Prod sieht ein empfangender Mitarbeiter seine Anforderung über diesen Zweig also NIE. Unter EIN (`e.anfrage_id = ln_anfragen.id and e.mitarbeiter_id = eigene_mitarbeiter_id()`) liest er sie zum ersten Mal. Das ist gewollt (Entscheidung des Eigentümers) und nur unter dem Schalter ; unter AUS bleibt die alte Policy Wort für Wort.

Schreiben ändert sich in keiner Stellung (`ln_anfragen_schreiben`, `ln.bearbeiten`, unverändert). Kein anderes Profil gewinnt etwas (Bank : × 16 Rollen).

## Vor dem Umlegen (Staging, dann Prod ; nur lesend)

```sql
select value from public.app_config where key = 'read_from';
select count(*) from public.ln_anfragen;
select count(*) from public.ln_anfrage_empfaenger;
```
Danach ein Gang in der App mit einem Mitarbeiter-Konto, das eine LN-Anforderung erhalten hat (Staging ; nur durch A).

## Umlegen

```sql
update public.app_config set value = value || '{"chantier:ln_anfrage_empfaenger": "an"}'::jsonb where key = 'read_from';
```

## Zurück (sofort, ohne Auslieferung)

```sql
update public.app_config set value = value - 'chantier:ln_anfrage_empfaenger' where key = 'read_from';
```

## Rückbau ganz

Die Policy aus `20260912160000:802` wieder anlegen, danach `drop function if exists public.chantier_ln_anfrage_empfaenger_an();` (siehe Kopf der Migration).
