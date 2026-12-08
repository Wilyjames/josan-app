-- =============================================================================
-- 08.12.2026 · M3 · « LE CIRCUIT DES UNTERKUNFT NE LIT PAS L'EINSATZTABELLE » — CÔTÉ SERVEUR.
-- Clé read_from["unterkunft:plan_kreis_1208"] = "an" (AUS par défaut ; AUS = le comportement d'avant, à l'octet :
--  uk_bedarf_fuehren appelle _uk_bedarf_soll avec les mêmes arguments, ne lit ni plan_wochen ni state:unterkunft).
-- Fiche : docs/schalter/unterkunft-plan-kreis-1208.md. Diagnostic : bus/travail/M3/DIAGNOSTICS-CIRCUITS-1207.md §C.
--
-- SOUS LA CLÉ (le serveur suit src/modules/unterkunft/planKreis.js#bedarfGlockenKreis, cas par cas) :
--  D2 · une Belegung éteint le besoin : un homme « mit Bedarf » logé (state:unterkunft → unterkuenfte[].belegungen,
--       la règle logic.js#maUnterkunftAm / deckt) CHACUN de ses jours à venir sur ce chantier est compté logé ; les
--       places vues = greatest(places prévues des Zuordnungen, logés) — la règle de koepfeAm ; « Plätze vorgesehen »
--       dit ce nombre.
--  D3 · l'adresse du chantier : celle du Kasten d'abord si elle est complète (PLZ et Ort), sinon celle du carnet si
--       elle l'est, sinon ce qu'on a (kwBelegung.js#einsatzAdresse) ; l'adresse du Kasten d'un chantier = la première
--       non vide d'un jour compté (semaines → Kästen → jours, dans l'ordre lu).
--  S1 · prouvé dans le code : l'écran lit plan:index ∪ plan_wochen (kopf posé, non supprimée) ; le meneur ne lisait
--       que plan:index. Sous la clé il lit aussi les tags des tables que l'index ne nomme pas (par lundi), chacun par
--       sa copie plan:week:<tag> (tenue par le serveur, 20261103170000), sous la même borne. Une semaine des tables
--       SANS copie KV reste non lue (limite dite).
-- CE QUI NE CHANGE PAS : _uk_bedarf_soll (le corps d'AUS), ids, lecteurs, titre, ziel, l'upsert, la garde 1064 (F1),
--  le retrait (jamais de DELETE), la signature et les droits de uk_bedarf_fuehren (re-émis : personne ne l'exécute).
-- CORPS DE DÉPART de uk_bedarf_fuehren : 20261130192000 (F1), repris ligne pour ligne ; seules les lignes marquées
--  « 1208 » sont neuves. Rien d'autre. Aucune table, aucune donnée, aucune paie.
-- ROLLBACK : supabase/rollback/20261208010200_uk_plan_kreis_inverse.sql (jamais joué d'office).
-- Banc : src/modules/unterkunft/__tests__/uk-plan-kreis-1208-pglite.test.js
-- =============================================================================

-- geo/baustellen-adresse.js#adresseZerlegen → « plz et ort non vides » (le seul usage de einsatzAdresse). Le pays
-- retiré en fin de liste ne change jamais ce vide-là (il n'est retiré qu'après une partie qui n'est pas la PLZ seule).
create or replace function public._uk_js_adr_komplett(p text)
returns boolean language plpgsql immutable set search_path = '' as $$
declare t text := public._uk_js_clean(p); v_teile text[]; n int; i int;
begin
  if t = '' then return false; end if;
  select coalesce(array_agg(public._uk_js_clean(x) order by k), '{}') into v_teile
    from unnest(string_to_array(t, ',')) with ordinality u(x, k)
   where public._uk_js_clean(x) <> '';
  n := cardinality(v_teile);
  for i in 1..n loop
    if v_teile[i] ~ '^[0-9]{4,5}(?![A-Za-z0-9_])' then
      return public._uk_js_clean(regexp_replace(v_teile[i], '^[0-9]{4,5}', '')) <> '' or i < n;
    end if;
  end loop;
  return t ~ '^.*?[ ,]+[0-9]{5} +.+$';
end $$;

-- kwBelegung.js#einsatzAdresse
create or replace function public._uk_js_einsatz_adresse(p_kasten text, p_buch jsonb, p_bs text)
returns text language plpgsql immutable set search_path = '' as $$
declare v_kasten text := public._uk_js_clean(p_kasten); v_reg text := public._uk_js_clean(public._uk_js_bs_adresse(p_buch, p_bs));
begin
  if public._uk_js_adr_komplett(v_kasten) then return v_kasten; end if;
  if public._uk_js_adr_komplett(v_reg) then return v_reg; end if;
  return case when v_kasten <> '' then v_kasten else v_reg end;
end $$;

-- LA RÈGLE SOUS LA CLÉ : le corps de _uk_bedarf_soll (20261111305000), plus les lignes « KREIS ».
create or replace function public._uk_bedarf_soll_kreis(p_wochen jsonb, p_sd jsonb, p_zuordnungen jsonb, p_regeln jsonb, p_heute date, p_unterkuenfte jsonb)
returns table (o_an text, o_quelle text, o_prio text, o_titel text, o_text text, o_ziel jsonb, o_baustelle text)
language plpgsql
stable
security definer
set search_path = ''
as $$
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
end $$;

-- LE CHOIX : AUS → la règle d'avant, appelée avec les mêmes arguments.
create or replace function public._uk_bedarf_soll_wahl(p_kreis boolean, p_wochen jsonb, p_sd jsonb, p_zuordnungen jsonb, p_regeln jsonb, p_heute date, p_unterkuenfte jsonb)
returns table (o_an text, o_quelle text, o_prio text, o_titel text, o_text text, o_ziel jsonb, o_baustelle text)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if coalesce(p_kreis, false) then
    return query select * from public._uk_bedarf_soll_kreis(p_wochen, p_sd, p_zuordnungen, p_regeln, p_heute, p_unterkuenfte);
  else
    return query select * from public._uk_bedarf_soll(p_wochen, p_sd, p_zuordnungen, p_regeln, p_heute);
  end if;
end $$;

-- LE MENEUR : corps F1 (20261130192000), lignes « 1208 » ajoutées.
CREATE OR REPLACE FUNCTION public.uk_bedarf_fuehren()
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
end $function$;



revoke execute on function public._uk_js_adr_komplett(text) from public, anon, authenticated, service_role;
revoke execute on function public._uk_js_einsatz_adresse(text, jsonb, text) from public, anon, authenticated, service_role;
revoke execute on function public._uk_bedarf_soll_kreis(jsonb, jsonb, jsonb, jsonb, date, jsonb) from public, anon, authenticated, service_role;
revoke execute on function public._uk_bedarf_soll_wahl(boolean, jsonb, jsonb, jsonb, jsonb, date, jsonb) from public, anon, authenticated, service_role;
revoke all on function public.uk_bedarf_fuehren() from public, anon, authenticated, service_role;
