-- =============================================================================
-- INVERSE de 20261202000100_netz_qe_saisie.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) tant que la clé netz:qe_saisie_1202 est "an" : la rendre "aus" D'ABORD.
-- Retire les DEUX fonctions neuves (netz_qe_saisie_1202, netz_qe_saisie_an) ; aucune fonction existante n'a été
-- redéfinie (rien à rendre).
-- AUCUNE DONNÉE TOUCHÉE : ce que l'appel a écrit l'a été par les portes des écrans, au nom de la Leitung, et vaut
-- désormais comme une saisie de la Leitung. On ne l'efface JAMAIS (ni DELETE, ni archivage automatique). Pour revenir
-- en arrière, la Leitung (ou M3 sur son ordre) utilise les gestes des écrans, qui archivent sans effacer :
--   · Aufgaben (Stamm › Aufgaben) : Aufgabe → « ab » (date) → « Entfällt ab Datum » → « Speichern » ;
--   · Fristen : Aufgabe → « Frist entfernen » (règle archivée, exécutions gardées) ;
--   · Abläufe E1…E5 (Abläufe › Ablaufvorlagen) : « Archivieren » ;
--   · X1…X3 : « Bearbeiten » → retirer le dernier Schritt → « Speichern » (nouvelle version ; les dossiers en cours
--     gardent leur copie figée).
-- La liste exacte est dans docs/schalter/netz-qe-saisie-1202.md (« Rückweg »).
-- =============================================================================
do $inv$
begin
  if coalesce((select value->>'netz:qe_saisie_1202' from public.app_config where key='read_from'),'') = 'an' then
    raise exception 'Inverse 20261202000100 refusé : netz:qe_saisie_1202 est an' using errcode = '55000';
  end if;
end
$inv$;

drop function if exists public.netz_qe_saisie_1202();
drop function if exists public.netz_qe_saisie_an();
