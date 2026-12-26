-- =============================================================================
-- INVERSE de 20261224001700_ja_recht_zuerst_1224 : le texte de 20261220700600, exact.
-- =============================================================================
do $do$
declare v_md text;
begin
  if to_regprocedure('public.zwilling_auftrag_ja(uuid)') is null then raise notice '1224001700 : zwilling_auftrag_ja fehlt, nichts zu tun'; return; end if;
  v_md := md5(replace(pg_get_functiondef('public.zwilling_auftrag_ja(uuid)'::regprocedure), E'\r', ''));
  if v_md = '3808ff47dd60eac9e4b0140862971af0' then return; end if;
  if v_md = '81d2b0388eddf163d1f5e424af67fcfe' then raise notice '1224001700 : zwilling_auftrag_ja ohne die Prüfung des Ja (neue Basis), nichts zu tun'; return; end if;
  if v_md <> 'f347b568782debe08fbfa37f3052fc8a' then raise warning '1224001700 : zwilling_auftrag_ja ist nicht die erwartete (%), sie bleibt, wie sie ist', v_md; return; end if;
  execute $neu$CREATE OR REPLACE FUNCTION public.zwilling_auftrag_ja(p_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if public.v2_ja_veraltet_an() and exists (select 1 from public.zwilling_auftraege a where a.id = p_id and a.ja_ungueltig_am is not null) then
    raise exception 'Entwurf geändert: dieses Ja gilt nicht mehr' using errcode = 'PT409';
  end if;
  return public.vernetzung_auftrag_schritt(p_id, array['wartet_ja'], 'faellig', null, null);
end;
$function$
$neu$;
end
$do$;
