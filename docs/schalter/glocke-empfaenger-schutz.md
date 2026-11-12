# Schalter `glocke:empfaenger_schutz` (M2.s-komm, S-KOMM-08, 11.11.2026)

## Worum es geht
Der Empfänger einer Glocken-Meldung darf an seiner Zeile nur Lesen / Bestätigen / Ablehnen / Frist schreiben. Der Schutz-Trigger `notification_update_schutz` ließ aber drei Spalten offen: `zurueckgezogen_am`, `sichtbar_ab`, `source_id`. Ein Empfänger konnte so (direkt über die REST-Tür, kein Bildschirm bietet es an) eine ZURÜCKGEZOGENE Meldung wieder sichtbar machen — für sich und für das Büro.

Mit dem Schalter AN sind diese drei Spalten für den Empfänger gesperrt (42501). Die Server-Türen `glocke_zurueckziehen` und `glocke_senden` sind nicht betroffen.

## Schalter
- `app_config.read_from["glocke:empfaenger_schutz"] = "an"` → AN. Fehlt / anderer Wert → AUS (Standard): wie bisher.
- Migration: `20261111423110_s_komm_glocke_mitteilung_schutz.sql`.

## Einschalten / Zurück
Ein: Wert setzen, sofort wirksam. Aus: Wert entfernen. Keine Daten werden geändert.

## Was sich für wen ändert
Kein Bildschirm schreibt diese Spalten als Empfänger (geprüft: `src/modules/notifications/`). Erwartet: keine sichtbare Änderung.

Bank: `src/__tests__/m2-s-komm/lot2-glocke-pglite.test.js` (S-KOMM-08).


## Pour A — contrôle avant d'allumer (12.11.2026, M2.t-urgent)
Clé `app_config.read_from["glocke:empfaenger_schutz"]`, valeur lue par le code : **`"an"`** (toute autre valeur = AUS).

Comptage (lecture seule) :
```sql
select coalesce((select value ->> 'glocke:empfaenger_schutz' from public.app_config where key = 'read_from'), '(absent = AUS)') as schalter;
select count(*) as meldungen,
       count(*) filter (where zurueckgezogen_am is not null) as zurueckgezogen,
       count(*) filter (where sichtbar_ab is not null) as mit_sichtbar_ab
  from public.notifications;
```
EIN :
```sql
update public.app_config set value = value || '{"glocke:empfaenger_schutz": "an"}'::jsonb where key = 'read_from';
```
RETOUR :
```sql
update public.app_config set value = value - 'glocke:empfaenger_schutz' where key = 'read_from';
```
Contrôle staging : après EIN, le destinataire lit / confirme / refuse sa cloche → passe ; il écrit `zurueckgezogen_am` ou `sichtbar_ab` par REST → 42501 ; `glocke_zurueckziehen` / `glocke_senden` inchangées.

Droit retiré : le destinataire perd l'écriture de trois colonnes de sa ligne (`zurueckgezogen_am`, `sichtbar_ab` et la troisième nommée plus haut). Aucun droit nommé ne change.
