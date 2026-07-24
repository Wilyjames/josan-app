-- =============================================================================
-- 20260724190000_p9j_flip_planung_kraftstoff.sql — BASCULE FINALE (24.07)
-- =============================================================================
-- Les 4 domaines outillés passent en lecture TABLES pour toute l'équipe.
-- notifications et chat l'étaient déjà (P9e) ; on ajoute planung et kraftstoff,
-- désormais sûrs — tout ce qui les bloquait a été levé aujourd'hui :
--   · P9f  : le hook JWT peut enfin LIRE profiles (policy supabase_auth_admin)
--            → le claim user_role existe (🩺 : ✅ Token-Rolle: administrator) ;
--   · P9g  : le jeton porte TOUS les profils (user_roles) et authorize()
--            accorde si l'un d'eux suffit → un profil secondaire n'est plus
--            privé de ses droits ;
--   · P9h  : idem pour les droits d'écriture COLONNE du planning ;
--   · P9i  : profiles.rolle se maintient tout seul (comptes futurs) ;
--   · côté app : listWeeks() = UNION avec plan:index et readWeek() replie sur
--            le KV → les semaines VIDES ne disparaissent pas de la navigation ;
--            writeWeek() écrit le KV d'abord (donnée jamais perdue) puis les
--            tables (erreur remontée si elles refusent).
--
-- RÉVERSIBLE À TOUT MOMENT — le KV continue d'être écrit :
--   · System-Health → 🎚 → remettre le domaine sur « KV » (effet au prochain
--     chargement, cache 5 min), ou
--   · en SQL : jsonb_set(value, '{planung}', '"kv"') sur app_config.read_from.
-- Sur un seul navigateur : localStorage.setItem("v2:read_from","kv").
-- =============================================================================

insert into public.app_config (key, value)
values ('read_from', '{"planung":"tables","kraftstoff":"tables"}'::jsonb)
on conflict (key) do update
  set value = jsonb_set(
        jsonb_set(coalesce(public.app_config.value, '{}'::jsonb),
                  '{planung}', '"tables"'::jsonb),
        '{kraftstoff}', '"tables"'::jsonb),
      geaendert_am = now();
