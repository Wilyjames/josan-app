-- =============================================================================
-- REV-LN 1111 · P002-4 — DÉCISION n° 5 DU COORDINATEUR (ordre de Wilfrid,
-- 11.11.2026, DECISIONS-1111) : le statut LN « digital » du Mitarbeiter est
-- ADMIS. Suit 20261111322000 (même lot, ni l'une ni l'autre posée).
-- =============================================================================
-- WAS GESETZT WIRD : ln_ma_digital_an() — la DERNIÈRE définition
-- (20261111322000) ; signature, SECURITY DEFINER, search_path, grants
-- inchangés. Seule la valeur par défaut change : sans entrée, « digital » est
-- ADMIS ; read_from["ln_ma_digital"] = "aus" reste un frein d'urgence.
-- La garde app_state_ln_ma_inhalt_garde n'est pas redéfinie (elle lit cette
-- fonction) : toutes ses autres règles restent.
-- Rejouable (create or replace). Aucune donnée touchée.
-- RETOUR : update public.app_config set value = value || '{"ln_ma_digital": "aus"}'::jsonb where key = 'read_from';
-- Banc : src/__tests__/rev-ln-1111/ln-digital-ma-pglite.test.js
-- =============================================================================

create or replace function public.ln_ma_digital_an()
returns boolean
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select coalesce((select (c.value ->> 'ln_ma_digital') is distinct from 'aus'
                     from public.app_config c
                    where c.key = 'read_from' and jsonb_typeof(c.value) = 'object'
                    limit 1), true);
$$;
comment on function public.ln_ma_digital_an() is
  'REV-LN 1111 · P002-4 (décision n° 5) : « digital erfasst » du Mitarbeiter ADMIS ; app_config.read_from["ln_ma_digital"] = "aus" le coupe.';
revoke all on function public.ln_ma_digital_an() from public, anon;
grant execute on function public.ln_ma_digital_an() to authenticated, service_role;
