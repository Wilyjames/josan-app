-- ============================================================
--  INVERSE de docs/plan-1217/compte3/besoins/fix-v2-ja-veraltet-1220.sql (n°105, lot 15, compte 3, 20.12.2026).
--  zwilling_auftrag_ja reprend le corps de 20261217120400 au caractère près ; les deux RPC et l'aide sont retirées ; la colonne
--  ja_ungueltig_am est retirée (elle ne porte que ce que ce fichier a permis d'écrire).
-- ============================================================

drop function if exists public.zwilling_auftrag_ja_version(uuid, jsonb);
drop function if exists public.zwilling_auftrag_ja_entwerten(uuid, jsonb);
drop function if exists public.v2_ja_veraltet_an();
drop function if exists public.zwilling_auftrag_ja(uuid);
create or replace function public.zwilling_auftrag_ja(p_id uuid)
returns jsonb language sql volatile security definer set search_path = '' as $$
  select public.vernetzung_auftrag_schritt(p_id, array['wartet_ja'], 'faellig', null, null);
$$;
revoke all on function public.zwilling_auftrag_ja(uuid) from public, anon;
grant execute on function public.zwilling_auftrag_ja(uuid) to authenticated, service_role;
alter table public.zwilling_auftraege drop column if exists ja_ungueltig_am;
