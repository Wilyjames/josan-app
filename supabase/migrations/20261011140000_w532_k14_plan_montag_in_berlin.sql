-- =============================================================================
-- 20261011140000_w532_k14_plan_montag_in_berlin.sql
-- Wortlaut 532, LAUF 4, lot K14 : le lundi du plan se lit à Berlin.
-- =============================================================================
-- CE QUI A ÉTÉ MESURÉ. Relevé du staging du 11.10.2026 (LAUF 4) : sur toutes
-- les semaines, plan_wochen.monday et schichten.datum ont UN JOUR DE RETARD.
--
-- LA CAUSE, LUE CHEZ LE PRODUCTEUR. packWeek (src/lib/woche.js) envoie le
-- lundi comme un INSTANT : revDate(w.monday).toISOString(). Un lundi né à
-- l'écran est minuit à Berlin, donc « 2026-10-18T22:00:00.000Z » en été et
-- « 2026-12-13T23:00:00.000Z » en hiver. plan_woche_schreiben (20261010100000)
-- le ramenait à une date par ::timestamptz::date, dans le fuseau de la
-- session, qui est UTC chez Supabase : le DIMANCHE. Puis v_monday + v_d datait
-- chaque Schicht, et plan_wochen.monday recevait ce dimanche.
-- Une semaine dont le lundi a été écrit à minuit UTC (import Excel par
-- excelDate, outil Node lancé sans TZ) tombait juste. C'est aussi pourquoi le
-- banc PGlite du 10.10, qui envoyait « 2026-10-12T00:00:00.000Z », était vert.
--
-- LE MÊME DÉFAUT, À UN SECOND ENDROIT : uebernahme_plan_woche (M1,
-- 20260912140000), la reprise du KV réservée au service. Rejouée, elle
-- redécalerait ce que ce fichier répare.
--
-- L'ÉCRAN N'ÉTAIT PAS DÉCALÉ : plan_woche_lesen rend kopf.monday, la chaîne
-- d'origine, et non la colonne. Ce sont les COLONNES qui mentaient, et ceux
-- qui les lisent (compte rendu docs/AUTOPILOT/VT2609/LAUF-4/RAPPORTS/K14.md).
--
-- CE QUE CE FICHIER POSE :
--   ① plan_montag(texte) : le lundi tel que la maison le voit. Une date sans
--     heure est prise telle quelle ; un instant est lu à Europe/Berlin.
--     plan_montag_aus_tag(tag) : le lundi que le tag nomme (« 19.10-25.10.26 »),
--     même règle que montagVonWeekTag (src/lib/dates.js), Nouvel An compris.
--   ② plan_woche_schreiben et ③ uebernahme_plan_woche : redéfinies à
--     l'identique, à UNE ligne près, celle du lundi. Le banc
--     wortlaut-532-k14-kein-instant-ohne-zeitzone le vérifie ligne à ligne.
--   ④ la réparation des lignes déjà écrites, avec son journal et sa garde :
--     plan_datum_reparieren(false) LIT et dit ce qu'elle ferait ;
--     plan_datum_reparieren(true) corrige, une seule fois ;
--     plan_datum_reparatur_zurueck est le chemin de retour écrit.
--
-- CE FICHIER NE RÉPARE RIEN PAR LUI-MÊME : il pose des fonctions. La
-- réparation se lance à part, à blanc d'abord, par
-- scripts/v10/balayage/plandatum-reparatur.mjs. Il est rejouable (create or
-- replace, if not exists, on conflict).
-- =============================================================================


-- ---------------------------------------------------------------------------
-- ① Le lundi.
--    Une date nue (« 2026-10-19 ») est un jour, pas un instant : elle passe
--    telle quelle. Tout le reste est un instant, et un instant devient un jour
--    à Berlin, là où la maison travaille. Illisible : null (l'appelant dit
--    woche_ohne_montag, comme avant).
-- ---------------------------------------------------------------------------
create or replace function public.plan_montag(p_wert text)
returns date
language plpgsql stable
set search_path = public, pg_temp
as $$
declare
  v text := btrim(coalesce(p_wert, ''));
begin
  if v = '' then return null; end if;
  if v ~ '^\d{4}-\d{2}-\d{2}$' then return v::date; end if;
  return (v::timestamptz at time zone 'Europe/Berlin')::date;
exception when others then
  return null;
end $$;

-- Le tag nomme le lundi (jour.mois) et le dimanche (jour.mois.année). L'année
-- est celle du DIMANCHE : si le mois du lundi est après celui du dimanche, la
-- semaine passe le Nouvel An et le lundi est de l'année d'avant (n°191).
create or replace function public.plan_montag_aus_tag(p_tag text)
returns date
language plpgsql immutable
set search_path = public, pg_temp
as $$
declare
  m        text[] := regexp_match(btrim(coalesce(p_tag, '')),
                       '^(\d{1,2})\.(\d{1,2})-(\d{1,2})\.(\d{1,2})\.(\d{2})$');
  v_jahr   int;
begin
  if m is null then return null; end if;
  v_jahr := 2000 + m[5]::int;
  if m[2]::int > m[4]::int then v_jahr := v_jahr - 1; end if;
  return make_date(v_jahr, m[2]::int, m[1]::int);
exception when others then
  return null;
end $$;

comment on function public.plan_montag(text) is
  'Wortlaut 532, K14 : le lundi d''une semaine tel que le client l''envoie (packWeek : un instant ISO). Date nue prise telle quelle, instant lu à Europe/Berlin. Remplace ::timestamptz::date, qui rendait le dimanche en UTC.';
comment on function public.plan_montag_aus_tag(text) is
  'Wortlaut 532, K14 : le lundi que nomme un weekTag (« 19.10-25.10.26 »), règle de montagVonWeekTag (année du dimanche, Nouvel An compris). Null si le tag ne suit pas la forme.';


-- ---------------------------------------------------------------------------
-- ② L'écriture de la semaine (20261010100000), à une ligne près : le lundi
--    passe par plan_montag. Rien d'autre ne change, pas même un espace.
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
-- ③ La reprise du KV de M1 (20260912140000, 16.2), à une ligne près elle
--    aussi. Réservée au service, elle n'est appelée par aucun écran ; mais
--    rejouée avec l'ancienne ligne, elle remettrait le dimanche partout.
-- ---------------------------------------------------------------------------
create or replace function public.uebernahme_plan_woche(p_tag text)
returns int
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_w      jsonb;
  v_woche  uuid;
  v_monday date;
  v_bi     int;
  v_blk    jsonb;
  v_block  uuid;
  v_bst    uuid;
  v_bstkey text;
  v_titel  text;
  v_d      int;
  v_tagj   jsonb;
  v_tagtit text;
  v_uhr    text;
  v_hm     text[];
  v_von    time;
  v_bis    time;
  v_belegt boolean;
  v_sid    uuid;
  v_pi     int;
  v_pz     jsonb;
  v_mi     int;
  v_mat    jsonb;
  v_kat    uuid;
  v_n      int := 0;
begin
  perform set_config('josan.intern', 'on', true);
  v_w := public.kv_json('plan:week:' || p_tag);
  if v_w is null or jsonb_typeof(v_w) <> 'object' then
    perform set_config('josan.intern', '', true);
    return 0;
  end if;

  begin
    v_monday := public.plan_montag(v_w ->> 'monday');
  exception when others then v_monday := null;
  end;

  insert into public.plan_wochen as w (tag, monday, source_key)
  values (p_tag, v_monday, 'plan:week:' || p_tag)
  on conflict (tag) do update
    set monday = coalesce(excluded.monday, w.monday), updated_at = now()
  returning w.id into v_woche;

  -- Sans lundi, la semaine n'a pas de dates : weekToRows la refuse déjà. On
  -- garde la semaine (elle existe dans la navigation) et on s'arrête là.
  if v_monday is null then
    perform set_config('josan.intern', '', true);
    return 0;
  end if;

  for v_bi, v_blk in
    select (o.ordinality - 1)::int, o.value
    from jsonb_array_elements(public.als_array(v_w -> 'blocks')) with ordinality as o (value, ordinality)
  loop
    if jsonb_typeof(v_blk) <> 'object' then continue; end if;

    select btrim(t.value::jsonb #>> '{}') into v_titel
    from jsonb_array_elements(public.als_array(v_blk -> 't')) as t
    where jsonb_typeof(t.value::jsonb) = 'string'
      and nullif(btrim(t.value::jsonb #>> '{}'), '') is not null
    limit 1;

    -- 12.09.2026 — UN CHANTIER EST SON NOM, PAS SON ADRESSE (migration
    --  20260912300000). Cette ligne prenait l'adresse d'abord ; or l'adresse
    --  est facultative dans le plan. Le meme chantier planifie deux fois, une
    --  avec adresse et une sans, devenait DEUX chantiers, et les trente-trois
    --  tables qui pointent ici se partageaient entre les deux. Mesure faite
    --  avant correction : cinq lignes pour quatre chantiers.
    v_bstkey := public.baustelle_schluessel(v_titel, v_blk ->> 'a');
    if v_bstkey = 'bst:ohne-namen' then
      v_bstkey := 'bst:woche-' || p_tag || '-b' || v_bi;
    end if;

    insert into public.baustellen as b (source_key, name, adresse, auftrag_nr)
    values (v_bstkey,
            coalesce(nullif(v_titel, ''), nullif(btrim(coalesce(v_blk ->> 'a', '')), ''),
                     'Baustelle ' || p_tag || ' #' || (v_bi + 1)),
            nullif(btrim(coalesce(v_blk ->> 'a', '')), ''),
            nullif(btrim(coalesce(v_blk ->> 'rn', '')), ''))
    on conflict (source_key) do update set updated_at = now()
    returning b.id into v_bst;

    insert into public.plan_bloecke as pb (woche_id, block_index, baustelle_id, adresse, rechnung_nr, source_key)
    values (v_woche, v_bi, v_bst,
            nullif(btrim(coalesce(v_blk ->> 'a', '')), ''),
            nullif(btrim(coalesce(v_blk ->> 'rn', '')), ''),
            'plan:' || p_tag || ':b' || v_bi)
    on conflict (source_key) do update
      set woche_id = excluded.woche_id, block_index = excluded.block_index,
          baustelle_id = excluded.baustelle_id, adresse = excluded.adresse,
          rechnung_nr = excluded.rechnung_nr, updated_at = now()
    returning pb.id into v_block;

    for v_d in 0..6 loop
      v_tagj   := coalesce((v_blk -> 'd') -> v_d, 'null'::jsonb);
      v_tagtit := btrim(coalesce((v_blk -> 't') ->> v_d, ''));
      v_uhr    := btrim(coalesce(v_tagj ->> 0, ''));

      v_belegt := nullif(v_uhr, '') is not null
        or nullif(btrim(coalesce(v_tagj ->> 1, '')), '') is not null
        or nullif(btrim(coalesce(v_tagj ->> 2, '')), '') is not null
        or nullif(v_tagtit, '') is not null
        or exists (
          select 1 from jsonb_array_elements(public.als_array(v_blk -> 'p')) as pp
          where jsonb_typeof(pp.value::jsonb -> v_d) = 'array'
            and (nullif(btrim(coalesce(pp.value::jsonb -> v_d ->> 0, '')), '') is not null
              or nullif(btrim(coalesce(pp.value::jsonb -> v_d ->> 1, '')), '') is not null
              or nullif(btrim(coalesce(pp.value::jsonb -> v_d ->> 2, '')), '') is not null
              or nullif(btrim(coalesce(pp.value::jsonb -> v_d ->> 3, '')), '') is not null))
        or exists (
          select 1 from jsonb_array_elements(public.als_array(v_blk -> 'm')) as mm
          where coalesce(mm.value::jsonb ->> 0, '') ~ '^[0-9]+$'
            and (mm.value::jsonb ->> 0)::int = v_d);

      if not v_belegt then continue; end if;

      v_hm  := array(select m[1] from regexp_matches(v_uhr, '([0-9]{1,2}:[0-9]{2})', 'g') as m);
      v_von := case when coalesce(array_length(v_hm, 1), 0) >= 1 then v_hm[1]::time else null end;
      v_bis := case when coalesce(array_length(v_hm, 1), 0) >= 2 then v_hm[2]::time else null end;

      insert into public.schichten as s (
        source_key, baustelle_id, datum, von, bis, typ, status, kritisch,
        woche_id, block_id, block_index, wochentag, uhrzeit_text,
        kunde, auftrag_nr, ln_nr, lohn_nr, rechnung_nr,
        treffpunkt, ansprechpartner, projekt_nr, share_id, sap_nr,
        status_v1, kritisch_v1)
      values (
        'plan:' || p_tag || ':b' || v_bi || ':t' || v_d,
        v_bst, v_monday + v_d, v_von, v_bis, nullif(v_tagtit, ''),
        (case btrim(coalesce(v_tagj ->> 6, ''))
           when 'Erfolgreich'                then 'abgeschlossen'
           when 'Ausfallschicht bezahlt'     then 'ausfall_bezahlt'
           when 'Ausfallschicht unbezahlt'   then 'ausfall_unbezahlt'
           when 'Storniert'                  then 'storniert'
           else 'geplant' end)::public.schicht_status,
        upper(btrim(coalesce(v_tagj ->> 7, ''))) = 'JA',
        v_woche, v_block, v_bi, v_d, nullif(v_uhr, ''),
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
        nullif(btrim(coalesce(v_tagj ->> 7, '')), ''))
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
        kritisch_v1 = excluded.kritisch_v1, updated_at = now()
        -- notiz N'EST PAS TOUCHEE : le sidecar v2kv reste le filet du retour
        -- arrière tant que planung.js le relit (readWeekTables/rowsToWeek).
      returning s.id into v_sid;
      v_n := v_n + 1;

      for v_pi, v_pz in
        select (o.ordinality - 1)::int, o.value::jsonb -> v_d
        from jsonb_array_elements(public.als_array(v_blk -> 'p')) with ordinality as o (value, ordinality)
      loop
        if jsonb_typeof(v_pz) <> 'array' then continue; end if;
        if nullif(btrim(coalesce(v_pz ->> 0, '')), '') is null
           and nullif(btrim(coalesce(v_pz ->> 1, '')), '') is null
           and nullif(btrim(coalesce(v_pz ->> 2, '')), '') is null
           and nullif(btrim(coalesce(v_pz ->> 3, '')), '') is null then
          continue;
        end if;

        insert into public.schicht_zeilen as z (
          schicht_id, zeilen_index, funktion, gemeldet_name, abgerechnet_name,
          gemeldet_mitarbeiter_id, abgerechnet_mitarbeiter_id,
          gemeldet_kv_id, abgerechnet_kv_id, mit_auto, source_key)
        values (
          v_sid, v_pi,
          nullif(btrim(coalesce(v_pz ->> 0, '')), ''),
          nullif(btrim(coalesce(v_pz ->> 1, '')), ''),
          nullif(btrim(coalesce(v_pz ->> 2, '')), ''),
          (select m.id from public.mitarbeiter m
            where public.namens_schluessel(m.name) = public.namens_schluessel(v_pz ->> 1)
              and m.deleted_at is null limit 1),
          (select m.id from public.mitarbeiter m
            where public.namens_schluessel(m.name) = public.namens_schluessel(v_pz ->> 2)
              and m.deleted_at is null limit 1),
          nullif(btrim(coalesce(v_pz ->> 4, '')), ''),
          nullif(btrim(coalesce(v_pz ->> 5, '')), ''),
          upper(btrim(coalesce(v_pz ->> 3, ''))) in ('X', 'JA', 'TRUE', '1'),
          'plan:' || p_tag || ':b' || v_bi || ':t' || v_d || ':p' || v_pi)
        on conflict (source_key) do update set
          schicht_id = excluded.schicht_id, zeilen_index = excluded.zeilen_index,
          funktion = excluded.funktion, gemeldet_name = excluded.gemeldet_name,
          abgerechnet_name = excluded.abgerechnet_name,
          gemeldet_mitarbeiter_id = excluded.gemeldet_mitarbeiter_id,
          abgerechnet_mitarbeiter_id = excluded.abgerechnet_mitarbeiter_id,
          gemeldet_kv_id = excluded.gemeldet_kv_id,
          abgerechnet_kv_id = excluded.abgerechnet_kv_id,
          mit_auto = excluded.mit_auto, updated_at = now();
      end loop;

      for v_mi, v_mat in
        select (o.ordinality - 1)::int, o.value
        from jsonb_array_elements(public.als_array(v_blk -> 'm')) with ordinality as o (value, ordinality)
      loop
        if jsonb_typeof(v_mat) <> 'array' then continue; end if;
        if not (coalesce(v_mat ->> 0, '') ~ '^[0-9]+$') then continue; end if;
        if (v_mat ->> 0)::int <> v_d then continue; end if;
        if nullif(btrim(coalesce(v_mat ->> 1, '')), '') is null then continue; end if;

        insert into public.material_katalog as k (name)
        values (btrim(v_mat ->> 1))
        on conflict (name) do update set updated_at = now()
        returning k.id into v_kat;

        insert into public.material_bewegungen as mb (
          material_id, schicht_id, baustelle_id, richtung, menge, status, standort,
          wochentag, zeilen_index, einheit, artikel_id, empfaenger_id, empfaenger_name,
          source_key)
        values (
          v_kat, v_sid, v_bst, 'hin',
          case when btrim(coalesce(v_mat ->> 2, '')) ~ '^[0-9]+([.,][0-9]+)?$'
               then replace(btrim(v_mat ->> 2), ',', '.')::numeric else 1 end,
          (case btrim(coalesce(v_mat ->> 3, ''))
             when 'auf Baustelle'    then 'auf_baustelle'
             when 'bei Mitarbeiter'  then 'bei_mitarbeiter'
             when 'im Lager'         then 'im_lager'
             when 'in Rückgabe'      then 'in_rueckgabe'
             when 'defekt'           then 'defekt'
             else 'geplant' end)::public.material_status,
          nullif(btrim(coalesce(v_mat ->> 4, '')), ''),
          v_d, v_mi,
          nullif(btrim(coalesce(v_mat ->> 8, '')), ''),
          nullif(btrim(coalesce(v_mat ->> 5, '')), ''),
          nullif(btrim(coalesce(v_mat ->> 6, '')), ''),
          nullif(btrim(coalesce(v_mat ->> 7, '')), ''),
          'plan:' || p_tag || ':b' || v_bi || ':t' || v_d || ':m' || v_mi)
        on conflict (source_key) do update set
          material_id = excluded.material_id, schicht_id = excluded.schicht_id,
          baustelle_id = excluded.baustelle_id, menge = excluded.menge,
          status = excluded.status, standort = excluded.standort,
          wochentag = excluded.wochentag, zeilen_index = excluded.zeilen_index,
          einheit = excluded.einheit, artikel_id = excluded.artikel_id,
          empfaenger_id = excluded.empfaenger_id, empfaenger_name = excluded.empfaenger_name,
          updated_at = now();
      end loop;
    end loop;
  end loop;

  perform set_config('josan.intern', '', true);
  return v_n;
end $$;


-- ---------------------------------------------------------------------------
-- ④ LA RÉPARATION DES LIGNES DÉJÀ ÉCRITES.
--
--    ON NE DÉCALE PAS À L'AVEUGLE. Toutes les lignes ne sont pas fausses : une
--    semaine dont le lundi est arrivé à minuit UTC est juste, et une ligne
--    venue d'un autre chemin peut l'être aussi. Le jour JUSTE se recalcule
--    de ce que la semaine porte elle-même :
--      le lundi voulu = plan_montag(kopf.monday), sinon plan_montag_aus_tag(tag) ;
--      si les deux existent et se contredisent, la semaine n'est PAS touchée ;
--      la date voulue d'une Schicht = ce lundi + wochentag.
--    Et seule une ligne qui vaut EXACTEMENT un jour de moins que le voulu est
--    corrigée (« einen_tag_frueh »). Tout autre écart est dit, jamais touché.
--
--    LA GARDE. Chaque ligne corrigée entre au journal plan_datum_reparatur,
--    sous le numéro de son passage (lauf). Tant qu'un passage n'a pas été
--    repris par le chemin de retour, un second passage est refusé
--    (bereits_angewendet). Le journal est écrit DEPUIS les lignes réellement
--    mises à jour (update ... returning), et chaque mise à jour exige encore
--    l'ancienne valeur : une écriture concurrente n'est ni écrasée ni comptée.
--
--    CE QUI EN DÉCOULE. Changer schichten.datum est un changement matériel :
--    trg_10_version monte la version de la Schicht et le journal des
--    événements le note (schicht.version_erhoeht). C'est la trace voulue.
--    Les demandes de Kraftstoff rattachées à une Schicht corrigée et déjà
--    comptabilisées reprennent leur jour par leurs propres déclencheurs
--    (trg_20_verbuchung, trg_25_kosten_baustelle) : la réparation les
--    réécrit sur place, sans rien changer d'autre.
-- ---------------------------------------------------------------------------
create table if not exists public.plan_datum_reparatur (
  id             bigserial primary key,
  lauf           uuid not null,
  tabelle        text not null check (tabelle in ('plan_wochen', 'schichten')),
  zeile_id       uuid not null,
  tag            text,
  wochentag      int,
  alt            date not null,
  neu            date not null,
  angewendet_am  timestamptz not null default now(),
  zurueck_am     timestamptz,
  constraint plan_datum_reparatur_ein_tag check (neu = alt + 1)
);
create index if not exists plan_datum_reparatur_lauf_idx on public.plan_datum_reparatur (lauf);
comment on table public.plan_datum_reparatur is
  'Wortlaut 532, K14 : chaque date du plan corrigée d''un jour (plan_wochen.monday, schichten.datum), avec sa valeur d''avant. Garde du passage unique et base du chemin de retour (plan_datum_reparatur_zurueck). Écrit seulement par les deux fonctions de réparation.';

alter table public.plan_datum_reparatur enable row level security;
revoke all on public.plan_datum_reparatur from public, anon, authenticated;
revoke all on sequence public.plan_datum_reparatur_id_seq from public, anon, authenticated;

insert into public.tabellen_klassen (tabelle, klasse, begruendung)
values ('plan_datum_reparatur', 'betrieb',
        'Wortlaut 532, K14 : le journal d''une correction faite sur des lignes du plan. Il parle de Schichten et de semaines, '
        'qui partent à la sortie d''usine : il part avec elles. Aucun réglage.')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung, geaendert_am = now();


-- Le jugement, ligne par ligne. Une seule règle, pour la lecture comme pour
-- l'écriture.
create or replace function public.plan_datum_befund()
returns table (tabelle text, zeile_id uuid, tag text, wochentag int, ist date, soll date, befund text)
language sql stable
security definer set search_path = public, pg_temp
as $$
  with w as (
    select pw.id, pw.tag, pw.monday as ist,
           public.plan_montag(pw.kopf ->> 'monday') as aus_kopf,
           public.plan_montag_aus_tag(pw.tag)       as aus_tag
      from public.plan_wochen pw
  ), ws as (
    select w.*, coalesce(w.aus_kopf, w.aus_tag) as soll,
           (w.aus_kopf is not null and w.aus_tag is not null and w.aus_kopf <> w.aus_tag) as widerspruch
      from w
  )
  select 'plan_wochen'::text, ws.id, ws.tag, null::int, ws.ist, ws.soll,
         case when ws.widerspruch           then 'widerspruch'
              when ws.soll is null          then 'ohne_soll'
              when ws.ist = ws.soll         then 'richtig'
              when ws.ist = ws.soll - 1     then 'einen_tag_frueh'
              else 'abweichend' end
    from ws
  union all
  select 'schichten'::text, s.id, ws.tag, s.wochentag, s.datum, ws.soll + s.wochentag,
         case when ws.widerspruch                          then 'widerspruch'
              when ws.soll is null or s.wochentag is null  then 'ohne_soll'
              when s.datum = ws.soll + s.wochentag         then 'richtig'
              when s.datum = ws.soll + s.wochentag - 1     then 'einen_tag_frueh'
              else 'abweichend' end
    from public.schichten s
    join ws on ws.id = s.woche_id
$$;

-- Ce que la réparation toucherait, dit avant de toucher.
create or replace function public.plan_datum_bericht()
returns jsonb
language sql stable
security definer set search_path = public, pg_temp
as $$
  with b as (select * from public.plan_datum_befund())
  select jsonb_build_object(
    'wochen', (select jsonb_build_object(
        'gesamt',          count(*),
        'richtig',         count(*) filter (where b.befund = 'richtig'),
        'einen_tag_frueh', count(*) filter (where b.befund = 'einen_tag_frueh'),
        'abweichend',      count(*) filter (where b.befund = 'abweichend'),
        'widerspruch',     count(*) filter (where b.befund = 'widerspruch'),
        'ohne_soll',       count(*) filter (where b.befund = 'ohne_soll'))
      from b where b.tabelle = 'plan_wochen'),
    'schichten', (select jsonb_build_object(
        'gesamt',          count(*),
        'richtig',         count(*) filter (where b.befund = 'richtig'),
        'einen_tag_frueh', count(*) filter (where b.befund = 'einen_tag_frueh'),
        'abweichend',      count(*) filter (where b.befund = 'abweichend'),
        'widerspruch',     count(*) filter (where b.befund = 'widerspruch'),
        'ohne_soll',       count(*) filter (where b.befund = 'ohne_soll'),
        'ohne_woche',      (select count(*) from public.schichten s
                             where s.woche_id is null and s.source_key like 'plan:%'))
      from b where b.tabelle = 'schichten'),
    'kraftstoff_neu_zu_verbuchen', (select count(*) from public.kraftstoff_anfragen k
        where (k.verbucht_tag is not null or k.verbucht_bs_tag is not null)
          and k.schicht_id in (select b.zeile_id from b
                                where b.tabelle = 'schichten' and b.befund = 'einen_tag_frueh')),
    'beispiele', coalesce((select jsonb_agg(to_jsonb(x)) from (
        select b.tabelle, b.tag, b.wochentag, b.ist, b.soll from b
         where b.befund = 'einen_tag_frueh'
         order by b.tag, b.tabelle, b.wochentag nulls first limit 12) x), '[]'::jsonb),
    'nicht_angefasst', coalesce((select jsonb_agg(to_jsonb(x)) from (
        select b.tabelle, b.tag, b.wochentag, b.ist, b.soll, b.befund from b
         where b.befund in ('abweichend', 'widerspruch', 'ohne_soll')
         order by b.tag, b.tabelle, b.wochentag nulls first limit 40) x), '[]'::jsonb))
$$;

-- La réparation. false : lit et rend le bericht, n'écrit rien.
--                true  : corrige les lignes « einen_tag_frueh », une fois.
create or replace function public.plan_datum_reparieren(p_anwenden boolean default false)
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_offen   uuid;
  v_lauf    uuid;
  v_vorher  jsonb;
  v_w       int := 0;
  v_s       int := 0;
  v_k       int := 0;
begin
  select j.lauf into v_offen from public.plan_datum_reparatur j
   where j.zurueck_am is null order by j.angewendet_am, j.id limit 1;
  v_vorher := public.plan_datum_bericht();

  if not coalesce(p_anwenden, false) then
    return v_vorher || jsonb_build_object('angewendet', false, 'bereits_angewendet', v_offen);
  end if;
  if v_offen is not null then
    return v_vorher || jsonb_build_object('angewendet', false, 'code', 'bereits_angewendet',
      'bereits_angewendet', v_offen);
  end if;

  perform set_config('josan.intern', 'on', true);
  v_lauf := gen_random_uuid();

  with b as (
    select * from public.plan_datum_befund() x
     where x.tabelle = 'plan_wochen' and x.befund = 'einen_tag_frueh'
  ), u as (
    update public.plan_wochen w set monday = b.soll, updated_at = now()
      from b where w.id = b.zeile_id and w.monday = b.ist
    returning w.id, b.tag, b.ist, b.soll
  )
  insert into public.plan_datum_reparatur (lauf, tabelle, zeile_id, tag, alt, neu)
  select v_lauf, 'plan_wochen', u.id, u.tag, u.ist, u.soll from u;
  get diagnostics v_w = row_count;

  with b as (
    select * from public.plan_datum_befund() x
     where x.tabelle = 'schichten' and x.befund = 'einen_tag_frueh'
  ), u as (
    update public.schichten s set datum = b.soll, updated_at = now()
      from b where s.id = b.zeile_id and s.datum = b.ist
    returning s.id, b.tag, b.wochentag, b.ist, b.soll
  )
  insert into public.plan_datum_reparatur (lauf, tabelle, zeile_id, tag, wochentag, alt, neu)
  select v_lauf, 'schichten', u.id, u.tag, u.wochentag, u.ist, u.soll from u;
  get diagnostics v_s = row_count;

  -- Les demandes de Kraftstoff déjà comptabilisées reprennent leur jour : leurs
  -- déclencheurs relisent la Schicht à toute mise à jour.
  update public.kraftstoff_anfragen k set schicht_id = k.schicht_id
   where (k.verbucht_tag is not null or k.verbucht_bs_tag is not null)
     and k.schicht_id in (select j.zeile_id from public.plan_datum_reparatur j
                           where j.lauf = v_lauf and j.tabelle = 'schichten');
  get diagnostics v_k = row_count;

  perform set_config('josan.intern', '', true);
  return jsonb_build_object('angewendet', true, 'lauf', v_lauf,
    'geaendert', jsonb_build_object('wochen', v_w, 'schichten', v_s, 'kraftstoff_neu_verbucht', v_k),
    'vorher', v_vorher, 'nachher', public.plan_datum_bericht());
end $$;

-- LE CHEMIN DE RETOUR. Il reprend le DERNIER passage non repris : chaque ligne
-- qui porte encore la valeur posée par la réparation retrouve son ancienne
-- valeur ; une ligne changée depuis (réécrite, effacée) est comptée et laissée.
-- Le passage est marqué repris, ce qui rouvre la porte d'un nouveau passage.
-- Attention : le retour remet les dates FAUSSES. Il n'a de sens que si la
-- réparation elle-même s'est trompée ; la fonction d'écriture, elle, reste
-- corrigée (son retour à elle est la définition de 20261010100000, qu'on ne
-- rejoue pas).
create or replace function public.plan_datum_reparatur_zurueck(p_anwenden boolean default false)
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_lauf    uuid;
  v_bereit  jsonb;
  v_w       int := 0;
  v_s       int := 0;
  v_k       int := 0;
begin
  select j.lauf into v_lauf from public.plan_datum_reparatur j
   where j.zurueck_am is null order by j.angewendet_am desc, j.id desc limit 1;
  if v_lauf is null then
    return jsonb_build_object('angewendet', false, 'code', 'nichts_zurueckzunehmen');
  end if;

  select jsonb_build_object(
      'lauf', v_lauf,
      'wochen_zuruecknehmbar',       count(*) filter (where j.tabelle = 'plan_wochen' and w.monday = j.neu),
      'wochen_seither_geaendert',    count(*) filter (where j.tabelle = 'plan_wochen' and w.monday is distinct from j.neu),
      'schichten_zuruecknehmbar',    count(*) filter (where j.tabelle = 'schichten' and s.datum = j.neu),
      'schichten_seither_geaendert', count(*) filter (where j.tabelle = 'schichten' and s.datum is distinct from j.neu))
    into v_bereit
    from public.plan_datum_reparatur j
    left join public.plan_wochen w on j.tabelle = 'plan_wochen' and w.id = j.zeile_id
    left join public.schichten s   on j.tabelle = 'schichten'   and s.id = j.zeile_id
   where j.lauf = v_lauf;

  if not coalesce(p_anwenden, false) then
    return v_bereit || jsonb_build_object('angewendet', false);
  end if;

  perform set_config('josan.intern', 'on', true);
  update public.plan_wochen w set monday = j.alt, updated_at = now()
    from public.plan_datum_reparatur j
   where j.lauf = v_lauf and j.tabelle = 'plan_wochen' and w.id = j.zeile_id and w.monday = j.neu;
  get diagnostics v_w = row_count;
  update public.schichten s set datum = j.alt, updated_at = now()
    from public.plan_datum_reparatur j
   where j.lauf = v_lauf and j.tabelle = 'schichten' and s.id = j.zeile_id and s.datum = j.neu;
  get diagnostics v_s = row_count;
  update public.kraftstoff_anfragen k set schicht_id = k.schicht_id
   where (k.verbucht_tag is not null or k.verbucht_bs_tag is not null)
     and k.schicht_id in (select j.zeile_id from public.plan_datum_reparatur j
                           where j.lauf = v_lauf and j.tabelle = 'schichten');
  get diagnostics v_k = row_count;
  update public.plan_datum_reparatur set zurueck_am = now() where lauf = v_lauf;
  perform set_config('josan.intern', '', true);

  return v_bereit || jsonb_build_object('angewendet', true,
    'zurueckgenommen', jsonb_build_object('wochen', v_w, 'schichten', v_s, 'kraftstoff_neu_verbucht', v_k));
end $$;


-- ---------------------------------------------------------------------------
-- Droits. Les deux calculs du lundi suivent plan_kasten_hash (532) : pas de
-- PUBLIC, ouverts aux comptes connectés. La réparation, son jugement et son
-- retour sont au SERVICE seul (Wilfrid, par l'outil) : aucun écran ne répare.
-- ---------------------------------------------------------------------------
revoke execute on function public.plan_montag(text) from public, anon;
revoke execute on function public.plan_montag_aus_tag(text) from public, anon;
grant execute on function public.plan_montag(text) to authenticated, service_role;
grant execute on function public.plan_montag_aus_tag(text) to authenticated, service_role;

revoke execute on function public.plan_woche_schreiben(text, jsonb, jsonb) from public, anon;
grant execute on function public.plan_woche_schreiben(text, jsonb, jsonb) to authenticated, service_role;
revoke execute on function public.uebernahme_plan_woche(text) from public, anon, authenticated;
grant execute on function public.uebernahme_plan_woche(text) to service_role;

revoke execute on function public.plan_datum_befund() from public, anon, authenticated;
revoke execute on function public.plan_datum_bericht() from public, anon, authenticated;
revoke execute on function public.plan_datum_reparieren(boolean) from public, anon, authenticated;
revoke execute on function public.plan_datum_reparatur_zurueck(boolean) from public, anon, authenticated;
grant execute on function public.plan_datum_befund() to service_role;
grant execute on function public.plan_datum_bericht() to service_role;
grant execute on function public.plan_datum_reparieren(boolean) to service_role;
grant execute on function public.plan_datum_reparatur_zurueck(boolean) to service_role;

comment on function public.plan_woche_schreiben(text, jsonb, jsonb) is
  'Wortlaut 532 : écrit la semaine compacte dans les tables en UNE transaction, Kasten par Kasten. Refuse (ok:false, code, kaesten, et l''état du serveur) si un Kasten que le geste change a été changé depuis la lecture. K14 (11.10) : le lundi passe par plan_montag (Berlin), plus par ::timestamptz::date (UTC).';
comment on function public.plan_datum_reparieren(boolean) is
  'Wortlaut 532, K14 : false lit et dit ce qui serait corrigé ; true corrige d''un jour les lignes du plan qui valent exactement la veille du jour voulu, une seule fois (journal plan_datum_reparatur). Retour : plan_datum_reparatur_zurueck.';
comment on function public.plan_datum_reparatur_zurueck(boolean) is
  'Wortlaut 532, K14 : chemin de retour de plan_datum_reparieren. false lit ; true remet l''ancienne valeur aux lignes qui portent encore celle de la réparation, et rouvre la porte d''un nouveau passage.';


-- ---------------------------------------------------------------------------
-- LA VÉRIFICATION EST DANS LA MIGRATION. Elle ne lit que ce que ce fichier
-- pose : un monde où une autre table manquerait de classe ne la fait pas
-- échouer pour une raison qui n'est pas la sienne.
-- ---------------------------------------------------------------------------
do $$
begin
  if public.plan_montag('2026-10-18T22:00:00.000Z') is distinct from date '2026-10-19' then
    raise exception 'K14 : un lundi d''été envoyé par Berlin ne rend pas le lundi (%)', public.plan_montag('2026-10-18T22:00:00.000Z');
  end if;
  if public.plan_montag('2026-12-13T23:00:00.000Z') is distinct from date '2026-12-14' then
    raise exception 'K14 : un lundi d''hiver envoyé par Berlin ne rend pas le lundi (%)', public.plan_montag('2026-12-13T23:00:00.000Z');
  end if;
  if public.plan_montag('2026-10-19T00:00:00.000Z') is distinct from date '2026-10-19'
     or public.plan_montag('2026-10-19') is distinct from date '2026-10-19'
     or public.plan_montag('kein Datum') is not null then
    raise exception 'K14 : plan_montag ne tient pas minuit UTC, la date nue ou l''illisible';
  end if;
  if public.plan_montag_aus_tag('19.10-25.10.26') is distinct from date '2026-10-19'
     or public.plan_montag_aus_tag('28.12-03.01.27') is distinct from date '2026-12-28'
     or public.plan_montag_aus_tag('KW 42') is not null then
    raise exception 'K14 : plan_montag_aus_tag ne suit pas la règle de montagVonWeekTag';
  end if;
  if exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
              where n.nspname = 'public'
                and p.proname in ('plan_woche_schreiben', 'uebernahme_plan_woche')
                and p.prosrc like '%::timestamptz::date%') then
    raise exception 'K14 : une fonction du plan convertit encore son lundi en UTC';
  end if;
  if not exists (select 1 from public.tabellen_klassen
                  where tabelle = 'plan_datum_reparatur' and klasse = 'betrieb') then
    raise exception 'K14 : le journal de la réparation n''a pas sa classe';
  end if;
  begin
    insert into public.plan_datum_reparatur (lauf, tabelle, zeile_id, alt, neu)
    values (gen_random_uuid(), 'schichten', gen_random_uuid(), date '2026-10-18', date '2026-10-20');
    raise exception 'K14 : le journal a laissé passer un écart de deux jours';
  exception when check_violation then
    null;  -- attendu : la réparation ne déplace jamais que d'un jour
  end;
end $$;
