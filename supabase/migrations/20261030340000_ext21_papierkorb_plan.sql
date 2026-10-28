-- =============================================================================
-- EXT-21 · 28.10.2026 — 3.5.5 · LE PAPIERKORB DU WOCHENPLAN.
-- =============================================================================
-- Koordinator #30 6477569800 (F2–F5) et #20 6477804166 (Inhaber 18:5xZ,
-- F1 : Kasten, Tag/Schicht, Personenzeile, plus la suppression totale).
--
-- Mesuré sur 8b5fefa15 : un Kasten n'a pas d'id. Supprimer B de A/B/C réutilise
-- la ligne plan_bloecke de B pour C ; seules les sid des jours sont stables.
-- Il y a deux chemins de suppression :
--   (a) plan_woche_schreiben (Zeile löschen, Schicht löschen, Personenzeile,
--       Gesamte Einsatzplanung = semaines écrites vides) ;
--   (b) des DELETE directs hors de l'écriture de la semaine
--       (baustelle_tabellen_loeschen de la cascade, DELETE de plan_wochen).
--
-- ① plan_woche_schreiben devient plan_woche_schreiben_kern (corps inchangé,
--   plus d'EXECUTE client). Devant lui, une enveloppe du même nom, même
--   signature, mêmes droits, même retour, même comportement d'erreur
--   (un appel sans plan.write, sans semaine ou sans lecture passe tel quel au
--   noyau). Elle verrouille la semaine, compare les sid AVANT le noyau, et ne
--   lit l'ancienne semaine (plan_woche_lesen) que si quelque chose se perd :
--     kasten : un ancien Kasten dont toutes les sid ont disparu ;
--     tag    : un jour planifié (tagGeplant : heure, Kunde, A-Nr, marque
--              « geplant ») dont la sid revient non planifié ;
--     person : un Kasten (retrouvé par ses sid) qui perd des lignes `p`.
--   Le dépôt n'a lieu que si le noyau rend ok:true.
-- ② trg_93_plan_bloecke_papierkorb / trg_93_schichten_papierkorb, BEFORE
--   DELETE, hors du noyau (GUC josan.plan_kern) : le Kasten entier, lu des
--   tables avant que la ligne parte, une fois par transaction et par bloc.
-- ③ papierkorb_wiederherstellen : domaine « plan » → master/chefin
--   (sonder.vollzugriff) ; le reste passe à l'ancienne fonction
--   (papierkorb_wiederherstellen_listen = 20261030300000, inchangée).
--   kasten : nouveau Kasten en fin de semaine, ses sid d'origine
--   (sid_vorhanden si l'une est reprise) ; tag : rendu sur sa sid si le jour
--   est vide (schicht_fehlt / tag_belegt) ; person : la ligne revient en fin
--   du Kasten. Semaine absente : woche_fehlt (F3). Mois clos : monat_geschlossen.
--   L'écriture passe par plan_woche_schreiben (droits et CAS de l'appelant).
--   F4 A : le Kasten garde son origine (herkunft {tag, bi}, + neu_bi à la
--   restauration). Un LN « <semaine>|<bi> » supprimé avec lui (±2 min) attend
--   le Kasten (kasten_zuerst) puis revient sous le nouvel bi : seule cette
--   clef change dans son texte (même travail que pipeKeyVerschieben côté client).
-- ④ LA TRACE : une restauration réussie (toutes domaines) = une ligne event_log.
-- ⑤ (3.5.5, #30 6479416455) : le matériel du jour suit le jour ; un Kasten
--   sans sid (Altbestand) se reconnaît à son empreinte (kasten:<hash>) ; le
--   Grund d'une Personenzeile vient du Verlauf (personenzeile_geloescht),
--   dans les deux ordres (au dépôt, ou trg_93_event_log_papierkorb_grund).
--
-- Rejouable : add column if not exists / drop … if exists / create or replace ;
-- le renommage ne se fait qu'une fois (to_regprocedure).
-- ROLLBACK :
--   drop trigger if exists trg_93_plan_bloecke_papierkorb on public.plan_bloecke;
--   drop trigger if exists trg_93_schichten_papierkorb on public.schichten;
--   drop trigger if exists trg_93_event_log_papierkorb_grund on public.event_log;
--   drop function public.plan_woche_schreiben(text, jsonb, jsonb);
--   alter function public.plan_woche_schreiben_kern(text, jsonb, jsonb) rename to plan_woche_schreiben;
--   + grant execute … to authenticated, service_role (comme 20261022130000) ;
--   drop function public.papierkorb_wiederherstellen(uuid), public.papierkorb_wiederherstellen_innen(uuid);
--   alter function public.papierkorb_wiederherstellen_listen(uuid) rename to papierkorb_wiederherstellen;
--   + grant execute … to authenticated, service_role ;
--   drop function papierkorb_plan_* ; colonne bezeichnung et contrainte : peuvent rester.
-- =============================================================================

alter table public.papierkorb add column if not exists bezeichnung text;
-- d'où vient un Kasten : {tag, bi} à la dépose, + neu_bi à la restauration (F4 A)
alter table public.papierkorb add column if not exists herkunft jsonb;
alter table public.papierkorb drop constraint if exists papierkorb_domaene;
alter table public.papierkorb add constraint papierkorb_domaene check (domaene in
  ('dokumente', 'ln', 'zeitbefunde', 'dokumentregister', 'dokumentregister_zeiger',
   'akten', 'lnanfragen', 'antraege', 'sonstige_antraege', 'plan'));

-- tagGeplant (src/lib/tagMarken.js) sur la forme compacte d'un jour :
-- 0 = uhrzeit, 1 = kunde, 2 = anr, 15 = marken.
create or replace function public.papierkorb_plan_tag_geplant(p_tag jsonb)
returns boolean
language sql immutable
set search_path = public, pg_temp
as $$
  select jsonb_typeof(p_tag) = 'array'
     and (coalesce(btrim(p_tag ->> 0), '') <> '' or coalesce(btrim(p_tag ->> 1), '') <> ''
          or coalesce(btrim(p_tag ->> 2), '') <> ''
          or (jsonb_typeof(p_tag -> 15) = 'object'
              and coalesce(p_tag -> 15 ->> 'geplant', '') not in ('', 'false', '0')));
$$;

-- Le nom d'un Kasten pour la vue : le premier titre non vide, sinon l'adresse.
create or replace function public.papierkorb_plan_name(p_blk jsonb)
returns text
language sql immutable
set search_path = public, pg_temp
as $$
  select coalesce(
    (select btrim(t.value #>> '{}') from jsonb_array_elements(public.als_array(p_blk -> 't')) t
      where jsonb_typeof(t.value) = 'string' and btrim(t.value #>> '{}') <> '' limit 1),
    nullif(btrim(coalesce(p_blk ->> 'a', '')), ''), 'Kasten');
$$;

create or replace function public.papierkorb_plan_erste_sid(p_blk jsonb)
returns text
language sql immutable
set search_path = public, pg_temp
as $$
  select t.value ->> 13 from jsonb_array_elements(public.als_array(p_blk -> 'd')) with ordinality t(value, n)
   where jsonb_typeof(t.value) = 'array' and coalesce(t.value ->> 13, '') <> ''
   order by t.n limit 1;
$$;

revoke all on function public.papierkorb_plan_tag_geplant(jsonb) from public, anon, authenticated;
revoke all on function public.papierkorb_plan_name(jsonb) from public, anon, authenticated;
revoke all on function public.papierkorb_plan_erste_sid(jsonb) from public, anon, authenticated;

-- L'identité d'un Kasten déposé : sa première sid ; un Kasten d'avant les sid
-- (Altbestand, avant F1 du 28.09) : « kasten:<empreinte de contenu> ».
create or replace function public.papierkorb_plan_kasten_id(p_blk jsonb)
returns text
language sql stable
set search_path = public, pg_temp
as $$
  select coalesce(public.papierkorb_plan_erste_sid(p_blk), 'kasten:' || public.plan_kasten_hash(p_blk));
$$;
revoke all on function public.papierkorb_plan_kasten_id(jsonb) from public, anon, authenticated;

-- Le dépôt d'une entrée « plan » (interne, aucun EXECUTE client).
create or replace function public.papierkorb_plan_einlegen(p_tag text, p_teil text, p_eintrag text, p_daten jsonb,
                                                          p_bezeichnung text, p_quelle text, p_version bigint,
                                                          p_bi int default null)
returns void
language plpgsql volatile
security definer set search_path = public, pg_temp
as $$
declare
  v_rollen text[];
  v_grund  text;
begin
  v_rollen := case when coalesce(current_setting('request.jwt.claims', true), '') = '' then null
                   else public.aktuelle_rollen() end;
  v_grund := nullif(current_setting('josan.papierkorb_grund', true), '');
  -- la Personenzeile : le Grund saisi à l'écran voyage par le Verlauf
  -- (personenzeile_geloescht, details.grund), pas par writeWeek.
  if v_grund is null and p_teil = 'person' then
    select nullif(btrim(e.payload #>> '{details,grund}'), '') into v_grund
      from public.event_log e
     where e.aktion = 'personenzeile_geloescht' and e.ref_text = p_tag
       and e.akteur is not distinct from auth.uid() and e.am > now() - interval '2 minutes'
     order by e.am desc limit 1;
  end if;
  insert into public.papierkorb (domaene, schluessel, teil, eintrag_id, daten, daten_text, bezeichnung, herkunft,
                                 entfernt_von, rolle, grund, quelle, kv_version_vorher)
  values ('plan', 'plan:week:' || p_tag, p_teil, p_eintrag, p_daten, p_daten::text, p_bezeichnung,
          case when p_bi is not null then jsonb_build_object('tag', p_tag, 'bi', p_bi) end,
          auth.uid(), coalesce(array_to_string(v_rollen, ','), 'service'),
          v_grund, p_quelle, p_version)
  on conflict do nothing;
end $$;
revoke all on function public.papierkorb_plan_einlegen(text, text, text, jsonb, text, text, bigint, int) from public, anon, authenticated;

-- l'autre ordre : le Verlauf arrive APRÈS le dépôt de la Personenzeile.
create or replace function public.papierkorb_plan_grund_nachtragen()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  update public.papierkorb pk set grund = nullif(btrim(new.payload #>> '{details,grund}'), '')
   where pk.id = (select k.id from public.papierkorb k
                   where k.domaene = 'plan' and k.teil = 'person' and k.grund is null
                     and k.schluessel = 'plan:week:' || new.ref_text
                     and k.entfernt_von is not distinct from new.akteur
                     and k.entfernt_am between new.am - interval '2 minutes' and new.am + interval '2 minutes'
                   order by k.entfernt_am desc limit 1);
  return null;
end $$;
revoke all on function public.papierkorb_plan_grund_nachtragen() from public, anon, authenticated;
drop trigger if exists trg_93_event_log_papierkorb_grund on public.event_log;
create trigger trg_93_event_log_papierkorb_grund after insert on public.event_log
  for each row when (new.aktion = 'personenzeile_geloescht')
  execute function public.papierkorb_plan_grund_nachtragen();

-- ② LE KASTEN LU DES TABLES (même forme que plan_woche_lesen), déposé une fois
--    par transaction et par bloc.
create or replace function public.papierkorb_plan_block_ablegen(p_block uuid, p_quelle text)
returns void
language plpgsql volatile
security definer set search_path = public, pg_temp
as $$
declare
  v_schon text := coalesce(current_setting('josan.papierkorb_plan_bloecke', true), '');
  v_blk   jsonb;
  v_tag   text;
  v_ver   bigint;
  v_bi    int;
begin
  if p_block is null or position(p_block::text in v_schon) > 0 then return; end if;
  perform set_config('josan.papierkorb_plan_bloecke', v_schon || p_block::text || ',', true);
  with sch as (
    select s.id, s.wochentag, s.roh from public.schichten s where s.block_id = p_block
  ), zei as (
    select sch.wochentag, z.zeilen_index, z.roh from sch join public.schicht_zeilen z on z.schicht_id = sch.id
  )
  select coalesce(b.kasten, '{}'::jsonb)
           || jsonb_build_object('d', d.tage, 'p', p.zeilen, 'm', coalesce(b.material, '[]'::jsonb)),
         coalesce(w.tag, substring(b.source_key from '^plan:(.*):b[0-9]+$')), w.version, b.block_index
    into v_blk, v_tag, v_ver, v_bi
    from public.plan_bloecke b
    -- une semaine supprimée (DELETE plan_wochen) : la cascade arrive ici
    -- quand la ligne de la semaine est déjà partie ; le tag vient de source_key.
    left join public.plan_wochen w on w.id = b.woche_id
    cross join lateral (
      select coalesce(jsonb_agg(coalesce(sch.roh, 'null'::jsonb) order by t.t), '[]'::jsonb) as tage
        from generate_series(0, (select coalesce(max(x.wochentag), -1) from sch x)) as t(t)
        left join sch on sch.wochentag = t.t
    ) d
    cross join lateral (
      select coalesce(jsonb_agg(r.zeile order by r.pi), '[]'::jsonb) as zeilen
        from (select pi.pi, jsonb_agg(coalesce(zei.roh, 'null'::jsonb) order by t.t) as zeile
                from generate_series(0, b.zeilen_anzahl - 1) as pi(pi)
                cross join generate_series(0, 6) as t(t)
                left join zei on zei.wochentag = t.t and zei.zeilen_index = pi.pi
               group by pi.pi) r
    ) p
   where b.id = p_block;
  -- sans aucun jour, le Kasten a déjà été déposé avec ses Schichten
  -- (une suppression des schichten d'abord, dans une autre transaction)
  if v_blk is null or jsonb_array_length(v_blk -> 'd') = 0 then return; end if;
  perform public.papierkorb_plan_einlegen(v_tag, 'kasten', public.papierkorb_plan_kasten_id(v_blk), v_blk,
            public.papierkorb_plan_name(v_blk) || ' · ' || v_tag, p_quelle, v_ver, v_bi);
end $$;
revoke all on function public.papierkorb_plan_block_ablegen(uuid, text) from public, anon, authenticated;

create or replace function public.papierkorb_plan_zeile_weg()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  if coalesce(current_setting('josan.plan_kern', true), '') = 'on' then return old; end if;
  if tg_table_name = 'plan_bloecke' then
    perform public.papierkorb_plan_block_ablegen((to_jsonb(old) ->> 'id')::uuid, 'zeile_geloescht');
  else
    perform public.papierkorb_plan_block_ablegen((to_jsonb(old) ->> 'block_id')::uuid, 'zeile_geloescht');
  end if;
  return old;
end $$;
revoke all on function public.papierkorb_plan_zeile_weg() from public, anon, authenticated;

drop trigger if exists trg_93_plan_bloecke_papierkorb on public.plan_bloecke;
create trigger trg_93_plan_bloecke_papierkorb before delete on public.plan_bloecke
  for each row execute function public.papierkorb_plan_zeile_weg();
drop trigger if exists trg_93_schichten_papierkorb on public.schichten;
create trigger trg_93_schichten_papierkorb before delete on public.schichten
  for each row execute function public.papierkorb_plan_zeile_weg();

-- ① LE NOYAU, UNE FOIS
do $$
begin
  if to_regprocedure('public.plan_woche_schreiben_kern(text, jsonb, jsonb)') is null then
    alter function public.plan_woche_schreiben(text, jsonb, jsonb) rename to plan_woche_schreiben_kern;
  end if;
end $$;
revoke execute on function public.plan_woche_schreiben_kern(text, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.plan_woche_schreiben_kern(text, jsonb, jsonb) to service_role;

create or replace function public.plan_woche_schreiben(p_tag text, p_woche jsonb, p_gelesen jsonb default null)
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_tag    text := btrim(coalesce(p_tag, ''));
  v_w      public.plan_wochen%rowtype;
  v_blocks jsonb;
  v_kasten int[] := '{}';
  v_tage   jsonb := '[]'::jsonb;    -- [{bi, d, sid}]
  v_pers   jsonb := '[]'::jsonb;    -- [{bi, nbi}]
  v_alt    jsonb;
  v_r      jsonb;
  v_blk    jsonb;
  v_nblk   jsonb;
  x        jsonb;
  v_i      int;
  v_k      int;
  v_tagj   jsonb;
  v_ohne   int[];
  v_n_alt  int;
begin
  if not public.authorize('plan.write') or v_tag = '' or p_gelesen is null
     or p_woche is null or jsonb_typeof(p_woche) <> 'object' then
    return public.plan_woche_schreiben_kern(p_tag, p_woche, p_gelesen);
  end if;
  select * into v_w from public.plan_wochen where tag = v_tag for update;
  if not found or v_w.kopf is null then
    return public.plan_woche_schreiben_kern(p_tag, p_woche, p_gelesen);
  end if;
  v_blocks := public.als_array(p_woche -> 'blocks');

  with neu as (
    select (b.n - 1)::int as nbi, t.value as tag, t.value ->> 13 as sid
      from jsonb_array_elements(v_blocks) with ordinality b(value, n)
      cross join lateral jsonb_array_elements(public.als_array(b.value -> 'd')) t
     where jsonb_typeof(t.value) = 'array' and coalesce(t.value ->> 13, '') <> ''
  ), alt as (
    select pb.block_index as bi, pb.zeilen_anzahl, s.wochentag as d, s.sid, s.roh
      from public.plan_bloecke pb join public.schichten s on s.block_id = pb.id
     where pb.woche_id = v_w.id and coalesce(s.sid, '') <> ''
  ), paar as (
    select a.bi, min(n.nbi) as nbi, max(a.zeilen_anzahl) as za
      from alt a left join neu n on n.sid = a.sid group by a.bi
  )
  select coalesce((select array_agg(bi order by bi) from paar where nbi is null), '{}'),
         coalesce((select jsonb_agg(jsonb_build_object('bi', a.bi, 'd', a.d, 'sid', a.sid))
                     from alt a join neu n on n.sid = a.sid
                    where public.papierkorb_plan_tag_geplant(a.roh) and not public.papierkorb_plan_tag_geplant(n.tag)), '[]'),
         coalesce((select jsonb_agg(jsonb_build_object('bi', bi, 'nbi', nbi)) from paar
                    where nbi is not null
                      and jsonb_array_length(public.als_array(v_blocks -> nbi -> 'p')) < za), '[]')
    into v_kasten, v_tage, v_pers;

  -- Altbestand sans sid : seulement quand la semaine raccourcit ; un Kasten
  -- sans sid dont l'empreinte manque dans la nouvelle semaine, au plus autant
  -- que de Kästen en moins.
  select count(*) into v_n_alt from public.plan_bloecke pb where pb.woche_id = v_w.id;
  if jsonb_array_length(v_blocks) < v_n_alt then
    select coalesce(array_agg(pb.block_index order by pb.block_index), '{}') into v_ohne
      from public.plan_bloecke pb
     where pb.woche_id = v_w.id
       and not exists (select 1 from public.schichten s where s.block_id = pb.id and coalesce(s.sid, '') <> '')
       and not exists (select 1 from jsonb_array_elements(v_blocks) b
                        where public.plan_kasten_hash(b.value) is not distinct from pb.inhalt_hash);
    v_kasten := v_kasten || coalesce(v_ohne[1:greatest(v_n_alt - jsonb_array_length(v_blocks) - cardinality(v_kasten), 0)], '{}');
  end if;

  if cardinality(v_kasten) > 0 or jsonb_array_length(v_tage) > 0 or jsonb_array_length(v_pers) > 0 then
    v_alt := public.plan_woche_lesen(v_tag) -> 'woche' -> 'blocks';
  end if;

  perform set_config('josan.plan_kern', 'on', true);
  v_r := public.plan_woche_schreiben_kern(p_tag, p_woche, p_gelesen);
  perform set_config('josan.plan_kern', '', true);

  if v_alt is null or not coalesce((v_r ->> 'ok')::boolean, false) then
    return v_r;
  end if;

  foreach v_i in array v_kasten loop
    v_blk := v_alt -> v_i;
    perform public.papierkorb_plan_einlegen(v_tag, 'kasten', public.papierkorb_plan_kasten_id(v_blk), v_blk,
              public.papierkorb_plan_name(v_blk) || ' · ' || v_tag, 'plan_schreiben', v_w.version, v_i);
  end loop;
  for x in select value from jsonb_array_elements(v_tage) loop
    v_blk := v_alt -> ((x ->> 'bi')::int);
    v_k := (x ->> 'd')::int;
    v_tagj := jsonb_build_object('d', v_k, 'tag', v_blk -> 'd' -> v_k, 't', v_blk -> 't' -> v_k,
                'p', coalesce((select jsonb_agg(z.value -> v_k order by z.n)
                                 from jsonb_array_elements(public.als_array(v_blk -> 'p')) with ordinality z(value, n)), '[]'::jsonb),
                -- le matériel du jour (forme compacte : [tag, name, menge, status, standort])
                'm', coalesce((select jsonb_agg(mm.value order by mm.n)
                                 from jsonb_array_elements(public.als_array(v_blk -> 'm')) with ordinality mm(value, n)
                                where mm.value ->> 0 = v_k::text), '[]'::jsonb));
    perform public.papierkorb_plan_einlegen(v_tag, 'tag', x ->> 'sid', v_tagj,
              public.papierkorb_plan_name(v_blk) || ' · ' || v_tag || ' · Tag ' || (v_k + 1), 'plan_schreiben', v_w.version);
  end loop;
  for x in select value from jsonb_array_elements(v_pers) loop
    v_blk := v_alt -> ((x ->> 'bi')::int);
    v_nblk := v_blocks -> ((x ->> 'nbi')::int);
    -- les lignes de l'ancien Kasten qui ne se retrouvent pas dans le nouveau
    -- (multiensemble : une ligne identique restée compte une fois)
    for v_tagj, v_k in
      with alt_z as (
        select z.value, (z.n - 1)::int as i, row_number() over (partition by z.value order by z.n) as rang
          from jsonb_array_elements(public.als_array(v_blk -> 'p')) with ordinality z(value, n)
      ), neu_z as (
        select z.value, count(*) as anzahl from jsonb_array_elements(public.als_array(v_nblk -> 'p')) z group by z.value
      )
      select a.value, a.i from alt_z a left join neu_z n on n.value = a.value
       where a.rang > coalesce(n.anzahl, 0)
         and exists (select 1 from jsonb_array_elements(a.value) c
                      where jsonb_typeof(c) = 'array'
                        and (coalesce(btrim(c ->> 0), '') <> '' or coalesce(btrim(c ->> 1), '') <> ''
                             or coalesce(btrim(c ->> 2), '') <> ''))
       order by a.i
    loop
      perform public.papierkorb_plan_einlegen(v_tag, 'person', public.papierkorb_plan_erste_sid(v_blk),
                jsonb_build_object('zeile', v_tagj, 'index', v_k),
                public.papierkorb_plan_name(v_blk) || ' · ' || v_tag || ' · '
                  || coalesce((select nullif(btrim(c ->> 1), '') from jsonb_array_elements(v_tagj) c
                                where jsonb_typeof(c) = 'array' and coalesce(btrim(c ->> 1), '') <> '' limit 1),
                              (select nullif(btrim(c ->> 0), '') from jsonb_array_elements(v_tagj) c
                                where jsonb_typeof(c) = 'array' and coalesce(btrim(c ->> 0), '') <> '' limit 1),
                              'Personenzeile'),
                'plan_schreiben', v_w.version);
    end loop;
  end loop;
  return v_r;
end $$;
revoke execute on function public.plan_woche_schreiben(text, jsonb, jsonb) from public, anon;
grant execute on function public.plan_woche_schreiben(text, jsonb, jsonb) to authenticated, service_role;
comment on function public.plan_woche_schreiben(text, jsonb, jsonb) is
  'Wortlaut 532 : écrit la semaine compacte dans les tables, Kasten par Kasten, en une transaction, avec jugement par empreinte (kasten_geaendert, struktur_geaendert, erst_lesen). Le lundi passe par plan_montag (K14). Depuis le 22.10.2026 (CPU) : une Schicht, une ligne ou une Baustelle inchangée ne se réécrit plus. Depuis le 28.10.2026 (EXT-21) : enveloppe de plan_woche_schreiben_kern — ce qui se perd (Kasten, jour planifié, Personenzeile) va au Papierkorb.';

-- ③ RESTAURER
create or replace function public.papierkorb_plan_monat_zu(p_tag text)
returns boolean
language sql stable
security definer set search_path = public, pg_temp
as $$
  with m as (
    select distinct to_char(w.monday + g, 'YYYY-MM') as monat
      from public.plan_wochen w cross join generate_series(0, 6) g
     where w.tag = p_tag and w.monday is not null
  )
  select exists (select 1 from m join public.monatsabschluesse ma on ma.monat = m.monat
                  where ma.status = 'geschlossen' and ma.kanal = 'baustelle')
      or exists (select 1 from m join public.app_state a on a.key = 'state:monatsabschluss'
                  cross join lateral jsonb_each(case when a.value ~ '^\s*\{' then a.value::jsonb else '{}'::jsonb end) e
                  where e.key = m.monat and e.value ->> 'status' = 'geschlossen');
$$;
revoke all on function public.papierkorb_plan_monat_zu(text) from public, anon, authenticated;

do $$
begin
  if to_regprocedure('public.papierkorb_wiederherstellen_listen(uuid)') is null then
    alter function public.papierkorb_wiederherstellen(uuid) rename to papierkorb_wiederherstellen_listen;
  end if;
end $$;
revoke all on function public.papierkorb_wiederherstellen_listen(uuid) from public, anon, authenticated;

create or replace function public.papierkorb_wiederherstellen_innen(p_id uuid)
returns jsonb
language plpgsql volatile
security definer set search_path = public, pg_temp
as $$
declare
  p       public.papierkorb%rowtype;
  v_tag   text;
  v_lese  jsonb;
  v_woche jsonb;
  v_blocks jsonb;
  v_bi    int;
  v_d     int;
  v_k     int;
  v_r     jsonb;
  v_neu_bi int;
  k       public.papierkorb%rowtype;
  m       text[];
  v_id    text;
begin
  select * into p from public.papierkorb where id = p_id;
  -- F4 A : un LN « <semaine>|<bi> » supprimé AVEC son Kasten (même semaine et
  -- même bi, ±2 min) suit le Kasten : il attend sa restauration
  -- (kasten_zuerst), puis revient sous le NOUVEL bi du Kasten. Seule la clef
  -- « <semaine>|<bi> » change dans son texte ; le reste reste à l'octet.
  if found and p.domaene = 'ln' and p.wiederhergestellt_am is null and public.authorize('sonder.vollzugriff') then
    m := regexp_match(coalesce(p.eintrag_id, ''), '^(.+?)\|([0-9]+)(\|.*)?$');
    if m is not null then
      select * into k from public.papierkorb pk
       where pk.domaene = 'plan' and pk.teil = 'kasten'
         and pk.herkunft ->> 'tag' = m[1] and (pk.herkunft ->> 'bi')::int = m[2]::int
         and pk.entfernt_am between p.entfernt_am - interval '2 minutes' and p.entfernt_am + interval '2 minutes'
       order by abs(extract(epoch from pk.entfernt_am - p.entfernt_am)) limit 1;
      if found then
        if k.wiederhergestellt_am is null then
          return jsonb_build_object('ok', false, 'grund', 'kasten_zuerst');
        end if;
        v_neu_bi := (k.herkunft ->> 'neu_bi')::int;
        if v_neu_bi is not null and v_neu_bi <> m[2]::int then
          v_id := m[1] || '|' || v_neu_bi || coalesce(m[3], '');
          update public.papierkorb pk
             set eintrag_id = v_id,
                 daten_text = regexp_replace(pk.daten_text,
                   '"' || regexp_replace(m[1], '([.^$*+?()\[\]{}|\\-])', '\\\1', 'g') || '\|' || m[2] || '(?=["|])',
                   '"' || replace(m[1], '\', '\\') || '|' || v_neu_bi, 'g')
           where pk.id = p_id;
          update public.papierkorb pk set daten = pk.daten_text::jsonb where pk.id = p_id;
          v_r := public.papierkorb_wiederherstellen_listen(p_id);
          if not coalesce((v_r ->> 'ok')::boolean, false) then
            update public.papierkorb pk set eintrag_id = p.eintrag_id, daten_text = p.daten_text, daten = p.daten
             where pk.id = p_id;
            return v_r;
          end if;
          return v_r || jsonb_build_object('umgeschluesselt', jsonb_build_object('von', p.eintrag_id, 'nach', v_id));
        end if;
      end if;
    end if;
  end if;
  if not found or p.domaene <> 'plan' then
    return public.papierkorb_wiederherstellen_listen(p_id);
  end if;
  if not public.authorize('sonder.vollzugriff') then
    raise exception 'Papierkorb: Wiederherstellen nur für Administrator/Geschäftsführung'
      using errcode = '42501';
  end if;
  select * into p from public.papierkorb where id = p_id for update;
  if p.wiederhergestellt_am is not null then
    return jsonb_build_object('ok', false, 'grund', 'schon_wiederhergestellt');
  end if;
  if p.eintrag_id is null then
    return jsonb_build_object('ok', false, 'grund', 'ohne_id');
  end if;
  v_tag := substr(p.schluessel, length('plan:week:') + 1);
  perform 1 from public.plan_wochen w where w.tag = v_tag and w.deleted_at is null and w.kopf is not null for update;
  if not found then
    return jsonb_build_object('ok', false, 'grund', 'woche_fehlt');
  end if;
  if public.papierkorb_plan_monat_zu(v_tag) then
    return jsonb_build_object('ok', false, 'grund', 'monat_geschlossen');
  end if;
  v_lese := public.plan_woche_lesen(v_tag);
  v_woche := v_lese -> 'woche';
  if v_woche is null then
    return jsonb_build_object('ok', false, 'grund', 'woche_fehlt');
  end if;
  v_blocks := public.als_array(v_woche -> 'blocks');

  if p.teil = 'kasten' then
    if exists (select 1 from jsonb_array_elements(public.als_array(p.daten -> 'd')) t
                join public.schichten s on s.sid = t.value ->> 13
               where jsonb_typeof(t.value) = 'array' and coalesce(t.value ->> 13, '') <> '') then
      return jsonb_build_object('ok', false, 'grund', 'sid_vorhanden');
    end if;
    v_neu_bi := jsonb_array_length(v_blocks);
    v_blocks := v_blocks || jsonb_build_array(p.daten);
  else
    select (b.n - 1)::int, (t.n - 1)::int into v_bi, v_d
      from jsonb_array_elements(v_blocks) with ordinality b(value, n)
      cross join lateral jsonb_array_elements(public.als_array(b.value -> 'd')) with ordinality t(value, n)
     where jsonb_typeof(t.value) = 'array' and t.value ->> 13 = p.eintrag_id
     limit 1;
    if v_bi is null then
      return jsonb_build_object('ok', false, 'grund', 'schicht_fehlt');
    end if;
    if p.teil = 'tag' then
      if public.papierkorb_plan_tag_geplant(v_blocks -> v_bi -> 'd' -> v_d) then
        return jsonb_build_object('ok', false, 'grund', 'tag_belegt');
      end if;
      v_blocks := jsonb_set(v_blocks, array[v_bi::text, 'd', v_d::text], p.daten -> 'tag');
      if jsonb_typeof(v_blocks -> v_bi -> 't') = 'array' and p.daten -> 't' is not null then
        v_blocks := jsonb_set(v_blocks, array[v_bi::text, 't', v_d::text], p.daten -> 't');
      end if;
      if jsonb_array_length(public.als_array(p.daten -> 'm')) > 0 then
        v_blocks := jsonb_set(v_blocks, array[v_bi::text, 'm'],
          public.als_array(v_blocks -> v_bi -> 'm')
          || coalesce((select jsonb_agg(mm.value) from jsonb_array_elements(p.daten -> 'm') mm
                        where not (public.als_array(v_blocks -> v_bi -> 'm') @> jsonb_build_array(mm.value))), '[]'::jsonb));
      end if;
      for v_k in 0 .. least(jsonb_array_length(public.als_array(v_blocks -> v_bi -> 'p')),
                            jsonb_array_length(public.als_array(p.daten -> 'p'))) - 1 loop
        if jsonb_typeof(p.daten -> 'p' -> v_k) = 'array' then
          v_blocks := jsonb_set(v_blocks, array[v_bi::text, 'p', v_k::text, v_d::text], p.daten -> 'p' -> v_k);
        end if;
      end loop;
    elsif p.teil = 'person' then
      v_blocks := jsonb_set(v_blocks, array[v_bi::text, 'p'],
                    public.als_array(v_blocks -> v_bi -> 'p') || jsonb_build_array(p.daten -> 'zeile'));
    else
      return jsonb_build_object('ok', false, 'grund', 'unbekannt');
    end if;
  end if;

  v_r := public.plan_woche_schreiben(v_tag, v_woche || jsonb_build_object('blocks', v_blocks), v_lese -> 'gelesen');
  if not coalesce((v_r ->> 'ok')::boolean, false) then
    return jsonb_build_object('ok', false, 'grund', coalesce(v_r ->> 'code', 'kollision'));
  end if;
  update public.papierkorb
     set wiederhergestellt_am = now(), wiederhergestellt_von = auth.uid(),
         wiederhergestellt_version = (v_r ->> 'version')::bigint,
         herkunft = case when v_neu_bi is not null then coalesce(herkunft, '{}'::jsonb) || jsonb_build_object('neu_bi', v_neu_bi)
                         else herkunft end
   where id = p_id;
  return jsonb_build_object('ok', true, 'version', (v_r ->> 'version')::bigint, 'id', p.eintrag_id,
                            'tag', v_tag, 'teil', p.teil, 'bi', v_neu_bi);
end $$;
revoke all on function public.papierkorb_wiederherstellen_innen(uuid) from public, anon, authenticated;

-- ④ LA TRACE (Koordinator #20 6478885382, FRAGE C) : la fiche reste à
--   l'octet ; chaque restauration réussie écrit UNE ligne au Verlauf
--   (event_log, aktion papierkorb_wiederhergestellt) : « wiederhergestellt von
--   <Name> am <Zeit>, Grund … », en plus du Vermerk au Papierkorb.
create or replace function public.papierkorb_wiederherstellen(p_id uuid)
returns jsonb
language plpgsql volatile
security definer set search_path = public, pg_temp
as $$
declare
  v_r     jsonb;
  p       public.papierkorb%rowtype;
  v_name  text;
  v_rolle text;
  v_text  text;
begin
  v_r := public.papierkorb_wiederherstellen_innen(p_id);
  if not coalesce((v_r ->> 'ok')::boolean, false) then return v_r; end if;
  select * into p from public.papierkorb where id = p_id;
  select coalesce(nullif(btrim(m.name), ''), nullif(btrim(pr.name), ''), pr.email) into v_name
    from public.profiles pr left join public.mitarbeiter m on m.id = pr.mitarbeiter_uuid
   where pr.id = auth.uid();
  v_rolle := case when coalesce(current_setting('request.jwt.claims', true), '') = '' then 'service'
                  else array_to_string(public.aktuelle_rollen(), ',') end;
  v_text := 'wiederhergestellt von ' || coalesce(v_name, v_rolle, 'System') || ' am '
            || to_char(now() at time zone 'Europe/Berlin', 'DD.MM.YYYY HH24:MI')
            || coalesce(', Grund: ' || nullif(btrim(p.grund), ''), '');
  insert into public.event_log (am, typ, domaene, aktion, akteur, akteur_name, rolle, tabelle, ref_id, ref_text,
                                nachher, grund, payload, demo)
  values (now(), 'papierkorb.wiederhergestellt',
          case p.domaene when 'plan' then 'plan' when 'ln' then 'ln'
                         when 'antraege' then 'antraege' when 'sonstige_antraege' then 'antraege'
                         else 'verwaltung' end,
          'papierkorb_wiederhergestellt', auth.uid(), v_name, v_rolle, 'papierkorb', p.id,
          p.schluessel || ' · ' || coalesce(v_r ->> 'id', p.eintrag_id, ''),
          v_text, p.grund,
          jsonb_strip_nulls(jsonb_build_object('papierkorb_id', p.id, 'domaene', p.domaene, 'teil', p.teil,
            'schluessel', p.schluessel, 'eintrag_id', p.eintrag_id, 'version', v_r -> 'version',
            'entfernt_am', p.entfernt_am, 'umgeschluesselt', v_r -> 'umgeschluesselt')),
          p.schluessel like 'demo:%');
  return v_r;
end $$;
revoke all on function public.papierkorb_wiederherstellen(uuid) from public, anon;
grant execute on function public.papierkorb_wiederherstellen(uuid) to authenticated, service_role;
