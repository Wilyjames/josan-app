-- =============================================================================
-- 20261213630300 · MESURE 299 / 300 — Fuhrpark « Jeder Schaden und jeder Arbeitsunfall bearbeitet » (clé
-- zwilling:messung_alles_1213). Le statut de traitement EXISTE déjà, il n'était pas lu :
--  · Schaden / Panne : state:fuhrpark.ereignisse, la déclaration porte panneStatus (gemeldet → … → erledigt) ; un cas =
--    panneStatus posé et ≠ « erledigt » (une entrée saisie par le Fuhrpark lui-même, sans panneStatus, est traitée) ;
--  · Arbeitsunfall : public.arbeitsunfaelle.bearbeitet_am (20261130160200, geste « bearbeitet » du Verbandbuch) ; un cas =
--    non archivé et sans bearbeitet_am. Rien du registre n'est lu (ni Hergang, ni Körperteil, ni AU) : la ligne compte.
-- ADDITIF : une fonction neuve. Inverse : supabase/rollback/20261213630300_zwilling_messung_schaden_inverse.sql.
-- =============================================================================
create or replace function public.zwilling_messung_q_schaden(p_profil text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_fp jsonb; e jsonb;
  v_basis int := 0;
  v_f jsonb := '[]'::jsonb;
  r record;
begin
  if p_profil is distinct from 'fuhrpark' or not public.zwilling_messung_darf(p_profil) then
    raise exception 'Nur für den Fuhrpark' using errcode = '42501';
  end if;
  v_fp := public.zwilling_messung_kv('state:fuhrpark');
  if v_fp is null or jsonb_typeof(v_fp) <> 'object' then return null; end if;
  if jsonb_typeof(v_fp -> 'ereignisse') = 'array' then
    for e in select x from jsonb_array_elements(v_fp -> 'ereignisse') x where jsonb_typeof(x) = 'object' loop
      if jsonb_typeof(e -> 'panneStatus') <> 'string' or coalesce(e ->> 'panneStatus', '') = '' then continue; end if;
      if public.zwilling_messung_weg(e -> 'deletedAt') or public.zwilling_messung_weg(e -> 'geloescht') then continue; end if;
      v_basis := v_basis + 1;
      if e ->> 'panneStatus' = 'erledigt' then continue; end if;
      v_f := v_f || jsonb_build_array(jsonb_build_object('id', 'schaden:' || md5(coalesce(e ->> 'id', e::text)),
        'text', 'Schaden gemeldet, noch nicht erledigt', 'seit', coalesce(e ->> 'createdAt', e ->> 'datum')));
    end loop;
  end if;
  for r in select a.id, a.gemeldet_am, a.bearbeitet_am from public.arbeitsunfaelle a where a.archiviert_am is null loop
    v_basis := v_basis + 1;
    if r.bearbeitet_am is not null then continue; end if;
    v_f := v_f || jsonb_build_array(jsonb_build_object('id', 'unfall:' || md5(r.id::text),
      'text', 'Arbeitsunfall noch nicht als bearbeitet markiert', 'seit', r.gemeldet_am));
  end loop;
  return jsonb_build_object('basis', v_basis, 'faelle', v_f);
end;
$$;
revoke all on function public.zwilling_messung_q_schaden(text) from public, anon, authenticated;
grant execute on function public.zwilling_messung_q_schaden(text) to service_role;
