-- =============================================================================
-- 20261113433790 · GF-05 (A.mig, 14.11.2026, train 42) — le droit lohn.urlaubkuerzung_entscheiden
-- est AUSSI donné à la Geschäftsführung (B5 étape 2 ; réponse du propriétaire : Lohnmanager +
-- Administrator + Geschäftsführung). DERRIÈRE l'interrupteur de B5.
-- =============================================================================
-- CONSTAT :
--   · le droit naît dans 20261113433060 (B5 étape 1) : catalogue (standard master, lohn), donné à la
--     pose aux rôles lohn et administrator SEULEMENT ; la Geschäftsführung ne l'a pas.
--   · SUR CETTE BASE (m4/t42-sql-1114), 433060 N'EST PAS dans l'arbre : le droit n'existe pas dans
--     rechte_katalog. Ce fichier ne fait alors RIEN (NOTICE).
-- CE QUE CE FICHIER POSE (rejouable ; aucune fonction ; rien n'est retiré à personne ; aucun DELETE) :
--   UNE GARDE qui lit l'interrupteur au moment où elle tourne :
--   · droit absent du catalogue → NOTICE, rien ;
--   · interrupteur AUS → NOTICE, rien (le geste d'ajout se refait à l'allumage, ci-dessous) ;
--   · interrupteur AN  → role_permissions (geschaeftsfuehrung, lohn.urlaubkuerzung_entscheiden)
--     on conflict do nothing, et 'chefin' (profil de la Geschäftsführung) ajouté UNE fois au
--     standard du catalogue.
--   Pourquoi pas une garde permanente (greffe de authorize / hat_recht_fuer) : le droit ne sert qu'à
--   l'écran et à la garde de B5, qui sont eux-mêmes muets sous AUS ; une greffe sur authorize
--   coûterait à chaque appel de chaque droit. Le plus simple qui respecte « ajout derrière
--   l'interrupteur » : l'ajout ne se fait qu'interrupteur AN, à la pose ou à l'allumage.
-- INTERRUPTEUR : read_from["lohn:urlaub_kuerzung_entscheidung"] = "an" (celui de B5, public.app_config,
--   key = 'read_from'). AUS (clé absente, aujourd'hui) : aucune ligne écrite, octet pour octet.
-- ALLUMAGE (A seul, après 433060 et l'étape 2 de B5) : poser la clé, PUIS rejouer ce fichier
--   (il est rejouable ; c'est le geste d'ajout) :
--   update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"lohn:urlaub_kuerzung_entscheidung":"an"}'::jsonb where key = 'read_from';
--   \i supabase/migrations/20261113433790_gf05_urlaubkuerzung_recht_gf.sql
-- ROLLBACK : l'interrupteur AUS rend l'écran et la garde de B5 muets ; le droit de la Geschäftsführung
--   se retire par l'écran des droits (rechte_setzen, trace au journal). Pas de DELETE dans ce fichier.
-- Banc : src/__tests__/t42-sql/gf05-urlaubkuerzung-recht-gf-pglite.test.js.
-- =============================================================================
do $do$
declare
  v_recht constant text := 'lohn.urlaubkuerzung_entscheiden';
  v_an boolean;
begin
  -- 433790 GF-05
  if to_regclass('public.rechte_katalog') is null
     or not exists (select 1 from public.rechte_katalog k where k.recht = v_recht) then
    raise notice '433790 GF-05 : droit % absent du catalogue (B5 étape 1, 433060, non posée) — rien', v_recht;
    return;
  end if;
  v_an := coalesce((select c.value ->> 'lohn:urlaub_kuerzung_entscheidung' = 'an'
                      from public.app_config c where c.key = 'read_from'), false);
  if not v_an then
    raise notice '433790 GF-05 : read_from["lohn:urlaub_kuerzung_entscheidung"] n''est pas "an" — rien (rejouer ce fichier à l''allumage)';
    return;
  end if;
  insert into public.role_permissions (rolle, permission) values ('geschaeftsfuehrung', v_recht)
  on conflict do nothing;
  update public.rechte_katalog k
     set standard = k.standard || array['chefin']::text[]
   where k.recht = v_recht and not ('chefin' = any (k.standard));
end
$do$;
