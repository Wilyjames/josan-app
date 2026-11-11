# Schalter `read_from["chantier:spiegel_fest"]` — Spiegel und Archiv des Bereichs Baustelle nicht mehr direkt schreibbar

M2.s-chantier, 11.11.2026. Fehler S-CHANTIER-03 (dat-01, dat-02, dat-03, pd-02, ln-10 ; auch gemessen von M2.s-droits).
Migration `20261111421300_s_chantier_spiegel_schreiben_fest_schalter.sql`.
Bank : `src/__tests__/m2-s-chantier/spiegel-schreiben-fest-pglite.test.js`.

## Was der Schalter tut

Ort : `public.app_config`, Zeile `key = 'read_from'`, Eintrag `"chantier:spiegel_fest"`. Server : `public.chantier_spiegel_fest_an()`.
Tafeln : dokumente_versionen (Archiv der Dokumentversionen), ausgangsdokumente, baustellen_fotos, datei_bearbeitung, dokument_archiv, dokumentregister, dokumentregister_zeiger, dokumentkatalog, ln_postfach_abschluesse (Recht `dateien.write`) ; dokumentationen, dokumentation_gliederung (Recht `dokumentation.write`).

| Wert | Wer schreibt diese Tafeln DIREKT (REST : insert/update/delete) |
|---|---|
| fehlt / alles ausser `"an"` (**Standard : AUS**) | wie heute : jedes Profil mit dem Recht (10 bzw. 15 Dispo-Profile) — auch Löschen und Fälschen des Archivs. |
| `"an"` | nur noch `sonder.vollzugriff` (Administrator, Geschäftsführung). |

Lesen ändert sich in keiner Stellung. Die KV-Wege, die Spiegel (`kvs_*`) und `dokument_version_archivieren` schreiben weiter (SECURITY DEFINER). Kein Bildschirm schreibt diese Tafeln direkt.

## Vor dem Umlegen (Staging, dann Prod ; nur lesend)

```sql
select value from public.app_config where key in ('kv_spiegel', 'read_from');
select count(*) from public.dokumente_versionen;
```
Danach einen normalen Gang in der App (Staging, lokal gegen Staging nur durch A) : Dokument speichern, Version archivieren, Foto ablegen, Dokumentation erzeugen.

## Umlegen

```sql
update public.app_config set value = value || '{"chantier:spiegel_fest": "an"}'::jsonb where key = 'read_from';
```

## Zurück (sofort, ohne Auslieferung)

```sql
update public.app_config set value = value - 'chantier:spiegel_fest' where key = 'read_from';
```
