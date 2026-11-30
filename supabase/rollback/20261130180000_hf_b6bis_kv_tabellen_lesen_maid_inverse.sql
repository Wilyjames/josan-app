-- =============================================================================
-- JAMAIS JOUÉ D'OFFICE.
-- INVERSE de 20261130180000_hf_b6bis_kv_tabellen_lesen_maid.sql — M9, 30.11.2026 : seulement sur décision, après
-- la pose. Avec 960200 posée et read_from["kvs:wa"] = "tables", la lecture Dispo de state:wa PERD alors de nouveau
-- les clés « <tag>#<maId> » (et une écriture Dispo pleine les efface du KV).
-- Rend public.kv_tabellen_lesen(text[]) À L'IDENTIQUE de 20261030130400_ext13_ma_teil_merken.sql (l.211-320 :
-- corps recopié octet pour octet, revoke/grant compris). Aucune donnée touchée.
-- Contrôle : select md5(prosrc) from pg_proc where proname = 'kv_tabellen_lesen';
--   → 8bd866f1fb73b24db308bf3158cb6d0b.
-- =============================================================================

create or replace function public.kv_tabellen_lesen(p_keys text[])
returns table (key text, value text, version bigint, da boolean, quelle text, abweichung text)
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  k       text;
  d       text;
  q       public.kv_lese_quellen;
  f       public.kv_lese_form;
  v_rf    jsonb;
  v_ver   bigint;
  v_leer  boolean;
  v_bytes integer;
  v_wert  text;
  modus   text;
  grund   text;
  rek     text;
  art     text;
begin
  if coalesce(cardinality(p_keys), 0) > 60 then
    raise exception 'kv_tabellen_lesen : trop de clés (%)', cardinality(p_keys) using errcode = '22023';
  end if;
  -- 27.10.2026 perf : read_from une fois par appel
  v_rf := coalesce((select c.value from public.app_config c where c.key = 'read_from'), '{}'::jsonb);
  foreach k in array coalesce(p_keys, '{}'::text[]) loop
    if k is null then continue; end if;
    -- LA décision de la RLS du KV, clé par clé. Refusée : la PART du compte
    -- (app_state_eigen_lesen) dans la même requête, quelle = 'eigen'. Clé sans
    -- part : da faux. Erreur de la part : aucune ligne, le client relit.
    if not public.app_state_lesbar(k) then
      begin
        -- 28.10.2026 EXT-13 : la part par kvl_eigen_teil (gardée pour material, sinon app_state_eigen_lesen)
        select t.o_wert, t.o_version into v_wert, v_ver from public.kvl_eigen_teil(k) t;
        key := k; version := null; abweichung := null;
        if v_wert is not null then
          value := v_wert; version := v_ver; da := true; quelle := 'eigen';
        else
          value := null; da := false; quelle := 'verweigert';
        end if;
        return next;
      exception when others then
        null;   -- pas de ligne : le chemin ordinaire du client relit (et dit l'erreur)
      end;
      continue;
    end if;
    -- 27.10.2026 perf : version et taille sans détoaster la valeur (elle n'est lue que si on la rend)
    select s.version, s.value is null, octet_length(s.value) into v_ver, v_leer, v_bytes
      from public.app_state s where s.key = k;
    -- clé absente mais lisible : une ligne da = false
    if not found then
      key := k; value := null; version := null; da := false; quelle := 'kv'; abweichung := null; return next;
      continue;
    end if;
    d := public.kvl_domaene(k);
    modus := case when d is null then 'kv' else coalesce(v_rf ->> ('kvs:' || d), 'kv') end;
    grund := null;
    if modus in ('dual', 'tables') then
      select * into q from public.kv_lese_quellen where domaene = d;
      select * into f from public.kv_lese_form where schluessel = k;
      -- repli sur le KV, dans la même requête : miroir éteint, erreur de miroir
      -- depuis la quittance, valeur trop grosse, forme absente ou d'une autre version
      if not public.kv_spiegel_an(q.spiegel) then grund := 'spiegel_aus';
      elsif exists (select 1 from public.kv_spiegel_fehler e
                     where e.domaene in (q.spiegel, 'lese_' || d) and e.schluessel = k
                       and e.am > coalesce(q.quittiert_am, '-infinity'::timestamptz)) then grund := 'spiegel_fehler';
      elsif coalesce(v_bytes, 0) > public.kvl_max_bytes() then grund := 'gross';
      elsif f.schluessel is null or f.kv_version is distinct from v_ver then grund := 'form';
      end if;
    end if;
    if modus not in ('dual', 'tables') or (modus = 'tables' and grund is not null) or v_leer then
      key := k; value := (select s.value from public.app_state s where s.key = k); version := v_ver;
      da := true; quelle := 'kv'; abweichung := grund; return next;
      continue;
    end if;
    if modus = 'dual' and grund is not null then
      insert into public.kv_lese_abweichungen (domaene, schluessel, kv_version, art)
      values (d, k, v_ver, case when grund in ('form', 'gross') then 'form' else 'spiegel' end) on conflict do nothing;
      key := k; value := (select s.value from public.app_state s where s.key = k); version := v_ver;
      da := true; quelle := 'kv'; abweichung := grund; return next;
      continue;
    end if;
    -- 28.10.2026 EXT-13 : tables = le texte gardé (C2/C3), ou la recomposition en un passage
    if modus = 'tables' then
      key := k; value := public.kvl_tabellen_text(d, k, v_ver, q.spec, f.form, f.updated_at); version := v_ver;
      da := true; quelle := 'tabellen'; abweichung := null; return next;
      continue;
    end if;
    -- dual : le KV fait foi, la recomposition se mesure
    rek := public.kvl_wert_text(d, k, q.spec, f.form);
    v_wert := (select s.value from public.app_state s where s.key = k);
    begin
      art := case when rek::jsonb is distinct from v_wert::jsonb then 'spiegel' end;
    exception when others then
      art := 'unlesbar';
    end;
    if art is not null then
      insert into public.kv_lese_abweichungen (domaene, schluessel, kv_version, art)
      values (d, k, v_ver, art) on conflict do nothing;
    end if;
    key := k; value := v_wert; version := v_ver; da := true; quelle := 'kv';
    abweichung := coalesce(art, 'keine'); return next;
  end loop;
end;
$$;
revoke all on function public.kv_tabellen_lesen(text[]) from public, anon;
grant execute on function public.kv_tabellen_lesen(text[]) to authenticated;
