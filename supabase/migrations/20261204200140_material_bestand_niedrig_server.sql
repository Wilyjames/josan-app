-- =============================================================================
-- 20261204200140 · M10 LOT T4b (04.12.2026) — « MINDESTBESTAND UNTERSCHRITTEN » MENÉ PAR LE SERVEUR.
-- =============================================================================
-- CONSTAT (audit concept, T4 « règles de la file ») : la règle bestand_niedrig (netzLauf.js, file des décisions,
--  VORRAT_STANDARD → material_logistik « Lagerbestand verfolgen ») ne se calcule QUE dans l'app : la cloche
--  « Mindestbestand unterschritten » naît dans MaterialWaechter.jsx (notifications/ereignisse.js
--  #bestandNiedrigNotifikationen sur material/logic.js#artikelStand(...).imLager), navigateur ouvert ; le Netz ne
--  la voit jamais (le lien S84 part d'une règle de l'app : le passage serveur ne l'évalue pas).
--
-- CE QUE POSE CETTE MIGRATION (rien ne change à la pose : clé absente = AUS) :
--  ① public._mat_js_zahl(p) — Number(x) de JS pour une valeur JSON (null = NaN).
--  ② public._mat_bestand_soll(p_m) — la RÈGLE, pure, traduite de artikelStand (sorties et retours par Baustelle,
--    clé normName ; solde Verbrauch d'un consommable renseigné, comme 20261130194100 ; « ausgebucht » ; defekt par
--    `zustand`, hors jambe de transfert ; imLager = max(0, bestand − draußen − defekt)) et de
--    bestandNiedrigNotifikationen / materialBestandNiedrigNotif : un article avec `mindest` (≠ null) dont
--    Number(imLager) < Number(mindest). MÊME id (material-bestand:<artId>), même titre, même texte, même ziel,
--    même priorité (kritisch à 0, sinon wichtig) que le navigateur. Un article sans id ne sonne pas.
--  ③ public.material_bestand_ticken(p_jetzt) — le TICK :
--    · read_from["material:bestand_niedrig_server_1204"] ≠ "an" → {lauf:"aus"} AVANT toute autre lecture ;
--    · waechter_uhr.aktiv = false → {lauf:"uhr_aus"} ; state:material absent → {lauf:"ohne_material"} ;
--      illisible → {lauf:"nicht_gelesen"} ; inventaire vide → {lauf:"leer"} : ni émission ni retrait (n°266) ;
--    · DESTINATAIRE : le PORTEUR DU JOUR de material_logistik (netz_motor_traeger), konto:<uuid> ; sans porteur :
--      dispo:material (l'adresse du navigateur) ;
--    · UN FAIT = UNE SONNERIE : un article qui a déjà une cloche non retirée (posée par le navigateur, par le geste
--      « melden » ou par ce tick, quel qu'en soit le destinataire) ne sonne pas une seconde fois ; son chiffre est
--      mis à jour EN PLACE (titre, texte, priorité), comme le remplacement du navigateur ;
--    · une cloche retirée revient quand le fait revient (le navigateur faisait de même), sauf sous
--      glocke:keine_auferstehung_1064 = an (n°1064) ;
--    · LA SORTIE (§11.1) : les material-bestand:* qui ne sont plus dues sont RETIRÉES (zurueckgezogen_am), jamais
--      effacées ; PLAFOND 500 cloches posées par passage ; dauer_ms.
--  ④ pg_cron « material-bestand » '47 * * * *' (chaque heure : un stock bouge dans la journée).
-- LE NAVIGATEUR (MaterialWaechter.jsx) : sous la MÊME clé ET l'horloge des gardiens en marche, il n'émet ni ne
--  retire plus cette famille (les trois autres restent à lui). Clé AUS : hier, à l'octet.
-- Le fait du Netz `material:bestand_niedrig` (lien S102 → Ablauf « materialbestellung », schutz geld) : 20261204200150.
-- CE QU'ELLE NE FAIT PAS : aucun DELETE ; aucun droit nouveau ; aucune donnée de paie ; aucun prix lu.
-- DROITS : SECURITY DEFINER, search_path '' ; exécutables par PERSONNE ; seul le job appelle ③.
-- INVERSE : supabase/rollback/20261204200140_material_bestand_niedrig_server_inverse.sql (jamais joué d'office).
-- Fiche : docs/schalter/material-bestand-niedrig-server-1204.md
-- Banc : src/__tests__/m10-t45/t45-bestand-niedrig-server-pglite.test.js
-- =============================================================================

do $t4b$
begin
  if to_regprocedure('public._mat_menge(jsonb)') is null or to_regprocedure('public._uk_js_clean(text)') is null then
    raise exception '20261204200140 : public._mat_menge does not exist (20261130194100, aides _mat_*, doit être posée avant)' using errcode = '42883';
  end if;
end
$t4b$;

-- ① ---------------------------------------------------------------------------
-- Number(x) : nombre → lui-même ; booléen → 1/0 ; chaîne → décimale JS (espaces ôtés, "" = 0, Infinity, 0x…) ;
-- tableau vide → 0, d'un élément → Number(élément) ; le reste → NaN (null)
create or replace function public._mat_js_zahl(p jsonb)
returns float8 language plpgsql immutable set search_path = '' as $$
declare t text;
begin
  if p is null then return null; end if;
  case jsonb_typeof(p)
    when 'number' then return (p #>> '{}')::float8;
    when 'boolean' then return case when (p #>> '{}')::boolean then 1 else 0 end;
    when 'null' then return 0;
    when 'array' then
      if jsonb_array_length(p) = 0 then return 0; end if;
      if jsonb_array_length(p) = 1 and jsonb_typeof(p -> 0) in ('number', 'string') then return public._mat_js_zahl(p -> 0); end if;
      return null;
    when 'string' then
      t := btrim(p #>> '{}', E' \t\n\r\f\v ﻿');
      if t = '' then return 0; end if;
      if t ~ '^[+-]?([0-9]+\.?[0-9]*|\.[0-9]+)([eE][+-]?[0-9]+)?$' then return t::float8; end if;
      if t ~ '^[+]?Infinity$' then return 'Infinity'::float8; end if;
      if t = '-Infinity' then return '-Infinity'::float8; end if;
      if t ~* '^0x[0-9a-f]+$' then return ('x' || lpad(substr(t, 3), 16, '0'))::bit(64)::bigint::float8; end if;
      return null;
    else return null;
  end case;
exception when others then return null;
end $$;

-- ② ---------------------------------------------------------------------------
create or replace function public._mat_bestand_soll(p_m jsonb)
returns table (o_quelle text, o_prio text, o_titel text, o_text text, o_ziel jsonb)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  inv     jsonb := case when jsonb_typeof(p_m -> 'inventar') = 'array' then p_m -> 'inventar' else '[]'::jsonb end;
  bew     jsonb := case when jsonb_typeof(p_m -> 'bewegungen') = 'array' then p_m -> 'bewegungen' else '[]'::jsonb end;
  vbs     jsonb := p_m -> 'verbrauch';
  a jsonb; b jsonb; v jsonb; s jsonb; egare jsonb; zeilen jsonb;
  je_k text[]; je_n text[]; je_v float8[]; sv_k text[]; sv_v float8[];
  roh text; nk text; k text; i int; j int; m float8; dehors float8; eff float8;
  soldiert boolean; roh_bestand float8; ausgebucht float8; bestand float8; draussen float8; defekt float8; im_lager float8;
  v_mindest float8; v_name text;
  v_bew_je jsonb; v_vb_je jsonb; v_zeilen jsonb; abew jsonb; v_t text; v_mg float8; v_bs jsonb; v_mm jsonb;
begin
  -- UNE lecture des mouvements, rangés par article (clé = l'artikelId JSON tel quel : 7 ≠ "7", comme !== en JS) :
  -- chaque article ne parcourt que les siens (O(articles + mouvements), jamais articles × mouvements)
  select coalesce(jsonb_object_agg(g.k, g.xs), '{}'::jsonb) into v_bew_je
    from (select (x -> 'artikelId')::text k, jsonb_agg(x order by o) xs
            from jsonb_array_elements(bew) with ordinality z(x, o)
           where jsonb_typeof(x) = 'object' and x ? 'artikelId'
           group by 1) g;
  -- chaque Baustelle et chaque quantité DISTINCTES lues une fois (clean / normName / mengeZahl) : les mouvements
  -- répètent les mêmes textes, la règle ne refait pas le même calcul dix mille fois
  select coalesce(jsonb_object_agg(d.k, jsonb_build_array(d.roh, lower(public._uk_js_clean(d.roh)))), '{}'::jsonb) into v_bs
    from (select u.k, coalesce(nullif(public._uk_js_clean(public._mat_js_s(u.v)), ''), '—') roh
            from (select distinct on (k) case when x ? 'baustelle' then (x -> 'baustelle')::text else '~' end k, x -> 'baustelle' v
                    from jsonb_array_elements(bew) z(x) where jsonb_typeof(x) = 'object' order by 1) u) d;
  select coalesce(jsonb_object_agg(u.k, to_jsonb(coalesce(public._mat_menge(u.v), 0))), '{}'::jsonb) into v_mm
    from (select distinct on (k) case when x ? 'menge' then (x -> 'menge')::text else '~' end k, x -> 'menge' v
            from jsonb_array_elements(bew) z(x) where jsonb_typeof(x) = 'object' order by 1) u;
  -- les lignes Verbrauch (égarées dans bewegungen si l'une existe, sinon le tiroir verbrauch), rangées de même
  select coalesce(jsonb_agg(x order by o), '[]'::jsonb) into egare from jsonb_array_elements(bew) with ordinality z(x, o)
   where jsonb_typeof(x) = 'object' and jsonb_typeof(x -> 'typ') = 'string' and x ->> 'typ' = 'verbrauch';
  v_zeilen := case when jsonb_array_length(egare) > 0 then egare when jsonb_typeof(vbs) = 'array' then vbs else '[]'::jsonb end;
  select coalesce(jsonb_object_agg(g.k, g.xs), '{}'::jsonb) into v_vb_je
    from (select (x -> 'artikelId')::text k, jsonb_agg(x order by o) xs
            from jsonb_array_elements(v_zeilen) with ordinality z(x, o)
           where jsonb_typeof(x) = 'object' and x ? 'artikelId'
           group by 1) g;
  for a in select x from jsonb_array_elements(inv) with ordinality z(x, o) order by o loop
    continue when jsonb_typeof(a) <> 'object';
    continue when (a -> 'mindest') is null or jsonb_typeof(a -> 'mindest') = 'null';   -- a.mindest == null
    continue when not public._uk_js_wahr(a -> 'id');                                     -- sans id : aucun id stable
    roh_bestand := coalesce(nullif(public._mat_menge(a -> 'bestand'), 'NaN'::float8), 0);
    abew := coalesce(v_bew_je -> ((a -> 'id')::text), '[]'::jsonb);
    -- UN passage sur les mouvements de l'article (dans leur ordre) : sorties et retours par Baustelle (clé normName,
    -- premier texte vu) ET le defekt (le ZUSTAND, hors jambe de départ d'un transfert ; defekt_erledigt le fait sortir)
    je_k := '{}'; je_n := '{}'; je_v := '{}';
    defekt := 0;
    for b in select x from jsonb_array_elements(abew) with ordinality z(x, o) order by o loop
      v_t := case when jsonb_typeof(b -> 'typ') = 'string' then b ->> 'typ' end;
      continue when v_t = 'verbrauch';
      v_mg := (v_mm ->> (case when b ? 'menge' then (b -> 'menge')::text else '~' end))::float8;
      if v_t = 'defekt_erledigt' then defekt := defekt - v_mg; continue; end if;
      if v_t in ('rueckgabe', 'schaden') and coalesce(b -> 'zustand' = '"defekt"'::jsonb, false)
         and not (v_t = 'rueckgabe' and coalesce(b -> 'quelle' = '"transfer"'::jsonb, false)) then
        defekt := defekt + v_mg;
      end if;
      roh := v_bs -> (case when b ? 'baustelle' then (b -> 'baustelle')::text else '~' end) ->> 0;
      nk := v_bs -> (case when b ? 'baustelle' then (b -> 'baustelle')::text else '~' end) ->> 1;
      i := array_position(je_n, nk);
      if i is null then je_k := je_k || roh; je_n := je_n || nk; je_v := je_v || 0::float8; i := cardinality(je_k); end if;
      je_v[i] := je_v[i] + (case when v_t in ('rueckgabe', 'verlust', 'schaden') then -1 else 1 end) * v_mg;
    end loop;
    -- le solde Verbrauch d'un consommable renseigné (comme _mat_rg_soll, 20261130194100) ; ce qui sort du compté
    ausgebucht := 0;
    soldiert := lower(btrim(public._mat_js_s(a -> 'verbrauchsart'), E' \t\n\r\f\v')) = 'verbrauchbar';
    if soldiert then
      zeilen := coalesce(v_vb_je -> ((a -> 'id')::text), '[]'::jsonb);
      sv_k := '{}'; sv_v := '{}';
      for v in select x from jsonb_array_elements(zeilen) with ordinality z(x, o) order by o loop
        continue when v -> 'storniert' = 'true'::jsonb;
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
        if eff > 0 then je_v[i] := je_v[i] - eff; ausgebucht := ausgebucht + eff; end if;
      end loop;
    end if;
    ausgebucht := public._mat_r2(ausgebucht);
    bestand := public._mat_r2(greatest(0, roh_bestand - ausgebucht));
    draussen := 0;
    for j in 1..coalesce(cardinality(je_v), 0) loop
      if public._mat_r2(greatest(0, je_v[j])) > 0 then draussen := draussen + public._mat_r2(greatest(0, je_v[j])); end if;
    end loop;
    draussen := public._mat_r2(draussen);
    defekt := public._mat_r2(least(greatest(0, defekt), bestand));
    im_lager := public._mat_r2(greatest(0, bestand - draussen - defekt));
    -- Number(verfuegbar) < Number(a.mindest)
    v_mindest := public._mat_js_zahl(a -> 'mindest');
    continue when v_mindest is null or v_mindest = 'NaN'::float8 or not (im_lager < v_mindest);
    v_name := case when public._uk_js_wahr(a -> 'name') then public._mat_js_s(a -> 'name') else 'Material' end;
    o_quelle := left('material-bestand:' || public._mat_js_s(a -> 'id'), 160);
    o_prio := case when im_lager <= 0 then 'kritisch' else 'wichtig' end;
    o_titel := case when im_lager <= 0 then 'Material nicht verfügbar' else 'Mindestbestand unterschritten' end;
    o_text := v_name || ': Bestand ' || public._mat_js_s(to_jsonb(im_lager)) || ', Mindestbestand '
              || public._mat_js_s(a -> 'mindest') || ' — bitte nachbestellen.';
    o_ziel := '{"view": "material"}'::jsonb;
    return next;
  end loop;
end $$;
revoke execute on function public._mat_bestand_soll(jsonb) from public, anon, authenticated, service_role;

-- ③ ---------------------------------------------------------------------------
create or replace function public.material_bestand_ticken(p_jetzt timestamptz default now())
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_t0      timestamptz := clock_timestamp();
  v_roh     text;
  v_m       jsonb;
  v_an      text;
  v_tr      uuid;
  r         record;
  e         uuid;
  v_id      uuid;
  v_n       int;
  v_soll    text[] := '{}';
  v_schon   int := 0;
  v_neu     int := 0;
  v_gesetzt int := 0;
  v_ohne    int := 0;
  v_kappe   int := 0;
  v_weg     int := 0;
  v_max     constant int := 500;
  v_1064    boolean;
  v_offen   jsonb;
  v_sollj   jsonb;
  v_emp     uuid[];
begin
  if not coalesce((select c.value ->> 'material:bestand_niedrig_server_1204' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    return jsonb_build_object('lauf', 'aus');
  end if;
  if to_regclass('public.waechter_uhr') is null
     or not coalesce((select u.aktiv from public.waechter_uhr u where u.id = 1), false) then
    return jsonb_build_object('lauf', 'uhr_aus');
  end if;
  select s.value::text into v_roh from public.app_state s where s.key = 'state:material';
  if v_roh is null or btrim(v_roh) = '' then return jsonb_build_object('lauf', 'ohne_material'); end if;
  begin
    v_m := v_roh::jsonb;
  exception when others then
    return jsonb_build_object('lauf', 'nicht_gelesen');
  end;
  if jsonb_typeof(v_m) <> 'object' then return jsonb_build_object('lauf', 'nicht_gelesen'); end if;
  -- n°266 : jamais de balayage sur un magasin vide (pas lu = rien)
  if jsonb_typeof(v_m -> 'inventar') is distinct from 'array' or jsonb_array_length(v_m -> 'inventar') = 0 then
    return jsonb_build_object('lauf', 'leer');
  end if;
  v_1064 := coalesce((select c.value ->> 'glocke:keine_auferstehung_1064' = 'an' from public.app_config c where c.key = 'read_from'), false);

  -- le porteur du jour de material_logistik (sans porteur : dispo:material)
  begin
    if to_regprocedure('public.netz_motor_traeger(text, date)') is not null then
      v_tr := nullif(public.netz_motor_traeger('material_logistik', (p_jetzt at time zone 'Europe/Berlin')::date) ->> 'traeger', '')::uuid;
    end if;
  exception when others then v_tr := null;
  end;
  v_an := case when v_tr is null then 'dispo:material' else 'konto:' || v_tr::text end;

  -- UNE lecture de ce qui sonne déjà (cloche non retirée de cette famille, tout type, tout destinataire) et UNE
  -- résolution des destinataires : le passage reste sous la seconde à volume
  select coalesce(jsonb_object_agg(x.q, true), '{}'::jsonb) into v_offen
    from (select distinct n.quelle_id q from public.notifications n
           where n.quelle_id like 'material-bestand:%' and n.zurueckgezogen_am is null) x;
  v_emp := array(select g from public.glocke_empfaenger(v_an) g);
  perform set_config('josan.intern', 'on', true);
  -- un même id d'article deux fois dans l'inventaire : une seule sonnerie (la première, dans l'ordre de l'inventaire)
  for r in select d.* from (select distinct on (s.o_quelle) s.* from public._mat_bestand_soll(v_m) with ordinality s
                             order by s.o_quelle, s.ordinality) d order by d.ordinality loop
    v_soll := v_soll || r.o_quelle;
    -- déjà sonné (navigateur, geste ou tick ; tout destinataire) : le chiffre suit en place, aucune seconde cloche
    if v_offen ? r.o_quelle then
      update public.notifications n
         set prioritaet = r.o_prio::public.notification_prioritaet, titel = r.o_titel, text = r.o_text, ziel = r.o_ziel
       where n.quelle_id = r.o_quelle and n.typ = 'material_bestand_niedrig' and n.zurueckgezogen_am is null
         and (n.prioritaet::text, n.titel, n.text, n.ziel) is distinct from (r.o_prio, r.o_titel, r.o_text, r.o_ziel);
      v_schon := v_schon + 1; continue;
    end if;
    v_neu := v_neu + 1;
    v_n := 0;
    foreach e in array v_emp loop
      v_n := v_n + 1;
      if v_gesetzt >= v_max then v_kappe := v_kappe + 1; continue; end if;
      v_id := null;
      insert into public.notifications as n
        (empfaenger_id, an, typ, prioritaet, titel, text, ziel, quelle_id, absender_id)
      values (e, v_an, 'material_bestand_niedrig', r.o_prio::public.notification_prioritaet, r.o_titel, r.o_text, r.o_ziel, r.o_quelle, null)
      on conflict (empfaenger_id, quelle_id) where quelle_id is not null
      do update set
        an = excluded.an, typ = excluded.typ, prioritaet = excluded.prioritaet,
        titel = excluded.titel, text = excluded.text, ziel = excluded.ziel,
        created_at = now(), gelesen_am = null, bestaetigt_am = null,
        abgelehnt_am = null, ablehnung_grund = null, zurueckgezogen_am = null,
        push_gesendet_am = null, push_ergebnis = null, push_versuche = 0,
        push_naechster_versuch = null, push_beansprucht_bis = null, push_rest = null
      where n.zurueckgezogen_am is not null and not v_1064   -- le fait revient ; n°1064 : pas de résurrection
      returning n.id into v_id;
      if v_id is not null then v_gesetzt := v_gesetzt + 1; end if;
    end loop;
    if v_n = 0 then v_ohne := v_ohne + 1; end if;
  end loop;

  -- la sortie (§11.1, raeumeAuf) : ce que la règle n'émet plus est retiré, jamais effacé
  select coalesce(jsonb_object_agg(x, true), '{}'::jsonb) into v_sollj from unnest(v_soll) x;
  update public.notifications n
     set zurueckgezogen_am = now()
   where n.typ = 'material_bestand_niedrig'
     and n.quelle_id like 'material-bestand:%'
     and n.zurueckgezogen_am is null
     and not (v_sollj ? n.quelle_id);
  get diagnostics v_weg = row_count;
  perform set_config('josan.intern', '', true);
  return jsonb_build_object('lauf', 'gelaufen', 'an', case when v_tr is null then 'dispo:material' else 'traeger' end,
    'soll', cardinality(v_soll), 'schon', v_schon, 'neu', v_neu, 'gesetzt', v_gesetzt, 'ohne_empfaenger', v_ohne,
    'gekappt', v_kappe, 'zurueckgezogen', v_weg, 'dauer_ms', round(extract(epoch from clock_timestamp() - v_t0) * 1000, 1));
end $$;
comment on function public.material_bestand_ticken(timestamptz) is
  'M10 lot T4b (04.12.2026) : « Mindestbestand unterschritten » mené par le serveur (règle de MaterialWaechter, mêmes ids) sous material:bestand_niedrig_server_1204, au porteur du jour de material_logistik (sinon dispo:material). AUS = rien lu, rien écrit. Un fait = une sonnerie ; retrait sans DELETE ; plafond 500, dauer_ms. Job pg_cron material-bestand, chaque heure.';
revoke execute on function public._mat_js_zahl(jsonb) from public, anon, authenticated, service_role;
revoke execute on function public.material_bestand_ticken(timestamptz) from public, anon, authenticated, service_role;

-- ④ ---------------------------------------------------------------------------
do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then
    perform cron.schedule('material-bestand', '47 * * * *',
      $job$ select public.material_bestand_ticken(now()) $job$);
  else
    raise notice 'pg_cron absent — job "material-bestand" à planifier au staging/prod.';
  end if;
end $$;
