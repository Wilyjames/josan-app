-- =============================================================================
-- K3-FIX-W1M-RECHTE · 30.10.2026 — ENDABNAHME AUFHEBEN : EIN NEUES RECHT.
-- =============================================================================
-- Audit 20-M5 (Business-Audit 2026-10-30, Rechte-Regel ③ des Inhabers : kein
-- Recht fest im Code). Bisher durfte der Teamleiter jede Endabnahme aufheben,
-- fest über seinen Rollennamen (koordination/logic.js darfPruefungAufheben) ;
-- die Rechte-Seite konnte ihm das nicht nehmen. Dieses Recht macht es
-- einstellbar.
--
-- RECHTE-REGEL DES INHABERS (#20 6491613069) :
--   · neues Recht : Katalog + Standard-Zeilen = die heutige Rolle (teamleiter) ;
--     die Zeile des Administrators setzt der Trigger rechte_katalog_nachziehen ;
--     niemand gewinnt, niemand verliert. GF und Administrator dürfen es
--     weiter über sonder.koordination_ueber, wer abgenommen hat weiter selbst.
--   · kein bestehendes Recht wird vergeben, entzogen oder zurückgesetzt.
--   · die Zeilen fallen NUR, wenn der Katalog-Eintrag in DIESEM Lauf neu
--     entsteht (insert … returning) : ein zweiter Lauf legt nichts wieder an,
--     was der Inhaber entzogen hat. Das Recht steht daher bewusst NICHT im
--     Client-Katalog (src/lib/rechteKatalog.js → W4-Saat), wie sonder.antrag_tausch.
--
-- Rejouable : on conflict (recht) do nothing → dann keine Zeilen.
-- ROLLBACK :
--   delete from public.role_permissions where permission = 'sonder.pruefung_aufheben';
--   delete from public.rechte_katalog where recht = 'sonder.pruefung_aufheben';
-- =============================================================================

with neu as (
  insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung, standard, unentziehbar) values
    ('sonder.pruefung_aufheben', 'sonder', 'Koordination', 'Endabnahme aufheben',
     'Hebt die Endabnahme einer Aufgabe auf, auch wenn ein anderer sie abgenommen hat (mit Begründung). GF und Administrator dürfen das immer über „Aufgaben und Ziele aller prüfen“.',
     array['teamleiter', 'master']::text[], array['master']::text[])
  on conflict (recht) do nothing
  returning recht
)
insert into public.role_permissions (rolle, permission)
select r.rolle::public.rolle, neu.recht
from neu cross join (values ('teamleiter')) as r(rolle);
