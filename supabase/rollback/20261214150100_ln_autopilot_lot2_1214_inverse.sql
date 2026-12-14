-- =============================================================================
-- INVERSE de 20261214150100_ln_autopilot_lot2_1214.sql — Z1 / AUTO-LN, 14.12.2026. JAMAIS JOUÉ D'OFFICE.
-- Ferme la porte neuve et rend à ln_autopilot_art sa forme du lot 1 (l'art nachtrag_aus_mehrleistung n'est plus
-- accepté à la porte). N'EFFACE RIEN : la contrainte élargie reste (des lignes de cette art peuvent exister), les lignes,
-- les traces du Verlauf et les Nachträge posés restent tels quels. Refusé tant que la clé du domaine est AN.
-- =============================================================================
do $inv_garde$
begin
  if coalesce((select c.value ->> 'autopilot:ln_1214' from public.app_config c where c.key = 'read_from'), '') = 'an' then
    raise exception 'Inverse 20261214150100 refusé : autopilot:ln_1214 est an — éteindre la clé d''abord' using errcode = '55000';
  end if;
end
$inv_garde$;
revoke all on function public.ln_autopilot_entfallen_schluessel(text, text, text) from public, anon, authenticated, service_role;
create or replace function public.ln_autopilot_art(p_art text)
returns jsonb language sql immutable set search_path = '' as $$
  select case p_art
    when 'anfrage_erstanforderung' then '{"katalog_id": "ba5bb34441", "sofort": true}'::jsonb
    when 'anfrage_erinnerung'      then '{"katalog_id": "790a060994", "sofort": false}'::jsonb
    when 'versand_nachholen'       then '{"katalog_id": "7fa320b8b6", "sofort": false}'::jsonb
  end;
$$;
revoke all on function public.ln_autopilot_art(text) from public, anon, authenticated, service_role;
