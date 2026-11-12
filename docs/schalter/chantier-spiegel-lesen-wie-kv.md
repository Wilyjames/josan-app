# Schalter `read_from["chantier:spiegel_lesen_wie_kv"]` — Spiegel zeigen nicht mehr als die KV-Part

M2.s-chantier, 11.11.2026. Fehler S-CHANTIER-04 (pd-01, uk-05).
Migration `20261111421500_s_chantier_spiegel_lesen_wie_kv_schalter.sql`.
Bank : `src/__tests__/m2-s-chantier/spiegel-lesen-wie-kv-pglite.test.js`.

## Was der Schalter tut

Ort : `public.app_config`, `key = 'read_from'`, Eintrag `"chantier:spiegel_lesen_wie_kv"`. Server : `public.chantier_spiegel_lesen_wie_kv_an()`.

| Tafel | AUS (**Standard**) = heute | `"an"` |
|---|---|---|
| `dokumentationen` (Spiegel von state:dokumentationen) | jeder mit `dokumentation.select` liest alle Zeilen, auch die « mit Beträgen » | ohne `lohn.betraege_lesen` : keine Zeile mit `betraege = true` und keine Lohn-Zeile mit leerer Variante — genau die KV-Part seit D-3 |
| `unterkuenfte` (alte Kopie) | `unterkunft.select`, und der Mitarbeiter sein eigenes Haus (mit Miete und Eigentümer) | nur `unterkunft.select` |

Kein Bildschirm liest diese Tafeln direkt. Kein Schreibrecht ändert sich : `dokumentationen_schreiben` (FOR ALL, gab auch Lesen) ist in `_einfuegen`, `_aendern`, `_loeschen` geteilt, mit derselben Bedingung ; Lesen regelt nur noch `dokumentationen_select`.

## Vor dem Umlegen (nur lesend)

```sql
select value -> 'dokumentationen' from public.app_config where key = 'kv_spiegel';
select count(*) filter (where daten @> '{"betraege": true}' or daten @> '{"abteilungId": "lohn", "variante": ""}') from public.dokumentationen;
```

## Umlegen

```sql
update public.app_config set value = value || '{"chantier:spiegel_lesen_wie_kv": "an"}'::jsonb where key = 'read_from';
```

## Zurück (sofort)

```sql
update public.app_config set value = value - 'chantier:spiegel_lesen_wie_kv' where key = 'read_from';
```

## Rollback ganz (heutige Form)

```sql
drop policy dokumentationen_select on public.dokumentationen;
create policy dokumentationen_select on public.dokumentationen for select to authenticated using ((select public.authorize('dokumentation.select')));
drop policy unterkuenfte_select on public.unterkuenfte;
create policy unterkuenfte_select on public.unterkuenfte for select to authenticated using ((select public.authorize('unterkunft.select')) or exists (select 1 from public.unterkunft_belegungen b where b.unterkunft_id = unterkuenfte.id and b.mitarbeiter_id = (select public.eigene_mitarbeiter_id())));
drop policy dokumentationen_schreiben_einfuegen on public.dokumentationen;
drop policy dokumentationen_schreiben_aendern on public.dokumentationen;
drop policy dokumentationen_schreiben_loeschen on public.dokumentationen;
-- dokumentationen_schreiben wie in 20261111421300 (bzw. ohne Schalter : using/with check (select public.authorize('dokumentation.write')))
drop function if exists public.chantier_spiegel_lesen_wie_kv_an();
```


## Pour A — contrôle avant d'allumer (12.11.2026, M2.t-urgent)
Contrôle staging : avant EIN, comparer pour un compte Dispo et un MA la lecture du miroir et du KV ; après EIN, mêmes lignes, même nombre. Retour : la ligne « zurück » plus haut.
