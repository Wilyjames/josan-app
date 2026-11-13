# Schalter `read_from["chantier:foto_eigen"]` — ein fremdes Profilbild ändert nur, wer darf

M1.ba-02, 12.11.2026. Fehler S-CHANTIER dat-04. Entscheidung (M2, über M1 14:44Z) : « foto:<maId> verlangt mitarbeiter.write, foto:d:<email> gehört dem Inhaber oder sonder.vollzugriff ; unter AUS genau wie heute ; Einschalten später, durch M2 ».
Migration `20261112418540_s_chantier_foto_eigen_schalter.sql`.
Bank : `src/__tests__/m2-s-chantier/foto-eigen-pglite.test.js` (und dat-04 ×2 in `dat-storage-bucket-pglite.test.js`).

## Was der Schalter tut

Ort : `public.app_config`, Zeile `key = 'read_from'`, Eintrag `"chantier:foto_eigen"`. Server : `public.chantier_foto_eigen_an()`.
Richter : `public.kv_dateien_foto_urteil(p_name)`, aufgerufen
- im KV vom Auslöser `trg_15f_app_state_foto_eigen` (BEFORE INSERT OR UPDATE auf `app_state`, nur Schlüssel `foto:*` / `demo:foto:*`) ;
- im Bucket `kv-dateien` von `public.kv_dateien_schreibbar` (eine Klausel mehr, sonst unverändert).

Heute schreibt jedes der 15 Dispo-Profile jedes Profilbild (das eines Mitarbeiters und das eines anderen Dispo-Kontos), im KV wie im Bucket, und kann es auch leeren. Die App schreibt nur das eigene Bild (ProfilMaquette.jsx:216/223).

| Wert | Wer ändert ein Profilbild |
|---|---|
| fehlt / alles ausser `"an"` (**Standard : AUS**) | wie heute : jedes Dispo-Profil jedes Bild ; der Mitarbeiter nur seines. |
| `"an"` | `foto:d:<email>` : nur der Inhaber (Email des Kontos, Gross/Klein egal) und `sonder.vollzugriff` (Administrator, Geschäftsführung). `foto:<maId>` : `mitarbeiter.write` (Administrator, Geschäftsführung, Teamleiter, Verwaltung) und der Mitarbeiter selbst (seine Regel bleibt). |

Lesen ändert sich in keiner Stellung. Andere Schlüssel (`file:*`, `state:*` …) sind nicht betroffen. Ohne Client-Sitzung (service_role, Skripte) bleibt alles wie heute. `role_permissions` wird nicht angefasst.

## Vor dem Umlegen (Staging, dann Prod ; nur lesend)

```sql
select value from public.app_config where key = 'read_from';
select rolle, permission from public.role_permissions
 where permission in ('mitarbeiter.write', 'sonder.vollzugriff') order by 1, 2;
select count(*) from public.app_state where key like 'foto:%' or key like 'demo:foto:%';
select count(*) from public.profiles where email is null or email = '';
```
Prüfen : Konten ohne Email in `profiles` können ihr eigenes `foto:d:` unter EIN nicht mehr schreiben. Danach ein Gang in der App (Staging ; nur durch A) : ein Dispo-Konto ohne `mitarbeiter.write` ändert sein eigenes Bild (geht) ; ein Teamleiter ändert das Bild eines Mitarbeiters (geht).

## Umlegen

```sql
update public.app_config set value = value || '{"chantier:foto_eigen": "an"}'::jsonb where key = 'read_from';
```

## Zurück (sofort, ohne Auslieferung)

```sql
update public.app_config set value = value - 'chantier:foto_eigen' where key = 'read_from';
```

## Rückbau ganz

Siehe Kopf der Migration : `drop trigger if exists trg_15f_app_state_foto_eigen on public.app_state;`, `kv_dateien_schreibbar` mit dem Körper von `20261107115100` wieder einspielen, danach `drop function if exists public.app_state_foto_eigen_trg(), public.kv_dateien_foto_urteil(text), public.chantier_foto_eigen_an();` und `select public.dokumente_probe_wachen_angleichen();`.
