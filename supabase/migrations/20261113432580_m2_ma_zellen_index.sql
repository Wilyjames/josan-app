-- =============================================================================
--  M2.t-serveur · b1-kosten-perf ⑥ (12.11.2026) — NUMÉRO 20261112431160 (inscrit par M2 dans travail/NUMEROS.md, 12.11).
--  app_state_ma_wochen_kurz (20261108251000:41-150) relisait, reparsait et redécoupait TOUTES les
--  semaines de plan à chaque lecture de la part MA (26 semaines au banc : parse ≈ 10 ms, Blocks ≈ 8 ms,
--  cellules ≈ 7 ms sur ≈ 55 ms), alors que le plan n'avait pas bougé.
--  LE GESTE : un INDEX PERSISTANT des cellules par semaine de plan (app_state_ma_zellen + son état
--  app_state_ma_zellen_stand), rempli par déclencheur à l'écriture de *plan:week:*. wochen_kurz lit les
--  cellules d'une semaine dans l'index quand sa version = celle de la ligne ; sinon, le chemin d'avant.
--  INTERRUPTEUR read_from["ma_wochen_index"] = "an", STANDARD AUS (demande de M2, 12.11) : sous AUS, le
--  déclencheur n'écrit rien et wochen_kurz suit le chemin d'avant (aucune semaine n'est « indexée »).
--  Après EIN : select public.app_state_ma_zellen_nachfuellen(); (A, service). Une semaine sans index à
--  jour (version différente, absente) prend toujours le chemin d'avant.
--  POURQUOI LA SORTIE EST IDENTIQUE : (1) mêmes semaines (même filtre hors fenêtre, sur le texte) ;
--  (2) mêmes colonnes (app_state_ma_woche_zellen du même jsonb) ; seules les cellules des Blocks qui portent
--  une cellule CANDIDATE (maId = p_id, ou clé de nom = p_name : un sur-ensemble de « eigen ») sont lues, par
--  index ; les collègues de Sakra sont dans le même Block ; (3) le préfiltre des Blocks n'écartait que
--  des Blocks sans aucune cellule à elle : la maId reconnue figure dans le texte du Block, et les mots de la
--  clé de nom (lower/btrim/espaces) aussi ; les collègues de Sakra sont dans le même Block. Les agrégats
--  (jsonb_object_agg sur clés uniques, jsonb_agg(distinct)) ne dépendent pas de l'ordre.
--  Banc d'égalité : src/__tests__/m2-b1/b1-zellen-index-gleich-pglite.test.js.
--  ROLLBACK : update public.app_config set value = value - 'ma_wochen_index' where key = 'read_from'; (effet
--  immédiat) ; au besoin ensuite, rejouer wochen_kurz de 20261108251000:41-150 et retirer les deux déclencheurs.
-- =============================================================================

create table if not exists public.app_state_ma_zellen (
  key text not null, bi int, d int, pi int, name text, maid text, funktion text, zweit text,
  nk text);   -- app_state_ma_namensschluessel(name), calculée une fois à l'écriture
create index if not exists app_state_ma_zellen_key_idx on public.app_state_ma_zellen (key, bi);
create index if not exists app_state_ma_zellen_maid_idx on public.app_state_ma_zellen (maid, key) where maid is not null;
create index if not exists app_state_ma_zellen_nk_idx on public.app_state_ma_zellen (nk, key) where nk is not null;
create table if not exists public.app_state_ma_zellen_stand (key text primary key, version bigint not null);
-- 13.11.2026 (train 38, M1.ba-22 ; NON d'A.mig …wk57 sur 431160 : les classes vont dans la MÊME migration que les tables).
-- Ex 20261112431160, jamais posée (A.mig) : git mv + ces lignes seules.
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key) values
  ('app_state_ma_zellen', 'system',
   'b1 6 : les cellules de plan d''app_state, decoupees par le declencheur trg_98_ma_zellen. Pur derive du magasin de clefs, recharge par app_state_ma_zellen_nachfuellen() ; meme classe que son parent app_state.', null),
  ('app_state_ma_zellen_stand', 'system',
   'b1 6 : la version d''app_state deja decoupee, par cle. Pur derive, recharge avec app_state_ma_zellen ; meme classe que son parent app_state.', null)
on conflict (tabelle) do nothing;
alter table public.app_state_ma_zellen enable row level security;
alter table public.app_state_ma_zellen_stand enable row level security;
revoke all on public.app_state_ma_zellen, public.app_state_ma_zellen_stand from public, anon, authenticated;

create or replace function public.app_state_ma_zellen_an()
returns boolean language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce((select c.value ->> 'ma_wochen_index' from public.app_config c where c.key = 'read_from'), '') = 'an';
$$;
revoke all on function public.app_state_ma_zellen_an() from public, anon, authenticated;

create or replace function public.app_state_ma_zellen_setzen(p_key text, p_value text, p_version bigint)
returns void language plpgsql security definer set search_path = public, pg_temp as $$
begin
  delete from public.app_state_ma_zellen where key = p_key;
  insert into public.app_state_ma_zellen (key, bi, d, pi, name, maid, funktion, zweit, nk)
    select p_key, c.bi, c.d, c.pi, c.name, c.maid, c.funktion, c.zweit, public.app_state_ma_namensschluessel(c.name)
      from public.app_state_ma_woche_zellen(public.app_state_ma_json(p_value)) c;
  insert into public.app_state_ma_zellen_stand (key, version) values (p_key, p_version)
    on conflict (key) do update set version = excluded.version;
end;
$$;
revoke all on function public.app_state_ma_zellen_setzen(text, text, bigint) from public, anon, authenticated;

create or replace function public.app_state_ma_zellen_ausloeser()
returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if tg_op = 'DELETE' then
    -- l'index suit la ligne : la ligne partie, son index n'a plus de version (le chemin d'avant s'applique)
    delete from public.app_state_ma_zellen where key = old.key;
    delete from public.app_state_ma_zellen_stand where key = old.key;
    return old;
  end if;
  -- UNE ÉCRITURE DU PLAN NE TOMBE JAMAIS À CAUSE DE L'INDEX : un échec retire l'index de la semaine
  -- (wochen_kurz reprend alors le chemin d'avant pour elle) et laisse une trace.
  if not public.app_state_ma_zellen_an() then
    -- AUS : rien n'est écrit ; un index d'avant n'aurait plus la version de la ligne (chemin d'avant)
    return new;
  end if;
  begin
    perform public.app_state_ma_zellen_setzen(new.key, new.value, new.version);
  exception when others then
    delete from public.app_state_ma_zellen where key = new.key;
    delete from public.app_state_ma_zellen_stand where key = new.key;
    raise warning 'app_state_ma_zellen : index de % non écrit (%), chemin d''avant', new.key, sqlerrm;
  end;
  return new;
end;
$$;
revoke all on function public.app_state_ma_zellen_ausloeser() from public, anon, authenticated;

drop trigger if exists trg_98_ma_zellen on public.app_state;
create trigger trg_98_ma_zellen after insert or update of value, version on public.app_state
  for each row when (position('plan:week:' in new.key) > 0) execute function public.app_state_ma_zellen_ausloeser();
drop trigger if exists trg_98_ma_zellen_weg on public.app_state;
create trigger trg_98_ma_zellen_weg after delete on public.app_state
  for each row when (position('plan:week:' in old.key) > 0) execute function public.app_state_ma_zellen_ausloeser();

-- Remplissage (à la pose, et pour A au besoin) : toutes les semaines de plan, à leur version du moment.
create or replace function public.app_state_ma_zellen_nachfuellen()
returns integer language plpgsql security definer set search_path = public, pg_temp as $$
declare n integer := 0; r record;
begin
  for r in select a.key, a.value, a.version from public.app_state a where position('plan:week:' in a.key) > 0 loop
    begin
      perform public.app_state_ma_zellen_setzen(r.key, r.value, r.version); n := n + 1;
    exception when others then
      raise warning 'app_state_ma_zellen : index de % non écrit (%), chemin d''avant', r.key, sqlerrm;
    end;
  end loop;
  return n;
end;
$$;
revoke all on function public.app_state_ma_zellen_nachfuellen() from public, anon, authenticated;

create or replace function public.app_state_ma_wochen_kurz(p_praefix text, p_tags text[], p_id text, p_name text)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_schl  text := md5(coalesce(p_praefix, '') || '|' || coalesce(p_id, '') || '|' || coalesce(p_name, ''));
  v_roh   text := coalesce(current_setting('josan.ma_wochen', true), '');
  v_cache jsonb := '{}'::jsonb;
  v_vers  jsonb;
  v_fehlt text[];
  v_neu   jsonb;
  v_id_ok   boolean := p_id is not null and p_id !~ '["\\[:cntrl:]]';
  v_name_ok boolean := p_name is not null and p_name ~ '^[ -~]+$' and p_name !~ '["\\]';
  v_alle    boolean := (p_id is not null and not v_id_ok) or (p_name is not null and not v_name_ok);
  v_worte   text[] := case when v_name_ok then array(select x from unnest(string_to_array(p_name, ' ')) x where x <> '') end;
  v_index   boolean := public.app_state_ma_zellen_an();   -- M2 b1 ⑥ : read_from["ma_wochen_index"] = "an", AUS par défaut
begin
  if coalesce(cardinality(p_tags), 0) = 0 then return '{}'::jsonb; end if;
  if v_roh <> '' and split_part(v_roh, '§', 1) = v_schl then v_cache := split_part(v_roh, '§', 2)::jsonb; end if;
  select coalesce(jsonb_object_agg(t, s.version), '{}'::jsonb) into v_vers
    from unnest(p_tags) t join public.app_state s on s.key = coalesce(p_praefix, '') || 'plan:week:' || t;
  v_fehlt := array(select t from unnest(p_tags) t where v_vers ? t and (v_cache -> t ->> 'v') is distinct from (v_vers ->> t));
  if coalesce(cardinality(v_fehlt), 0) > 0 then
    -- Seuls les Blocks qui PEUVENT porter une cellule à elle sont découpés (le préfiltre du lot C,
    -- app_state_ma_schichten_sicht 20261103172100 : l'id, ou chaque mot du nom, dans le texte des
    -- personnes du Block ; une id ou un nom hors de l'ASCII simple : tous les Blocks).
    with sel as materialized (
           -- les semaines retenues, comme avant (hors de la fenêtre : seulement si la maId figure dans le texte),
           -- et si l'index des cellules a EXACTEMENT la version de la ligne (sinon : le chemin d'avant, à l'identique)
           select x.t, x.k, x.value, x.im_fenster,
                  v_index and exists (select 1 from public.app_state_ma_zellen_stand st where st.key = x.k and st.version = x.version) as idx
             from (select t, s.key as k, s.value, s.version, public.app_state_ma_woche_im_fenster(t) as im_fenster
                     from unnest(v_fehlt) t
                     join public.app_state s on s.key = coalesce(p_praefix, '') || 'plan:week:' || t) x
            where x.im_fenster or v_alle or not v_id_ok or strpos(x.value, '"' || p_id || '"') > 0),
         roh as materialized (
           select x.t, public.app_state_ma_json(x.value) as j, x.im_fenster
             from sel x
            where not x.idx
           ),
         -- TOUR 3 (mineur b) : la maId de la cellule vaut pour TOUTES les semaines ; la fenêtre
         -- (app_state_ma_woche_im_fenster) ne borne que le repli par le nom.
         w as materialized (
           select f.t, f.im_fenster,
                  case when v_alle or jsonb_typeof(f.j -> 'blocks') is distinct from 'array' then f.j
                       else jsonb_build_object('blocks', (
                         -- PERF-B1 (08.11.2026) : le texte des personnes d'un Block est formé UNE fois (pt), sa version en
                         -- minuscules une fois au plus (lpt) — « offset 0 » : le planificateur ne recopie pas l'expression
                         -- à chaque usage. Le prédicat est celui d'avant, à l'identique.
                         select coalesce(jsonb_agg(case
                                  when b.ist_array
                                       and ((v_id_ok and b.id_da)
                                            or (f.im_fenster and v_name_ok and cardinality(v_worte) > 0
                                                and not exists (select 1 from unnest(v_worte) x(wort)
                                                                 where strpos(b.lpt, x.wort) = 0)))
                                  then jsonb_build_object('p', b.blk -> 'p') else '{}'::jsonb end order by b.nr), '[]'::jsonb)
                           from (select b1.blk, b1.nr, b1.ist_array, b1.id_da,
                                        case when b1.ist_array and not (v_id_ok and b1.id_da) and f.im_fenster and v_name_ok
                                             then lower(b1.pt) end as lpt
                                   from (select b0.blk, b0.nr, b0.ist_array, b0.pt,
                                                coalesce(v_id_ok and b0.ist_array and strpos(b0.pt, p_id) > 0, false) as id_da
                                           from (select b.blk, b.nr, jsonb_typeof(b.blk -> 'p') = 'array' as ist_array,
                                                        case when jsonb_typeof(b.blk -> 'p') = 'array' then (b.blk -> 'p')::text end as pt
                                                   from jsonb_array_elements(f.j -> 'blocks') with ordinality b(blk, nr)
                                                 offset 0) b0
                                         offset 0) b1
                                 offset 0) b)) end as j
             from roh f),
         -- M2 b1 ⑥ : le préfiltre des Blocks est un SUR-ENSEMBLE (la maId est dans le texte de son Block ; les mots de
         -- la clé de nom aussi) : toutes les cellules d'une semaine indexée donnent les mêmes e / s / t.
         c as materialized (select w.t as tag, w.im_fenster, c.* from w cross join lateral public.app_state_ma_woche_zellen(w.j) c
                            union all
                            select x.t, x.im_fenster, z.bi, z.d, z.pi, z.name, z.maid, z.funktion, z.zweit
                              from sel x
                              join (select distinct y.key, y.bi from public.app_state_ma_zellen y
                                     where (p_id is not null and y.maid = p_id) or (p_name is not null and y.nk = p_name)) blk
                                on blk.key = x.k
                              join public.app_state_ma_zellen z on z.key = blk.key and z.bi = blk.bi
                             where x.idx),
         z as materialized (
           select c.tag, c.bi, c.d, c.pi, c.name, c.funktion, c.zweit,
                  case when nullif(btrim(coalesce(c.maid, '')), '') is not null
                       then p_id is not null and btrim(c.maid) = p_id
                       else (p_id is not null and c.maid = p_id)
                            or (c.im_fenster and p_name is not null and public.app_state_ma_namensschluessel(c.name) = p_name) end as eigen
             from c),
         sk as materialized (select distinct z.tag, z.bi, z.d from z
                              where z.eigen and (public.app_state_ma_ist_sakra(z.funktion) or public.app_state_ma_ist_sakra(z.zweit))),
         e as (select z.tag, jsonb_object_agg(z.bi || '_' || z.d || '_' || z.pi, true) j from z where z.eigen group by z.tag),
         s as (select sk.tag, jsonb_object_agg(sk.bi || '_' || sk.d, true) j from sk group by sk.tag),
         -- PERF-B1 (08.11.2026) : les collègues de SES Schichten de Sakra d'abord (matérialisé), la clé de nom
         -- ensuite — sans quoi le planificateur pousse « nk is not null » sous la jointure et calcule
         -- app_state_ma_namensschluessel pour CHAQUE cellule des Blocks lus (1 045 au lieu de 104 au banc).
         tz as materialized (
           select z.tag, z.name, z.bi, z.d
             from z join sk on sk.tag = z.tag and sk.bi = z.bi and sk.d = z.d
            where not z.eigen),
         tm as (select x.tag, jsonb_object_agg(x.nk, x.pfs) j from (
                  select tz.tag, public.app_state_ma_namensschluessel(tz.name) nk, jsonb_agg(distinct 'b' || tz.bi || ':t' || tz.d || ':p') pfs
                    from tz group by 1, 2) x
                 where x.nk is not null group by x.tag)
    select jsonb_object_agg(f.t, jsonb_build_object('v', v_vers -> f.t, 'e', coalesce(e.j, '{}'::jsonb), 's', coalesce(s.j, '{}'::jsonb),
                                                    't', coalesce(tm.j, '{}'::jsonb)))
      into v_neu
      from unnest(v_fehlt) f(t) left join e on e.tag = f.t left join s on s.tag = f.t left join tm on tm.tag = f.t;
    v_cache := v_cache || coalesce(v_neu, '{}'::jsonb);
    perform set_config('josan.ma_wochen', v_schl || '§' || v_cache::text, true);
  end if;
  return coalesce((select jsonb_object_agg(t, v_cache -> t) from unnest(p_tags) t where v_cache ? t), '{}'::jsonb);
end;
$$;
revoke all on function public.app_state_ma_wochen_kurz(text, text[], text, text) from public, anon, authenticated;

-- Pas de remplissage à la pose (interrupteur AUS) : A lance app_state_ma_zellen_nachfuellen() après EIN.
