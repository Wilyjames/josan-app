-- =============================================================================
--  20261030130400 · EXT-13 — LA PART DU MITARBEITER, GARDÉE PAR LA PORTE
--  (state:material, depuis r35 A4/A8 une part du MA).
--
--  POURQUOI. Depuis 20261029180600 (A4/A8, « le MA ne lit que ses lignes »), le
--  MA lit state:material par sa part : app_state_eigen_lesen détoaste et parse
--  la valeur entière (307 Ko au monde Prod), la projette
--  (app_state_ma_material_sicht) et la réécrit, À CHAQUE lecture et pour
--  chaque MA. Coordination (PR #16, 28.10.2026) : étendre le texte gardé de
--  20261030130100 au chemin de la part de material, Ø < 20 ms, max < 100 ms,
--  octet pour octet la projection de D, sans changer la projection.
--
--  CE QUI CHANGE.
--   · kv_lese_teil : par clé ET par compte, le texte de la part
--     (app_state_eigen_lesen(k) ->> 'value') avec sa version et le « stand »
--     exact de tout ce dont il dépend : md5 de [la spec résolue pour la
--     session, la ligne app_state (xmin:ctid — toute écriture la change, même
--     sans version), l'id et le nom de la fiche du MA (app_state_ma_akte), les
--     rôles du compte (aktuelle_rollen) et l'état des droits (kvl_rechte_stand :
--     role_permissions, app_state_bereich_standard)] — kvl_teil_eingang.
--   · kvl_eigen_teil(k) : la part de la porte. Gardée seulement pour une clé
--     C2/C3 (kvl_gemerkt_domaenen) dont la spec résolue est un « projektor »
--     PUR (kvl_teil_projektoren : sa sortie ne dépend que de la valeur et de la
--     fiche — material) sans aucune autre règle (ni ohne, ni teile, ni
--     lesen_mit, ni quelle_pflicht). Pour une telle spec, app_state_eigen_lesen
--     ne lit rien d'autre : le texte gardé est le sien, pour les mêmes entrées.
--     Toute autre part (fuelreq, fuhrpark, notation, les clés hors C2/C3) :
--     app_state_eigen_lesen telle quelle, à chaque lecture.
--     État et valeur se lisent chacun dans UNE instruction (les fonctions
--     STABLE voient l'instantané de l'instruction qui les appelle) : le stand
--     gardé est celui des entrées qui ont donné le texte.
--   · kv_tabellen_lesen : 20261030130100, la part par kvl_eigen_teil (même
--     quelle « eigen » / « verweigert », même version).
--
--  LES CONDITIONS DE LA COORDINATION (comme kv_lese_wert, 130100) :
--   (i)   lecture seule : rien ne s'écrit (current_setting lu AVANT, aucune
--         erreur attrapée comme cas normal) ; deux lecteurs : un seul garde ;
--   (ii)  seules les clés C2/C3 à projecteur pur, une ligne par compte qui lit
--         sa part (material : au plus un texte par MA, ≈ 63 Ko non compressés au
--         monde Prod, ≈ 5,4 Mo pour 86 MA) ;
--   (iii) ni déclencheur, ni miroir, ni publication ; seule kvl_eigen_teil la
--         nomme ;
--   (iv)  après chaque écriture (KV, miroir, fiche du MA, profil, spec, rôle),
--         le lecteur suivant a la part d'à présent (banc ext13-ma-teil).
--   et de la coordination pour la part (PR #16, 28.10.2026) : RLS sans aucune
--   policy (accès par les fonctions SECURITY DEFINER seules) ; l'état des
--   droits et les rôles du compte dans le stand — un droit retiré ne se lit
--   jamais de la mémoire (banc : « droit retiré → lecture suivante sans la
--   part ») ; l'écriture se fait dans kvl_eigen_teil, appelée par la RPC de
--   LECTURE kv_tabellen_lesen (et kv_tabellen_lesen_versioniert), jamais en
--   lecture seule.
--  Les droits ne bougent pas : la porte juge la clé (app_state_lesbar) AVANT ;
--  une ligne n'est rendue qu'au compte qui l'a écrite (konto = auth.uid()).
--
--  Rejouable. ROLLBACK :
--    rejouer kv_tabellen_lesen de 20261030130100 ;
--    drop function if exists public.kvl_eigen_teil(text);
--    drop function if exists public.kvl_teil_eingang(text);
--    drop function if exists public.kvl_rechte_stand();
--    drop function if exists public.kvl_teil_rein(jsonb);
--    drop function if exists public.kvl_teil_projektoren();
--    delete from public.tabellen_klassen where tabelle = 'kv_lese_teil';
--    drop table if exists public.kv_lese_teil;
-- =============================================================================

create table if not exists public.kv_lese_teil (
  schluessel  text not null,
  konto       uuid not null,
  kv_version  bigint not null,
  stand       text not null,
  wert        text not null,
  am          timestamptz not null default now(),
  primary key (schluessel, konto)
);
-- le texte se relit à chaque lecture et se réécrit à chaque version : sans compression
-- (PGlite, Prod : la lecture manquée 29 → 25 ms, soit le coût de la part elle-même)
alter table public.kv_lese_teil alter column wert set storage external;
alter table public.kv_lese_teil enable row level security;
revoke all on public.kv_lese_teil from public, anon, authenticated;

insert into public.tabellen_klassen (tabelle, klasse, begruendung)
values ('kv_lese_teil', 'system',
  'EXT-13 (28.10.2026) : par cle C2/C3 a projecteur pur (state:material) et par compte MA, le texte de sa part (app_state_eigen_lesen) pour une version et l etat exact de ses entrees. Derive par la porte (kv_tabellen_lesen), jamais lu ailleurs : il se vide avec le magasin.')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung, geaendert_am = now();

-- Les projecteurs (20261029180600, app_state_ma_projektion) dont la sortie ne
-- dépend QUE de la valeur et de la fiche du MA (ma_id, ma_name) :
-- app_state_ma_material_sicht est IMMUTABLE en (valeur, id, nom).
create or replace function public.kvl_teil_projektoren()
returns text[]
language sql
immutable
set search_path = public, pg_temp
as $$ select array['material'] $$;
revoke all on function public.kvl_teil_projektoren() from public, anon, authenticated;

-- Une spec à projecteur pur, sans autre règle (ni ohne, ni teile, ni lesen_mit, ni quelle_pflicht).
create or replace function public.kvl_teil_rein(p_spec jsonb)
returns boolean
language sql
immutable
set search_path = public, pg_temp
as $$
  select coalesce(p_spec ->> 'projektor' = any (public.kvl_teil_projektoren())
                  and p_spec - 'projektor' - 'verbergen' = '{}'::jsonb, false)
$$;
revoke all on function public.kvl_teil_rein(jsonb) from public, anon, authenticated;

-- L'état des droits (coordination, PR #16) : role_permissions et
-- app_state_bereich_standard — leur nombre de lignes et l'empreinte de
-- (xmin, ctid) de chacune ; toute ligne ajoutée, retirée ou changée la change.
-- plpgsql (et non sql) : un rejeu partiel des bancs (« ROUGE sans la migration »)
-- pose ce fichier sans certaines fonctions de W4/D ; un corps plpgsql ne se
-- valide qu'à l'appel. STABLE : l'instantané de l'instruction qui l'appelle.
create or replace function public.kvl_rechte_stand()
returns text
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
begin
  return (select count(*)::text || ':' || coalesce(md5(string_agg(r.xmin::text || ':' || r.ctid::text, ',' order by r.ctid)), '')
            from public.role_permissions r)
      || '|' ||
         (select count(*)::text || ':' || coalesce(md5(string_agg(b.xmin::text || ':' || b.ctid::text, ',' order by b.ctid)), '')
            from public.app_state_bereich_standard b);
end;
$$;
revoke all on function public.kvl_rechte_stand() from public, anon, authenticated;

-- Les entrées de la part d'une clé pour le compte, en UNE requête (STABLE :
-- l'instantané de l'instruction qui l'appelle) : la spec résolue, la version,
-- et le « stand » = md5 de [spec, ligne app_state (xmin:ctid), fiche du MA
-- (ma_id, ma_name), rôles du compte, état des droits]. Aucune ligne : clé absente.
create or replace function public.kvl_teil_eingang(p_key text)
returns table (spec jsonb, kv_version bigint, stand text)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
begin
  return query
  select x.spec, x.version,
         md5(jsonb_build_array(x.spec, x.zeile, a.ma_id, a.ma_name, public.aktuelle_rollen(), public.kvl_rechte_stand())::text)
    from (select public.app_state_eigen_spec_fuer(public.app_state_eigen_spec_von(public.app_state_grundschluessel(p_key))) as spec,
                 s.version, s.xmin::text || ':' || s.ctid::text as zeile
            from public.app_state s
           where s.key = p_key) x
    cross join lateral public.app_state_ma_akte() a;
end;
$$;
revoke all on function public.kvl_teil_eingang(text) from public, anon, authenticated;

-- La part de la porte : (texte, version), gardée quand c'est sûr. C'est elle,
-- appelée par kv_tabellen_lesen (SECURITY DEFINER, RPC de LECTURE), qui écrit
-- kv_lese_teil — jamais dans une transaction en lecture seule (PostgREST GET).
create or replace function public.kvl_eigen_teil(p_key text, out o_wert text, out o_version bigint)
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid   uuid := auth.uid();
  v_spec  jsonb;
  v_ver   bigint;
  v_stand text;
  v_teil  jsonb;
begin
  -- seulement une clé C2/C3 dont la part MA (spec brute « ma ») est un projecteur pur : les autres
  -- parts (fuelreq, fuhrpark, notation) ne paient pas les entrées (filtre seul ; la spec résolue juge)
  if v_uid is not null and public.kvl_domaene(p_key) = any (public.kvl_gemerkt_domaenen())
     and public.kvl_teil_rein(public.app_state_eigen_spec_von(public.app_state_grundschluessel(p_key)) -> 'ma') then
    -- UNE instruction (même instantané) : les entrées, le texte gardé s'il vaut pour elles,
    -- sinon la part de D — calculée seulement quand rien de gardé ne vaut
    select e.spec, e.kv_version, e.stand, m.wert,
           case when m.wert is null then public.app_state_eigen_lesen(p_key) end
      into v_spec, v_ver, v_stand, o_wert, v_teil
      from public.kvl_teil_eingang(p_key) e
      left join public.kv_lese_teil m
        on public.kvl_teil_rein(e.spec) and m.schluessel = p_key and m.konto = v_uid
       and m.kv_version = e.kv_version and m.stand = e.stand;
    if found then
      if o_wert is not null then o_version := v_ver; return; end if;
      o_wert := v_teil ->> 'value';
      o_version := (v_teil ->> 'version')::bigint;
      -- (i) en lecture seule, rien ne s'écrit ; deux lecteurs à la fois : un seul garde
      if o_wert is not null and o_version = v_ver and public.kvl_teil_rein(v_spec)
         and current_setting('transaction_read_only') = 'off'
         and pg_try_advisory_xact_lock(hashtext('kv_lese_teil'), hashtext(p_key || '|' || v_uid::text)) then
        insert into public.kv_lese_teil as m (schluessel, konto, kv_version, stand, wert, am)
        values (p_key, v_uid, v_ver, v_stand, o_wert, now())
        on conflict (schluessel, konto) do update
          set kv_version = excluded.kv_version, stand = excluded.stand, wert = excluded.wert, am = excluded.am;
      end if;
      return;
    end if;
  end if;
  v_teil := public.app_state_eigen_lesen(p_key);
  o_wert := v_teil ->> 'value';
  o_version := (v_teil ->> 'version')::bigint;
end;
$$;
revoke all on function public.kvl_eigen_teil(text) from public, anon, authenticated;

-- la porte (20261030130100), la part du compte par kvl_eigen_teil ---------------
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
