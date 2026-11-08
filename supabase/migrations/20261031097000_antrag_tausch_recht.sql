-- =============================================================================
-- K3-FIX-BEISEITE · 29.10.2026 — SCHICHT-TAUSCH ENTSCHEIDEN : EIN NEUES RECHT.
-- =============================================================================
-- Koordinator #36 6493588078 (A3, Tausch) : « JA, neues Recht
-- sonder.antrag_tausch. Standard sind genau die heutigen Rollen ». Bisher
-- entschied die Oberfläche den Tausch über eine feste Rollenliste
-- (antraege/logic.js kannBearbeiten : einsatzleiter, teamleiter, chefin,
-- master). Der Server prüft beim Tausch nur die Schreibmatrix von
-- state:sonstige_antraege ; dieses Recht macht die Entscheidung in der App
-- einstellbar (Rechte-Regel ③ des Inhabers).
--
-- RECHTE-REGEL DES INHABERS (#20 6491613069) :
--   · neues Recht : Katalog + Standard-Zeilen = die heutigen Rollen
--     (einsatzleiter, teamleiter, geschaeftsfuehrung, administrator) ;
--     niemand gewinnt, niemand verliert.
--   · kein bestehendes Recht wird vergeben, entzogen oder zurückgesetzt.
--   · die Zeilen fallen NUR, wenn der Katalog-Eintrag in DIESEM Lauf neu
--     entsteht (insert … returning) : ein zweiter Lauf legt nichts wieder an,
--     was der Inhaber entzogen hat. Das Recht steht daher bewusst NICHT im
--     Client-Katalog (src/lib/rechteKatalog.js → W4-Saat), wie anzeige.write.
--
-- Rejouable : on conflict (recht) do nothing → dann keine Zeilen.
-- ROLLBACK :
--   delete from public.role_permissions where permission = 'sonder.antrag_tausch';
--   delete from public.rechte_katalog where recht = 'sonder.antrag_tausch';
-- =============================================================================

with neu as (
  insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung, standard, unentziehbar) values
    ('sonder.antrag_tausch', 'sonder', 'Kommunikation', 'Schicht-Tausch entscheiden',
     'Entscheidet über Schicht-Tausch-Anträge (genehmigen, ablehnen, rückgängig).',
     array['einsatzleiter', 'teamleiter', 'chefin', 'master']::text[], array['master']::text[])
  on conflict (recht) do nothing
  returning recht
)
insert into public.role_permissions (rolle, permission)
select r.rolle::public.rolle, neu.recht
from neu cross join (values ('einsatzleiter'), ('teamleiter'), ('geschaeftsfuehrung'), ('administrator')) as r(rolle);
