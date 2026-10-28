-- =============================================================================
-- EXT-33 · E01 (Audit 26.10, Entscheid Koordinator 28.10 #20 Punkt 6) —
-- le backfill écrit UNE SEMAINE du plan EN UNE TRANSACTION
-- =============================================================================
-- 20261026200200 a rendu atomique le remplacement des Zuweisungen d'UNE
-- Schicht. Restait, dans supabase/functions/backfill/index.ts, une semaine
-- faite de trois sortes de requêtes REST, chacune sa transaction :
--   upsert de chaque Schicht → backfill_zuweisungen_ersetzen → suppression
--   des Schichten disparues du KV.
-- Une coupure entre elles (timeout de l'Edge Function, réseau, refus) laissait
-- un état partiel : une Schicht aux nouveaux horaires avec ses anciennes
-- Zuweisungen, la moitié des jours réécrits, des Schichten disparues encore là.
--
-- backfill_woche_ersetzen fait la semaine entière : chaque Schicht (upsert par
-- source_key), ses Zuweisungen (par backfill_zuweisungen_ersetzen, version
-- attendue = celle qu'on vient d'écrire), puis la sortie des Schichten de la
-- semaine absentes de la liste — tout ou rien, avec bilan. Seules les clés
-- `plan:<tag>:…` de LA semaine demandée sont acceptées.
-- La sortie des Schichten disparues garde sa règle d'avant (« une FK
-- résiduelle ne bloque pas la suite ») : un refus de FK y est compté au bilan
-- (bereinigung_fk = true), sans annuler la semaine.
--
-- Additive : une fonction neuve. Réservée à service_role (l'Edge Function) :
-- ni anon, ni authenticated. Aucun droit existant n'est touché.
--
-- ROLLBACK :
--   drop function if exists public.backfill_woche_ersetzen(text, jsonb);
--   (et redéployer l'ancienne version de supabase/functions/backfill)
-- =============================================================================
create or replace function public.backfill_woche_ersetzen(
  p_tag text,
  p_schichten jsonb
) returns jsonb
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  v_praefix text;
  v_s jsonb;
  v_key text;
  v_keys text[] := '{}';
  v_id uuid;
  v_version integer;
  v_z jsonb;
  v_schichten integer := 0;
  v_zuweisungen integer := 0;
  v_entfernt integer := 0;
  v_fk boolean := false;
begin
  if coalesce(btrim(p_tag), '') = '' then
    raise exception 'backfill_woche_ersetzen: p_tag vide' using errcode = '22023';
  end if;
  if p_schichten is null or jsonb_typeof(p_schichten) <> 'array' then
    raise exception 'backfill_woche_ersetzen: p_schichten doit être un tableau' using errcode = '22023';
  end if;
  v_praefix := 'plan:' || p_tag || ':';

  for v_s in select * from jsonb_array_elements(p_schichten) loop
    v_key := v_s->>'source_key';
    if v_key is null or left(v_key, length(v_praefix)) <> v_praefix then
      raise exception 'backfill_woche_ersetzen: clé % hors de la semaine %', coalesce(v_key, '∅'), p_tag using errcode = '22023';
    end if;
    v_z := coalesce(v_s->'zuweisungen', '[]'::jsonb);

    insert into public.schichten (source_key, baustelle_id, datum, von, bis, typ, status, kritisch, notiz)
    values (v_key, (v_s->>'baustelle_id')::uuid, (v_s->>'datum')::date,
            (v_s->>'von')::time, (v_s->>'bis')::time, v_s->>'typ',
            (v_s->>'status')::public.schicht_status,
            coalesce((v_s->>'kritisch')::boolean, false), v_s->>'notiz')
    on conflict (source_key) do update set
      baustelle_id = excluded.baustelle_id, datum = excluded.datum, von = excluded.von, bis = excluded.bis,
      typ = excluded.typ, status = excluded.status, kritisch = excluded.kritisch, notiz = excluded.notiz
    returning id, version into v_id, v_version;

    perform public.backfill_zuweisungen_ersetzen(v_id, v_z, v_version);
    v_keys := v_keys || v_key;
    v_schichten := v_schichten + 1;
    v_zuweisungen := v_zuweisungen + jsonb_array_length(v_z);
  end loop;

  begin
    delete from public.schichten s
     where left(s.source_key, length(v_praefix)) = v_praefix
       and s.source_key <> all (v_keys);
    get diagnostics v_entfernt = row_count;
  exception when foreign_key_violation then
    v_fk := true;
  end;

  return jsonb_build_object('tag', p_tag, 'schichten', v_schichten, 'zuweisungen', v_zuweisungen,
                            'entfernt', v_entfernt, 'bereinigung_fk', v_fk);
end;
$$;

revoke all on function public.backfill_woche_ersetzen(text, jsonb) from public, anon, authenticated;
grant execute on function public.backfill_woche_ersetzen(text, jsonb) to service_role;

comment on function public.backfill_woche_ersetzen(text, jsonb) is
  'EXT-33 E01 : une semaine du plan écrite par le backfill en une transaction (service_role).';
