-- ============================================================
--  20261029165400 · R3.4 — « BAUSTELLE LÖSCHEN = ALLES », P4 (serveur).
--
--   · LE NOM SANS LA CASSE (lacune 10) : le client compare les noms sans casse
--     ni accents (`norm`), le serveur à l'octet. La recherche de la Baustelle
--     et la branche ② comparent désormais `lower()` des deux côtés (même règle
--     dans `baustelle_lohnmonate_gesperrt`). Les accents restent exacts (pas
--     d'extension unaccent dans la maison).
--   · L'ARCHIVE N'EST PAS AU CHANTIER : `dokument_archiv` (entfallene_baustelle,
--     quell_key) sort du balayage ②④ — une reprise effaçait l'archive que la
--     cascade venait d'écrire (S77), et une suppression d'un homonyme celle
--     d'avant.
--   · LES JOURNAUX APPEND-ONLY (trigger trg_00_unveraenderlich, p. ex.
--     material_journal) sortent du balayage : leur DELETE est refusé par
--     construction et faisait tomber toute la suppression (mesuré par le banc
--     « jede Tabelle », R3.4 P5). Ils gardent l'histoire, comme l'archive.
--   · LA CLOCHE DE LA TABLE (lacune 9) : les avis qui nomment la Baustelle par
--     un champ (ziel.baustelle, daten.baustelle, ziel art=baustelle/id) sont
--     RETIRÉS (zurueckgezogen_am), pas effacés.
--   · `baustelle_loeschen_vorschau(nom)` — LECTURE (STABLE, SECURITY INVOKER,
--     aucun droit neuf) : le dry-run, refus rendus comme données. Le dialogue
--     de suppression en affiche les comptes.
--
--  CE QUI NE CHANGE PAS : droits, grants (a01), signatures.
--  ROLLBACK : rejouer 20261029165300 et 20261029165200 ; drop function
--             baustelle_loeschen_vorschau(text).
-- ============================================================

create or replace function public.baustelle_lohnmonate_gesperrt(p_baustelle text)
returns text[]
language sql
stable
security invoker
set search_path = public, pg_temp
as $$
  with b as (
    select id from public.baustellen where lower(name) = lower(btrim(coalesce(p_baustelle, '')))
  ), monate as (
    select to_char(s.datum, 'YYYY-MM') as m
      from public.schichten s join b on s.baustelle_id = b.id
    union
    select to_char(w.monday + g, 'YYYY-MM')
      from public.plan_bloecke pb join b on pb.baustelle_id = b.id
      join public.plan_wochen w on w.id = pb.woche_id
      cross join generate_series(0, 6) g
     where w.monday is not null
  ), zu as (
    select ma.monat from public.monatsabschluesse ma
     where ma.status = 'geschlossen' and ma.kanal = 'baustelle'
    union
    select e.key
      from public.app_state a
      cross join lateral jsonb_each(case when a.value ~ '^\s*\{' then a.value::jsonb else '{}'::jsonb end) e
     where a.key = 'state:monatsabschluss' and e.value ->> 'status' = 'geschlossen'
  )
  select coalesce(array_agg(distinct monate.m order by monate.m), '{}'::text[])
    from monate join zu on zu.monat = monate.m;
$$;
revoke all on function public.baustelle_lohnmonate_gesperrt(text) from public, anon;
grant execute on function public.baustelle_lohnmonate_gesperrt(text) to authenticated, service_role;
comment on function public.baustelle_lohnmonate_gesperrt(text) is
  'R3.4 P2 : mois de paie clos que la Baustelle touche (Schichten, semaines de plan). Lecture.';

create or replace function public.baustelle_tabellen_loeschen(
  p_baustelle text, p_lauf_id uuid default null, p_trocken boolean default true)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_id uuid; v_n int; v_slug text; k record; d record; n int;
  n_tot bigint := 0; details jsonb := '{}'::jsonb; kasten text[]; muster text[]; gesperrt text[];
begin
  if not (select public.authorize('config.write')) then
    raise exception 'Diese Rolle darf keine Baustelle loeschen' using errcode = '42501';
  end if;
  if nullif(btrim(coalesce(p_baustelle, '')), '') is null then
    raise exception 'Baustellenname ist Pflicht' using errcode = '23514';
  end if;

  select count(*) into v_n from public.baustellen where lower(name) = lower(btrim(p_baustelle));
  if v_n > 1 then
    raise exception 'Mehrere Baustellen heissen «%», keine Loeschung ohne Eindeutigkeit',
      btrim(p_baustelle) using errcode = '23514';
  end if;
  select id into v_id from public.baustellen where lower(name) = lower(btrim(p_baustelle)) limit 1;
  v_slug := public.plan_slug(btrim(p_baustelle));

  -- R3.4 · P2 — UN MOIS DE PAIE CLOS NE SE CHANGE PAS EN SILENCE, quel que
  --  soit l'appelant (écran, SaatPanel, outil) et quelle que soit la semaine.
  gesperrt := public.baustelle_lohnmonate_gesperrt(p_baustelle);
  if not p_trocken and cardinality(gesperrt) > 0 then
    raise exception 'Lohnmonat abgeschlossen (%): die Baustelle «%» wird nicht gelöscht',
      array_to_string(gesperrt, ', '), btrim(p_baustelle) using errcode = '23514';
  end if;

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
         and not exists (select 1 from pg_trigger tg
                          where tg.tgrelid = r.oid and tg.tgname = 'trg_00_unveraenderlich' and not tg.tgisinternal)
       order by 3 desc, 1
    loop
      -- R3.4 · P3 — LES LIGNES QUI TIENNENT CES LIGNES PAR UNE CLEF « NO ACTION »
      --  (mesuré : kraftstoff_anfragen.schicht_id, lohn_klaerungsfaelle.schicht_id
      --  → schichten) partent AVANT elles, nommées et comptées. Avant, la
      --  suppression des Schichten tombait sur 23503. Une table hors saisie
      --  qui en tient une : refus NOMMÉ, et rien n'est fait.
      for d in
        select dr.relname as dtab, da.attname as dspalte, ta.attname as tspalte,
               exists (select 1 from public.tabellen_klassen kl
                        where kl.tabelle = dr.relname and kl.klasse in ('betrieb', 'gemischt')) as erlaubt
          from pg_constraint dc
          join pg_class dr on dr.oid = dc.conrelid
          join pg_class tr on tr.oid = dc.confrelid
          join pg_namespace dn on dn.oid = dr.relnamespace
          join pg_namespace tn on tn.oid = tr.relnamespace
          join pg_attribute da on da.attrelid = dc.conrelid and da.attnum = dc.conkey[1]
          join pg_attribute ta on ta.attrelid = dc.confrelid and ta.attnum = dc.confkey[1]
         where dc.contype = 'f' and tr.relname = k.tabelle and tn.nspname = 'public' and dn.nspname = 'public'
           and dc.confdeltype in ('a', 'r') and cardinality(dc.conkey) = 1
           and dr.relname <> k.tabelle and dr.relname <> 'baustellen'
         order by 1, 2
      loop
        if p_trocken then
          execute format('select count(*)::int from public.%I where %I in (select %I from public.%I where %I = $1)',
                         d.dtab, d.dspalte, d.tspalte, k.tabelle, k.spalte) into n using v_id;
        else
          if not d.erlaubt then
            execute format('select count(*)::int from public.%I where %I in (select %I from public.%I where %I = $1)',
                           d.dtab, d.dspalte, d.tspalte, k.tabelle, k.spalte) into n using v_id;
            if n > 0 then
              raise exception '%.% haengt an %, ist aber keine Betriebstabelle: die Baustelle «%» wird nicht geloescht',
                d.dtab, d.dspalte, k.tabelle, btrim(p_baustelle) using errcode = '23503';
            end if;
          end if;
          execute format('delete from public.%I where %I in (select %I from public.%I where %I = $1)',
                         d.dtab, d.dspalte, d.tspalte, k.tabelle, k.spalte) using v_id;
          get diagnostics n = row_count;
        end if;
        if n > 0 then details := details || jsonb_build_object('abhaengig:' || d.dtab || '.' || d.dspalte, n); n_tot := n_tot + n; end if;
      end loop;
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
       and c.table_name not in ('baustellen', 'baustellen_loeschungen', 'baustellen_loeschlaeufe',
                                -- R3.4 P4 : l'archive des pièces d'un chantier supprimé n'est pas à lui
                                'dokument_archiv')
       -- R3.4 P5 (banc « jede Tabelle ») : un journal append-only (trg_00_unveraenderlich)
       --  refuse tout DELETE et faisait tomber la fonction entière ; il garde son histoire.
       and not exists (select 1 from pg_trigger tg join pg_class tc on tc.oid = tg.tgrelid
                        join pg_namespace tn on tn.oid = tc.relnamespace
                        where tn.nspname = 'public' and tc.relname = c.table_name
                          and tg.tgname = 'trg_00_unveraenderlich' and not tg.tgisinternal)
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
        execute format('select count(*)::int from public.%I where lower(%I) = lower($1)', k.tabelle, k.spalte) into n using btrim(p_baustelle);
      else
        execute format('delete from public.%I where lower(%I) = lower($1)', k.tabelle, k.spalte) using btrim(p_baustelle);
        get diagnostics n = row_count;
      end if;
      if n > 0 then details := details || jsonb_build_object('name:' || k.tabelle || '.' || k.spalte, n); end if;
    end if;
    n_tot := n_tot + coalesce(n, 0);
  end loop;

  -- R3.4 · P4 — LA CLOCHE DU CHANTIER QUITTE AUSSI LA TABLE. Les avis qui le
  --  NOMMENT par un champ (ziel.baustelle, daten.baustelle, ziel art=baustelle)
  --  sont retirés (zurueckgezogen_am), jamais effacés : ce qui a été dit reste
  --  dans l'historique de chacun.
  if p_trocken then
    select count(*)::int into n from public.notifications nt
     where nt.zurueckgezogen_am is null
       and (lower(nt.ziel ->> 'baustelle') = lower(btrim(p_baustelle))
            or lower(nt.daten ->> 'baustelle') = lower(btrim(p_baustelle))
            or (nt.ziel ->> 'art' = 'baustelle' and lower(nt.ziel ->> 'id') = lower(btrim(p_baustelle))));
  else
    update public.notifications nt set zurueckgezogen_am = now()
     where nt.zurueckgezogen_am is null
       and (lower(nt.ziel ->> 'baustelle') = lower(btrim(p_baustelle))
            or lower(nt.daten ->> 'baustelle') = lower(btrim(p_baustelle))
            or (nt.ziel ->> 'art' = 'baustelle' and lower(nt.ziel ->> 'id') = lower(btrim(p_baustelle))));
    get diagnostics n = row_count;
  end if;
  if n > 0 then details := details || jsonb_build_object('glocke:notifications', n); n_tot := n_tot + n; end if;

  if p_trocken then
    return jsonb_build_object('simulation', true, 'baustelle', btrim(p_baustelle),
                              'baustelle_id', v_id, 'kasten', kasten, 'zeilen', n_tot, 'details', details,
                              'gesperrt', to_jsonb(gesperrt));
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

create or replace function public.baustelle_loeschen_vorschau(p_baustelle text)
returns jsonb
language plpgsql
stable
security invoker
set search_path = public, pg_temp
as $$
-- R3.4 · P4 — CE QUE LA SUPPRESSION EMPORTERAIT, COMPTÉ AVANT LA QUESTION.
--  Le dry-run de la fonction elle-même (mêmes règles, même comptage, rien
--  n'est écrit) ; un refus (nom ambigu, droit) est RENDU, pas levé, pour que
--  le dialogue le dise.
begin
  return public.baustelle_tabellen_loeschen(p_baustelle, null, true);
exception when others then
  return jsonb_build_object('simulation', true, 'baustelle', btrim(coalesce(p_baustelle, '')),
    'verweigert', true, 'code', sqlstate, 'grund', sqlerrm);
end;
$$;
revoke all on function public.baustelle_loeschen_vorschau(text) from public, anon;
grant execute on function public.baustelle_loeschen_vorschau(text) to authenticated, service_role;
comment on function public.baustelle_loeschen_vorschau(text) is
  'R3.4 P4 : dry-run de baustelle_tabellen_loeschen pour le dialogue (comptes, mois clos, refus rendus). Lecture.';
