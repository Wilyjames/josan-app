-- Retour de 20261223648000 : les quatre corps d'avant au caractère près ; la table et la fonction internes s'en vont.
do $c2$
begin
  if not exists (select 1 from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.uk_bedarf_fuehren()') and position('20261223648000' in p.prosrc) > 0) then return; end if;
  execute $c2alt$CREATE OR REPLACE FUNCTION public.uk_bedarf_fuehren()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_heute   date := (now() at time zone 'Europe/Berlin')::date;
  v_index   jsonb;
  v_wochen  jsonb := '[]'::jsonb;
  v_tag     text;
  v_roh     text;
  v_w       jsonb;
  v_mon     date;
  v_sd      jsonb;
  v_zuo     jsonb;
  v_reg     jsonb;
  v_gesetzt int := 0;
  v_weg     int := 0;
  m         record;
  e         uuid;
  v_id      uuid;
  v_emp     uuid[] := '{}';
  v_q       text[] := '{}';
  v_bleibt  int := 0;   -- F1 (192000) : lignes retirées laissées retirées (contenu identique, 1064)
  v_keine   boolean := coalesce((select c.value ->> 'glocke:keine_auferstehung_1064' = 'an' from public.app_config c where c.key = 'read_from'), false);
  v_kreis   boolean := coalesce((select c.value ->> 'unterkunft:plan_kreis_1208' = 'an' from public.app_config c where c.key = 'read_from'), false);   -- 1208 (AUS)
  v_uk      jsonb := '[]'::jsonb;   -- 1208 : state:unterkunft.unterkuenfte, lu SOUS la clé seulement
  v_gelesen text[] := '{}';         -- 1208 : les tags déjà lus par plan:index
  -- une valeur KV lue sans lever (illisible → null)
  v_lesen   text;
begin
  perform set_config('josan.intern', 'on', true);   -- la garde des colonnes laisse passer le serveur lui-même
  -- plan:index, puis les semaines à venir seulement (BORNE : une semaine finie n'est pas lue)
  -- C.rel-trig (jzqg) : une clé PRÉSENTE dont le JSON est illisible fait sortir AVANT
  -- la règle et le retrait (comme app:stammdaten) ; une clé ABSENTE reste « rien ».
  select s.value into v_roh from public.app_state s where s.key = 'plan:index';
  begin v_index := v_roh::jsonb; exception when others then
    return jsonb_build_object('fehler', 'plan:index illisible', 'wochen', 0); end;
  if jsonb_typeof(v_index) = 'array' then
    for v_tag in select x #>> '{}' from jsonb_array_elements(v_index) x where jsonb_typeof(x) in ('string', 'number') loop
      -- le lundi d'abord, sans déplier la semaine (le JSON entier ne se lit que si elle est à venir)
      select s.value into v_roh from public.app_state s where s.key = 'plan:week:' || v_tag;
      v_gelesen := v_gelesen || v_tag;   -- 1208 : vu par l'index (lu ou non)
      continue when v_roh is null;
      v_mon := null;
      v_mon := public._uk_js_berlin_tag(substring(v_roh from '"monday"\s*:\s*"([^"]*)"'));
      continue when v_mon is not null and v_mon + 6 < v_heute;
      begin v_w := v_roh::jsonb; exception when others then
        return jsonb_build_object('fehler', 'plan:week:' || v_tag || ' illisible', 'wochen', jsonb_array_length(v_wochen)); end;
      continue when jsonb_typeof(v_w) <> 'object';
      v_wochen := v_wochen || jsonb_build_array(v_w);
    end loop;
  end if;
  -- 1208 · S1 (clé unterkunft:plan_kreis_1208) : l'écran lit plan:index ∪ plan_wochen (planung.js#indexMitEntscheidung,
  -- listWeeksTables : kopf posé, non supprimée, par lundi) ; le serveur lit désormais les MÊMES tags, l'index d'abord,
  -- puis ceux des tables qu'il ne nomme pas — chacun par sa copie plan:week:<tag>, sous la même borne.
  if v_kreis then
    for v_tag in select pw.tag from public.plan_wochen pw
                  where pw.kopf is not null and pw.deleted_at is null and not (pw.tag = any (v_gelesen))
                    and (pw.monday is null or pw.monday + 6 >= v_heute)   -- revue (4) : la borne d'abord (plan_wochen_monday_idx)
                  order by pw.monday nulls last, pw.tag collate "C" loop
      select s.value into v_roh from public.app_state s where s.key = 'plan:week:' || v_tag;
      continue when v_roh is null;
      v_mon := null;
      v_mon := public._uk_js_berlin_tag(substring(v_roh from '"monday"\s*:\s*"([^"]*)"'));
      continue when v_mon is not null and v_mon + 6 < v_heute;
      begin v_w := v_roh::jsonb; exception when others then
        return jsonb_build_object('fehler', 'plan:week:' || v_tag || ' illisible', 'wochen', jsonb_array_length(v_wochen)); end;
      continue when jsonb_typeof(v_w) <> 'object';
      v_wochen := v_wochen || jsonb_build_array(v_w);
    end loop;
    -- 1208 · D2 : les Belegungen (la 🏠 du plan) — même règle d'illisible que les Zuordnungen
    select s.value into v_lesen from public.app_state s where s.key = 'state:unterkunft';
    begin v_uk := coalesce(v_lesen::jsonb -> 'unterkuenfte', '[]'::jsonb); exception when others then
      return jsonb_build_object('fehler', 'state:unterkunft illisible', 'wochen', jsonb_array_length(v_wochen)); end;
  end if;
  select s.value into v_lesen from public.app_state s where s.key = 'app:stammdaten';
  begin v_sd := v_lesen::jsonb; exception when others then v_sd := null; end;
  select s.value into v_lesen from public.app_state s where s.key = 'state:unterkunft_zuordnungen';
  begin v_zuo := v_lesen::jsonb -> 'zuordnungen'; exception when others then
    return jsonb_build_object('fehler', 'state:unterkunft_zuordnungen illisible', 'wochen', jsonb_array_length(v_wochen)); end;
  select s.value into v_lesen from public.app_state s where s.key = 'state:unterkunft_regeln';
  begin v_reg := v_lesen::jsonb; exception when others then
    return jsonb_build_object('fehler', 'state:unterkunft_regeln illisible', 'wochen', jsonb_array_length(v_wochen)); end;
  -- comme UnterkunftWaechter : sans Stammdaten ni Zuordnungen lisibles, on n'émet ni ne retire RIEN
  if jsonb_typeof(v_sd) is distinct from 'object' then
    return jsonb_build_object('fehler', 'app:stammdaten illisible', 'wochen', jsonb_array_length(v_wochen));
  end if;

  for m in select * from public._uk_bedarf_soll_wahl(v_kreis, v_wochen, v_sd, v_zuo, case when jsonb_typeof(v_reg) = 'object' then v_reg else '{}'::jsonb end, v_heute, v_uk) loop   -- 1208 : AUS → _uk_bedarf_soll, à l'identique
    -- 433630 A17 (14.11.2026) : sous read_from["waechter:glocken_recht"] = "an", une adresse dispo:* ne va qu'aux comptes qui ont schreiben.unterkunft
    for e in select g.k from public.glocke_empfaenger(m.o_an) g(k)
              where not (m.o_an like 'dispo:%'
                         and coalesce((select c.value ->> 'waechter:glocken_recht' = 'an' from public.app_config c where c.key = 'read_from'), false))
                 or public.hat_recht_fuer(g.k, 'schreiben.unterkunft') loop
      v_emp := v_emp || e; v_q := v_q || m.o_quelle;
      -- F1 (20261130192000) : PAS DE RÉSURRECTION À L'IDENTIQUE (1064, comme notification_upsert et le saut de
      -- 20261130133000) : une ligne RETIRÉE au contenu inchangé reste retirée ; un contenu CHANGÉ repart.
      if v_keine and exists (select 1 from public.notifications x
                              where x.empfaenger_id = e and x.quelle_id = m.o_quelle and x.zurueckgezogen_am is not null
                                and (x.typ, x.prioritaet, x.titel, x.text, x.ziel)
                                    is not distinct from ('unterkunft_bedarf_offen', m.o_prio::public.notification_prioritaet, m.o_titel, m.o_text, m.o_ziel)) then
        v_bleibt := v_bleibt + 1; continue;
      end if;
      insert into public.notifications as n
        (empfaenger_id, an, typ, prioritaet, titel, text, ziel, quelle_id, absender_id)
      values (e, m.o_an, 'unterkunft_bedarf_offen', m.o_prio::public.notification_prioritaet, m.o_titel, m.o_text, m.o_ziel, m.o_quelle, null)
      on conflict (empfaenger_id, quelle_id) where quelle_id is not null
      do update set
        an = excluded.an, typ = excluded.typ, prioritaet = excluded.prioritaet,
        titel = excluded.titel, text = excluded.text, ziel = excluded.ziel,
        created_at = now(), gelesen_am = null, bestaetigt_am = null,
        abgelehnt_am = null, ablehnung_grund = null, zurueckgezogen_am = null,
        push_gesendet_am = null, push_ergebnis = null, push_versuche = 0,
        push_naechster_versuch = null, push_beansprucht_bis = null, push_rest = null
      where (n.typ, n.prioritaet, n.titel, n.text, n.ziel)
            is distinct from (excluded.typ, excluded.prioritaet, excluded.titel, excluded.text, excluded.ziel)
         or n.zurueckgezogen_am is not null
      returning n.id into v_id;
      if v_id is not null then v_gesetzt := v_gesetzt + 1; end if;
      v_id := null;
    end loop;
  end loop;

  update public.notifications n
     set zurueckgezogen_am = now()
   where n.typ = 'unterkunft_bedarf_offen'
     and n.quelle_id like 'uk-bedarf:%'
     and n.zurueckgezogen_am is null
     and not exists (select 1 from unnest(v_emp, v_q) s(empfaenger, quelle)
                      where s.empfaenger = n.empfaenger_id and s.quelle = n.quelle_id);
  get diagnostics v_weg = row_count;
  return jsonb_build_object('gesetzt', v_gesetzt, 'zurueckgezogen', v_weg, 'wochen', jsonb_array_length(v_wochen))
    || case when v_bleibt > 0 then jsonb_build_object('bleibt_zurueckgezogen', v_bleibt) else '{}'::jsonb end;   -- F1 : la forme d'avant tant que rien n'est gelé
end $function$$c2alt$;
  execute $c2alt$CREATE OR REPLACE FUNCTION public.material_rueckgabe_fuehren(p_jetzt timestamp with time zone DEFAULT now())
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_roh text; v_m jsonb; v_index jsonb; v_wochen jsonb := '[]'::jsonb; v_w jsonb; v_tag text; v_sd jsonb;
  r record; e uuid; v_id uuid; v_n int; v_an text; v_text text; v_ziel jsonb; v_daten jsonb; v_wer text;
  v_soll text[] := '{}'; v_geschr int := 0; v_weg int := 0;
  v_1064 boolean := coalesce((select c.value ->> 'glocke:keine_auferstehung_1064' = 'an' from public.app_config c where c.key = 'read_from'), false);
begin
  if not coalesce((select c.value ->> 'material:rueckgabe_server_1130' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    return jsonb_build_object('lauf', 'aus');
  end if;
  select s.value into v_roh from public.app_state s where s.key = 'state:material';
  begin v_m := v_roh::jsonb; exception when others then return jsonb_build_object('lauf', 'fehler', 'grund', 'state:material illisible'); end;
  -- n°266 : jamais de balayage sur une source vide (inventaire ou personnel pas lus = rien)
  if jsonb_typeof(v_m) is distinct from 'object' or jsonb_typeof(v_m -> 'inventar') is distinct from 'array'
     or jsonb_array_length(v_m -> 'inventar') = 0 then
    return jsonb_build_object('lauf', 'leer', 'grund', 'inventar');
  end if;
  select s.value into v_roh from public.app_state s where s.key = 'app:stammdaten';
  begin v_sd := v_roh::jsonb; exception when others then v_sd := null; end;
  if jsonb_typeof(v_sd -> 'mitarbeiter') is distinct from 'array' or jsonb_array_length(v_sd -> 'mitarbeiter') = 0 then
    return jsonb_build_object('lauf', 'leer', 'grund', 'mitarbeiter');
  end if;
  select s.value into v_roh from public.app_state s where s.key = 'plan:index';
  begin v_index := v_roh::jsonb; exception when others then return jsonb_build_object('lauf', 'fehler', 'grund', 'plan:index illisible'); end;
  if jsonb_typeof(v_index) = 'array' then
    for v_tag in select x #>> '{}' from jsonb_array_elements(v_index) x where jsonb_typeof(x) in ('string', 'number') loop
      select s.value into v_roh from public.app_state s where s.key = 'plan:week:' || v_tag;
      continue when v_roh is null;
      begin v_w := v_roh::jsonb; exception when others then
        return jsonb_build_object('lauf', 'fehler', 'grund', 'plan:week:' || v_tag || ' illisible'); end;
      continue when jsonb_typeof(v_w) <> 'object';
      v_wochen := v_wochen || jsonb_build_array(v_w);
    end loop;
  end if;

  perform set_config('josan.intern', 'on', true);   -- la garde des colonnes laisse passer le serveur lui-même
  for r in select * from public._mat_rg_soll(v_m, v_wochen, v_sd -> 'mitarbeiter', p_jetzt, public._mat_rg_dispo_ruht(p_jetzt)) loop
    v_soll := v_soll || r.o_quelle;
    v_an := r.o_an; v_text := r.o_text; v_ziel := r.o_ziel; v_daten := null; v_n := 0;
    <<zustellung>>
    loop
      for e in select public.glocke_empfaenger(v_an) loop
        v_n := v_n + 1; v_id := null;
        insert into public.notifications as n
          (empfaenger_id, an, typ, prioritaet, titel, text, ziel, daten, quelle_id, absender_id)
        values (e, v_an, 'material_rueckgabe_faellig', r.o_prio::public.notification_prioritaet, r.o_titel, v_text, v_ziel, v_daten, r.o_quelle, null)
        on conflict (empfaenger_id, quelle_id) where quelle_id is not null
        do update set
          an = excluded.an, typ = excluded.typ, prioritaet = excluded.prioritaet,
          titel = excluded.titel, text = excluded.text, ziel = excluded.ziel,
          deadline = excluded.deadline, daten = excluded.daten, absender_id = excluded.absender_id,
          created_at = now(), gelesen_am = null, bestaetigt_am = null,
          abgelehnt_am = null, ablehnung_grund = null, zurueckgezogen_am = null,
          push_gesendet_am = null, push_ergebnis = null, push_versuche = 0,
          push_naechster_versuch = null, push_beansprucht_bis = null, push_rest = null
        where (n.typ, n.prioritaet, n.titel, n.text, n.ziel, n.daten, n.deadline)
              is distinct from (excluded.typ, excluded.prioritaet, excluded.titel, excluded.text,
                                excluded.ziel, excluded.daten, excluded.deadline)
           or (n.zurueckgezogen_am is not null and not v_1064)   -- n°1064 : pas de résurrection à l'identique
        returning n.id into v_id;
        if v_id is not null then v_geschr := v_geschr + 1; end if;
      end loop;
      -- comme glocke_senden (W2 27.10) : un ma:<id> sans compte va à la Verwaltung, « ohne App-Konto »
      exit zustellung when v_n > 0 or v_an not like 'ma:%' or v_daten is not null;
      select m.name into v_wer from public.mitarbeiter m
       where m.id = public.ma_von_source(substr(v_an, 4)) and m.deleted_at is null;
      v_daten := jsonb_build_object('umgeleitet_von', v_an, 'ohne_konto', true);
      v_text := left(coalesce(nullif(v_wer, ''), substr(v_an, 4)) || ' · ohne App-Konto — ' || coalesce(v_text, r.o_titel), 2000);
      v_ziel := jsonb_build_object('view', 'dokumente');
      v_an := 'dispo:verwaltung'; v_wer := null;
    end loop zustellung;
  end loop;

  -- la sortie (§11.1, raeumeAuf) : ce que la règle n'émet plus est retiré, jamais effacé
  update public.notifications n
     set zurueckgezogen_am = now()
   where n.typ = 'material_rueckgabe_faellig'
     and n.quelle_id like 'material-rg-faellig:%'
     and n.zurueckgezogen_am is null
     and not (n.quelle_id = any (v_soll));
  get diagnostics v_weg = row_count;
  perform set_config('josan.intern', '', true);
  return jsonb_build_object('lauf', 'gelaufen', 'soll', cardinality(v_soll), 'geschrieben', v_geschr,
    'zurueckgezogen', v_weg, 'wochen', jsonb_array_length(v_wochen));
end $function$$c2alt$;
  execute $c2alt$CREATE OR REPLACE FUNCTION public._uk_bedarf_soll_kreis(p_wochen jsonb, p_sd jsonb, p_zuordnungen jsonb, p_regeln jsonb, p_heute date, p_unterkuenfte jsonb)
 RETURNS TABLE(o_an text, o_quelle text, o_prio text, o_titel text, o_text text, o_ziel jsonb, o_baustelle text)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  c_leser   constant text[] := array['unterkunft', 'einsatzleiter'];
  v_heute   text := to_char(p_heute, 'YYYY-MM-DD');
  v_ma      jsonb := case when jsonb_typeof(p_sd -> 'mitarbeiter') = 'array' then p_sd -> 'mitarbeiter' else '[]'::jsonb end;
  v_buch    jsonb := p_sd -> 'baustellenAdr';
  v_zuo     jsonb := case when jsonb_typeof(p_zuordnungen) = 'array' then p_zuordnungen else '[]'::jsonb end;
  v_mittel  boolean := coalesce((p_regeln -> 'bedarfAbStufe') = '"mittel"'::jsonb, false);
  w         jsonb;
  b         jsonb;
  r         jsonb;
  d         int;
  v_mon     date;
  v_iso     text;
  v_titel   text;
  v_tag     jsonb;
  v_name    text;
  v_bs      text;
  v_adr     text;
  v_mit     int;
  v_ged     float8;
  v_fehlt   float8;
  v_start   text;
  v_stufe   text;
  v_e       jsonb := '{}'::jsonb;   -- KREIS : { baustelle : { name : [jours] } } — planKreis.js#planEintraegeKreis
  v_k       jsonb := '{}'::jsonb;   -- KREIS D3 : { baustelle : adresse du Kasten } (la première non vide d'un jour compté)
  -- KREIS D2 (revue (3)) : les Belegungen NORMALISÉES UNE FOIS par appel — (lower(clean(name)), maId si texte,
  -- von, bis ('' = ouverte ; null = « vraie » mais pas du texte : ne couvre rien, comme deckt en JS)
  v_b_name  text[];
  v_b_id    text[];
  v_b_von   text[];
  v_b_bis   text[];
  v_ids     jsonb := '{}'::jsonb;   -- KREIS (revue (7)) : { baustelle : { name : maId de la cellule (le premier non vide) } }
  v_mid     text;
  v_bel     int;
  v_vorg    float8;
  v_tage    jsonb;
  v_n       text;
  v_drole   text;
begin
  select coalesce(array_agg(lower(public._uk_js_clean(case when jsonb_typeof(bb.y -> 'name') in ('string', 'number', 'boolean') then bb.y ->> 'name' else '' end)) order by u.n, bb.k), '{}'),
         coalesce(array_agg(case when jsonb_typeof(bb.y -> 'maId') = 'string' then bb.y ->> 'maId' end order by u.n, bb.k), '{}'),
         coalesce(array_agg(bb.y ->> 'von' order by u.n, bb.k), '{}'),
         coalesce(array_agg(case when not public._uk_js_wahr(bb.y -> 'bis') then '' when jsonb_typeof(bb.y -> 'bis') = 'string' then bb.y ->> 'bis' end order by u.n, bb.k), '{}')
    into v_b_name, v_b_id, v_b_von, v_b_bis
    from jsonb_array_elements(case when jsonb_typeof(p_unterkuenfte) = 'array' then p_unterkuenfte else '[]'::jsonb end) with ordinality u(x, n),
         jsonb_array_elements(case when jsonb_typeof(u.x -> 'belegungen') = 'array' then u.x -> 'belegungen' else '[]'::jsonb end) with ordinality bb(y, k)
   where jsonb_typeof(u.x) = 'object' and jsonb_typeof(bb.y) = 'object'
     and jsonb_typeof(bb.y -> 'von') = 'string' and bb.y ->> 'von' <> '';
  -- planEintraegeAb(weeks, mitarbeiter, heute)
  for w in select x from jsonb_array_elements(case when jsonb_typeof(p_wochen) = 'array' then p_wochen else '[]'::jsonb end) x loop
    continue when jsonb_typeof(w) <> 'object';
    v_mon := case when jsonb_typeof(w -> 'monday') = 'string' then public._uk_js_berlin_tag(w ->> 'monday') end;
    for b in select x from jsonb_array_elements(case when jsonb_typeof(w -> 'blocks') = 'array' then w -> 'blocks' else '[]'::jsonb end) x loop
      continue when jsonb_typeof(b) <> 'object';
      for d in 0..6 loop
        v_titel := public._uk_js_text(case when jsonb_typeof(b -> 't') = 'array' then b -> 't' -> d end);
        continue when v_titel = '';
        v_iso := case when v_mon is null then '' else to_char(v_mon + d, 'YYYY-MM-DD') end;
        continue when v_iso <> '' and v_iso collate "C" < v_heute collate "C";
        v_tag := case when jsonb_typeof(b -> 'd') = 'array' then b -> 'd' -> d end;
        -- n°185 : une Schicht storniert ne réclame aucun lit (woche.js#niemandVorOrt)
        if jsonb_typeof(v_tag) = 'array' then
          v_name := public._uk_js_clean(public._uk_js_text(v_tag -> 6));
          continue when v_name = 'Storniert' or v_name ~* '^Ausfallschicht';
        end if;
        -- KREIS D3 : l'adresse du Kasten, la première non vide d'un jour compté
        if public._uk_js_clean(v_k ->> v_titel) = '' and jsonb_typeof(b -> 'a') = 'string' and public._uk_js_clean(b ->> 'a') <> '' then
          v_k := v_k || jsonb_build_object(v_titel, public._uk_js_clean(b ->> 'a'));
        end if;
        for r in select x from jsonb_array_elements(case when jsonb_typeof(b -> 'p') = 'array' then b -> 'p' else '[]'::jsonb end) x loop
          continue when jsonb_typeof(r) <> 'array' or jsonb_typeof(r -> d) <> 'array';
          v_name := public._uk_js_text(r -> d -> 2);
          if v_name = '' then v_name := public._uk_js_text(r -> d -> 1); end if;
          continue when v_name = '';
          v_tage := coalesce(v_e -> v_titel -> v_name, '[]'::jsonb);
          if v_iso <> '' and not (v_tage @> jsonb_build_array(v_iso)) then v_tage := v_tage || jsonb_build_array(v_iso); end if;
          v_e := v_e || jsonb_build_object(v_titel, coalesce(v_e -> v_titel, '{}'::jsonb) || jsonb_build_object(v_name, v_tage));
          if public._uk_js_clean(v_ids -> v_titel ->> v_name) = '' then   -- KREIS (7) : abgerechnet → abMaId (5), sinon maId (4)
            v_mid := public._uk_js_clean(case when jsonb_typeof(r -> d -> (case when public._uk_js_text(r -> d -> 2) <> '' then 5 else 4 end)) in ('string', 'number', 'boolean')
                                              then r -> d ->> (case when public._uk_js_text(r -> d -> 2) <> '' then 5 else 4 end) else '' end);
            v_ids := v_ids || jsonb_build_object(v_titel, coalesce(v_ids -> v_titel, '{}'::jsonb) || jsonb_build_object(v_name, v_mid));
          end if;
        end loop;
      end loop;
    end loop;
  end loop;

  -- bedarfGlocken : une Baustelle après l'autre, dans l'ordre de .sort()
  for v_bs in select k from jsonb_object_keys(v_e) k order by k collate "C" loop
    v_adr := public._uk_js_einsatz_adresse(coalesce(v_k ->> v_bs, ''), v_buch, v_bs);   -- KREIS D3 : Kasten d'abord (kwBelegung.js#einsatzAdresse)
    v_mit := 0;
    v_bel := 0;
    for v_n in select k from jsonb_object_keys(v_e -> v_bs) k loop
      continue when public._uk_js_clean(v_n) = '';
      -- startVon : le premier Mitarbeiter du même nom (gleicherName)
      select public._uk_js_text(m -> 'start') into v_start
        from jsonb_array_elements(v_ma) with ordinality a(m, n)
       where jsonb_typeof(m) = 'object'
         and lower(public._uk_js_clean(m ->> 'name')) = lower(public._uk_js_clean(v_n))
       order by n limit 1;
      v_start := coalesce(v_start, '');
      -- maBedarfStufe
      if public._uk_js_clean(v_start) = '' or public._uk_js_clean(v_adr) = '' then continue; end if;
      v_stufe := public._uk_js_naehe(v_start, v_adr);
      if v_stufe = 'fern' or (v_stufe = 'mittel' and v_mittel) then
        v_mit := v_mit + 1;
        -- KREIS D2 : logé CHACUN de ses jours (planKreis.js#belegtAnAllenTagen) ; sans jour, non
        -- KREIS D2 : logé chaque jour — par le nom (maUnterkunftAm) ou par l'identifiant de la cellule (revue (7)) ; jointure sur les tableaux normalisés
        v_tage := v_e -> v_bs -> v_n;
        v_mid := public._uk_js_clean(v_ids -> v_bs ->> v_n);
        if jsonb_typeof(v_tage) = 'array' and jsonb_array_length(v_tage) > 0
           and not exists (select 1 from jsonb_array_elements_text(v_tage) t(x)
                            where not exists (
                              select 1 from unnest(v_b_name, v_b_id, v_b_von, v_b_bis) bl(nm, id, vo, bi)
                               where (id = v_n or nm = lower(public._uk_js_clean(v_n))
                                      or (v_mid <> '' and (id = v_mid or nm = lower(v_mid))))
                                 and t.x collate "C" >= vo collate "C"
                                 and (bi = '' or t.x collate "C" <= bi collate "C"))) then
          v_bel := v_bel + 1;
        end if;
      end if;
    end loop;
    -- gedeckt : les Zuordnungen de la Baustelle qui recouvrent [heute, ∞)
    -- 11.11.2026 · MOD-1111 (AUD-D12-002) : la copie IDENTIQUE d'une Zuordnung vivante — même maison, même
    -- Baustelle, mêmes von/bis — ne compte pas ; la PREMIÈRE posée fait foi (logic.js#zuordnungenOhneDoppel).
    select coalesce(sum(public._uk_js_zahl(q.z -> 'geplant')), 0) into v_ged
      from (
        select e.z,
               row_number() over (
                 partition by public._uk_js_clean(case when jsonb_typeof(e.z -> 'unterkunftId') in ('string', 'number', 'boolean') then e.z ->> 'unterkunftId' else '' end)
                              || '|' || lower(public._uk_js_clean(case when jsonb_typeof(e.z -> 'baustelle') in ('string', 'number', 'boolean') then e.z ->> 'baustelle' else '' end))
                              || '|' || left(public._uk_js_text(e.z -> 'von'), 10)
                              || '|' || left(public._uk_js_text(e.z -> 'bis'), 10)
                 order by e.n) as rang
          from jsonb_array_elements(v_zuo) with ordinality e(z, n)
         where jsonb_typeof(e.z) = 'object'
           and not public._uk_js_wahr(e.z -> 'beendet')
      ) q
     where q.rang = 1
       and lower(public._uk_js_clean(case when jsonb_typeof(q.z -> 'baustelle') in ('string', 'number', 'boolean') then q.z ->> 'baustelle' else '' end))
           = lower(public._uk_js_clean(v_bs))
       and left(public._uk_js_text(q.z -> 'von'), 10) <> ''
       and (left(public._uk_js_text(q.z -> 'bis'), 10) = '' or left(public._uk_js_text(q.z -> 'bis'), 10) collate "C" >= v_heute collate "C");
    v_vorg := greatest(v_ged, v_bel::float8);   -- KREIS D2 : les places VUES = max(prévues, logés) — la règle de koepfeAm
    v_fehlt := greatest(0::float8, v_mit - v_vorg);
    continue when not (v_fehlt > 0);
    foreach v_drole in array c_leser loop
      o_an := 'dispo:' || v_drole;
      o_quelle := left('uk-bedarf:' || v_drole || ':' || public._uk_js_slug(v_bs), 160);
      o_prio := 'info';
      o_titel := 'Unterkunft-Bedarf offen';
      o_text := left(v_bs || ': ' || v_mit || case when v_mit = 1 then ' Person mit Bedarf, ' else ' Personen mit Bedarf, ' end || public._uk_js_zahl_text(v_vorg)
                || ' Plätze vorgesehen — ' || public._uk_js_zahl_text(v_fehlt) || ' ohne Unterkunft', 2000);
      o_ziel := jsonb_build_object('view', 'unterkunft');
      o_baustelle := v_bs;
      return next;
    end loop;
  end loop;
end $function$$c2alt$;
  execute $c2alt$CREATE OR REPLACE FUNCTION public._mat_rg_soll(p_m jsonb, p_wochen jsonb, p_ma jsonb, p_jetzt timestamp with time zone DEFAULT now(), p_ruht boolean DEFAULT false)
 RETURNS TABLE(o_an text, o_quelle text, o_prio text, o_titel text, o_text text, o_ziel jsonb)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  inv     jsonb := case when jsonb_typeof(p_m -> 'inventar') = 'array' then p_m -> 'inventar' else '[]'::jsonb end;
  bew     jsonb := case when jsonb_typeof(p_m -> 'bewegungen') = 'array' then p_m -> 'bewegungen' else '[]'::jsonb end;
  rgs     jsonb := case when jsonb_typeof(p_m -> 'rueckgaben') = 'array' then p_m -> 'rueckgaben' else '[]'::jsonb end;
  vbs     jsonb := p_m -> 'verbrauch';
  mas     jsonb := case when jsonb_typeof(p_ma) = 'array' then p_ma else '[]'::jsonb end;
  ende_k  text[] := '{}'; ende_d date[] := '{}';
  w jsonb; blk jsonb; tg jsonb; tit jsonb; v_mon date; d int; k text; i int; j int; n int;
  v_tits jsonb;   -- 196300 : les titres du bloc, forme dépliée (titles) ou STOCKÉE (t)
  a jsonb; b jsonb; v jsonb; s jsonb;
  je_k text[]; je_n text[]; je_v float8[];
  sv_k text[]; sv_v float8[];
  egare jsonb; zeilen jsonb; soldiert boolean;
  roh text; nk text; m float8; dehors float8; eff float8;
  bs text; menge float8; v_ende timestamptz; inpr float8; seit text; rest float8;
  einsatz boolean; zulange boolean; entf text; ueber boolean; faellig float8; basis text; motiv text;
  name_t text; art_t text;
  -- rejeu des porteurs
  sk text[]; sv float8[]; lk text[]; lts text[]; lb jsonb[];
  reihe text[]; k0 text; wer text; ref jsonb; refb jsonb; halter jsonb; ab float8; s0 float8; teil float8;
  aus_id text; ma_id text; ma_j jsonb;
  ids text[] := '{}'; out_an text[] := '{}'; out_text text[] := '{}'; out_ziel jsonb[] := '{}';
begin
  -- baustelleEnden : le dernier jour planifié de chaque titre (normName), toutes semaines lues
  for w in select x from jsonb_array_elements(case when jsonb_typeof(p_wochen) = 'array' then p_wochen else '[]'::jsonb end) x loop
    continue when jsonb_typeof(w) <> 'object' or jsonb_typeof(w -> 'monday') <> 'string';
    v_mon := public._uk_js_berlin_tag(w ->> 'monday');
    continue when v_mon is null;
    for blk in select x from jsonb_array_elements(case when jsonb_typeof(w -> 'blocks') = 'array' then w -> 'blocks' else '[]'::jsonb end) x loop
      continue when jsonb_typeof(blk) <> 'object';
      -- 20261130196300 (vague 4 G1, C14) : material_rueckgabe_fuehren passe les semaines TELLES QUE STOCKÉES
      -- (lib/woche.js packWeek : titres « t », jours « d », un jour = [uhrzeit, kunde, anr, …, marken à l'index 15]) ;
      -- le navigateur, lui, les lit DÉPLIÉES (unpackWeek : « titles », « days »). Sans ce dépliage, aucun jour n'était
      -- planifié au serveur : « Einsatz beendet » ne tombait jamais (prod 30.11 : 1 cloche du navigateur, soll serveur 0).
      -- La forme dépliée (si présente) garde la priorité, comme avant.
      v_tits := case when jsonb_typeof(blk -> 'titles') = 'array' then blk -> 'titles'
                     when jsonb_typeof(blk -> 't') = 'array' then blk -> 't' else '[]'::jsonb end;
      for d in 0..6 loop
        tg := case when jsonb_typeof(blk -> 'days') = 'array' then blk -> 'days' -> d end;
        if tg is null and jsonb_typeof(blk -> 'days') is distinct from 'array' and jsonb_typeof(blk -> 'd') = 'array'
           and jsonb_typeof(blk -> 'd' -> d) = 'array' then
          tg := jsonb_build_object('uhrzeit', blk -> 'd' -> d -> 0, 'kunde', blk -> 'd' -> d -> 1, 'anr', blk -> 'd' -> d -> 2,
                                   'marken', blk -> 'd' -> d -> 15);
        end if;
        continue when tg is null or jsonb_typeof(tg) <> 'object';
        continue when not (public._uk_js_wahr(tg -> 'uhrzeit') or public._uk_js_wahr(tg -> 'kunde') or public._uk_js_wahr(tg -> 'anr')
                           or (jsonb_typeof(tg -> 'marken') = 'object' and coalesce(tg -> 'marken' -> 'geplant', 'null'::jsonb) in ('true'::jsonb, '1'::jsonb, '"1"'::jsonb, '"x"'::jsonb, '"X"'::jsonb)));
        -- titelDesTages : clean(titles[d]) || titles.find(Boolean) || ""
        tit := v_tits -> d;
        if public._uk_js_clean(public._mat_js_s(tit)) <> '' then
          k := lower(public._uk_js_clean(public._mat_js_s(tit)));
        else
          select x into tit from jsonb_array_elements(v_tits) with ordinality z(x, o)
           where public._uk_js_wahr(x) order by o limit 1;
          k := public._mat_norm(tit);
        end if;
        i := array_position(ende_k, k);
        if i is null then ende_k := ende_k || k; ende_d := ende_d || (v_mon + d);
        elsif v_mon + d > ende_d[i] then ende_d[i] := v_mon + d; end if;
      end loop;
    end loop;
  end loop;

  for a in select x from jsonb_array_elements(inv) x loop
    continue when jsonb_typeof(a) <> 'object';
    -- artikelStand : ce qui est dehors, par Baustelle (clé normName, premier texte vu)
    je_k := '{}'; je_n := '{}'; je_v := '{}';
    for b in select x from jsonb_array_elements(bew) with ordinality z(x, o) order by o loop
      continue when jsonb_typeof(b) <> 'object' or (b -> 'artikelId') is distinct from (a -> 'id');
      continue when b ->> 'typ' in ('verbrauch', 'defekt_erledigt') and jsonb_typeof(b -> 'typ') = 'string';
      roh := coalesce(nullif(public._uk_js_clean(public._mat_js_s(b -> 'baustelle')), ''), '—');
      nk := lower(public._uk_js_clean(roh));
      i := array_position(je_n, nk);
      if i is null then je_k := je_k || roh; je_n := je_n || nk; je_v := je_v || 0::float8; i := cardinality(je_k); end if;
      je_v[i] := je_v[i] + (case when jsonb_typeof(b -> 'typ') = 'string' and b ->> 'typ' in ('rueckgabe', 'verlust', 'schaden') then -1 else 1 end)
                          * coalesce(public._mat_menge(b -> 'menge'), 0);
    end loop;
    -- le solde Verbrauch d'un consommable renseigné (verbrauchsart.js#verbrauchSaldo)
    soldiert := lower(btrim(public._mat_js_s(a -> 'verbrauchsart'), E' \t\n\r\f\v')) = 'verbrauchbar';
    if soldiert and a -> 'id' is not null and jsonb_typeof(a -> 'id') <> 'null' then
      select coalesce(jsonb_agg(x order by o), '[]'::jsonb) into egare from jsonb_array_elements(bew) with ordinality z(x, o)
       where jsonb_typeof(x) = 'object' and jsonb_typeof(x -> 'typ') = 'string' and x ->> 'typ' = 'verbrauch';
      zeilen := case when jsonb_array_length(egare) > 0 then egare when jsonb_typeof(vbs) = 'array' then vbs else '[]'::jsonb end;
      sv_k := '{}'; sv_v := '{}';
      for v in select x from jsonb_array_elements(zeilen) with ordinality z(x, o) order by o loop
        continue when jsonb_typeof(v) <> 'object' or v -> 'storniert' = 'true'::jsonb or (v -> 'artikelId') is distinct from (a -> 'id');
        m := public._mat_vb_zahl(v -> 'menge');
        continue when m is null or m <= 0;
        s := case when jsonb_typeof(v -> 'schicht') in ('object', 'array') then v -> 'schicht' else v end;
        k := coalesce(nullif(btrim(public._mat_js_s(s -> 'baustelle'), E' \t\n\r\f\v'), ''), '—');
        i := array_position(sv_k, k);
        if i is null then sv_k := sv_k || k; sv_v := sv_v || public._mat_r2(m);
        else sv_v[i] := public._mat_r2(sv_v[i] + m); end if;
      end loop;
      for j in 1..coalesce(cardinality(sv_k), 0) loop
        i := array_position(je_k, sv_k[j]);
        if i is null then i := array_position(je_n, lower(public._uk_js_clean(sv_k[j]))); end if;
        continue when i is null;
        dehors := greatest(0, je_v[i]);
        eff := least(sv_v[j], dehors);
        if eff > 0 then je_v[i] := je_v[i] - eff; end if;
      end loop;
    end if;

    for j in 1..coalesce(cardinality(je_k), 0) loop
      menge := public._mat_r2(greatest(0, je_v[j]));
      continue when not (menge > 0);
      bs := je_k[j];
      -- ende : le dernier jour planifié du titre, 23:59:59 à Berlin
      v_ende := null;
      if je_n[j] <> '' and je_n[j] <> '—' then
        i := array_position(ende_k, je_n[j]);
        if i is not null then v_ende := (ende_d[i] + time '23:59:59') at time zone 'Europe/Berlin'; end if;
      end if;
      -- offeneRueckgabeMenge (en Prüfung)
      select public._mat_r2(coalesce(sum(coalesce(public._mat_menge(r -> 'menge'), 0)), 0)) into inpr
        from jsonb_array_elements(rgs) r
       where jsonb_typeof(r) = 'object' and r -> 'status' = '"pruefung"'::jsonb
         and (not public._uk_js_wahr(a -> 'id') or (r -> 'artikelId') = (a -> 'id'))
         and public._mat_norm(r -> 'baustelle') = je_n[j];
      inpr := least(menge, inpr);
      -- seitFuerMenge sur les Ausgaben de la position (ts non vide, ni storniert ni fehlgeschlagen)
      seit := null; rest := public._mat_r2(menge);
      if rest > 0 then
        for b in select x from jsonb_array_elements(bew) with ordinality z(x, o)
                  where jsonb_typeof(x) = 'object' and (x -> 'artikelId') is not distinct from (a -> 'id')
                    and x -> 'typ' = '"ausgabe"'::jsonb and public._uk_js_wahr(x -> 'ts')
                    and lower(public._uk_js_clean(coalesce(nullif(public._uk_js_clean(public._mat_js_s(x -> 'baustelle')), ''), '—'))) = je_n[j]
                    and not public._uk_js_wahr(x -> 'storniert') and not public._uk_js_wahr(x -> 'fehlgeschlagen')
                  order by public._mat_js_s(x -> 'ts') collate "C" desc, o loop
          seit := public._mat_js_s(b -> 'ts');
          rest := public._mat_r2(rest - coalesce(public._mat_menge(b -> 'menge'), 0));
          exit when rest <= 0;
        end loop;
      end if;
      einsatz := v_ende is not null and v_ende < p_jetzt;
      zulange := seit is not null and public._mat_aelter(seit, p_jetzt, 7);
      select min(public._uk_js_clean(public._mat_js_s(x -> 'baustelleEntfallenAm')) collate "C") into entf
        from jsonb_array_elements(bew) x
       where jsonb_typeof(x) = 'object' and (x -> 'artikelId') is not distinct from (a -> 'id')
         and x -> 'typ' = '"ausgabe"'::jsonb and public._uk_js_wahr(x -> 'ts')
         and lower(public._uk_js_clean(coalesce(nullif(public._uk_js_clean(public._mat_js_s(x -> 'baustelle')), ''), '—'))) = je_n[j]
         and public._uk_js_clean(public._mat_js_s(x -> 'baustelleEntfallenAm')) <> '';
      ueber := einsatz or zulange or (entf is not null and public._mat_aelter(entf, p_jetzt, 7));
      continue when not ueber;
      faellig := public._mat_r2(menge - inpr);
      continue when faellig <= 0;
      art_t := case when a ? 'id' then case when jsonb_typeof(a -> 'id') = 'null' then 'null' else public._mat_js_s(a -> 'id') end else 'undefined' end;
      basis := 'material-rg-faellig:' || art_t || ':' || regexp_replace(lower(bs), '\s+', '-', 'g') || ':'
               || coalesce(nullif(left(coalesce(seit, ''), 10), ''), 'ohne-datum');
      name_t := case when public._uk_js_wahr(a -> 'name') then public._mat_js_s(a -> 'name') else 'Material' end;
      if einsatz then
        -- traegerAnteile : le rejeu chronologique des porteurs de la position
        sk := '{}'; sv := '{}'; lk := '{}'; lts := '{}'; lb := '{}';
        for b in select x from jsonb_array_elements(bew) with ordinality z(x, o)
                  where jsonb_typeof(x) = 'object' and (x -> 'artikelId') is not distinct from (a -> 'id')
                    and public._mat_norm(x -> 'baustelle') = je_n[j]
                  order by public._mat_js_s(x -> 'ts') collate "C", o loop
          continue when public._uk_js_wahr(b -> 'storniert') or public._uk_js_wahr(b -> 'fehlgeschlagen');
          m := coalesce(public._mat_menge(b -> 'menge'), 0);
          if not (jsonb_typeof(b -> 'typ') = 'string' and b ->> 'typ' in ('rueckgabe', 'verlust', 'schaden')) then
            wer := public._uk_js_clean(public._mat_js_s(b -> 'empfaenger'));
            continue when wer = '';
            k := lower(wer);
            i := array_position(sk, k);
            if i is null then sk := sk || k; sv := sv || public._mat_r2(m); else sv[i] := public._mat_r2(sv[i] + m); end if;
            if b -> 'typ' = '"ausgabe"'::jsonb then
              i := array_position(lk, k);
              if i is null then lk := lk || k; lts := lts || public._mat_js_s(b -> 'ts'); lb := lb || b;
              else lts[i] := public._mat_js_s(b -> 'ts'); lb[i] := b; end if;
            end if;
            continue;
          end if;
          if b ->> 'typ' <> 'rueckgabe' then
            k0 := lower(public._uk_js_clean(public._mat_js_s(b -> 'empfaenger')));
          else
            ref := case when public._uk_js_wahr(b -> 'stornoVon') then b -> 'stornoVon'
                        when public._uk_js_wahr(b -> 'fehlschlagVon') then b -> 'fehlschlagVon'
                        when public._uk_js_wahr(b -> 'annahmeVon') then b -> 'annahmeVon' end;
            if ref is not null then
              refb := null;
              select x into refb from jsonb_array_elements(bew) with ordinality z(x, o)
               where jsonb_typeof(x) = 'object' and x -> 'id' = ref order by o desc limit 1;
              continue when refb is not null and (public._uk_js_wahr(refb -> 'storniert') or public._uk_js_wahr(refb -> 'fehlgeschlagen'));
            else
              continue when b -> 'quelle' in ('"storno"'::jsonb, '"fehlschlag"'::jsonb);
            end if;
            halter := null;
            if b -> 'einheitNr' is not null and jsonb_typeof(b -> 'einheitNr') <> 'null'
               and public._uk_js_zahl(b -> 'einheitNr') > 0 then
              select x into halter from jsonb_array_elements(bew) with ordinality z(x, o)
               where jsonb_typeof(x) = 'object' and (x -> 'artikelId') is not distinct from (b -> 'artikelId')
                 and public._uk_js_zahl(x -> 'einheitNr') = public._uk_js_zahl(b -> 'einheitNr')
                 and x -> 'typ' = '"ausgabe"'::jsonb and public._uk_js_wahr(x -> 'ts')
                 and (b -> 'ts' is null or jsonb_typeof(b -> 'ts') = 'null'
                      or public._mat_js_s(x -> 'ts') collate "C" <= public._mat_js_s(b -> 'ts') collate "C")
               order by public._mat_js_s(x -> 'ts') collate "C" desc, o limit 1;
            end if;
            wer := public._uk_js_clean(public._mat_js_s(case when halter is not null then halter -> 'empfaenger' else b -> 'wer' end));
            k0 := lower(wer);
          end if;
          -- entlasten(b, k0, m) : d'abord k0, puis les porteurs du dernier servi au premier
          select coalesce(array_agg(x.k order by x.ts collate "C" desc, x.o), '{}') into reihe
            from unnest(lk, lts) with ordinality x(k, ts, o);
          if k0 <> '' then reihe := k0 || array_remove(reihe, k0); end if;
          rest := m;
          foreach k in array reihe loop
            exit when rest <= 0;
            i := array_position(sk, k);
            s0 := coalesce(case when i is null then null else sv[i] end, 0);
            continue when s0 <= 0;
            ab := least(s0, rest);
            sv[i] := public._mat_r2(s0 - ab); rest := public._mat_r2(rest - ab);
          end loop;
        end loop;
        -- les parts : du dernier servi au premier, jusqu'à la quantité due
        rest := public._mat_r2(menge - inpr);
        for k, i in select x.k, x.o::int from unnest(lk, lts) with ordinality x(k, ts, o)
                     where coalesce(sv[array_position(sk, x.k)], 0) > 0
                     order by x.ts collate "C" desc, x.o loop
          exit when rest <= 0;
          teil := public._mat_r2(least(sv[array_position(sk, k)], rest));
          continue when teil <= 0;
          rest := public._mat_r2(rest - teil);
          b := lb[i];
          -- l'id du mouvement (empfaengerId), sinon le nom dans les Stammdaten (premier trouvé)
          aus_id := public._uk_js_clean(public._mat_js_s(b -> 'empfaengerId'));
          ma_id := null;
          if aus_id <> '' then ma_id := aus_id;
          elsif public._uk_js_clean(public._mat_js_s(b -> 'empfaenger')) <> '' then
            select x into ma_j from jsonb_array_elements(mas) with ordinality z(x, o)
             where jsonb_typeof(x) = 'object'
               and lower(public._uk_js_clean(public._mat_js_s(x -> 'name'))) = lower(public._uk_js_clean(public._mat_js_s(b -> 'empfaenger')))
             order by o limit 1;
            if ma_j is not null and public._uk_js_wahr(ma_j -> 'id') then ma_id := public._mat_js_s(ma_j -> 'id'); end if;
            ma_j := null;
          end if;
          continue when ma_id is null or ma_id = '';
          ids := ids || (basis || ':ma:' || ma_id); out_an := out_an || ('ma:' || ma_id);
          out_text := out_text || (name_t || ' · ' || public._uk_js_zahl_text(teil) || ' · ' || bs || ' — bitte ins Lager zurückbringen.');
          out_ziel := out_ziel || '{"tab": "material"}'::jsonb;
        end loop;
      end if;
      continue when p_ruht;   -- C4 : la cloche du gestionnaire se tait quand la famille est au repos
      motiv := case when einsatz then 'Einsatz beendet, Material noch draußen' else 'seit über 7 Tagen draußen (Einsatz läuft noch)' end;
      ids := ids || (basis || ':dispo'); out_an := out_an || 'dispo:material'::text;
      out_text := out_text || (name_t || ' · ' || public._uk_js_zahl_text(faellig) || ' · ' || bs || ' — ' || motiv || '. Zurückholen oder Träger anschreiben.');
      out_ziel := out_ziel || '{"view": "matverfolgung"}'::jsonb;
    end loop;
  end loop;

  -- un id deux fois : la dernière écriture gagne (sendeAlle écrit dans l'ordre)
  return query
    select x.an, x.id, 'wichtig'::text, 'Material-Rückgabe fällig'::text, x.t, x.z
      from unnest(ids, out_an, out_text, out_ziel) with ordinality x(id, an, t, z, o)
     where not exists (select 1 from unnest(ids) with ordinality y(id, o) where y.id = x.id and y.o > x.o)
     order by x.o;
end $function$$c2alt$;
  drop function if exists public.waechter_rechnung_stand_1223(text);
  drop table if exists public.waechter_rechnung_1223;
  if to_regclass('public.tabellen_klassen') is not null then delete from public.tabellen_klassen where tabelle = 'waechter_rechnung_1223'; end if;
end $c2$;
