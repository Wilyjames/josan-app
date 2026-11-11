# Schalter `fuhrpark.rf2_archiv` (M2.chef-serveur-2, 11.11.2026 — AUDIT-1111 Flotte R-01, BLOQUANT TERRAIN)

## Worum es geht
Fahrzeug löschen archiviert seit F1-2 (06.11, `fuhrpark/repository.js:950-968`) : die Fiche geht nach
`fahrzeugeArchiv`, `kfzKosten`, `versicherungen` und bezifferte `ereignisse` bleiben. Die D5-Regel R-F2
(`d5_regeln_pruefen`, 20261031500200) liest das Archiv nicht und verweigert (23503), sobald
`read_from["schreib_zeile.fuhrpark"] = "ein"` : ein Fahrzeug mit Versicherung, Leasing oder Panne lässt sich nicht löschen.

## Schalter
- `app_config.read_from["fuhrpark.rf2_archiv"] = "ein"` → EIN. Wirkt nur zusammen mit `schreib_zeile.fuhrpark = "ein"`
  (sonst schweigt die Regel ohnehin).
- fehlt / `aus` / jeder andere Wert → AUS (Standard) : R-F2 Wort für Wort wie heute.

## Was EIN ändert (Migration `20261111429420_m2_fuhrpark_rf2_archiv.sql`)
- R-F2 akzeptiert für `ereignisse`, `kfzKosten`, `versicherungen` eine `fahrzeugId`, die in `fahrzeugeArchiv` liegt
  (alter und neuer Zustand). `dokumente`, `protokolle`, offene `fahrzeugAnfragen` : wie heute (der Client nimmt sie
  beim Archivieren mit bzw. schliesst sie).
- Wahl « im Archiv » statt « nur neue Kinder » : ein echtes Waisenkind (Fahrzeug weder lebend noch archiviert) bleibt
  verboten — das ist der Write-Skew, gegen den R-F2 steht ; eine Archiv-Fiche unter Kosten zu entfernen ist eine neue
  Verletzung (23503).
- Mechanik : `d5_regeln_pruefen` gepfropft (zwei Motive, Marke `429420 rf2_archiv`) ; R-F1, R-V1..3, Auslöser unverändert.

## Wer gewinnt / verliert (`rollenrechte-produktion.json` : schreiben.fuhrpark ∪ verwaltung ∪ plan)
administrator, einsatzleiter, fuhrpark, geschaeftsfuehrung, teamleiter, verwaltung : können ein Fahrzeug mit Kosten
wieder löschen (archivieren). Niemand verliert ein Recht.

## Bänke
- `src/__tests__/zero-flotte-1111/r01-rf2-archiv-pglite.test.js` : schreib_zeile AUS (beide Stellungen : geht) ;
  schreib_zeile EIN + rf2 AUS = rot des Audits (dokumentiert) ; EIN/EIN : Archivieren geht, Geld bleibt ; Regel beisst
  weiter (Kosten für ein unbekanntes Fahrzeug, behaltenes Dokument, Archiv unter Kosten entfernt) ; R-F1 und neue
  Kosten eines lebenden Fahrzeugs unverändert ; Rollback.
- `src/__tests__/audit-flotte-1111/fuhrpark-R-01-loeschen-server.test.js` (EIN/EIN).
- Unverändert grün : `src/__tests__/umzug-d5/` (d5-regeln, d5-schreib-zeile, d5-spec, d5-schreibstellen).

## Einschalten / Zurück
- Nicht einschalten, bevor 20261111429420 liegt. Vor oder mit `schreib_zeile.fuhrpark = "ein"` einschalten.
- Ein : `update public.app_config set value = value || '{"fuhrpark.rf2_archiv":"ein"}'::jsonb where key = 'read_from';`
- Zurück sofort : `update public.app_config set value = value - 'fuhrpark.rf2_archiv' where key = 'read_from';`
- Ganz zurück : `d5_regeln_pruefen` aus 20261031500200 neu einspielen ; `drop function public.d5_rf2_archiv_an()`.
