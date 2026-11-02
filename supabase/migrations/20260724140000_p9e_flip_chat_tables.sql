-- =============================================================================
-- 20260724140000_p9e_flip_chat_tables.sql — bascule LECTURE du chat (24.07)
-- =============================================================================
-- app_config.read_from = { domaine: 'kv'|'tables' } : décision d'ÉQUIPE lue par
-- backendFuer() (cache client 5 min). On ne bascule QUE `chat` :
--   · chat et notifications ne dépendent d'AUCUN rôle applicatif — leur RLS
--     s'appuie sur l'identité du compte (participants / empfaenger_id) : sûrs
--     même tant que le hook « Custom Access Token » n'est pas activé.
--   · planung et kraftstoff exigent le claim JWT user_role (authorize()) :
--     les basculer maintenant renverrait des listes VIDES à toute l'équipe.
--     Ils restent sur 'kv' jusqu'à l'activation du hook au dashboard.
-- Repli côté app : un fil sans équivalent en table est lu depuis le KV
-- (konvUuid → null), et toute écriture est miroitée dans le KV → retour
-- arrière possible à tout moment sans perte.
-- jsonb_set préserve les autres domaines (dont notifications déjà basculé).
-- =============================================================================

insert into public.app_config (key, value)
values ('read_from', '{"chat":"tables"}'::jsonb)
on conflict (key) do update
  set value = jsonb_set(coalesce(public.app_config.value, '{}'::jsonb), '{chat}', '"tables"'::jsonb),
      geaendert_am = now();
