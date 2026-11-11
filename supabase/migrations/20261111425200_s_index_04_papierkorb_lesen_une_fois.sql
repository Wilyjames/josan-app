-- =============================================================================
-- M2.s-index 11.11.2026 · S-INDEX-04 — papierkorb : LA POLICY DE LECTURE NE
-- REJUGE PLUS LES DROITS À CHAQUE LIGNE.
-- =============================================================================
-- CONSTAT : la policy papierkorb_lesen est « papierkorb_darf_lesen(domaene) »
--  (20261030340200 et suivantes). La fonction prend la colonne `domaene` :
--  PostgreSQL l'appelle pour CHAQUE ligne, et elle appelle authorize() une à
--  trois fois. L'écran lit « order by entfernt_am desc limit 200 »
--  (src/modules/papierkorb/repository.js) : pour un compte SANS le droit, la
--  limite ne se remplit jamais et TOUTE la table est jugée, ligne par ligne.
--  Banc (pglite, 30 000 lignes) : compte sans droit 30 000 appels de
--  papierkorb_darf_lesen (≈ 3,4 s) ; compte maître 500 appels (≈ 40 ms).
-- CE QUE FAIT LA MIGRATION : la policy porte le MÊME prédicat, écrit en ligne,
--  les trois authorize() dans des sous-selects scalaires (un InitPlan chacun,
--  calculé une fois par requête) :
--     authorize('sonder.vollzugriff')
--     or (domaene = 'dokumente' and authorize('sonder.papierkorb_lesen')
--                               and authorize('schreiben.dateien'))
--  C'est mot pour mot le corps de papierkorb_darf_lesen. La fonction RESTE
--  (les RPC papierkorb_* l'appellent) et n'est pas modifiée.
--  La migration ne touche la policy QUE si son prédicat est encore l'appel de
--  la fonction : si une autre migration l'a changée, elle ne fait rien.
-- CE QUI NE CHANGE PAS : les lignes visibles par compte (banc de parité).
-- ATTENTION (relecteur) : si le corps de papierkorb_darf_lesen change un jour,
--  cette policy doit suivre — le banc s-index-04 compare les deux et rougit.
-- POSE (A.mig) : ALTER POLICY sur public.papierkorb, catalogue seul.
-- RETOUR : alter policy papierkorb_lesen on public.papierkorb
--            using (public.papierkorb_darf_lesen(domaene));
-- =============================================================================
do $s_index_04$
declare v_q text;
begin
  perform set_config('search_path', '', true);
  select qual into v_q from pg_catalog.pg_policies
   where schemaname = 'public' and tablename = 'papierkorb' and policyname = 'papierkorb_lesen';
  if v_q is null or v_q !~ '^\(?public\.papierkorb_darf_lesen\(domaene\)\)?$' then
    raise notice 'S-INDEX-04 : policy papierkorb_lesen absente ou déjà autre (%) — rien fait', coalesce(v_q, 'absente');
    return;
  end if;
  alter policy papierkorb_lesen on public.papierkorb using (
    (select public.authorize('sonder.vollzugriff'))
    or (domaene = 'dokumente'
        and (select public.authorize('sonder.papierkorb_lesen'))
        and (select public.authorize('schreiben.dateien'))));
end
$s_index_04$;
