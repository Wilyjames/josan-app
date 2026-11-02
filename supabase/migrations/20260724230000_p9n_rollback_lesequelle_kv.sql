-- =============================================================================
-- 20260724230000_p9n_rollback_lesequelle_kv.sql — ROLLBACK de la bascule
-- =============================================================================
-- Wortlaut 24.07 : « les tables qui ont ete demenager ne fonctionnent pas..
--   peut tu tout stornieren le demenagement des cartes de toutes les
--   fonctions? on refera cela apres »
--
-- TOUS les domaines repassent en lecture KV. C'est le retour arrière prévu
-- depuis le départ : le KV n'a jamais cessé d'être écrit (miroir inverse),
-- donc AUCUNE donnée n'est perdue et rien n'est à reconstruire.
--
-- Ce qui est annulé : notifications, chat, planung, kraftstoff (les quatre
-- domaines passés en `tables` par P9e et P9j). Les autres étaient déjà en kv.
--
-- Ce qui RESTE en place (volontairement, pour pouvoir refaire la bascule
-- plus tard sans tout recommencer) :
--   · les tables et leurs données (le backfill reste rejouable, idempotent) ;
--   · le Doppelschreiben (les écritures continuent d'alimenter les tables) ;
--   · le temps réel, les rôles v2, le hook JWT.
-- Pour couper AUSSI les miroirs d'écriture, sur un navigateur :
--   localStorage.setItem("v2:write_to", "kv")
--
-- Effet : au prochain chargement de chaque navigateur (cache client 5 min).
-- =============================================================================

insert into public.app_config (key, value)
values ('read_from', '{"planung":"kv","notifications":"kv","chat":"kv","kraftstoff":"kv","ln":"kv","lohn":"kv","material":"kv","verwaltung":"kv"}'::jsonb)
on conflict (key) do update
  set value = (
        select jsonb_object_agg(k, '"kv"'::jsonb)
        from jsonb_object_keys(coalesce(public.app_config.value, '{}'::jsonb)) as k
      ) || '{"planung":"kv","notifications":"kv","chat":"kv","kraftstoff":"kv"}'::jsonb,
      geaendert_am = now();
