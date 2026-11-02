-- ============================================================
--  20261029165100 · R3.4 — « BAUSTELLE LÖSCHEN = ALLES », P1 : ④ EXAKT.
--
--  MESURÉ (inventaire R3.4, docs/R34-BAUSTELLE-ALLES-INVENTAR.md) : la branche ④
--  de `baustelle_tabellen_loeschen` cherchait la clef « semaine|bloc » par
--  LIKE '%clef%'. `12.10-18.10.26|1` touchait donc aussi `…|10` à `…|19` —
--  les lignes de Kästen VOISINS, d'une autre Baustelle.
--
--  LE CORRECTIF : la clef ne compte que comme SEGMENT entier, ni précédée ni
--  suivie d'un chiffre (expression régulière par clef). Les sous-clefs
--  (`semaine|bloc|0`) et les clefs enchâssées (`ln:semaine|bloc|0`) restent
--  trouvées. Le reste de la fonction est celui de k6b (20260912390000), mot
--  pour mot ; la cascade client appelle désormais la fonction AVANT de
--  renuméroter ses magasins (la clef d'un voisin ne peut donc pas encore
--  porter le numéro du Kasten supprimé).
--
--  CE QUI NE CHANGE PAS : signature, droits (authorize('config.write')),
--  grants (ceux de a01 : authenticated garde EXECUTE), SECURITY DEFINER.
--  ROLLBACK : rejouer la définition de 20260912390000.
-- ============================================================

create or replace function public.baustelle_tabellen_loeschen(
  p_baustelle text, p_lauf_id uuid default null, p_trocken boolean default true)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_id uuid; v_n int; v_slug text; k record; n int;
  n_tot bigint := 0; details jsonb := '{}'::jsonb; kasten text[]; muster text[];
begin
  if not (select public.authorize('config.write')) then
    raise exception 'Diese Rolle darf keine Baustelle loeschen' using errcode = '42501';
  end if;
  if nullif(btrim(coalesce(p_baustelle, '')), '') is null then
    raise exception 'Baustellenname ist Pflicht' using errcode = '23514';
  end if;

  select count(*) into v_n from public.baustellen where name = btrim(p_baustelle);
  if v_n > 1 then
    raise exception 'Mehrere Baustellen heissen «%», keine Loeschung ohne Eindeutigkeit',
      btrim(p_baustelle) using errcode = '23514';
  end if;
  select id into v_id from public.baustellen where name = btrim(p_baustelle) limit 1;
  v_slug := public.plan_slug(btrim(p_baustelle));

  -- Les clefs composées de ce chantier, lues dans le plan. Elles servent au ④.
  select coalesce(array_agg(distinct w.tag || '|' || pb.block_index::text), '{}') into kasten
    from public.plan_bloecke pb
    join public.plan_wochen w on w.id = pb.woche_id
   where pb.baustelle_id = v_id;
  -- R3.4 · ④ EXAKT : « semaine|bloc » comme SEGMENT entier — jamais suivi ni
  --  précédé d'un chiffre (`|1` ne touche plus `|10`…`|19`), sous-clefs
  --  `semaine|bloc|…` et clefs enchâssées (`ln:semaine|bloc|0`) comprises.
  select coalesce(array_agg('(^|[^0-9])' || regexp_replace(kk, '([.|-])', '\\\1', 'g') || '($|[^0-9])'), '{}')
    into muster from unnest(kasten) kk;

  -- ① PAR IDENTIFIANT
  if v_id is not null then
    for k in
      select r.relname as tabelle, a.attname as spalte,
             coalesce((select kl.ordnung from public.tabellen_klassen kl where kl.tabelle = r.relname), 0) as tiefe
        from pg_constraint c
        join pg_class r on r.oid = c.conrelid
        join pg_class f on f.oid = c.confrelid
        join pg_namespace ns on ns.oid = r.relnamespace
        join unnest(c.conkey) as ck(num) on true
        join pg_attribute a on a.attrelid = c.conrelid and a.attnum = ck.num
       where c.contype = 'f' and f.relname = 'baustellen' and ns.nspname = 'public'
         and r.relname <> 'baustellen'
         and exists (select 1 from public.tabellen_klassen kl
                      where kl.tabelle = r.relname and kl.klasse in ('betrieb', 'gemischt'))
       order by 3 desc, 1
    loop
      if p_trocken then
        execute format('select count(*)::int from public.%I where %I = $1', k.tabelle, k.spalte) into n using v_id;
      else
        execute format('delete from public.%I where %I = $1', k.tabelle, k.spalte) using v_id;
        get diagnostics n = row_count;
      end if;
      if n > 0 then details := details || jsonb_build_object('id:' || k.tabelle || '.' || k.spalte, n); n_tot := n_tot + n; end if;
    end loop;
  end if;

  -- ② PAR NOM, ③ PAR SLUG, ④ PAR CLEF COMPOSÉE : un seul balayage du schéma,
  --    et la façon de comparer se décide sur le NOM de la colonne.
  for k in
    select c.table_name as tabelle, c.column_name as spalte
      from information_schema.columns c
     where c.table_schema = 'public' and c.data_type = 'text'
       and (c.column_name like '%baustelle%' or c.column_name like '%bauvorhaben%'
            or c.column_name in ('kasten_key', 'quell_key', 'schicht_key', 'source_key'))
       and c.column_name not like '%_id'
       and exists (select 1 from public.tabellen_klassen kl
                    where kl.tabelle = c.table_name and kl.klasse in ('betrieb', 'gemischt'))
       and c.table_name not in ('baustellen', 'baustellen_loeschungen', 'baustellen_loeschlaeufe')
     order by 1, 2
  loop
    n := 0;
    if k.spalte like '%slug%' or k.spalte like '%norm%' then
      -- ③ la forme réduite du nom
      if p_trocken then
        execute format('select count(*)::int from public.%I where %I = $1', k.tabelle, k.spalte) into n using v_slug;
      else
        execute format('delete from public.%I where %I = $1', k.tabelle, k.spalte) using v_slug;
        get diagnostics n = row_count;
      end if;
      if n > 0 then details := details || jsonb_build_object('slug:' || k.tabelle || '.' || k.spalte, n); end if;
    elsif k.spalte like '%_key' then
      -- ④ la clef composée, comme SEGMENT exact (R3.4, voir `muster`).
      if array_length(kasten, 1) is null then continue; end if;
      if p_trocken then
        execute format('select count(*)::int from public.%I t where t.%I ~ any($1::text[])',
                       k.tabelle, k.spalte) into n using muster;
      else
        execute format('delete from public.%I t where t.%I ~ any($1::text[])',
                       k.tabelle, k.spalte) using muster;
        get diagnostics n = row_count;
      end if;
      if n > 0 then details := details || jsonb_build_object('kasten:' || k.tabelle || '.' || k.spalte, n); end if;
    else
      -- ② le nom, tel qu'il est écrit
      if p_trocken then
        execute format('select count(*)::int from public.%I where %I = $1', k.tabelle, k.spalte) into n using btrim(p_baustelle);
      else
        execute format('delete from public.%I where %I = $1', k.tabelle, k.spalte) using btrim(p_baustelle);
        get diagnostics n = row_count;
      end if;
      if n > 0 then details := details || jsonb_build_object('name:' || k.tabelle || '.' || k.spalte, n); end if;
    end if;
    n_tot := n_tot + coalesce(n, 0);
  end loop;

  if p_trocken then
    return jsonb_build_object('simulation', true, 'baustelle', btrim(p_baustelle),
                              'baustelle_id', v_id, 'kasten', kasten, 'zeilen', n_tot, 'details', details);
  end if;

  if v_id is not null then delete from public.baustellen where id = v_id; end if;

  if p_lauf_id is not null then
    insert into public.baustellen_loeschungen (lauf_id, baustelle_name, baustelle_id, am)
    values (p_lauf_id, btrim(p_baustelle), v_id, now());
  end if;

  return jsonb_build_object('simulation', false, 'baustelle', btrim(p_baustelle),
                            'baustelle_id', v_id, 'kasten', kasten, 'zeilen', n_tot, 'details', details);
end $$;

revoke all on function public.baustelle_tabellen_loeschen(text, uuid, boolean) from public, anon;
grant execute on function public.baustelle_tabellen_loeschen(text, uuid, boolean) to authenticated, service_role;
