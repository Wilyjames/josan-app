-- =============================================================================
-- 20261022130000_cpu_2210_plan_woche_schreiben_schneller.sql
-- CPU 22.10 : l'écriture de la semaine ne refait plus ce qui n'a pas changé.
-- =============================================================================
-- CE QUI A ÉTÉ MESURÉ. Staging, 22.10.2026, pg_stat_statements : 154 appels
-- réussis de plan_woche_schreiben, 691,6 ms en moyenne, 7 463,5 ms au plus,
-- pour un budget de 8 000 ms (statement_timeout d'authenticator). Le même
-- matin, deux navigateurs sur le staging ont reçu « canceling statement due
-- to statement timeout » sur la semaine 02.11-08.11.26.
--
-- OÙ PASSAIT LE TEMPS. Mesuré au staging dans des transactions annulées, sur
-- la semaine 05.10-11.10.26 (48 Kästen, 336 Schichten, 294 lignes) :
--   · plan_woche_lesen : 55 ms à chaud. Elle lisait la semaine CASE PAR CASE,
--     une sous-requête par jour et une par (ligne, jour) : environ 2 400
--     requêtes pour 48 Kästen. plan_woche_schreiben l'appelle à CHAQUE fin,
--     même quand rien n'est écrit.
--   · chaque ligne cherchait son Mitarbeiter en appliquant namens_schluessel
--     (une expression régulière) aux 198 fiches, deux fois par ligne :
--     1,2 à 2,6 ms par recherche, faute d'index sur cette expression.
--   · les upserts « on conflict do update » réécrivaient chaque Schicht et
--     chaque ligne du Kasten, MÊME INCHANGÉE : neuf déclencheurs par Schicht,
--     une ligne d'audit avec l'ancienne et la nouvelle ligne entières, un
--     événement temps réel (schichten est publiée) qui fait relire leurs
--     confirmations à tous les navigateurs. Et la Baustelle de chaque Kasten
--     écrit était réécrite pour son seul updated_at, verrou de ligne compris :
--     deux écritures de semaines DIFFÉRENTES qui partagent une Baustelle
--     s'attendaient l'une l'autre jusqu'au commit.
--   Écrire les 48 Kästen : 1 051 à 3 356 ms à chaud, sur un staging dont le
--   processeur est bridé (un million de lignes comptées en 320 à 650 ms).
--
-- CE QUE CE FICHIER POSE :
--   ① un index sur namens_schluessel(name) des Mitarbeiter vivants, la forme
--     exacte que les deux recherches de plan_woche_schreiben demandent
--     (vérifié au staging : Index Scan sur le plan générique) ;
--   ② plan_woche_lesen en UNE requête : les Schichten et les lignes de la
--     semaine sont lues une fois, puis rangées par Kasten, jour et rang. La
--     réponse est la même, au champ près (le banc la compare à l'ancienne) ;
--   ③ plan_woche_schreiben, la définition de K14 (20261011140000) à trois
--     gestes près :
--       a. une Baustelle déjà connue est LUE, plus réécrite ; l'insertion
--          garde son « on conflict » pour la course entre deux créations ;
--       b. l'upsert d'une Schicht ne réécrit que si une colonne change ; sinon
--          l'identifiant est relu par la clef ;
--       c. l'upsert d'une ligne, de même.
--     Le jugement Kasten par Kasten, le verrou de la semaine, les refus
--     nommés et la forme de la réponse ne bougent pas.
--
-- CE QUI CHANGE POUR UN LECTEUR. Une Schicht, une ligne ou une Baustelle que
-- l'écriture laisse identique ne reçoit plus de nouvel updated_at, ni de
-- ligne d'audit « update » où l'ancienne et la nouvelle valeur sont égales,
-- ni d'événement temps réel. Aucun lecteur du dépôt ne lit updated_at des
-- Baustellen ni ces audits vides (relevé du 22.10).
--
-- RIEN ICI NE TOUCHE AU statement_timeout (règle de la maison). Rejouable :
-- create or replace, if not exists.
-- =============================================================================


-- ---------------------------------------------------------------------------
-- ① L'index des noms. namens_schluessel est une fonction SQL immutable : le
--    planificateur la déplie des deux côtés, et l'index sert la recherche
--    telle que plan_woche_schreiben l'écrit (vivants seulement).
-- ---------------------------------------------------------------------------
create index if not exists mitarbeiter_namens_schluessel_idx
  on public.mitarbeiter (public.namens_schluessel(name))
  where deleted_at is null;


-- ---------------------------------------------------------------------------
-- ② La lecture, en une requête. Même réponse que 20261014170000 :
--    d : une case par jour de 0 au dernier jour écrit du Kasten, null pour un
--        jour sans Schicht ; p : zeilen_anzahl lignes de sept cases, null pour
--        une case sans ligne ; m : le matériel ; les empreintes dans l'ordre
--    des Kästen. Le droit se dit comme avant (kein_recht, sans exception).
-- ---------------------------------------------------------------------------
create or replace function public.plan_woche_lesen(p_tag text)
returns jsonb
language plpgsql stable
security definer set search_path = public, pg_temp
as $$
declare
  v_w      public.plan_wochen%rowtype;
  v_blocks jsonb;
  v_hashes jsonb;
begin
  -- 14.10.2026 : sans plan.select ni plan.write (Mitarbeiter, Statistiker…),
  -- la réponse est « pas de semaine lisible ici », nommée, sans exception.
  -- Le client lit alors la copie KV (planung.js, istRechtRefus / readWeek).
  if not (public.authorize('plan.select') or public.authorize('plan.write')) then
    return jsonb_build_object('woche', null, 'gelesen', null, 'version', null,
                              'grund', 'kein_recht');
  end if;
  select * into v_w from public.plan_wochen where tag = p_tag and deleted_at is null;
  if not found or v_w.kopf is null then
    return jsonb_build_object('woche', null, 'gelesen', null, 'version', null);
  end if;

  -- cpu_2210_eine_abfrage : les Schichten de la semaine une fois, leurs lignes
  -- une fois, puis le rangement. Plus une requête par case.
  with sch as (
    select s.id, s.block_id, s.wochentag, s.roh
      from public.schichten s
     where s.block_id in (select b.id from public.plan_bloecke b where b.woche_id = v_w.id)
  ), zei as (
    select sch.block_id, sch.wochentag, z.zeilen_index, z.roh
      from sch join public.schicht_zeilen z on z.schicht_id = sch.id
  )
  select coalesce(jsonb_agg(
           coalesce(b.kasten, '{}'::jsonb)
             || jsonb_build_object('d', d.tage, 'p', p.zeilen, 'm', coalesce(b.material, '[]'::jsonb))
           order by b.block_index), '[]'::jsonb),
         coalesce(jsonb_agg(to_jsonb(b.inhalt_hash) order by b.block_index), '[]'::jsonb)
    into v_blocks, v_hashes
    from public.plan_bloecke b
    cross join lateral (
      select coalesce(jsonb_agg(coalesce(sch.roh, 'null'::jsonb) order by t.t), '[]'::jsonb) as tage
        from generate_series(0, (select coalesce(max(x.wochentag), -1) from sch x where x.block_id = b.id)) as t(t)
        left join sch on sch.block_id = b.id and sch.wochentag = t.t
    ) d
    cross join lateral (
      select coalesce(jsonb_agg(r.zeile order by r.pi), '[]'::jsonb) as zeilen
        from (select pi.pi, jsonb_agg(coalesce(zei.roh, 'null'::jsonb) order by t.t) as zeile
                from generate_series(0, b.zeilen_anzahl - 1) as pi(pi)
                cross join generate_series(0, 6) as t(t)
                left join zei on zei.block_id = b.id and zei.wochentag = t.t and zei.zeilen_index = pi.pi
               group by pi.pi) r
    ) p
   where b.woche_id = v_w.id;

  return jsonb_build_object(
    'woche',   v_w.kopf || jsonb_build_object('blocks', v_blocks),
    'gelesen', jsonb_build_object('struktur', v_w.struktur_hash, 'bloecke', v_hashes),
    'version', v_w.version);
end $$;

revoke execute on function public.plan_woche_lesen(text) from public, anon;
grant execute on function public.plan_woche_lesen(text) to authenticated, service_role;
comment on function public.plan_woche_lesen(text) is
  'Wortlaut 532 : rend la semaine compacte (forme packWeek) relue des tables, et les empreintes lues à renvoyer à plan_woche_schreiben. Sans plan.select ni plan.write : { woche: null, grund: ''kein_recht'' }, sans exception (urgence 14.10.2026) — le client lit alors la copie KV. Depuis le 22.10.2026 (CPU) : une seule requête pour toute la semaine, plus une par case.';


-- ---------------------------------------------------------------------------
-- ③ L'écriture de la semaine : K14 (20261011140000), à trois gestes près,
--    chacun marqué cpu_2210 dans le corps.
-- ---------------------------------------------------------------------------
create or replace function public.plan_woche_schreiben(p_tag text, p_woche jsonb, p_gelesen jsonb default null)
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_tag       text := btrim(coalesce(p_tag, ''));
  v_monday    date;
  v_woche     uuid;
  v_war_da    boolean;
  v_struk_alt text;
  v_struk_neu text;
  v_blocks    jsonb := public.als_array(p_woche -> 'blocks');
  v_n_neu     int;
  v_n_alt     int;
  v_alt       text[];
  v_gel       jsonb := coalesce(p_gelesen -> 'bloecke', '[]'::jsonb);
  v_i         int;
  v_h_neu     text;
  v_h_alt     text;
  v_h_gel     text;
  v_konflikt  int[] := '{}';
  v_schreiben int[] := '{}';
  v_blk       jsonb;
  v_titel     text;
  v_bstkey    text;
  v_bst       uuid;
  v_block     uuid;
  v_d         int;
  v_tagj      jsonb;
  v_uhr       text;
  v_hm        text[];
  v_sid_row   uuid;
  v_pi        int;
  v_pz        jsonb;
  v_lese      jsonb;
  v_version   bigint;
begin
  if not public.authorize('plan.write') then
    raise exception 'Keine Berechtigung, den Wochenplan zu schreiben' using errcode = '42501';
  end if;
  if v_tag = '' or p_woche is null or jsonb_typeof(p_woche) <> 'object' then
    raise exception 'Woche fehlt oder ist kein Objekt' using errcode = '22023';
  end if;
  begin
    v_monday := public.plan_montag(p_woche ->> 'monday');
  exception when others then v_monday := null;
  end;
  if v_monday is null then
    return jsonb_build_object('ok', false, 'code', 'woche_ohne_montag', 'kaesten', '[]'::jsonb);
  end if;

  perform set_config('josan.intern', 'on', true);

  -- La semaine, verrouillée pour toute la transaction : deux écritures de la
  -- même semaine passent l'une après l'autre, jamais entrelacées.
  select id, struktur_hash, (kopf is not null) into v_woche, v_struk_alt, v_war_da
    from public.plan_wochen where tag = v_tag for update;
  if not found then
    insert into public.plan_wochen (tag, monday, source_key)
    values (v_tag, v_monday, 'plan:week:' || v_tag)
    on conflict (tag) do nothing;
    select id, struktur_hash, (kopf is not null) into v_woche, v_struk_alt, v_war_da
      from public.plan_wochen where tag = v_tag for update;
  end if;
  v_war_da := coalesce(v_war_da, false);

  if v_war_da and p_gelesen is null then
    perform set_config('josan.intern', '', true);
    v_lese := public.plan_woche_lesen(v_tag);
    return jsonb_build_object('ok', false, 'code', 'erst_lesen', 'kaesten', '[]'::jsonb,
      'woche', v_lese -> 'woche', 'gelesen', v_lese -> 'gelesen');
  end if;

  select coalesce(array_agg(inhalt_hash order by block_index), '{}') into v_alt
    from public.plan_bloecke where woche_id = v_woche;
  v_n_alt := coalesce(array_length(v_alt, 1), 0);
  v_n_neu := jsonb_array_length(v_blocks);
  v_struk_neu := public.plan_struktur_hash(p_woche);

  -- LA STRUCTURE D'ABORD. L'identité d'un Kasten est sa place (block_index) :
  -- si quelqu'un a ajouté, retiré ou réordonné des Kästen depuis la lecture,
  -- les places du client ne désignent plus les mêmes Kästen, et rien ne peut
  -- s'écrire sans relire.
  if v_war_da and v_struk_alt is distinct from (p_gelesen ->> 'struktur') then
    perform set_config('josan.intern', '', true);
    v_lese := public.plan_woche_lesen(v_tag);
    return jsonb_build_object('ok', false, 'code', 'struktur_geaendert', 'kaesten', '[]'::jsonb,
      'woche', v_lese -> 'woche', 'gelesen', v_lese -> 'gelesen');
  end if;

  -- PUIS LE JUGEMENT, KASTEN PAR KASTEN. Un Kasten n'est écrit que si CE
  -- client l'a changé par rapport à ce qu'il a lu ; s'il ne l'a pas touché, la
  -- version du serveur reste, même si sa copie est périmée (un autre a pu
  -- l'écrire entre-temps). On ne refuse QUE si le client change un Kasten
  -- qu'un autre a changé depuis la lecture.
  for v_i in 0..(greatest(v_n_neu, v_n_alt) - 1) loop
    v_h_neu := case when v_i < v_n_neu then public.plan_kasten_hash(v_blocks -> v_i) else null end;
    v_h_alt := case when v_i < v_n_alt then v_alt[v_i + 1] else null end;
    v_h_gel := v_gel ->> v_i;
    if not v_war_da then
      if v_h_neu is distinct from v_h_alt then v_schreiben := v_schreiben || v_i; end if;
      continue;
    end if;
    if v_h_neu is not distinct from v_h_gel then continue; end if;   -- pas touché par ce client
    if v_h_neu is not distinct from v_h_alt then continue; end if;   -- déjà ainsi au serveur
    if v_h_alt is distinct from v_h_gel then
      v_konflikt := v_konflikt || v_i;
    else
      v_schreiben := v_schreiben || v_i;
    end if;
  end loop;
  if cardinality(v_konflikt) > 0 then
    perform set_config('josan.intern', '', true);
    v_lese := public.plan_woche_lesen(v_tag);
    return jsonb_build_object('ok', false, 'code', 'kasten_geaendert', 'kaesten', to_jsonb(v_konflikt),
      'woche', v_lese -> 'woche', 'gelesen', v_lese -> 'gelesen');
  end if;

  -- Les Kästen à écrire.
  foreach v_i in array v_schreiben loop
    if v_i >= v_n_neu then continue; end if;   -- les Kästen retirés plus bas
    v_blk := v_blocks -> v_i;
    if jsonb_typeof(v_blk) <> 'object' then v_blk := '{}'::jsonb; end if;

    select btrim(t.value #>> '{}') into v_titel
      from jsonb_array_elements(public.als_array(v_blk -> 't')) as t
     where jsonb_typeof(t.value) = 'string' and nullif(btrim(t.value #>> '{}'), '') is not null
     limit 1;
    v_bstkey := public.baustelle_schluessel(v_titel, v_blk ->> 'a');
    if v_bstkey = 'bst:ohne-namen' then v_bstkey := 'bst:woche-' || v_tag || '-b' || v_i; end if;
    -- cpu_2210_baustelle_gelesen : une Baustelle connue se lit, elle ne se
    -- réécrit plus pour son seul updated_at (verrou, audit, temps réel).
    select b.id into v_bst from public.baustellen b where b.source_key = v_bstkey;
    if not found then
      insert into public.baustellen as b (source_key, name, adresse, auftrag_nr)
      values (v_bstkey,
              coalesce(nullif(v_titel, ''), nullif(btrim(coalesce(v_blk ->> 'a', '')), ''),
                       'Baustelle ' || v_tag || ' #' || (v_i + 1)),
              nullif(btrim(coalesce(v_blk ->> 'a', '')), ''),
              nullif(btrim(coalesce(v_blk ->> 'rn', '')), ''))
      on conflict (source_key) do update set updated_at = now()
      returning b.id into v_bst;
    end if;

    insert into public.plan_bloecke as pb (woche_id, block_index, baustelle_id, adresse, rechnung_nr,
      source_key, kasten, material, zeilen_anzahl, inhalt_hash)
    values (v_woche, v_i, v_bst,
            nullif(btrim(coalesce(v_blk ->> 'a', '')), ''),
            nullif(btrim(coalesce(v_blk ->> 'rn', '')), ''),
            'plan:' || v_tag || ':b' || v_i,
            v_blk - 'd' - 'p' - 'm',
            public.als_array(v_blk -> 'm'),
            jsonb_array_length(public.als_array(v_blk -> 'p')),
            public.plan_kasten_hash(v_blk))
    on conflict (woche_id, block_index) do update set
      baustelle_id = excluded.baustelle_id, adresse = excluded.adresse,
      rechnung_nr = excluded.rechnung_nr, source_key = excluded.source_key,
      kasten = excluded.kasten, material = excluded.material,
      zeilen_anzahl = excluded.zeilen_anzahl, inhalt_hash = excluded.inhalt_hash,
      updated_at = now()
    returning pb.id into v_block;

    -- les jours : mis à jour SUR PLACE par leur clef (plan:<tag>:b<i>:t<jour>),
    -- jamais supprimés puis recréés, pour que ce qui pointe vers une Schicht
    -- (Bestätigungen, LN, chat) garde sa cible.
    for v_d in 0..(jsonb_array_length(public.als_array(v_blk -> 'd')) - 1) loop
      v_tagj := (v_blk -> 'd') -> v_d;
      if jsonb_typeof(v_tagj) <> 'array' then v_tagj := '[]'::jsonb; end if;
      v_uhr := btrim(coalesce(v_tagj ->> 0, ''));
      v_hm  := array(select m[1] from regexp_matches(v_uhr, '([0-9]{1,2}:[0-9]{2})', 'g') as m);
      insert into public.schichten as s (
        source_key, baustelle_id, datum, von, bis, typ, status, kritisch,
        woche_id, block_id, block_index, wochentag, uhrzeit_text,
        kunde, auftrag_nr, ln_nr, lohn_nr, rechnung_nr,
        treffpunkt, ansprechpartner, projekt_nr, share_id, sap_nr,
        status_v1, kritisch_v1, sid, roh, belegt)
      values (
        'plan:' || v_tag || ':b' || v_i || ':t' || v_d,
        v_bst, v_monday + v_d,
        case when coalesce(array_length(v_hm, 1), 0) >= 1 then v_hm[1]::time end,
        case when coalesce(array_length(v_hm, 1), 0) >= 2 then v_hm[2]::time end,
        nullif(btrim(coalesce((v_blk -> 't') ->> v_d, '')), ''),
        (case btrim(coalesce(v_tagj ->> 6, ''))
           when 'Erfolgreich'              then 'abgeschlossen'
           when 'Ausfallschicht bezahlt'   then 'ausfall_bezahlt'
           when 'Ausfallschicht unbezahlt' then 'ausfall_unbezahlt'
           when 'Storniert'                then 'storniert'
           else 'geplant' end)::public.schicht_status,
        upper(btrim(coalesce(v_tagj ->> 7, ''))) = 'JA',
        v_woche, v_block, v_i, v_d, nullif(v_uhr, ''),
        nullif(btrim(coalesce(v_tagj ->> 1, '')), ''),
        nullif(btrim(coalesce(v_tagj ->> 2, '')), ''),
        nullif(btrim(coalesce(v_tagj ->> 3, '')), ''),
        nullif(btrim(coalesce(v_tagj ->> 4, '')), ''),
        nullif(btrim(coalesce(v_tagj ->> 5, '')), ''),
        nullif(btrim(coalesce(v_tagj ->> 8, '')), ''),
        nullif(btrim(coalesce(v_tagj ->> 9, '')), ''),
        nullif(btrim(coalesce(v_tagj ->> 10, '')), ''),
        nullif(btrim(coalesce(v_tagj ->> 11, '')), ''),
        nullif(btrim(coalesce(v_tagj ->> 12, '')), ''),
        nullif(btrim(coalesce(v_tagj ->> 6, '')), ''),
        nullif(btrim(coalesce(v_tagj ->> 7, '')), ''),
        nullif(btrim(coalesce(v_tagj ->> 13, '')), ''),
        (v_blk -> 'd') -> v_d,
        nullif(v_uhr, '') is not null
          or nullif(btrim(coalesce(v_tagj ->> 1, '')), '') is not null
          or nullif(btrim(coalesce(v_tagj ->> 2, '')), '') is not null
          or exists (select 1 from jsonb_array_elements(public.als_array(v_blk -> 'p')) as pp
                      where jsonb_typeof(pp.value -> v_d) = 'array'
                        and (nullif(btrim(coalesce(pp.value -> v_d ->> 1, '')), '') is not null
                          or nullif(btrim(coalesce(pp.value -> v_d ->> 2, '')), '') is not null)))
      on conflict (source_key) do update set
        baustelle_id = excluded.baustelle_id, datum = excluded.datum,
        von = excluded.von, bis = excluded.bis, typ = excluded.typ,
        status = excluded.status, kritisch = excluded.kritisch,
        woche_id = excluded.woche_id, block_id = excluded.block_id,
        block_index = excluded.block_index, wochentag = excluded.wochentag,
        uhrzeit_text = excluded.uhrzeit_text, kunde = excluded.kunde,
        auftrag_nr = excluded.auftrag_nr, ln_nr = excluded.ln_nr,
        lohn_nr = excluded.lohn_nr, rechnung_nr = excluded.rechnung_nr,
        treffpunkt = excluded.treffpunkt, ansprechpartner = excluded.ansprechpartner,
        projekt_nr = excluded.projekt_nr, share_id = excluded.share_id,
        sap_nr = excluded.sap_nr, status_v1 = excluded.status_v1,
        kritisch_v1 = excluded.kritisch_v1, sid = excluded.sid,
        roh = excluded.roh, belegt = excluded.belegt, updated_at = now()
      -- cpu_2210_schicht_nur_wenn_anders : une Schicht inchangée ne se
      -- réécrit pas (neuf déclencheurs, un audit, un événement temps réel).
      where (s.baustelle_id, s.datum, s.von, s.bis, s.typ, s.status, s.kritisch,
             s.woche_id, s.block_id, s.block_index, s.wochentag, s.uhrzeit_text,
             s.kunde, s.auftrag_nr, s.ln_nr, s.lohn_nr, s.rechnung_nr,
             s.treffpunkt, s.ansprechpartner, s.projekt_nr, s.share_id, s.sap_nr,
             s.status_v1, s.kritisch_v1, s.sid, s.roh, s.belegt)
            is distinct from
            (excluded.baustelle_id, excluded.datum, excluded.von, excluded.bis, excluded.typ,
             excluded.status, excluded.kritisch,
             excluded.woche_id, excluded.block_id, excluded.block_index, excluded.wochentag,
             excluded.uhrzeit_text,
             excluded.kunde, excluded.auftrag_nr, excluded.ln_nr, excluded.lohn_nr, excluded.rechnung_nr,
             excluded.treffpunkt, excluded.ansprechpartner, excluded.projekt_nr, excluded.share_id,
             excluded.sap_nr,
             excluded.status_v1, excluded.kritisch_v1, excluded.sid, excluded.roh, excluded.belegt)
      returning s.id into v_sid_row;
      if not found then
        select s.id into v_sid_row from public.schichten s
         where s.source_key = 'plan:' || v_tag || ':b' || v_i || ':t' || v_d;
      end if;

      -- les lignes de ce jour : sur place par (Schicht, rang), et les rangs
      -- qui n'existent plus ce jour-là sont retirés.
      for v_pi in 0..(jsonb_array_length(public.als_array(v_blk -> 'p')) - 1) loop
        v_pz := ((v_blk -> 'p') -> v_pi) -> v_d;
        if v_pz is null or jsonb_typeof(v_pz) <> 'array' then
          delete from public.schicht_zeilen where schicht_id = v_sid_row and zeilen_index = v_pi;
          continue;
        end if;
        insert into public.schicht_zeilen as z (
          schicht_id, zeilen_index, funktion, gemeldet_name, abgerechnet_name,
          gemeldet_mitarbeiter_id, abgerechnet_mitarbeiter_id,
          gemeldet_kv_id, abgerechnet_kv_id, mit_auto, zweitfunktion, lnw_buchstabe,
          source_key, roh)
        values (
          v_sid_row, v_pi,
          nullif(btrim(coalesce(v_pz ->> 0, '')), ''),
          nullif(btrim(coalesce(v_pz ->> 1, '')), ''),
          nullif(btrim(coalesce(v_pz ->> 2, '')), ''),
          (select m.id from public.mitarbeiter m
            where nullif(btrim(coalesce(v_pz ->> 1, '')), '') is not null
              and public.namens_schluessel(m.name) = public.namens_schluessel(v_pz ->> 1)
              and m.deleted_at is null limit 1),
          (select m.id from public.mitarbeiter m
            where nullif(btrim(coalesce(v_pz ->> 2, '')), '') is not null
              and public.namens_schluessel(m.name) = public.namens_schluessel(v_pz ->> 2)
              and m.deleted_at is null limit 1),
          nullif(btrim(coalesce(v_pz ->> 4, '')), ''),
          nullif(btrim(coalesce(v_pz ->> 5, '')), ''),
          upper(btrim(coalesce(v_pz ->> 3, ''))) in ('X', 'JA', 'TRUE', '1'),
          nullif(btrim(coalesce(v_pz ->> 6, '')), ''),
          nullif(btrim(coalesce(v_pz ->> 7, '')), ''),
          'plan:' || v_tag || ':b' || v_i || ':t' || v_d || ':p' || v_pi,
          v_pz)
        on conflict (schicht_id, zeilen_index) do update set
          funktion = excluded.funktion, gemeldet_name = excluded.gemeldet_name,
          abgerechnet_name = excluded.abgerechnet_name,
          gemeldet_mitarbeiter_id = excluded.gemeldet_mitarbeiter_id,
          abgerechnet_mitarbeiter_id = excluded.abgerechnet_mitarbeiter_id,
          gemeldet_kv_id = excluded.gemeldet_kv_id, abgerechnet_kv_id = excluded.abgerechnet_kv_id,
          mit_auto = excluded.mit_auto, zweitfunktion = excluded.zweitfunktion,
          lnw_buchstabe = excluded.lnw_buchstabe, source_key = excluded.source_key,
          roh = excluded.roh, updated_at = now()
        -- cpu_2210_zeile_nur_wenn_anders : une ligne inchangée ne se réécrit pas.
        where (z.funktion, z.gemeldet_name, z.abgerechnet_name,
               z.gemeldet_mitarbeiter_id, z.abgerechnet_mitarbeiter_id,
               z.gemeldet_kv_id, z.abgerechnet_kv_id, z.mit_auto, z.zweitfunktion,
               z.lnw_buchstabe, z.source_key, z.roh)
              is distinct from
              (excluded.funktion, excluded.gemeldet_name, excluded.abgerechnet_name,
               excluded.gemeldet_mitarbeiter_id, excluded.abgerechnet_mitarbeiter_id,
               excluded.gemeldet_kv_id, excluded.abgerechnet_kv_id, excluded.mit_auto,
               excluded.zweitfunktion, excluded.lnw_buchstabe, excluded.source_key, excluded.roh);
      end loop;
      delete from public.schicht_zeilen
       where schicht_id = v_sid_row
         and zeilen_index >= jsonb_array_length(public.als_array(v_blk -> 'p'));
    end loop;
    -- les jours au-delà de ceux que le Kasten porte
    delete from public.schichten
     where block_id = v_block and wochentag >= jsonb_array_length(public.als_array(v_blk -> 'd'));
  end loop;

  -- Les Kästen retirés de la semaine, et SEULEMENT quand ce client a changé la
  -- structure (la structure du serveur, elle, a été jugée égale à la lecture
  -- plus haut). La cascade emporte leurs Schichten et leurs lignes.
  if v_struk_neu is distinct from v_struk_alt then
    delete from public.plan_bloecke where woche_id = v_woche and block_index >= v_n_neu;
  end if;

  update public.plan_wochen
     set monday = v_monday, kopf = p_woche - 'blocks', struktur_hash = v_struk_neu,
         version = version + 1, updated_at = now()
   where id = v_woche
   returning version into v_version;

  perform set_config('josan.intern', '', true);
  v_lese := public.plan_woche_lesen(v_tag);
  return jsonb_build_object('ok', true, 'version', v_version,
    'geschrieben', to_jsonb(v_schreiben),
    'woche', v_lese -> 'woche', 'gelesen', v_lese -> 'gelesen');
end $$;

revoke execute on function public.plan_woche_schreiben(text, jsonb, jsonb) from public, anon;
grant execute on function public.plan_woche_schreiben(text, jsonb, jsonb) to authenticated, service_role;
comment on function public.plan_woche_schreiben(text, jsonb, jsonb) is
  'Wortlaut 532 : écrit la semaine compacte dans les tables, Kasten par Kasten, en une transaction, avec jugement par empreinte (kasten_geaendert, struktur_geaendert, erst_lesen). Le lundi passe par plan_montag (K14). Depuis le 22.10.2026 (CPU) : une Schicht, une ligne ou une Baustelle inchangée ne se réécrit plus.';


-- ---------------------------------------------------------------------------
-- ④ Auto-contrôle : la migration se relit elle-même.
-- ---------------------------------------------------------------------------
do $$
begin
  if to_regclass('public.mitarbeiter_namens_schluessel_idx') is null then
    raise exception 'cpu 2210 : l''index des noms des Mitarbeiter manque';
  end if;
  if not exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
                  where n.nspname = 'public' and p.proname = 'plan_woche_lesen'
                    and p.prosrc like '%cpu_2210_eine_abfrage%'
                    and p.prosrc like '%kein_recht%') then
    raise exception 'cpu 2210 : plan_woche_lesen n''est pas la lecture en une requête';
  end if;
  if not exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
                  where n.nspname = 'public' and p.proname = 'plan_woche_schreiben'
                    and p.prosrc like '%cpu_2210_baustelle_gelesen%'
                    and p.prosrc like '%cpu_2210_schicht_nur_wenn_anders%'
                    and p.prosrc like '%cpu_2210_zeile_nur_wenn_anders%'
                    and p.prosrc like '%public.plan_montag(%') then
    raise exception 'cpu 2210 : plan_woche_schreiben n''est pas celle de ce fichier';
  end if;
end $$;
