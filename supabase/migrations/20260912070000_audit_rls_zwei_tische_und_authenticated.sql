-- =============================================================================
--  AUDIT DE SÉCURITÉ DU 12.09.2026 — LA SECONDE SERRURE, ÉTENDUE À `authenticated`
-- =============================================================================
--
--  CE QUE LA MESURE A TROUVÉ. Un audit du catalogue, migrations appliquées sur
--  un vrai PostgreSQL en mémoire (scripts/audit-rls.mjs), donne 76 tables dans
--  `public`, dont 73 portent `row level security`. Trois ne la portent pas :
--
--    · public.profiles                  — ses policies naissent en production,
--      dans un bloc gardé pour `supabase_auth_admin` (migration p9f) ; le banc
--      hors ligne ne peut donc pas les voir. Elle N'EST PAS touchée ici : son
--      état se vérifie au tableau de bord, et se corrige là où il se mesure.
--    · public.ma_noten_vorschlaege      — nées le 05.09 (migration e20).
--    · public.stellungnahme_antworten   — nées le 05.09 (migration e20).
--
--  POURQUOI LES DEUX DERNIÈRES SONT UN TROU, ET PAS UNE OMISSION SANS SUITE.
--  La migration e20 écrit, en toutes lettres : « Il n'ouvre AUCUN droit : ni
--  grant, ni policy. » L'intention était juste, le raisonnement incomplet. Le
--  banc du projet dit lui-même l'autre moitié (scripts/db-test.mjs, TEST 2) :
--  « en production, `authenticated` et `anon` tiennent leurs GRANT du
--  provisionnement Supabase, pas des migrations ». Ne pas écrire de GRANT ne
--  laisse donc pas une table fermée : elle hérite de ceux du provisionnement.
--  Sans RLS pour l'arrêter, ces deux tables sont ouvertes en lecture ET en
--  écriture à N'IMPORTE QUEL compte connecté, y compris le plus petit compte
--  Mitarbeiter. Or elles portent la proposition de note d'un homme et sa
--  déposition écrite : exactement ce que le projet cloisonne partout ailleurs.
--
--  LA LEÇON, ET ELLE ÉTAIT DÉJÀ ÉCRITE. La migration du 27.08
--  (anon_grants_widerrufen) a nommé ce piège mot pour mot : « le jour où une
--  table naît sans que `enable row level security` la suive, c'est cette
--  serrure-ci qui tient ». Elle a posé la serrure pour `anon`, et pour `anon`
--  seulement. Neuf jours plus tard, deux tables sont nées du mauvais côté.
--
--  CE QUE CETTE MIGRATION FAIT.
--   1. `enable row level security` sur les deux tables. Sans policy, donc
--      deny-all : personne ne lit, personne n'écrit, sauf `service_role` qui
--      contourne la RLS par construction. C'est exactement l'état que l'auteur
--      de e20 décrivait, obtenu cette fois par le bon mécanisme. Le jour où le
--      backend de la notation bascule du KV vers ces tables, les policies
--      s'écriront dans LEUR migration, sous les yeux de Wilfrid.
--   2. Le GRANT déjà hérité par `authenticated` sur ces deux tables est retiré.
--      La RLS suffirait ; les deux ensemble font la doctrine du projet, deux
--      serrures et non une.
--   3. LA LIGNE QUI PROTÈGE L'AVENIR : les privilèges par défaut de `public`
--      cessent d'ouvrir les tables à venir à `authenticated`. Le 27.08 l'a fait
--      pour `anon`. Sans le pendant pour `authenticated`, la prochaine table
--      créée sans RLS rouvre le même trou, en silence, sans que personne ait
--      rien écrit de faux.
--
--  EFFET DE BORD, ET IL FAUT LE CONNAÎTRE. Après cette migration, une table
--  NOUVELLE ne sera plus lisible par l'application tant que sa migration
--  n'aura pas écrit son `grant` et ses policies. C'est un échec BRUYANT (403)
--  au lieu d'une ouverture SILENCIEUSE. C'est le sens du compromis : on préfère
--  une fonction qui refuse de marcher à une table qui se lit toute seule.
--
--  SUR L'EXISTANT : aucun effet. `alter default privileges` ne regarde que les
--  objets À VENIR, jamais ceux déjà créés. Les 73 tables sous RLS gardent leurs
--  grants et leurs policies, mot pour mot.
--
--  DOUBLE APPLICATION : tout est idempotent. `enable row level security` sur
--  une table qui la porte déjà ne lève rien, `revoke` sur un droit absent non
--  plus, et `alter default privileges ... revoke` est un état, pas un geste.
--
--  APPLICATION : par Wilfrid, au tableau de bord. Le moteur écrit les
--  migrations, il ne les applique pas. Tant qu'elle n'est pas appliquée, le
--  trou reste ouvert : c'est le seul point de cette migration qui presse.
-- =============================================================================

-- ---------------------------------------------------------------------------
--  1) Les deux tables du 05.09 passent sous RLS. Aucune policy : deny-all.
-- ---------------------------------------------------------------------------
alter table public.ma_noten_vorschlaege    enable row level security;
alter table public.stellungnahme_antworten enable row level security;

-- ---------------------------------------------------------------------------
--  2) Et on leur retire le GRANT hérité du provisionnement. Ceinture et
--     bretelles : la RLS arrête la ligne, le GRANT absent arrête la requête.
-- ---------------------------------------------------------------------------
revoke all on public.ma_noten_vorschlaege    from authenticated;
revoke all on public.stellungnahme_antworten from authenticated;
revoke all on public.ma_noten_vorschlaege    from anon;
revoke all on public.stellungnahme_antworten from anon;

-- ---------------------------------------------------------------------------
--  3) L'avenir. Le pendant, pour `authenticated`, de la ligne posée le 27.08
--     pour `anon`. C'est la seule ligne de ce fichier qui protège les tables
--     qui n'existent pas encore.
-- ---------------------------------------------------------------------------
alter default privileges in schema public revoke all on tables    from authenticated;
alter default privileges in schema public revoke all on sequences from authenticated;

-- ---------------------------------------------------------------------------
--  4) Traces. Une migration de sécurité qui ne se voit pas dans le Verlauf
--     n'existe pas pour celui qui auditera l'an prochain.
-- ---------------------------------------------------------------------------
comment on table public.ma_noten_vorschlaege is
  'Proposition de note avant décision. RLS active, aucune policy : deny-all jusqu''à la bascule du backend (audit du 12.09.2026).';
comment on table public.stellungnahme_antworten is
  'Déposition écrite du Mitarbeiter. RLS active, aucune policy : deny-all jusqu''à la bascule du backend (audit du 12.09.2026).';
