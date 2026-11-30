-- =============================================================================
-- JAMAIS JOUÉ D'OFFICE.
-- INVERSE de 20261129960200_hf_b6bis_kvs_wa_ohne_maid.sql — M9, 30.11.2026 : seulement sur décision, après la
-- pose, si le miroir kvs_wa devait de nouveau traiter les clés « <tag>#<maId> » (elles redeviendraient une
-- erreur kv_spiegel_fehler à chaque envoi).
-- Rend public.kvs_wa(text, text, bigint, text) À L'IDENTIQUE de 20261027010700 (corps recopié octet pour octet,
-- revoke compris). Aucune donnée touchée.
-- =============================================================================

create or replace function public.kvs_wa(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  c_spec   constant jsonb := '[{"teil": "", "pfad": [], "form": "objekt"}]';
  r        record;
  v_schr   int := 0;
  v_weg    int := 0;
  v_fehler int := 0;
begin
  for r in
    with a as materialized (select * from public.kv4_teile(p_alt, c_spec)),
         n as materialized (select * from public.kv4_teile(p_neu, c_spec))
    select n.eintrag_id, n.daten, false as weg
      from n left join a on a.eintrag_id = n.eintrag_id
     where a.daten is distinct from n.daten
    union all
    select a.eintrag_id, null::jsonb, true
      from a where not exists (select 1 from n where n.eintrag_id = a.eintrag_id)
  loop
    if r.weg then
      delete from public.wochenplan_versand
       where woche_tag || '_' || name_schluessel = r.eintrag_id and daten is not null and coalesce(kv_version, 0) <= coalesce(p_version, 0);
      v_weg := v_weg + 1;
      continue;
    end if;
    begin
      if position('_' in r.eintrag_id) = 0 then
        raise exception 'kvs_wa : clé sans « _ », ni semaine ni nom' using errcode = '22023';
      end if;
      insert into public.wochenplan_versand as t (woche_tag, name_schluessel, gesendet_am, daten, kv_version)
      values (split_part(r.eintrag_id, '_', 1), substr(r.eintrag_id, position('_' in r.eintrag_id) + 1),
              coalesce(public.kv_ts(r.daten #>> '{}'), now()), r.daten, p_version)
      on conflict (woche_tag, name_schluessel) do update set
        gesendet_am = excluded.gesendet_am, daten = excluded.daten, kv_version = excluded.kv_version
      where coalesce(t.kv_version, 0) <= coalesce(excluded.kv_version, 0)
        and t.daten is distinct from excluded.daten;
      v_schr := v_schr + 1;
    exception when others then
      v_fehler := v_fehler + 1;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values ('wa', p_key, p_version, left(md5(r.eintrag_id), 12), sqlstate, left(sqlerrm, 500));
    end;
  end loop;
  if p_neu is null or p_alt is null then
    delete from public.wochenplan_versand t
     where t.daten is not null and coalesce(t.kv_version, 0) <= coalesce(p_version, 0)
       and not exists (select 1 from public.kv4_teile(p_neu, c_spec) n
                        where n.eintrag_id = t.woche_tag || '_' || t.name_schluessel);
    get diagnostics v_weg = row_count;
  end if;
  return jsonb_build_object('geschrieben', v_schr, 'entfernt', v_weg, 'fehler', v_fehler);
end;
$$;
revoke all on function public.kvs_wa(text, text, bigint, text) from public, anon, authenticated;
