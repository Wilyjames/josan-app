-- =============================================================================
-- INVERSE de 20261208005100_konto_verknuepfung_reparieren.sql — JAMAIS JOUÉ D'OFFICE (à la main).
-- Remet mitarbeiter_uuid à NULL pour les SEULES paires { profil, akte } que la
-- réparation a posées (event_log, quelle_key m3_konto_fix_1208_reparatur), et
-- seulement si le lien vaut encore la valeur posée (un lien changé depuis — Umhängen,
-- déclencheur — n'est pas touché). UPDATE seulement, aucune suppression ; la ligne
-- de journal reste (event_log est en ajout seul). Rejouable : un second passage ne
-- trouve plus rien.
-- =============================================================================
update public.profiles p
   set mitarbeiter_uuid = null
  from (select (x ->> 'profil')::uuid as profil, (x ->> 'akte')::uuid as akte
          from public.event_log e, jsonb_array_elements(e.payload -> 'paare') x
         where e.quelle_key = 'm3_konto_fix_1208_reparatur') r
 where p.id = r.profil
   and p.mitarbeiter_uuid = r.akte;
