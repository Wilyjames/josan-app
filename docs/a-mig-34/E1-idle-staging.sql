-- =============================================================================
-- E1-idle-staging.sql v3 (M4 …zuiw : rôle plateforme supabase_auth_admin admis dans idle_tous_roles) — v2 (relecture M1.a3-sql …lwf3 : ① lit idle_tous_roles ; preuve = psql seulement) — A.mig, 14.11.2026 (M4 …2452 ; avec M1.a3-sql). STAGING SEUL ; prod après 24 h d'observation.
-- GESTE HORS MIGRATION (pas dans 432970–432990 : ce sont les QCM E7). Source : supabase/vorschlaege/20261103180395
--   (S2, 03.11 ; sorti des migrations par AUD-BACK-G6-030 pour ne pas partir avec un db push). Un réglage de rôle n'est
--   pas un droit : pas d'interrupteur read_from ; le retour est une commande.
-- RÔLE VISÉ : authenticated (comme le Vorschlag). PostgREST applique les réglages du rôle IMPERSONNÉ à chaque requête
--   (statement_timeout 8 s y est déjà) ; une requête de l'app est une transaction courte.
--   NON visés : anon, service_role, postgres, authenticator, sicherung_robot (garde son 20 min), pg_cron.
-- EFFET : une session authenticated qui ouvre une transaction et reste muette plus de 60 s est coupée (FATAL 25P03),
--   ses verrous tombent. Aucune donnée, aucun droit.
-- =============================================================================

-- ① AVANT (lecture seule) — attendu : idle_auth = (vide) ; stmt_auth = 8s ; idle_db = 0 ; sessions_idle_tx = 0 ;
--    idle_tous_roles = sous-ensemble de « sicherung_robot:…=20min ; supabase_auth_admin:…=60000 » — NOTER cette valeur
--    (supabase_auth_admin = rôle de la PLATEFORME (GoTrue), réglé par Supabase, 60000 ms : admis, on n'y touche pas)
select 'E1_AVANT' as sonde,
  (select string_agg(x, ',') from pg_db_role_setting s, unnest(s.setconfig) x
    where s.setrole = 'authenticated'::regrole and x like 'idle_in_transaction_session_timeout=%') as idle_auth,
  (select string_agg(split_part(x, '=', 2), ',') from pg_db_role_setting s, unnest(s.setconfig) x
    where s.setrole = 'authenticated'::regrole and x like 'statement_timeout=%') as stmt_auth,
  current_setting('idle_in_transaction_session_timeout') as idle_db,
  (select count(*) from pg_stat_activity where state = 'idle in transaction') as sessions_idle_tx,
  (select string_agg(s.setrole::regrole::text || ':' || x, ' ; ' order by s.setrole::regrole::text, x) from pg_db_role_setting s, unnest(s.setconfig) x
    where x like 'idle_in_transaction_session_timeout=%') as idle_tous_roles;

-- ② LA COMMANDE (une ligne)
alter role authenticated set idle_in_transaction_session_timeout = '60s';

-- ③ APRÈS (lecture seule) — attendu : idle_auth = idle_in_transaction_session_timeout=60s ; stmt_auth inchangé ;
--    idle_tous_roles = la valeur notée en ① + « authenticated:idle_in_transaction_session_timeout=60s »
select 'E1_APRES' as sonde,
  (select string_agg(x, ',') from pg_db_role_setting s, unnest(s.setconfig) x
    where s.setrole = 'authenticated'::regrole and x like 'idle_in_transaction_session_timeout=%') as idle_auth,
  (select string_agg(split_part(x, '=', 2), ',') from pg_db_role_setting s, unnest(s.setconfig) x
    where s.setrole = 'authenticated'::regrole and x like 'statement_timeout=%') as stmt_auth,
  (select string_agg(s.setrole::regrole::text || ':' || x, ' ; ' order by s.setrole::regrole::text, x) from pg_db_role_setting s, unnest(s.setconfig) x
    where x like 'idle_in_transaction_session_timeout=%') as idle_tous_roles;
-- Preuve d'effet (FACULTATIVE ; psql SEULEMENT — l'éditeur SQL du tableau de bord ferme chaque exécution, il ne peut pas la faire) :
--   begin; set local role authenticated; select set_config('idle_in_transaction_session_timeout', '60s', true); select 1;
--   puis attendre 70 s sans rien envoyer → la session est fermée (25P03). (PostgREST fait l'équivalent par requête.)
-- OBSERVATION 24 h : err24 staging (journal API) : aucune hausse ; aucun 25P03 dans les journaux Postgres hors essai.

-- ④ RETOUR (une ligne, immédiat pour les nouvelles requêtes)
-- alter role authenticated reset idle_in_transaction_session_timeout;
-- puis ③ : idle_auth = (vide).
