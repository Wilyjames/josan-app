-- =============================================================================
-- D03 (Audit Welle 2, 26.10.2026) — les six vues de public et la RLS
-- =============================================================================
-- Mesuré sur Staging le 26.10 : les six vues tournent avec les droits de leur
-- propriétaire (postgres) — pas de security_invoker. Deux cas différents :
--
-- 1) DEUX vues SANS filtre propre, qui contournaient la RLS de leur table :
--    · urlaub_stand          : tout compte authentifié lisait le solde de
--      congés de TOUT le personnel (urlaub_konto exige urlaub.select ou sa
--      propre ligne) ;
--    · notation_regeln_stand : les règles de notation, que notation_regeln
--      réserve à bewertung.select.
--    → security_invoker = true : la vue applique la RLS de l'appelant, donc
--      exactement les lignes que la table lui montre déjà.
--
-- 2) QUATRE vues de PROJECTION voulues en definer (security_barrier + filtre
--    authorize()/eigene_mitarbeiter_id() dans la vue) : team_kontakte (les
--    collègues de mes Schichten, sans la note ni l'adresse), mitarbeiter_
--    bewertung, ma_dokumente_meta, stats_rentabilitaet_baustelle. Les passer en
--    invoker les casserait (un MA ne lit pas la table mitarbeiter des autres,
--    c'est le but de team_kontakte). Le filtre reste ; MAIS Supabase leur a
--    donné, par ses privilèges par défaut, INSERT/UPDATE/DELETE/TRUNCATE à
--    authenticated. team_kontakte et mitarbeiter_bewertung sont des vues
--    simples, donc AUTO-MODIFIABLES : un MA pouvait réécrire nom/tel/email d'un
--    collègue, un rôle bewertung.select la note — avec les droits de postgres,
--    RLS de mitarbeiter contournée. → lecture seule : SELECT, rien d'autre.
--
-- Aucun code du dépôt (src/, functions/) n'écrit ni ne lit ces vues hors
-- tests. Idempotent (rejouable).
--
-- ROLLBACK :
--   alter view public.urlaub_stand reset (security_invoker);
--   alter view public.notation_regeln_stand reset (security_invoker);
--   grant insert, update, delete, truncate, references, trigger
--     on public.team_kontakte, public.mitarbeiter_bewertung,
--        public.ma_dokumente_meta, public.stats_rentabilitaet_baustelle
--     to authenticated;
-- =============================================================================

alter view public.urlaub_stand set (security_invoker = true);
alter view public.notation_regeln_stand set (security_invoker = true);

revoke insert, update, delete, truncate, references, trigger
  on public.urlaub_stand, public.notation_regeln_stand,
     public.team_kontakte, public.mitarbeiter_bewertung,
     public.ma_dokumente_meta, public.stats_rentabilitaet_baustelle
  from public, anon, authenticated;
revoke select
  on public.urlaub_stand, public.notation_regeln_stand,
     public.team_kontakte, public.mitarbeiter_bewertung,
     public.ma_dokumente_meta, public.stats_rentabilitaet_baustelle
  from public, anon;
grant select
  on public.urlaub_stand, public.notation_regeln_stand,
     public.team_kontakte, public.mitarbeiter_bewertung,
     public.ma_dokumente_meta, public.stats_rentabilitaet_baustelle
  to authenticated;

comment on view public.team_kontakte is
  'Projection definer voulue (D03) : filtre dans la vue, lecture seule pour authenticated.';
comment on view public.mitarbeiter_bewertung is
  'Projection definer voulue (D03) : filtre bewertung.select dans la vue, lecture seule.';
comment on view public.ma_dokumente_meta is
  'Projection definer voulue (D03) : filtre dokumente.meta.select dans la vue, lecture seule.';
comment on view public.stats_rentabilitaet_baustelle is
  'Projection definer voulue (D03) : filtre rentabilitaet.select dans la vue, lecture seule.';
