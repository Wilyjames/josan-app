-- =============================================================================
-- 20260724240000_p9o_pruefung_rollback.sql — VÉRIFICATION du rollback
-- =============================================================================
-- Le rollback P9n utilise un jsonb_object_agg sur les clés existantes : si la
-- construction échouait silencieusement (clé absente, valeur nulle, agrégat
-- vide), un domaine pourrait RESTER en `tables` — et l'écran concerné
-- resterait cassé pour toute l'équipe sans que rien ne le signale.
-- Cette migration ÉCHOUE si un seul domaine n'est pas revenu sur 'kv'.
-- Aucune écriture : purement un garde-fou.
-- =============================================================================

do $$
declare
  v_wert jsonb;
  v_key  text;
  v_rest text := '';
begin
  select value into v_wert from public.app_config where key = 'read_from';

  if v_wert is null then
    raise notice 'read_from absent — tous les domaines lisent le KV par défaut : OK';
    return;
  end if;

  for v_key in select jsonb_object_keys(v_wert) loop
    if v_wert ->> v_key is distinct from 'kv' then
      v_rest := v_rest || v_key || '=' || coalesce(v_wert ->> v_key, 'null') || ' ';
    end if;
  end loop;

  if v_rest <> '' then
    raise exception 'ROLLBACK UNVOLLSTÄNDIG — noch nicht auf kv: %', v_rest;
  end if;

  raise notice 'Rollback geprüft: alle Domänen lesen wieder das KV → OK (%)', v_wert;
end $$;
