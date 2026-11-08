-- =============================================================================
--  20261030130100 · EXT-13 (2/2) — LE TEXTE RECOMPOSÉ, GARDÉ PAR LA PORTE
--  (C2/C3 : material, conf2, conf, fuelreq, fuhrpark, notation).
--
--  POURQUOI. En un passage (20261030130000), une recomposition coûte encore
--  ce que coûte écrire la valeur entière (PGlite, Prod : material 11 ms,
--  fuelreq 8, conf2 9) ; le Staging est 2 à 3 fois plus lent que PGlite, et
--  chaque compte relit la clé à chaque changement de vue. Le KV, lui, rend un
--  texte déjà fait (Staging Ø 7,8 ms). Variante A de la coordination (PR #16,
--  28.10.2026) : le Schreibpfad ne change pas (la variante B — tenir la valeur
--  à l'écriture — est refusée : le coût d'écriture était le problème de
--  state:dokumente).
--
--  CE QUI CHANGE.
--   · kv_lese_wert : par clé C2/C3, le texte recomposé, avec la version KV et
--     l'ÉTAT EXACT des lignes qui l'ont donné (« stand » : la spécification,
--     l'heure de la forme, le nombre de lignes et l'empreinte md5 de
--     (tableoid, ctid, xmin) de chacune — toute écriture du miroir, tout
--     alignement, tout retrait change l'empreinte ; aucune valeur n'est
--     détoastée pour la calculer).
--   · kvl_tabellen_text : le chemin tables de la porte. Clé C2/C3 dont la
--     version ET l'état sont ceux de la mémoire : le texte gardé (le coût du
--     KV). Sinon : la recomposition en un passage, l'état et la valeur dans la
--     MÊME requête (même instantané), puis gardée — le premier lecteur d'une
--     version paie, les suivants non.
--   · kv_tabellen_lesen : 20261030130000, le chemin tables par kvl_tabellen_text.
--
--  LES CONDITIONS DE LA COORDINATION :
--   (i)   transaction en lecture seule (PostgREST GET) : la porte n'écrit PAS —
--         current_setting('transaction_read_only') se lit AVANT ; aucune
--         erreur attrapée comme cas normal. Deux lecteurs à la fois :
--         pg_try_advisory_xact_lock, le second ne garde pas (personne n'attend) ;
--   (ii)  seules les clés des domaines C2/C3 se gardent (kvl_gemerkt_domaenen),
--         jamais une clé quelconque : six lignes au plus ;
--   (iii) aucune cascade : ni déclencheur sur kv_lese_wert, ni miroir, ni
--         publication temps réel ; elle n'est lue que par la porte ;
--   (iv)  après chaque écriture de app_state ou du miroir, le lecteur suivant
--         a la nouvelle valeur (banc ext13-lesepfad-merken-pglite).
--  Les droits ne bougent pas : la porte juge chaque clé (app_state_lesbar)
--  AVANT de lire la mémoire ; la part du Mitarbeiter ne s'y garde jamais.
--
--  Rejouable : create … if not exists, create or replace, on conflict.
--  ROLLBACK :
--    rejouer kv_tabellen_lesen de 20261030130000 (create or replace) ;
--    drop function if exists public.kvl_tabellen_text(text, text, bigint, jsonb, jsonb, timestamptz);
--    drop function if exists public.kvl_stand_sql(text);
--    drop function if exists public.kvl_gemerkt_domaenen();
--    delete from public.tabellen_klassen where tabelle = 'kv_lese_wert';
--    drop table if exists public.kv_lese_wert;
-- =============================================================================

create table if not exists public.kv_lese_wert (
  schluessel  text primary key,
  domaene     text not null,
  kv_version  bigint not null,
  stand       text not null,
  wert        text not null,
  am          timestamptz not null default now()
);
alter table public.kv_lese_wert enable row level security;
revoke all on public.kv_lese_wert from public, anon, authenticated;

insert into public.tabellen_klassen (tabelle, klasse, begruendung)
values ('kv_lese_wert', 'system',
  'EXT-13 (28.10.2026) : par cle C2/C3 du KV lue par les tables, le texte recompose pour une version KV et l etat exact de ses lignes. Derive des tables par la porte (kv_tabellen_lesen), jamais lu ailleurs : il se vide avec le magasin.')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung, geaendert_am = now();

-- (ii) les domaines dont la porte garde le texte.
create or replace function public.kvl_gemerkt_domaenen()
returns text[]
language sql
immutable
set search_path = public, pg_temp
as $$ select array['material', 'bestaetigungen', 'bestaetigungen_v1', 'fuelreq', 'fuhrpark', 'notation'] $$;
revoke all on function public.kvl_gemerkt_domaenen() from public, anon, authenticated;

-- L'état des lignes, en SQL (une expression) : leur nombre et l'empreinte de
-- (table, ctid, xmin) — une ligne écrite, retirée, alignée ou déplacée change
-- l'empreinte ; aucune valeur n'est détoastée.
create or replace function public.kvl_stand_sql(p_quelle text)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  select format('(select count(*)::text || '':'' || coalesce(md5(string_agg(zz.zv, '','' order by zz.zv collate "C")), '''') from (%s) zz)', p_quelle)
$$;
revoke all on function public.kvl_stand_sql(text) from public, anon, authenticated;

-- Le texte du chemin tables. p_form_am = l'heure de la forme
-- (kv_lese_form.updated_at, réécrite à chaque pose de la forme).
create or replace function public.kvl_tabellen_text(p_domaene text, p_key text, p_version bigint, p_spec jsonb,
                                                    p_form jsonb, p_form_am timestamptz)
returns text
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  v_src   text;
  v_kopf  text;
  v_stand text;
  v_wert  text;
begin
  v_src := public.kvl_quelle_sql(p_domaene);
  if not (p_domaene = any(public.kvl_gemerkt_domaenen())) or v_src is null
     or (jsonb_typeof(p_form) = 'object' and p_form ? 'w') then
    return public.kvl_wert_text(p_domaene, p_key, p_spec, p_form);
  end if;
  v_kopf := md5(p_spec::text) || '|' || coalesce(p_form_am::text, '') || '|';
  -- gardé ? (l'état se relit dans la même requête que la mémoire)
  execute 'select m.wert from public.kv_lese_wert m where m.schluessel = $1 and m.kv_version = $2 and m.stand = $3 || '
          || public.kvl_stand_sql(v_src) into v_wert using p_key, p_version, v_kopf;
  if v_wert is not null then return v_wert; end if;
  -- recomposé : l'état et la valeur dans la même requête (même instantané)
  execute 'select ' || public.kvl_stand_sql(v_src) || ', w.wert from (' || public.kvl_wert_sql(v_src) || ') w'
     into v_stand, v_wert using p_key, p_spec, p_form;
  -- (i) en lecture seule, rien ne s'écrit ; deux lecteurs à la fois : un seul garde
  if current_setting('transaction_read_only') = 'off'
     and pg_try_advisory_xact_lock(hashtext('kv_lese_wert'), hashtext(p_key)) then
    insert into public.kv_lese_wert as m (schluessel, domaene, kv_version, stand, wert, am)
    values (p_key, p_domaene, p_version, v_kopf || v_stand, v_wert, now())
    on conflict (schluessel) do update
      set domaene = excluded.domaene, kv_version = excluded.kv_version, stand = excluded.stand,
          wert = excluded.wert, am = excluded.am;
  end if;
  return v_wert;
end;
$$;
revoke all on function public.kvl_tabellen_text(text, text, bigint, jsonb, jsonb, timestamptz) from public, anon, authenticated;

-- la porte (20261030130000), chemin tables par la mémoire -----------------------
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
  teil    jsonb;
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
        teil := public.app_state_eigen_lesen(k);
        key := k; version := null; abweichung := null;
        if teil is not null and teil ->> 'value' is not null then
          value := teil ->> 'value'; version := (teil ->> 'version')::bigint; da := true; quelle := 'eigen';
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
