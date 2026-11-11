# Schalter `read_from["sakra:empfaenger_nur"]` — Sakra-Kanal : eine gerichtete Nachricht liest nur ihr Empfänger

M2.s-chantier, 11.11.2026. Fehler S-CHANTIER-01 = S-KOMM-01 (gefunden von M2.s-komm).
Migration `20261111421000_s_chantier_sakra_kanal_empfaenger_schalter.sql`.
Bank : `src/__tests__/m2-s-chantier/sakra-kanal-empfaenger-pglite.test.js`.

## Was der Schalter tut

Ort : `public.app_config`, Zeile `key = 'read_from'`, Eintrag `"sakra:empfaenger_nur"`. Server : `public.sakra_kanal_empfaenger_nur_an()`.

| Wert | Wer liest eine Nachricht von `sakra_kanal_nachrichten` |
|---|---|
| fehlt / alles ausser `"an"` (**Standard : AUS**) | wie heute : `ln.kanal.select`, der Autor, und **jedes Konto mit Mitarbeiter-Fiche — auch Nachrichten, die an einen anderen gerichtet sind** (Leck). |
| `"an"` | `ln.kanal.select`, der Autor, der genannte Empfänger ; eine Nachricht **ohne** genannten Empfänger weiter jedes Konto mit Mitarbeiter-Fiche (ganzer Kanal). |

`sakra_kanal_dateien` und `sakra_kanal_lesungen` folgen der Sichtbarkeit der Nachricht.
EIN nimmt nur einem Mitarbeiter die Nachrichten eines ANDEREN ; kein Dispo-Profil verliert etwas (Bank : 16 Rollen).
Kein Bildschirm liest `sakra_kanal_*` direkt.

## Vor dem Umlegen (Staging, dann Prod ; nur lesend, Zahlen)

```sql
select count(*) filter (where exists (select 1 from public.sakra_kanal_empfaenger e where e.nachricht_id = n.id)) gerichtet,
       count(*) filter (where not exists (select 1 from public.sakra_kanal_empfaenger e where e.nachricht_id = n.id)) ganzer_kanal
  from public.sakra_kanal_nachrichten n;
```
`gerichtet` = Nachrichten, die heute zu viele lesen.

## Umlegen

```sql
update public.app_config set value = value || '{"sakra:empfaenger_nur": "an"}'::jsonb where key = 'read_from';
```
Danach (als Mitarbeiter-Konto, Staging) : eine an einen anderen gerichtete Nachricht ist nicht mehr lesbar ; eine Nachricht an den ganzen Kanal schon.

## Zurück (sofort, ohne Auslieferung)

```sql
update public.app_config set value = value - 'sakra:empfaenger_nur' where key = 'read_from';
```

## Verhältnis zu Lot L

Lot L `20261111111000` (noch in keinem Zug) schreibt dieselbe Korrektur ohne Schalter. Kommt es später, gilt dauerhaft die EIN-Fassung ; der Schalter ist dann wirkungslos.
