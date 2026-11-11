-- =============================================================================
-- LOT L (sécurité, 11.11.2026) · 5 — med_maske() / med_stueck_verdeckt() ne
-- s'appellent plus en direct.
--
-- med_maske() (SECURITY DEFINER, sans garde) rend, à qui n'a pas
-- dokumente.medizinisch.select, la liste des IDENTIFIANTS de toutes les pièces
-- médicales de tous les salariés (et des types cachés) : c'est le masque
-- interne que lisent audit_med_verdeckt, erinnerung_med_verdeckt,
-- glocke_med_verdeckt, verlauf_med_verdeckt_pruefen. Mesuré (banc l5) : un
-- Mitarbeiter l'obtient par rpc('med_maske'). med_stueck_verdeckt(…) est
-- l'oracle « cette pièce est-elle médicale ? » du même masque.
--
-- Les deux ne sont appelées QUE par ces juges SECURITY DEFINER (catalogue de la
-- base reconstruite : aucun appel dans une politique, une vue, une fonction
-- INVOKER ; grep src : aucun rpc). Les juges tournent avec les droits de leur
-- propriétaire : retirer EXECUTE à authenticated ne change aucun verdict.
-- Idempotente. Aucune donnée touchée.
-- ROLLBACK : grant execute on function public.med_maske(), public.med_stueck_verdeckt(text, text, text, text, boolean) to authenticated;
-- =============================================================================
-- Gardé par to_regprocedure : un banc qui rejoue les migrations SANS celle qui crée le masque
-- (h2/verlauf-*-perf) ne doit pas tomber ici.
do $lotl$
begin
  if to_regprocedure('public.med_maske()') is not null then
    revoke all on function public.med_maske() from public, anon, authenticated;
  end if;
  if to_regprocedure('public.med_stueck_verdeckt(text, text, text, text, boolean)') is not null then
    revoke all on function public.med_stueck_verdeckt(text, text, text, text, boolean) from public, anon, authenticated;
  end if;
end $lotl$;
