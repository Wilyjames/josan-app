-- =============================================================================
-- 20261031171200 · K1-UMZUG-U2 · state:dossiers — JEDES DOSSIER SEINE ZEILE,
-- auf dem KERN 20261031160000 (K1-UMZUG-U1, #43 6542012254).
-- =============================================================================
-- WARUM. state:dossiers = Liste von Dossiers (id, nr, faktId, …), geschrieben
-- GANZ mit dem CAS des Schlüssels (smart/dossierRepository.js ; Deploy-
-- Klassifikation A ; Prod 7T 231 zusammengeführt / 1 Abbruch). Die Tür
-- kv_eintraege_setzen (20261031070100, read_from["dossiers:cas"], AUS) lässt
-- NEUE Dossiers beim CAS des ganzen Schlüssels (Bedingung ③).
--
-- WAS. Nur die Anmeldung der Domäne beim Kern : die generische Tür
-- kv_zeilen_setzen (Liste an der Wurzel, Eintrag über `id`) passt. Eine Geburt
-- geht durch ; die id eines Dossiers ist dossierIdFuer(faktId, nr)
-- (lib/smart/dossierBestand.js) — zwei Geräte, die DASSELBE Dossier anlegen,
-- treffen dieselbe Zeile und bekommen « konflikt » (alt null, Zeile schon da) :
-- kein Doppel, nichts still verloren. Der Client schickt nur `alt` (nie
-- `version`, Deploy-Prüfung des Kerns ⑥) und kein Entfernen (das bleibt beim
-- heutigen Weg).
-- Schalter : read_from["schreib_zeile.dossiers"] = "ein" (Kern), Standard AUS.
-- KEIN RECHT ÄNDERT SICH, kein Schalter wird gesetzt.
-- ROLLBACK : delete from public.kv_zeilen_domaenen where domaene = 'dossiers';
-- =============================================================================

insert into public.kv_zeilen_domaenen (domaene, muster, spec, los)
values ('dossiers', '^state:dossiers$', '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb, 'U2')
on conflict (domaene) do update set muster = excluded.muster, spec = excluded.spec, los = excluded.los;
