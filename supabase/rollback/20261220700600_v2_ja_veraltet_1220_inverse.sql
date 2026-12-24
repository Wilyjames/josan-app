-- =============================================================================
-- INVERSE de 20261220700600_v2_ja_veraltet_1220 : le retour écrit avec le texte d'origine (docs/plan-1217/compte3/besoins/fix-v2-ja-veraltet-1220_inverse.sql).
-- S'ARRÊTE si des données ont été saisies : rien n'est effacé. NE PAS JOUER EN PRODUCTION.
-- =============================================================================
do $wache$
declare v boolean := false;
begin
  if exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'zwilling_auftraege' and column_name = 'ja_ungueltig_am') then
    execute 'select exists (select 1 from public.zwilling_auftraege where ja_ungueltig_am is not null)' into v; end if;
  if v then raise exception '20261220700600 : es gibt erfasste Daten, der Rückbau hält an'; end if;
end
$wache$;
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
