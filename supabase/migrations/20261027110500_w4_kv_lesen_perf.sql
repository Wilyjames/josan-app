-- =============================================================================
-- W4 « Lese-Umstellung » (27.10.2026) — LE COÛT DE LA FORME ET DE LA PORTE
-- =============================================================================
-- BEFUND (Staging, Rundgang H, Client 126eea3f2) : 6× 57014 (statement timeout
-- 8 s) sur rpc/kv_tabellen_lesen et sur le select app_state ; pg_stat_statements :
-- kv_tabellen_lesen 11 182 appels (une clé chacun), moyenne 603 ms, σ 1 035,
-- max 7,96 s ; UPDATE app_state moyenne 285 ms, max 7,7 s.
--
-- MESURÉ (Staging, lecture seule, rôles réels par claims) :
--   · la porte seule : 187 clés des 35 domaines, une à une — einsatzleiter
--     somme 988 ms, moyenne 5 ms, max 18 ms ; Mitarbeiter somme 713 ms ;
--   · LE COÛT : trg_96_kv_lese_form recalculait la forme ENTIÈRE à CHAQUE
--     écriture d'une clé dont le MIROIR est allumé — même quand le domaine se
--     lit encore au KV. state:dokumente (8,7 Mo, 982 documents) :
--     kvl_entitaeten 1,8 s + kvl_form 6,4 s ≈ 8,2 s par écriture, au-delà du
--     statement timeout, ligne verrouillée et CPU pris pendant ce temps : les
--     autres requêtes attendent (la moyenne de la porte est de l'attente).
--
-- CE QUI CHANGE (aucun droit, aucune valeur rendue ne change) :
--   ① le déclencheur ne tient la forme que si le domaine se LIT par les tables
--     (read_from["kvs:<d>"] = dual | tables) et que la valeur fait au plus
--     1 Mo ; sinon il ne fait rien (la forme restée d'une autre version ne sert
--     pas : la porte retombe sur le KV, motif « form »). La bascule en dual
--     (scripts/w4/lese-schalter.mjs) pose les formes dans la même requête ;
--   ② la porte lit read_from UNE fois par appel (et non par clé), ne
--     détoaste plus la valeur quand le chemin tables n'en a pas besoin, et
--     retombe sur le KV au-delà de 1 Mo (motif « gross » ; en dual : art
--     « form ») — une valeur de cette taille se recomposerait en secondes.
--
-- ROLLBACK : rejouer les corps de kv_lese_form_trg et kv_tabellen_lesen de
--   20261027060000 (create or replace) ; rien d'autre n'est posé ici.
-- =============================================================================

-- La taille au-delà de laquelle la forme ne se tient plus (octets de la valeur texte).
create or replace function public.kvl_max_bytes()
returns integer
language sql
immutable
set search_path = public, pg_temp
as $$ select 1048576 $$;
revoke all on function public.kvl_max_bytes() from public, anon, authenticated;

-- ① ---------------------------------------------------------------------------
create or replace function public.kv_lese_form_trg()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_dom  text;
  q      public.kv_lese_quellen;
  modus  text;
begin
  if tg_op = 'DELETE' then
    delete from public.kv_lese_form where schluessel = old.key;
    return null;
  end if;
  if tg_op = 'UPDATE' and new.value is not distinct from old.value and new.version is not distinct from old.version then
    return null;
  end if;
  v_dom := public.kvl_domaene(new.key);
  if v_dom is null then return null; end if;
  select * into q from public.kv_lese_quellen where domaene = v_dom;
  if not public.kv_spiegel_an(q.spiegel) then return null; end if;
  -- 27.10.2026 perf : la forme ne sert qu'à la lecture tables — un domaine encore lu au KV ne la paie pas,
  -- une valeur trop grosse non plus (la porte retombe sur le KV)
  if new.value is null then
    delete from public.kv_lese_form where schluessel = new.key;
    return null;
  end if;
  -- une forme laissée d'une autre version ne sert jamais : la porte compare sa version à celle du KV
  modus := (select c.value ->> ('kvs:' || v_dom) from public.app_config c where c.key = 'read_from');
  if (modus is distinct from 'dual' and modus is distinct from 'tables')
     or octet_length(new.value) > public.kvl_max_bytes() then
    return null;
  end if;
  begin
    insert into public.kv_lese_form as f (schluessel, domaene, kv_version, form, updated_at)
    values (new.key, v_dom, new.version,
            public.kvl_form(q.spec, new.value::jsonb, public.kvl_entitaeten(v_dom, new.value)), now())
    on conflict (schluessel) do update
      set domaene = excluded.domaene, kv_version = excluded.kv_version, form = excluded.form, updated_at = now();
  exception when others then
    insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, sqlstate, meldung)
    values ('lese_' || v_dom, new.key, new.version, sqlstate, left(sqlerrm, 500));
  end;
  return null;
end;
$$;
revoke all on function public.kv_lese_form_trg() from public, anon, authenticated;

-- ② ---------------------------------------------------------------------------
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
  rek     jsonb;
  art     text;
begin
  if coalesce(cardinality(p_keys), 0) > 60 then
    raise exception 'kv_tabellen_lesen : trop de clés (%)', cardinality(p_keys) using errcode = '22023';
  end if;
  -- 27.10.2026 perf : read_from une fois par appel
  v_rf := coalesce((select c.value from public.app_config c where c.key = 'read_from'), '{}'::jsonb);
  foreach k in array coalesce(p_keys, '{}'::text[]) loop
    -- LA décision de la RLS du KV, clé par clé : un refus rend ZÉRO ligne, comme app_state.
    if k is null or not public.app_state_lesbar(k) then continue; end if;
    -- 27.10.2026 perf : version et taille sans détoaster la valeur (elle n'est lue que si on la rend)
    select s.version, s.value is null, octet_length(s.value) into v_ver, v_leer, v_bytes
      from public.app_state s where s.key = k;
    -- clé absente mais lisible : une ligne da = false. Une clé REFUSÉE ne rend rien,
    -- et le client prend son chemin ordinaire (app_state, puis app_state_eigen_lesen).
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
    rek := public.kvl_zusammensetzen(q.spec, public.kvl_zeilen(d, k), true, f.form);
    if modus = 'tables' then
      key := k; value := rek::text; version := v_ver; da := true; quelle := 'tabellen'; abweichung := null; return next;
      continue;
    end if;
    -- dual : le KV fait foi, la recomposition se mesure
    v_wert := (select s.value from public.app_state s where s.key = k);
    begin
      art := case when rek is distinct from v_wert::jsonb then 'spiegel' end;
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
