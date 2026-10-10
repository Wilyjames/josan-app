-- =============================================================================
-- 20261010100000_w532_plan_woche_schreiben.sql
-- Wortlaut 532, domaine 1 : la semaine du planning s'écrit dans les tables,
-- en UNE transaction, Kasten par Kasten.
-- =============================================================================
-- « migrer domaine par domaine, avec des identifiants stables, une source de
-- vérité explicite et des opérations serveur transactionnelles » (10.10.2026).
-- Concept : docs/KONZEPT-TABELLEN-MIGRATION-2026-10-10.md, §3.
--
-- CE QUE M1 (20260912140000) A POSÉ ET QUE CE FICHIER NE REFAIT PAS : les
-- tables plan_wochen, plan_bloecke, schicht_zeilen, les colonnes nommées de
-- schichten, l'interrupteur planung_lesequelle. Lu le 10.10 : présentes dans
-- les deux mondes, vides en production, tous les interrupteurs à « kv ».
--
-- CE QUE CE FICHIER AJOUTE :
--   ① les cases qui manquaient pour un aller-retour SANS PERTE : chaque ligne
--     garde sa forme compacte d'origine (celle de packWeek, src/lib/woche.js),
--     à côté des colonnes nommées qui servent aux requêtes ;
--   ② l'empreinte de chaque Kasten (inhalt_hash) et de la structure de la
--     semaine (struktur_hash) : le GRAIN DE LA CONCURRENCE EST LE KASTEN ;
--   ③ plan_woche_schreiben : une transaction, refus nommé si un Kasten que ce
--     geste change a été changé par un autre depuis la lecture ;
--   ④ plan_woche_lesen : la semaine relue, dans la forme exacte que
--     unpackWeek attend, avec les empreintes lues.
--
-- CE FICHIER NE BASCULE RIEN : read_from.planung reste « kv ». Il est
-- idempotent (add column if not exists, create or replace).
-- =============================================================================


-- ---------------------------------------------------------------------------
-- ① Les cases de l'aller-retour.
--    plan_wochen.kopf     : la semaine compacte SANS ses Kästen (tag, monday,
--                           rf = ordre manuel des lignes, et toute clé future).
--    plan_bloecke.kasten  : le Kasten compact SANS d, p et m (a, rn, t, n, e,
--                           zl, sp, sl, et toute clé future).
--    plan_bloecke.material: la liste m du Kasten, telle quelle (grain : le Kasten).
--    plan_bloecke.zeilen_anzahl : le nombre de lignes d'Einsatz du Kasten, pour
--                           rendre aussi les lignes entièrement vides.
--    schichten.roh        : la case du jour (d[jour]) telle quelle, sid compris.
--    schichten.belegt     : un jour vide est gardé (son sid en dépend) mais il
--                           se distingue d'une Schicht réelle pour les lecteurs.
--    schicht_zeilen.roh   : la case de la ligne ce jour-là (p[ligne][jour]).
-- ---------------------------------------------------------------------------
alter table public.plan_wochen
  add column if not exists kopf           jsonb,
  add column if not exists struktur_hash  text,
  add column if not exists version        bigint not null default 0;

alter table public.plan_bloecke
  add column if not exists kasten         jsonb,
  add column if not exists material       jsonb,
  add column if not exists zeilen_anzahl  int not null default 0,
  add column if not exists inhalt_hash    text;

alter table public.schichten
  add column if not exists sid     text,
  add column if not exists roh     jsonb,
  add column if not exists belegt  boolean;

alter table public.schicht_zeilen
  add column if not exists roh            jsonb,
  add column if not exists zweitfunktion  text,
  add column if not exists lnw_buchstabe  text;

create index if not exists schichten_sid_idx on public.schichten (sid);

comment on column public.plan_bloecke.inhalt_hash is
  'Wortlaut 532 : empreinte md5 du Kasten compact (jsonb canonique). Le client envoie celle qu''il a lue ; plan_woche_schreiben refuse si elle a changé pour un Kasten que le geste modifie. Le grain de la concurrence est le Kasten.';
comment on column public.schichten.roh is
  'Wortlaut 532 : la case du jour telle que packWeek l''écrit (sid, Zusatz, marques, Stand compris). La lecture la rend telle quelle : aller-retour sans perte.';


-- ---------------------------------------------------------------------------
-- ② Les empreintes. jsonb::text est canonique (clés triées, espaces fixes) :
--    deux Kästen égaux au champ près ont la même empreinte.
-- ---------------------------------------------------------------------------
create or replace function public.plan_kasten_hash(p_kasten jsonb)
returns text
language sql immutable
set search_path = public, pg_temp
as $$ select md5(coalesce(p_kasten, 'null'::jsonb)::text) $$;

create or replace function public.plan_struktur_hash(p_woche jsonb)
returns text
language sql immutable
set search_path = public, pg_temp
as $$
  select md5(jsonb_build_object(
    'n',  jsonb_array_length(public.als_array(p_woche -> 'blocks')),
    'rf', coalesce(p_woche -> 'rf', 'null'::jsonb))::text)
$$;


-- ---------------------------------------------------------------------------
-- ④ La lecture : la semaine compacte, et ce qui a été lu.
--    Rend { woche: {...packWeek...}, gelesen: { struktur, bloecke: [h0, h1…] },
--           version } ou { woche: null } si la semaine n'est pas dans les tables.
-- ---------------------------------------------------------------------------
create or replace function public.plan_woche_lesen(p_tag text)
returns jsonb
language plpgsql stable
security definer set search_path = public, pg_temp
as $$
declare
  v_w      public.plan_wochen%rowtype;
  v_blocks jsonb := '[]'::jsonb;
  v_hashes jsonb := '[]'::jsonb;
  v_b      record;
  v_d      jsonb;
  v_p      jsonb;
  v_pi     int;
  v_zeile  jsonb;
  v_t      int;
  v_max    int;
begin
  if not (public.authorize('plan.select') or public.authorize('plan.write')) then
    raise exception 'Keine Berechtigung, den Wochenplan zu lesen' using errcode = '42501';
  end if;
  select * into v_w from public.plan_wochen where tag = p_tag and deleted_at is null;
  if not found or v_w.kopf is null then
    return jsonb_build_object('woche', null, 'gelesen', null, 'version', null);
  end if;

  for v_b in
    select * from public.plan_bloecke where woche_id = v_w.id order by block_index
  loop
    -- les jours, dans l'ordre, jusqu'au dernier jour stocké
    select coalesce(max(wochentag), -1) into v_max from public.schichten where block_id = v_b.id;
    v_d := '[]'::jsonb;
    for v_t in 0..v_max loop
      v_d := v_d || jsonb_build_array(coalesce(
        (select s.roh from public.schichten s where s.block_id = v_b.id and s.wochentag = v_t),
        'null'::jsonb));
    end loop;
    -- les lignes d'Einsatz : zeilen_anzahl lignes, sept cases chacune
    v_p := '[]'::jsonb;
    for v_pi in 0..(v_b.zeilen_anzahl - 1) loop
      v_zeile := '[]'::jsonb;
      for v_t in 0..6 loop
        v_zeile := v_zeile || jsonb_build_array(coalesce(
          (select z.roh from public.schicht_zeilen z join public.schichten s on s.id = z.schicht_id
            where s.block_id = v_b.id and s.wochentag = v_t and z.zeilen_index = v_pi),
          'null'::jsonb));
      end loop;
      v_p := v_p || jsonb_build_array(v_zeile);
    end loop;
    v_blocks := v_blocks || jsonb_build_array(
      coalesce(v_b.kasten, '{}'::jsonb)
        || jsonb_build_object('d', v_d, 'p', v_p, 'm', coalesce(v_b.material, '[]'::jsonb)));
    v_hashes := v_hashes || to_jsonb(v_b.inhalt_hash);
  end loop;

  return jsonb_build_object(
    'woche',   v_w.kopf || jsonb_build_object('blocks', v_blocks),
    'gelesen', jsonb_build_object('struktur', v_w.struktur_hash, 'bloecke', v_hashes),
    'version', v_w.version);
end $$;


-- ---------------------------------------------------------------------------
-- ③ L'écriture. Une transaction (la fonction EST la transaction).
--
--    p_woche   : la semaine compacte (packWeek).
--    p_gelesen : ce que le client a lu ({ struktur, bloecke: [...] }), rendu
--                par plan_woche_lesen ou par la dernière écriture. NULL n'est
--                admis que pour une semaine absente des tables (premier dépôt).
--
--    Rend { ok: true, version, geschrieben: [indices], woche, gelesen }
--      ou { ok: false, code, kaesten: [indices], woche, gelesen } : le refus
--      porte l'état du serveur, pour que l'écran relise sans requête de plus.
--
--    Codes : woche_ohne_montag · erst_lesen · kasten_geaendert ·
--            struktur_geaendert.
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
    v_monday := (nullif(p_woche ->> 'monday', ''))::timestamptz::date;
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
    insert into public.baustellen as b (source_key, name, adresse, auftrag_nr)
    values (v_bstkey,
            coalesce(nullif(v_titel, ''), nullif(btrim(coalesce(v_blk ->> 'a', '')), ''),
                     'Baustelle ' || v_tag || ' #' || (v_i + 1)),
            nullif(btrim(coalesce(v_blk ->> 'a', '')), ''),
            nullif(btrim(coalesce(v_blk ->> 'rn', '')), ''))
    on conflict (source_key) do update set updated_at = now()
    returning b.id into v_bst;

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
      returning s.id into v_sid_row;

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
          roh = excluded.roh, updated_at = now();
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


-- ---------------------------------------------------------------------------
-- Droits : les deux portes sont ouvertes aux comptes connectés, et jugent
-- elles-mêmes (plan.write / plan.select). Jamais à anon.
-- ---------------------------------------------------------------------------
revoke execute on function public.plan_woche_schreiben(text, jsonb, jsonb) from public, anon;
revoke execute on function public.plan_woche_lesen(text) from public, anon;
-- Les deux empreintes : calculs purs, sans table, mais pas pour PUBLIC non
-- plus (règle de la maison : search_path fixé, aucun droit venu de PUBLIC).
revoke execute on function public.plan_kasten_hash(jsonb) from public, anon;
revoke execute on function public.plan_struktur_hash(jsonb) from public, anon;
grant execute on function public.plan_woche_schreiben(text, jsonb, jsonb) to authenticated, service_role;
grant execute on function public.plan_woche_lesen(text) to authenticated, service_role;
grant execute on function public.plan_kasten_hash(jsonb) to authenticated, service_role;
grant execute on function public.plan_struktur_hash(jsonb) to authenticated, service_role;

comment on function public.plan_woche_schreiben(text, jsonb, jsonb) is
  'Wortlaut 532 : écrit la semaine compacte dans les tables en UNE transaction, Kasten par Kasten. Refuse (ok:false, code, kaesten, et l''état du serveur) si un Kasten que le geste change a été changé depuis la lecture. Ne bascule rien : read_from.planung reste ce qu''il est.';
comment on function public.plan_woche_lesen(text) is
  'Wortlaut 532 : rend la semaine compacte (forme packWeek) relue des tables, et les empreintes lues à renvoyer à plan_woche_schreiben.';
