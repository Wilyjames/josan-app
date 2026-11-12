# Schalter `stammdaten.adresse_nur_recht` (M2.chef-serveur-2, 11.11.2026 — PR-gf-c-12)

## Worum es geht
Der Administrator nimmt einer Rolle « Baustellen-Adressen bearbeiten » (`baustellen.adresse_bearbeiten`, Zeile in
`role_permissions` gelöscht). Die Rolle schreibt `baustellenAdr` / `baustellenAdrFelder` von `app:stammdaten` weiter
(PATCH 200). Zwei Türen am Server :
1. die Feldgruppe `app:stammdaten / baustellen_adresse` (20261031146100:61-65) öffnet durch ihre `bereiche`
   (plan, verwaltung, stammdaten_import) ODER ihr Recht ;
2. die Gruppe `ganz` (`config.write`, Prod : administrator, geschaeftsfuehrung) lässt trg_17 die ganze Zeile ohne
   Projektion durch — die Geschäftsführung der Sonde ging durch diese Tür.

## Schalter
- `app_config.read_from["stammdaten.adresse_nur_recht"] = "ein"` → EIN.
- fehlt / jeder andere Wert → AUS (Standard) : `app_state_feld_halt` urteilt Wort für Wort wie vorher (Fassung 20261111400200).

## Was EIN ändert (Migration `20261111428800_m2_baustellen_adresse_nur_recht.sql`)
- `baustellen_adresse` öffnet nur durch ihr Recht ; die Bereiche zählen nicht mehr.
- `ganz` öffnet für `app:stammdaten` nur, wenn das Adressrecht auch offen ist.
- Keine Tabellenzeile geändert (feldgruppe, role_permissions), keine Policy.
- Der Richter (trg_17) sieht nur GEÄNDERTE Felder. Für eine Rolle ohne das Recht :
  ganzer Wert zurück mit unveränderter Adresse → durch (Plan-Bildschirm, Import verlieren nichts) ;
  nur die Adresse geändert → **42501** « gehört nicht zum eigenen Schreibbereich » (trg_17) ;
  Adresse + anderes Feld → das andere Feld geschrieben, die Adressänderung still verworfen (Projektion).

## Wer verliert was (Rechte der Produktion, `supabase/baseline/rollenrechte-produktion.json`)
- Solange die Zeilen stehen : **niemand** (15 Rollen × alle Schlüssel gleich, Bank ⑤). Rechte-Inhaber :
  administrator, einsatzleiter, geschaeftsfuehrung, teamleiter, unterkunft, verwaltung — jede Rolle, die heute
  `baustellen_adresse` über einen Bereich oder `ganz` hält, hat auch das Recht.
- Nimmt der Administrator das Recht : die Rolle verliert `baustellen_adresse` ; eine `ganz`-Rolle (Geschäftsführung, Bank) verliert dazu `ganz` von `app:stammdaten` (Wiederherstellen / Werkseinstellung / Demo in einem Zug) ;
  alle übrigen Gruppen (stamm, mitarbeiter, config, lohn, …) schreibt sie weiter.

## Bänke
- `src/__tests__/zero-gf-c-12-1111/adresse-recht-entzogen-pglite.test.js` : AUS = das Rot der Sonde (dokumentierter
  AUS-Zustand) ; EIN + Recht entzogen → 42501 (chefin, einsatzleiter) ; Recht da → durch ; anderes Feld → durch ;
  Abweichungen 15 Rollen × alle Schlüssel ; Wiederlauf ; Rollback.
- Manifest : `supabase/baseline/manifest-abweichungen.json` → `ausstehend["20261111428800"]`.

**NICHT EINSCHALTEN, BEVOR 20261111428800 LIEGT** (Staging, dann Prod).
Client : das Wagen `m2/zero-pr-gf-c-12-1111` richtet den Bildschirm aus ; er liest diesen Schalter nicht.

## Einschalten / Zurück
- Ein : `update public.app_config set value = jsonb_set(value, '{stammdaten.adresse_nur_recht}', '"ein"', true) where key = 'read_from';`
- Zurück sofort : `update public.app_config set value = value - 'stammdaten.adresse_nur_recht' where key = 'read_from';`
- Zurück ganz : `app_state_feld_halt` aus 20261111400200 neu einspielen, dann
  `drop function if exists public.app_state_stammdaten_adresse_nur_recht_an(), public.app_state_stammdaten_adresse_recht_offen();`


## Pour A — contrôle avant d'allumer (12.11.2026, M2.t-urgent)
Clé `app_config.read_from["stammdaten.adresse_nur_recht"]`, valeur lue par le code : **`"ein"`** (toute autre valeur = AUS).

Comptage (lecture seule) :
```sql
select coalesce((select value ->> 'stammdaten.adresse_nur_recht' from public.app_config where key = 'read_from'), '(absent = AUS)') as schalter;
select rolle::text, count(*) from public.role_permissions where permission = 'baustellen.adresse_bearbeiten' group by 1 order by 1;
```
EIN :
```sql
update public.app_config set value = value || '{"stammdaten.adresse_nur_recht": "ein"}'::jsonb where key = 'read_from';
```
RETOUR :
```sql
update public.app_config set value = value - 'stammdaten.adresse_nur_recht' where key = 'read_from';
```
Contrôle staging : voir plus haut.

Droit retiré : voir plus haut (un rôle sans `baustellen.adresse_bearbeiten` perd l'adresse).
