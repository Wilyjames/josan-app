-- =============================================================================
-- INVERSE de 20261222150000_rechte_je_baustelle_1222 (C2-KONZEPT-RECHTE P1, 22.12.2026). Idempotente.
-- v2_sichtbare_baustellen_1220 reprend le corps de 20261220710000 ; les fonctions neuves partent. La TABLE et ses lignes restent :
-- elles existaient avant ce fichier (prod, 20.12) et une restriction posée par un humain ne s'efface pas toute seule.
-- Plus simple : remettre read_from["concept:v2_baustelle_rechte_1222"] à « aus » (effet immédiat).
-- =============================================================================
create or replace function public.v2_sichtbare_baustellen_1220()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select case
    when auth.uid() is not null and exists (select 1 from public.v2_baustelle_sicht_1220 s where s.user_id = auth.uid())
      then jsonb_build_object('eingeschraenkt', true, 'baustellen',
        coalesce((select jsonb_agg(s.baustelle order by s.baustelle) from public.v2_baustelle_sicht_1220 s
                  where s.user_id = auth.uid() and s.baustelle <> ''), '[]'::jsonb))
    else jsonb_build_object('eingeschraenkt', false)
  end
$$;
drop function if exists public.v2_baustelle_rechte_setzen_1222(uuid, text[]);
drop function if exists public.v2_baustelle_rechte_lesen_1222();
drop function if exists public.v2_baustelle_immer_offen_1222(uuid);
drop function if exists public.v2_baustelle_rechte_an_1222();
