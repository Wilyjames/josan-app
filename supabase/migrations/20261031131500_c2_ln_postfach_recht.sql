-- =============================================================================
-- K1-QCM-LOS-C · 30.10.2026 — QCM C2 (Inhaber) : LN-POSTFACH, EIN EIGENES RECHT.
-- =============================================================================
-- docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md (origin/docs/inhaber-entscheide) :
--   C2 « Boîte LN : qui accepte, archive, clôture la semaine ? »
--   → a) « Droit séparé donné aux 9 mêmes profils ; vous retirez ensuite
--        vous-même à l'écran Droits ».
-- Business-Audit 13-H2 : die Gesten des LN-Postfachs (annehmen, archivieren,
-- KW abschließen) hingen nur am Schreibrecht « dateien ». Heute dürfen sie
-- genau neun Profile (gemessen mit postfachRechte() auf ad11ace5f) :
--   master, chefin, teamleiter, einsatzleiter, kraftstoff, fuhrpark,
--   verwaltung, lohn, lnb.
--
-- RECHTE-REGEL DES INHABERS : neues Recht = Katalog + Standard-Zeilen für
-- genau diese neun ; niemand gewinnt, niemand verliert ; kein bestehendes
-- Recht wird vergeben, entzogen oder zurückgesetzt. Die Zeilen fallen NUR,
-- wenn der Katalog-Eintrag in DIESEM Lauf neu entsteht (insert … returning) :
-- ein zweiter Lauf legt nichts wieder an, was der Inhaber am Rechte-Schirm
-- entzogen hat. Das Recht steht wie sonder.antrag_tausch NICHT im
-- Client-Katalog (W4-Saat) ; der Client fragt rechtOderStandard mit derselben
-- Standardliste (src/modules/ln/postfachFile.js, LN_POSTFACH_RECHT).
--
-- Rejouable : on conflict (recht) do nothing → dann keine Zeilen.
-- ROLLBACK :
--   delete from public.role_permissions where permission = 'sonder.ln_postfach_entscheiden';
--   delete from public.rechte_katalog where recht = 'sonder.ln_postfach_entscheiden';
-- =============================================================================

with neu as (
  insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung, standard, unentziehbar) values
    ('sonder.ln_postfach_entscheiden', 'sonder', 'Leistungsnachweise', 'LN-Postfach: annehmen, archivieren, KW abschließen',
     'Nimmt im LN-Postfach Leistungsnachweise an, archiviert sie und schließt die Kalenderwoche ab (braucht zusätzlich das Schreibrecht „Dateien“).',
     array['master', 'chefin', 'teamleiter', 'einsatzleiter', 'kraftstoff', 'fuhrpark', 'verwaltung', 'lohn', 'lnb']::text[], array['master']::text[])
  on conflict (recht) do nothing
  returning recht
)
insert into public.role_permissions (rolle, permission)
select r.rolle::public.rolle, neu.recht
from neu cross join (values ('administrator'), ('geschaeftsfuehrung'), ('teamleiter'), ('einsatzleiter'),
  ('kraftstoff'), ('fuhrpark'), ('verwaltung'), ('lohn'), ('ln_manager')) as r(rolle);
