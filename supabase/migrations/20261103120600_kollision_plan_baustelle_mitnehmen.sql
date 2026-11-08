-- =============================================================================
-- KOLLISION 03.11.2026 — LES SCHICHTEN D'UN KASTEN NE SE RÉÉCRIVENT PLUS
-- QUAND ON TAPE SON TITRE.
-- =============================================================================
-- BEFUND (Prod, journal event_log du 01.11., lecture seule, sans donnée
-- personnelle) : table schichten, 867 « schichten.update » sur 77 lignes,
-- 1 acteur, 322 transactions — CHACUNE ne touche qu'UN Kasten (plan_bloecke).
-- Les Kästen non touchés ne sont donc PAS réécrits (c44f0203c tient, et
-- plan_woche_schreiben_kern porte déjà cpu_2210_schicht_nur_wenn_anders et
-- w1h_gleichstand_ohne_version en prod). Ce qui change, par mise à jour :
--   · 414 : seul roh[16] (`stand` {am, von}, Wortlaut 410) — 366 d'entre
--     elles avec une ligne de personnel (schicht_zeilen) de CETTE Schicht
--     changée dans la même transaction : la date suit le changement, voulu ;
--   · 270 : seul baustelle_id (+ version) — les AUTRES jours du Kasten,
--     re-pointés parce que le titre du Kasten (premier t non vide → clé
--     baustelle_schluessel) change à chaque sauvegarde (file à 400 ms) ;
--     + 73 sur le jour dont le titre est tapé ;
--   · 110 : un vrai contenu (heure, Kunde, Treffpunkt …).
--   380 « schicht.version_erhoeht » = 343 re-pointages de Baustelle + 37
--   heures ; 33 Baustellen nées ce jour-là, 17 préfixes d'une autre, 28 que
--   plus aucun Kasten ni Schicht ne porte. Écarts entre deux mises à jour
--   d'une même ligne : 209 < 2 s, 253 < 10 s. Jusqu'à 48 mises à jour par
--   ligne. Chaque saut de version réécrit les Zuweisungen
--   (aktuelle_schicht_version) : la Bestätigung du Mitarbeiter est à refaire.
--
-- WAS : plan_woche_schreiben_kern = le corps de 20261031099850 (w1h), un seul
-- geste en plus, marqué kollision_0311_baustelle_mitnehmen : quand la clé de
-- la Baustelle d'un Kasten déjà écrit change et qu'AUCUNE Baustelle ne porte
-- encore la nouvelle clé, la Baustelle actuelle du Kasten est RENOMMÉE (clé,
-- nom, adresse, numéro) au lieu d'en créer une neuve — à condition
-- (kollision_baustelle_nur_dieser_kasten) qu'elle soit
--   ① née il y a moins de 15 minutes, ou un nom de remplacement
--     (bst:woche-…, Kasten sans titre) ;
--   ② portée par CE Kasten seul : aucune autre ligne plan_bloecke, aucune
--     Schicht hors de ce Kasten, aucune ligne d'aucune autre table qui la
--     référence (catalogue des clés étrangères, pas de liste à la main) ;
--   ③ non supprimée.
-- Sinon : comme avant (Baustelle neuve, jours re-pointés — un vrai
-- changement de chantier reste un changement matériel, version + 1).
-- Effet : taper un titre ne re-pointe plus aucun jour, ne monte aucune
-- version, ne laisse aucune Baustelle orpheline. Rien d'autre ne change :
-- mêmes refus, même CAS par Kasten, même réponse.
--
-- Rechte : aucune policy, aucun GRANT client ; la fonction d'aide est
-- service_role seul (appelée par le noyau SECURITY DEFINER).
-- Aucune donnée supprimée, aucune ligne existante réécrite par ce fichier.
-- REJOUABLE : create or replace.
-- ROLLBACK : rejouer le corps de 20261031099850_w1h_plan_woche_gleichstand.sql
--   puis drop function if exists public.kollision_baustelle_nur_dieser_kasten(uuid, uuid);
-- =============================================================================

create or replace function public.kollision_baustelle_nur_dieser_kasten(p_bst uuid, p_block uuid)
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_b  public.baustellen%rowtype;
  k    record;
  v_da boolean;
begin
  if p_bst is null or p_block is null then return false; end if;
  select * into v_b from public.baustellen where id = p_bst;
  if not found or v_b.deleted_at is not null then return false; end if;
  if not (v_b.created_at > now() - interval '15 minutes'
          or coalesce(v_b.source_key, '') like 'bst:woche-%') then
    return false;
  end if;
  for k in
    select c.conrelid::regclass as tab, a.attname as col
      from pg_constraint c
      join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1]
     where c.contype = 'f' and c.confrelid = 'public.baustellen'::regclass
       and cardinality(c.conkey) = 1 and c.conparentid = 0
  loop
    if k.tab = 'public.plan_bloecke'::regclass then
      execute format('select exists (select 1 from %s where %I = $1 and id <> $2)', k.tab, k.col)
        into v_da using p_bst, p_block;
    elsif k.tab = 'public.schichten'::regclass then
      execute format('select exists (select 1 from %s where %I = $1 and block_id is distinct from $2)', k.tab, k.col)
        into v_da using p_bst, p_block;
    else
      execute format('select exists (select 1 from %s where %I = $1)', k.tab, k.col)
        into v_da using p_bst;
    end if;
    if v_da then return false; end if;
  end loop;
  return true;
end $$;
revoke all on function public.kollision_baustelle_nur_dieser_kasten(uuid, uuid) from public, anon, authenticated;
grant execute on function public.kollision_baustelle_nur_dieser_kasten(uuid, uuid) to service_role;

create or replace function public.plan_woche_schreiben_kern(p_tag text, p_woche jsonb, p_gelesen jsonb default null)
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
  v_kopf_alt  jsonb;
  v_mon_alt   date;
  v_bst_alt   uuid;
  v_block_alt uuid;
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
      -- kollision_0311_baustelle_mitnehmen : le titre se tape lettre par
      -- lettre (sauvegarde à 400 ms) ; chaque préfixe faisait une Baustelle
      -- neue et RE-POINTAIT tous les jours du Kasten (version + 1, Bestätigung
      -- à refaire, Baustelle orpheline). La Baustelle que le Kasten porte,
      -- si elle n'appartient qu'à lui et vient d'être posée (ou n'est qu'un
      -- nom de remplacement), prend le nouveau nom : aucun jour ne bouge.
      v_bst := null;
      if v_war_da then
        select pb.baustelle_id, pb.id into v_bst_alt, v_block_alt from public.plan_bloecke pb
         where pb.woche_id = v_woche and pb.block_index = v_i;
        if v_bst_alt is not null and public.kollision_baustelle_nur_dieser_kasten(v_bst_alt, v_block_alt) then
          update public.baustellen as b
             set source_key = v_bstkey,
                 name = coalesce(nullif(v_titel, ''), nullif(btrim(coalesce(v_blk ->> 'a', '')), ''),
                                 'Baustelle ' || v_tag || ' #' || (v_i + 1)),
                 adresse = nullif(btrim(coalesce(v_blk ->> 'a', '')), ''),
                 auftrag_nr = nullif(btrim(coalesce(v_blk ->> 'rn', '')), '')
           where b.id = v_bst_alt
          returning b.id into v_bst;
        end if;
      end if;
    end if;
    if v_bst is null then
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

  -- w1h_gleichstand_ohne_version : rien d'écrit, même structure, même
  -- kopf, même lundi → la semaine N'A PAS changé ; sa version reste, aucun
  -- UPDATE (déclencheurs, audit, temps réel), aucun navigateur ne relit.
  select w.kopf, w.monday into v_kopf_alt, v_mon_alt from public.plan_wochen w where w.id = v_woche;
  if v_war_da and cardinality(v_schreiben) = 0
     and v_struk_neu is not distinct from v_struk_alt
     and v_kopf_alt is not distinct from (p_woche - 'blocks')
     and v_mon_alt is not distinct from v_monday then
    select w.version into v_version from public.plan_wochen w where w.id = v_woche;
  else
    update public.plan_wochen
       set monday = v_monday, kopf = p_woche - 'blocks', struktur_hash = v_struk_neu,
           version = version + 1, updated_at = now()
     where id = v_woche
     returning version into v_version;
  end if;

  perform set_config('josan.intern', '', true);
  v_lese := public.plan_woche_lesen(v_tag);
  return jsonb_build_object('ok', true, 'version', v_version,
    'geschrieben', to_jsonb(v_schreiben),
    'woche', v_lese -> 'woche', 'gelesen', v_lese -> 'gelesen');
end $$;

revoke execute on function public.plan_woche_schreiben_kern(text, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.plan_woche_schreiben_kern(text, jsonb, jsonb) to service_role;

do $$
begin
  if not exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
                  where n.nspname = 'public' and p.proname = 'plan_woche_schreiben_kern'
                    and p.prosrc like '%kollision_0311_baustelle_mitnehmen%'
                    and p.prosrc like '%w1h_gleichstand_ohne_version%'
                    and p.prosrc like '%cpu_2210_schicht_nur_wenn_anders%') then
    raise exception 'kollision 0311 : plan_woche_schreiben_kern n''est pas celle de ce fichier';
  end if;
end $$;
