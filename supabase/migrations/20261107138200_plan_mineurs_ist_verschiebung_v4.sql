-- =============================================================================
-- 07.11.2026 · PLAN-MINEURS — m1 de PS-06 (C.aud-plan, verdicts 2e05df666 /
-- 0ad5b46ab) : LE DÉPLACEMENT PUR DANS UN KASTEN SUIT UNE RANGÉE EFFACÉE.
-- =============================================================================
-- CONSTAT (C) : app_state_ist_reine_verschiebung « ne lie pas le déplacement au
--  plan ». La v3 (20261107137600) a fermé le cas grave (une Ist geprüft portée
--  sur la case d'un AUTRE homme : la personne source doit être celle que le
--  plan porte à la cible). Restait : dans le même Kasten, la case geprüft de la
--  rangée p+1 posée en p quand le plan porte le MÊME homme aux deux rangées,
--  sans qu'aucune rangée ait été effacée.
-- CE FICHIER : app_state_ist_reine_verschiebung RECRÉÉE à l'identique de 137600,
--  plus UNE condition : pour un déplacement dans le même Kasten, la SOURCE ne
--  porte plus cet homme dans le plan (la piste de C : « la rangée a été perdue »).
--  Un déplacement vers un autre Kasten (duplication) garde la seule règle v3 : le
--  Kasten dupliqué peut porter le même homme à la même rangée, et une case
--  légitime serait refusée.
--  RISQUE NOMMÉ : un homme planifié deux fois de suite (deux rangées du même
--  Kasten, ex. deux fonctions) dont la première rangée est effacée : sa case
--  geprüft/Meldung n'est pas reconnue comme déplacée ; sa réindexation est
--  refusée et nommée à l'écran (toast), comme pour toute case sans identité.
-- Rien d'autre : la garde (137500), ses messages, la branche MA, les autres aides,
--  grants : inchangés. Aucune donnée, AUCUN DELETE.
-- ORDRE : après 137500 et 137600. REJOUABLE : create or replace.
-- ROLLBACK : rejouer app_state_ist_reine_verschiebung de 20261107137600.
-- Banc : src/__tests__/plan-mineurs/ps06-m1-verschiebung-plan-pglite.test.js.
-- =============================================================================

create or replace function public.app_state_ist_reine_verschiebung(p_alt jsonb, p_neu jsonb, p_k text, p_b jsonb)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((
    select true
      from jsonb_each(case when jsonb_typeof(p_alt) = 'object' then p_alt else '{}'::jsonb end) a(k, v),
           lateral (select regexp_match(p_k, '^(.*)_(\d+)_(\d+)_(\d+)$') m,
                           regexp_match(a.k, '^(.*)_(\d+)_(\d+)_(\d+)$') q) x
     where x.m is not null and x.q is not null
       and a.k <> p_k
       and jsonb_typeof(p_b) = 'object' and a.v = p_b
       and (p_neu -> a.k) is distinct from a.v
       and x.q[1] = x.m[1] and x.q[3]::int = x.m[3]::int
       and ((x.q[2]::int = x.m[2]::int and x.q[4]::int > x.m[4]::int)
            or (x.q[4]::int = x.m[4]::int and x.q[2]::int <> x.m[2]::int))
       and public.app_state_ist_gleiche_person(a.k, a.v, p_k)   -- v3 · ZF-06-g : la case garde son homme
       -- v4 · m1 PS-06 (C.aud-plan) : dans le MÊME Kasten, le déplacement suit une rangée
       -- EFFACÉE du plan — la source ne porte plus cet homme (sinon : deux cases du même
       -- homme échangées sans que le plan ait bougé). Autre Kasten (duplication) : v3 seule.
       and (x.q[2]::int <> x.m[2]::int or not public.app_state_ist_gleiche_person(a.k, a.v, a.k))
     limit 1), false)
$$;
