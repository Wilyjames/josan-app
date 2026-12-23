-- 20261223648000 (23.12.2026) C2-VITESSE-SERVEUR : LE TICK DE CINQ MINUTES NE RELIT PLUS TOUT LE PLAN QUAND RIEN N'A CHANGÉ.
--  AVANT : waechter_uhr_ticken refaisait toutes les 5 minutes, jour et nuit, deux calculs entiers sur toutes les semaines du plan : le besoin de logements
--  (uk_bedarf_fuehren) et le matériel à rendre (material_rueckgabe_fuehren). Presque toujours pour retrouver la même réponse.
--  LE GESTE : ① chaque calcul garde son dernier résultat, avec l'état exact de ce qu'il lit. Même état → le résultat gardé. ② Quand il faut recalculer, le calcul
--  est plus court : chaque nom, chaque titre normalisé une fois.
--  MÊME RÉPONSE : mêmes cloches, mêmes retraits, mêmes retours. Poser, retirer et comparer les cloches se fait à chaque passage, comme avant.
--  Un calcul complet a lieu chaque heure, quoi qu'il arrive. Aucune donnée métier, aucun droit, aucune clé, aucune tâche modifiés.
--  GARDE : un seul corps inattendu (md5) : rien n'est posé, avec un avertissement.
--  RETOUR : supabase/rollback/20261223648000_waechter_rechnung_gemerkt_1223_inverse.sql
do $c2$
begin
  if exists (select 1 from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.uk_bedarf_fuehren()') and position('20261223648000' in p.prosrc) > 0) then return; end if;
  if (select md5(replace(p.prosrc, E'\r', '')) from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.uk_bedarf_fuehren()')) is distinct from 'ada9d0bdabc0a84e9f6cc4788080a8ff' then raise warning '20261223648000 : corps inattendu (uk_bedarf_fuehren), rien n''est posé'; return; end if;
  if (select md5(replace(p.prosrc, E'\r', '')) from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.material_rueckgabe_fuehren(timestamptz)')) is distinct from '1ab8a4bc0f6b3251af770a20d1deb1d3' then raise warning '20261223648000 : corps inattendu (material_rueckgabe_fuehren), rien n''est posé'; return; end if;
  if (select md5(replace(p.prosrc, E'\r', '')) from pg_catalog.pg_proc p where p.oid = to_regprocedure('public._uk_bedarf_soll_kreis(jsonb,jsonb,jsonb,jsonb,date,jsonb)')) is distinct from '0605dfd9b23d6ae9473e25ca6225b524' then raise warning '20261223648000 : corps inattendu (_uk_bedarf_soll_kreis), rien n''est posé'; return; end if;
  if (select md5(replace(p.prosrc, E'\r', '')) from pg_catalog.pg_proc p where p.oid = to_regprocedure('public._mat_rg_soll(jsonb,jsonb,jsonb,timestamptz,boolean)')) is distinct from 'dc3c8431eb640d7dc61284f17de94728' then raise warning '20261223648000 : corps inattendu (_mat_rg_soll), rien n''est posé'; return; end if;
  create table if not exists public.waechter_rechnung_1223 (
    aufgabe  text primary key,
    stand    text not null,
    gilt_ab  timestamptz,
    gilt_bis timestamptz,
    wochen   int not null,
    zeilen   jsonb not null,
    am       timestamptz not null default now()
  );
  alter table public.waechter_rechnung_1223 enable row level security;
  revoke all on table public.waechter_rechnung_1223 from public, anon, authenticated;
  comment on table public.waechter_rechnung_1223 is 'Interner Merker (20261223648000): das letzte Ergebnis zweier Regeln des Wächters und der Stand ihrer Eingaben. Leeren kostet nur eine volle Rechnung.';
  if to_regclass('public.tabellen_klassen') is not null then   -- sans classe, la remise à zéro d'usine refuserait la table ; elle porte des noms de Baustellen : elle part avec les données
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('waechter_rechnung_1223', 'betrieb', 'Letztes Ergebnis zweier Regeln des Wächters (C2-VITESSE-SERVEUR, 23.12.2026) : abgeleitet aus Plan, Unterkunft und Material, entsteht von selbst neu.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
  execute $c2neu$create or replace function public.waechter_rechnung_stand_1223(p_mehr text)
 returns text language sql stable security definer set search_path to ''
as $f$
-- 20261223648000 · tout ce que uk_bedarf_fuehren et material_rueckgabe_fuehren lisent avant leur règle, sans rien décompresser : une ligne réécrite change de xmin et de ctid.
-- Le stempel porte aussi l'heure : un calcul complet a lieu chaque heure, quoi qu'il arrive.
  select md5(concat_ws('|', p_mehr, date_trunc('hour', now()), (now() at time zone 'Europe/Berlin')::date,
    (select md5(string_agg((s.key, s.version, s.xmin::text, s.ctid::text)::text, '|' order by s.key collate "C")) from public.app_state s
      where s.key like 'plan:week:%' or s.key in ('plan:index', 'app:stammdaten', 'state:unterkunft', 'state:unterkunft_zuordnungen', 'state:unterkunft_regeln', 'state:material')),
    (select md5(string_agg((w.tag, w.monday, w.kopf is not null, w.deleted_at is null)::text, '|' order by w.tag collate "C")) from public.plan_wochen w),
    (select md5(string_agg((p.oid, p.xmin::text)::text, '|' order by p.oid)) from pg_catalog.pg_proc p
      where p.pronamespace = 'public'::regnamespace and (p.proname like '\_uk\_%' or p.proname like '\_mat\_%'))));
$f$$c2neu$;
  revoke all on function public.waechter_rechnung_stand_1223(text) from public, anon, authenticated;
  execute $c2neu$CREATE OR REPLACE FUNCTION public._uk_bedarf_soll_kreis(p_wochen jsonb, p_sd jsonb, p_zuordnungen jsonb, p_regeln jsonb, p_heute date, p_unterkuenfte jsonb)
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
  v_m_name  text[];    -- 20261223648000 : les Mitarbeiter, nom normalisé UNE fois par appel (avant : tous, pour chaque nom de chaque Baustelle)
  v_m_obj   jsonb[];
begin
  select coalesce(array_agg(lower(public._uk_js_clean(m ->> 'name')) order by n), '{}'), coalesce(array_agg(m order by n), '{}') into v_m_name, v_m_obj
    from jsonb_array_elements(v_ma) with ordinality a(m, n) where jsonb_typeof(m) = 'object';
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
      v_start := public._uk_js_text(v_m_obj[array_position(v_m_name, lower(public._uk_js_clean(v_n)))] -> 'start');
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
end $function$$c2neu$;
  execute $c2neu$CREATE OR REPLACE FUNCTION public._mat_rg_soll(p_m jsonb, p_wochen jsonb, p_ma jsonb, p_jetzt timestamp with time zone DEFAULT now(), p_ruht boolean DEFAULT false)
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
  -- 20261223648000 : en une requête, un titre normalisé une fois (avant : ses fonctions pour chaque jour de chaque Kasten de chaque semaine)
  -- 20261130196300 (vague 4 G1, C14) : les semaines arrivent telles que stockées (titres « t », jours « d » = [uhrzeit, kunde, anr, …, marken à l'index 15])
  -- ou dépliées (« titles », « days ») ; la forme dépliée garde la priorité.
  with wo as materialized (
    select x as w, public._uk_js_berlin_tag(x ->> 'monday') as mon
      from jsonb_array_elements(case when jsonb_typeof(p_wochen) = 'array' then p_wochen else '[]'::jsonb end) x
     where jsonb_typeof(x) = 'object' and jsonb_typeof(x -> 'monday') = 'string'
  ), ka as materialized (
    select wo.mon, y as blk, jsonb_typeof(y -> 'days') is not distinct from 'array' as offen,
           case when jsonb_typeof(y -> 'titles') = 'array' then y -> 'titles' when jsonb_typeof(y -> 't') = 'array' then y -> 't' else '[]'::jsonb end as tits
      from wo, jsonb_array_elements(case when jsonb_typeof(wo.w -> 'blocks') = 'array' then wo.w -> 'blocks' else '[]'::jsonb end) y
     where wo.mon is not null and jsonb_typeof(y) = 'object'
  ), ta as materialized (
    select ka.mon + z.d as tag, ka.tits, z.d, case when ka.offen then ka.blk -> 'days' -> z.d end as tg,
           case when not ka.offen and jsonb_typeof(ka.blk -> 'd') = 'array' then ka.blk -> 'd' -> z.d end as roh
      from ka, generate_series(0, 6) z(d)
  ), ge as materialized (   -- les jours planifiés
    select q.tag, q.tits, q.tits -> q.d as tit from (
      select ta.*, case when jsonb_typeof(ta.roh) = 'array' then ta.roh -> 0 when jsonb_typeof(ta.tg) = 'object' then ta.tg -> 'uhrzeit' end as u,
             case when jsonb_typeof(ta.roh) = 'array' then ta.roh -> 1 when jsonb_typeof(ta.tg) = 'object' then ta.tg -> 'kunde' end as k,
             case when jsonb_typeof(ta.roh) = 'array' then ta.roh -> 2 when jsonb_typeof(ta.tg) = 'object' then ta.tg -> 'anr' end as a,
             case when jsonb_typeof(ta.roh) = 'array' then ta.roh -> 15 when jsonb_typeof(ta.tg) = 'object' then ta.tg -> 'marken' end as mk
        from ta) q
     where public._uk_js_wahr(q.u) or public._uk_js_wahr(q.k) or public._uk_js_wahr(q.a)
        or (jsonb_typeof(q.mk) = 'object' and coalesce(q.mk -> 'geplant', 'null'::jsonb) in ('true'::jsonb, '1'::jsonb, '"1"'::jsonb, '"x"'::jsonb, '"X"'::jsonb))
  ), ti as materialized (   -- titelDesTages : clean(titles[d]) || titles.find(Boolean) || ""
    select e.tit, e.tag, public._mat_norm(e.tit) as k from (select ge.tit, max(ge.tag) as tag from ge group by ge.tit) e
  ), al as (
    select ti.k, ti.tag from ti where ti.k <> ''
    union all
    select public._mat_norm((select x from jsonb_array_elements(e.tits) with ordinality z(x, o) where public._uk_js_wahr(x) order by o limit 1)), e.tag
      from (select ge.tits, max(ge.tag) as tag from ge join ti on ti.tit is not distinct from ge.tit and ti.k = '' group by ge.tits) e
  ), en as (select al.k, max(al.tag) as tag from al group by al.k)
  select coalesce(array_agg(en.k), '{}'), coalesce(array_agg(en.tag), '{}') into ende_k, ende_d from en;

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
end $function$$c2neu$;
  execute $c2neu$CREATE OR REPLACE FUNCTION public.uk_bedarf_fuehren()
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
  v_stand   text;    -- 20261223648000 : l'état de tout ce que le calcul lit
  v_zeilen  jsonb;   -- 20261223648000 : ce que la règle émet, calculé à ce passage ou au dernier
  v_nw      int;
  v_wl      jsonb[] := '{}';   -- 20261223648000 : les semaines en liste (les coller une à une recopiait tout à chaque fois)
begin
  perform set_config('josan.intern', 'on', true);   -- la garde des colonnes laisse passer le serveur lui-même
  -- 20261223648000 (C2-VITESSE-SERVEUR) : rien de ce que la règle lit n'a changé → le résultat gardé ; les cloches et le retrait, eux, tournent à chaque passage
  v_stand := public.waechter_rechnung_stand_1223(v_kreis::text);
  select g.wochen, g.zeilen into v_nw, v_zeilen from public.waechter_rechnung_1223 g where g.aufgabe = 'uk-bedarf' and g.stand = v_stand;
  if not found then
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
        return jsonb_build_object('fehler', 'plan:week:' || v_tag || ' illisible', 'wochen', cardinality(v_wl)); end;
      continue when jsonb_typeof(v_w) <> 'object';
      v_wl := pg_catalog.array_append(v_wl, v_w);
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
        return jsonb_build_object('fehler', 'plan:week:' || v_tag || ' illisible', 'wochen', cardinality(v_wl)); end;
      continue when jsonb_typeof(v_w) <> 'object';
      v_wl := pg_catalog.array_append(v_wl, v_w);
    end loop;
    -- 1208 · D2 : les Belegungen (la 🏠 du plan) — même règle d'illisible que les Zuordnungen
    select s.value into v_lesen from public.app_state s where s.key = 'state:unterkunft';
    begin v_uk := coalesce(v_lesen::jsonb -> 'unterkuenfte', '[]'::jsonb); exception when others then
      return jsonb_build_object('fehler', 'state:unterkunft illisible', 'wochen', cardinality(v_wl)); end;
  end if;
  select s.value into v_lesen from public.app_state s where s.key = 'app:stammdaten';
  begin v_sd := v_lesen::jsonb; exception when others then v_sd := null; end;
  select s.value into v_lesen from public.app_state s where s.key = 'state:unterkunft_zuordnungen';
  begin v_zuo := v_lesen::jsonb -> 'zuordnungen'; exception when others then
    return jsonb_build_object('fehler', 'state:unterkunft_zuordnungen illisible', 'wochen', cardinality(v_wl)); end;
  select s.value into v_lesen from public.app_state s where s.key = 'state:unterkunft_regeln';
  begin v_reg := v_lesen::jsonb; exception when others then
    return jsonb_build_object('fehler', 'state:unterkunft_regeln illisible', 'wochen', cardinality(v_wl)); end;
  -- comme UnterkunftWaechter : sans Stammdaten ni Zuordnungen lisibles, on n'émet ni ne retire RIEN
  if jsonb_typeof(v_sd) is distinct from 'object' then
    return jsonb_build_object('fehler', 'app:stammdaten illisible', 'wochen', cardinality(v_wl));
  end if;

  v_wochen := to_jsonb(v_wl);
  select coalesce(jsonb_agg(jsonb_build_object('o_an', x.o_an, 'o_quelle', x.o_quelle, 'o_prio', x.o_prio, 'o_titel', x.o_titel, 'o_text', x.o_text, 'o_ziel', x.o_ziel) order by x.n), '[]'::jsonb), jsonb_array_length(v_wochen)
    into v_zeilen, v_nw   -- 1208 : AUS → _uk_bedarf_soll, à l'identique
    from public._uk_bedarf_soll_wahl(v_kreis, v_wochen, v_sd, v_zuo, case when jsonb_typeof(v_reg) = 'object' then v_reg else '{}'::jsonb end, v_heute, v_uk) with ordinality x(o_an, o_quelle, o_prio, o_titel, o_text, o_ziel, o_baustelle, n);
  insert into public.waechter_rechnung_1223 as g (aufgabe, stand, wochen, zeilen, am) values ('uk-bedarf', v_stand, v_nw, v_zeilen, now())
  on conflict (aufgabe) do update set stand = excluded.stand, wochen = excluded.wochen, zeilen = excluded.zeilen, am = excluded.am;
  end if;

  for m in select z.x ->> 'o_an' as o_an, z.x ->> 'o_quelle' as o_quelle, z.x ->> 'o_prio' as o_prio, z.x ->> 'o_titel' as o_titel, z.x ->> 'o_text' as o_text, z.x -> 'o_ziel' as o_ziel
             from jsonb_array_elements(v_zeilen) with ordinality z(x, n) order by z.n loop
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
  return jsonb_build_object('gesetzt', v_gesetzt, 'zurueckgezogen', v_weg, 'wochen', v_nw)
    || case when v_bleibt > 0 then jsonb_build_object('bleibt_zurueckgezogen', v_bleibt) else '{}'::jsonb end;   -- F1 : la forme d'avant tant que rien n'est gelé
end $function$$c2neu$;
  execute $c2neu$CREATE OR REPLACE FUNCTION public.material_rueckgabe_fuehren(p_jetzt timestamp with time zone DEFAULT now())
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_roh text; v_m jsonb; v_index jsonb; v_wochen jsonb := '[]'::jsonb; v_w jsonb; v_tag text; v_sd jsonb;
  r record; e uuid; v_id uuid; v_n int; v_an text; v_text text; v_ziel jsonb; v_daten jsonb; v_wer text;
  v_soll text[] := '{}'; v_geschr int := 0; v_weg int := 0;
  v_stand text; v_ruht boolean; v_bis timestamptz; v_zeilen jsonb; v_nw int; v_wl jsonb[] := '{}';   -- 20261223648000
  v_1064 boolean := coalesce((select c.value ->> 'glocke:keine_auferstehung_1064' = 'an' from public.app_config c where c.key = 'read_from'), false);
begin
  if not coalesce((select c.value ->> 'material:rueckgabe_server_1130' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    return jsonb_build_object('lauf', 'aus');
  end if;
  -- 20261223648000 (C2-VITESSE-SERVEUR) : rien de ce que la règle lit n'a changé, et aucune de ses échéances n'est passée → le résultat gardé.
  -- Les cloches et la sortie, eux, tournent à chaque passage.
  v_ruht := public._mat_rg_dispo_ruht(p_jetzt);
  v_stand := public.waechter_rechnung_stand_1223(v_ruht::text);
  select g.wochen, g.zeilen into v_nw, v_zeilen from public.waechter_rechnung_1223 g
   where g.aufgabe = 'material-rueckgabe' and g.stand = v_stand and p_jetzt between g.gilt_ab and g.gilt_bis;
  if not found then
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
      v_wl := pg_catalog.array_append(v_wl, v_w);
    end loop;
  end if;

  v_wochen := to_jsonb(v_wl);
  select coalesce(jsonb_agg(jsonb_build_object('o_an', x.o_an, 'o_quelle', x.o_quelle, 'o_prio', x.o_prio, 'o_titel', x.o_titel, 'o_text', x.o_text, 'o_ziel', x.o_ziel) order by x.n), '[]'::jsonb), jsonb_array_length(v_wochen)
    into v_zeilen, v_nw
    from public._mat_rg_soll(v_m, v_wochen, v_sd -> 'mitarbeiter', p_jetzt, v_ruht) with ordinality x(o_an, o_quelle, o_prio, o_titel, o_text, o_ziel, n);
  -- jusqu'à quand : la règle ne compare l'heure qu'à la fin d'un jour (23:59:59, Berlin) et à « sept jours après » une date du matériel (_mat_aelter)
  select min(g.t) into v_bis from (
    select ((p_jetzt at time zone 'Europe/Berlin')::date + n + time '23:59:59') at time zone 'Europe/Berlin' from generate_series(0, 1) n
    union all
    select ((public._mat_js_instant(f.p) at time zone 'Europe/Berlin') + make_interval(days => 7)) at time zone 'Europe/Berlin'
      from jsonb_array_elements(case when jsonb_typeof(v_m -> 'bewegungen') = 'array' then v_m -> 'bewegungen' else '[]'::jsonb end) b(x),
           lateral (values (public._mat_js_s(b.x -> 'ts')), (public._uk_js_clean(public._mat_js_s(b.x -> 'baustelleEntfallenAm')))) f(p)
     where jsonb_typeof(b.x) = 'object') g(t)
   where g.t >= p_jetzt;
  insert into public.waechter_rechnung_1223 as g (aufgabe, stand, gilt_ab, gilt_bis, wochen, zeilen, am) values ('material-rueckgabe', v_stand, p_jetzt, v_bis, v_nw, v_zeilen, now())
  on conflict (aufgabe) do update set stand = excluded.stand, gilt_ab = excluded.gilt_ab, gilt_bis = excluded.gilt_bis, wochen = excluded.wochen, zeilen = excluded.zeilen, am = excluded.am;
  end if;

  perform set_config('josan.intern', 'on', true);   -- la garde des colonnes laisse passer le serveur lui-même
  for r in select z.x ->> 'o_an' as o_an, z.x ->> 'o_quelle' as o_quelle, z.x ->> 'o_prio' as o_prio, z.x ->> 'o_titel' as o_titel, z.x ->> 'o_text' as o_text, z.x -> 'o_ziel' as o_ziel
             from jsonb_array_elements(v_zeilen) with ordinality z(x, n) order by z.n loop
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
    'zurueckgezogen', v_weg, 'wochen', v_nw);
end $function$$c2neu$;
end $c2$;
