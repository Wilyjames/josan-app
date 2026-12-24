-- 20261224016000, retour : glocke_zurueckziehen comme avant ; les portes partent. Les cloches envoyées restent (l'app les retire par leur identifiant) ; la table part seulement si elle est vide.
do $z1$
declare
  v_def text := replace(pg_get_functiondef('public.glocke_zurueckziehen(text[])'::regprocedure), E'\r', '');
  v_weg constant text := $b$  perform public.zwilling_erinnert_erledigt_1224(p_ids);   -- 20261224016000 : la chose réglée sort aussi du rappel groupé
$b$;
begin
  if position(v_weg in v_def) > 0 then execute replace(v_def, v_weg, ''); end if;
end
$z1$;
drop function if exists public.zwilling_erinnern_1224(uuid, text, jsonb, jsonb);
drop function if exists public.zwilling_erinnert_lesen_1224(text, text[]);
drop function if exists public.zwilling_erinnern_zurueck_1224(uuid);
drop function if exists public.zwilling_erinnert_erledigt_1224(text[]);
drop function if exists public.zwilling_erinnern_antwort_1224(uuid, jsonb);
drop function if exists public.zwilling_erinnern_text_1224(jsonb, text[], integer);
drop function if exists public.zwilling_erinnern_konto_1224();
do $t$
begin
  if to_regclass('public.zwilling_erinnert_1224') is not null and not exists (select 1 from public.zwilling_erinnert_1224) then
    drop table public.zwilling_erinnert_1224;
    if to_regclass('public.tabellen_klassen') is not null then delete from public.tabellen_klassen where tabelle = 'zwilling_erinnert_1224'; end if;
  end if;
end
$t$;
