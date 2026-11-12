# Schalter `mitteilungen:ma_schutz` (M2.s-komm, S-KOMM-09, 11.11.2026)

## Worum es geht
Tabelle `mitteilungen`: Ein Mitarbeiter konnte Text und Absendername (`von_name`) einer Mitteilung ändern, die die Disposition IHM geschickt hat, und `gelesen_dispo` selbst setzen (Policy `mitteilungen_update` + Trigger `mitteilung_schutz`, der nur die Identität schützt).

Mit dem Schalter AN, ohne das Recht `mitteilungen.write`:
- Mitteilung der Disposition (`richtung = dispo`): nur `gelesen_ma` (eigene Lesebestätigung) ist änderbar.
- eigene Mitteilung (`richtung = ma`): Text korrigierbar; `gelesen_dispo`, `von_name`, `von_rolle`, `created_by`, `created_at` nicht.
Konten mit `mitteilungen.write` (Büro): unverändert.

## Schalter
- `app_config.read_from["mitteilungen:ma_schutz"] = "an"` → AN. Fehlt → AUS (Standard): wie bisher.
- Migration: `20261111423110_s_komm_glocke_mitteilung_schutz.sql`.

## Einschalten / Zurück
Ein: Wert setzen, sofort wirksam. Aus: Wert entfernen. Keine Daten werden geändert.

## Offen (nicht in diesem Schalter)
Beim EINFÜGEN kann ein Mitarbeiter weiterhin `von_name`, `gelesen_dispo`, `created_by`, `gesendet_am` frei setzen (RAPPORT, S-KOMM-09 Rest).

Bank: `src/__tests__/m2-s-komm/lot2-glocke-pglite.test.js` (S-KOMM-09).


## Pour A — contrôle avant d'allumer (12.11.2026, M2.t-urgent)
Clé `app_config.read_from["mitteilungen:ma_schutz"]`, valeur lue par le code : **`"an"`** (toute autre valeur = AUS).

Comptage (lecture seule) :
```sql
select coalesce((select value ->> 'mitteilungen:ma_schutz' from public.app_config where key = 'read_from'), '(absent = AUS)') as schalter;
select count(*) filter (where richtung = 'dispo') as an_mitarbeiter,
       count(*) filter (where richtung = 'ma') as vom_mitarbeiter
  from public.mitteilungen;
```
EIN :
```sql
update public.app_config set value = value || '{"mitteilungen:ma_schutz": "an"}'::jsonb where key = 'read_from';
```
RETOUR :
```sql
update public.app_config set value = value - 'mitteilungen:ma_schutz' where key = 'read_from';
```
Contrôle staging : après EIN, un Mitarbeiter marque lue une Mitteilung reçue → passe ; il change son texte ou `von_name` par REST → 42501 ; le bureau (`mitteilungen.write`) inchangé.

Droit retiré : le Mitarbeiter (sans `mitteilungen.write`) perd : modifier le texte / l'expéditeur d'une Mitteilung reçue, poser `gelesen_dispo`.
