-- =============================================================================
--  M2.t-urgent · T14 (12.11.2026) — LE MOIS CLOS DU PLANNING EST AUSSI FERMÉ
--  AU SERVEUR. Derrière un interrupteur, AUS par défaut.
-- =============================================================================
--  CONSTAT (prod 33a @bcf6e6d236) :
--   · le blocage du mois clos n'existe que dans l'écran : App.jsx:7608
--     (tagGesperrt → monatSperrt / monatUrteil / kastenSperrt / wocheSperrt).
--   · public.plan_woche_schreiben (enveloppe Papierkorb 20261030340000:261,
--     noyau plan_woche_schreiben_kern) et plan_woche_schreiben_zeile (D9,
--     20261031540300:139, qui appelle plan_woche_schreiben) ne regardent pas le
--     mois : un appel REST direct, un client ancien ou un rejeu hors ligne
--     réécrit les heures, les personnes, le matériel d'un mois clos — payé.
--   · l'écriture REST de app_state plan:week:<tag> non plus (trg_14 compare
--     seulement la copie aux tables, 20261103170000).
--   · seul le Papierkorb regarde le mois (papierkorb_plan_monat_zu,
--     20261030340000:399 et :502).
--
--  INTERRUPTEUR : app_config.read_from["planung:monat_zu_server"] = 'ein'
--  (public.plan_monat_zu_server_ein()). Toute autre valeur, ou clé absente :
--  AUS = la prod mot pour mot (l'enveloppe appelle la fonction d'avant et rend
--  sa réponse telle quelle ; le déclencheur rend la ligne sans la lire).
--
--  EIN, pour une session d'un compte (pas service_role, pas une session SQL) :
--   ① plan_woche_schreiben (NOUVELLE ENVELOPPE ; l'ancienne est renommée
--      plan_woche_schreiben_monat_vorher, sans EXECUTE client) : si un jour de
--      la semaine tombe dans un mois clos (public.lohnmonat_geschlossen, la
--      même lecture que la paie : monatsabschluesse kanal baustelle ou KV
--      state:monatsabschluss), on prend l'« image » des jours clos avant
--      (tables, sinon la copie KV d'une semaine pas encore en tables), on
--      écrit, on reprend l'image après. Différente → TOUT est annulé
--      (sous-transaction) et la réponse est
--        { ok:false, code:'monat_geschlossen', meldung, monate, woche, gelesen }
--      — la forme des autres refus (kasten_geaendert, spalten_recht).
--      plan_woche_schreiben_zeile passe par là (elle appelle
--      plan_woche_schreiben) : refus → aucune copie KV (son code d'avant).
--   ② trg_14_plan_week_monat_zu (BEFORE INSERT/UPDATE/DELETE sur app_state,
--      clés plan:week:* et demo:plan:week:*, rôle authenticated seulement,
--      comme trg_14_plan_week_kopie_wache, qui passe AVANT lui) : la nouvelle
--      copie doit garder l'image des jours clos de l'ancienne — ou, si la
--      semaine est en tables, celle des tables. Sinon 42501
--      « Monat AAAA-MM ist abgeschlossen — keine Änderung mehr möglich. »
--
--  L'IMAGE d'un jour clos (public.plan_monat_zu_bild) : pour chaque Kasten,
--  le titre du jour, les cases 0–12, 14, 15 du jour (heures, Kunde, LN,
--  status… ; Zusatz, marken), les personnes du jour (lignes p, non vides,
--  dans leur ordre), le matériel du jour (m[0] = jour) ; et, pour un Kasten
--  qui a quelque chose un jour clos, ses champs de Kasten (adresse, Rechnr…).
--  Les vides (« », null, false, liste vide) sont égaux entre eux. NE COMPTENT
--  PAS : la sid (13 : identité, posée à vide sur un jour vierge), stand (16)
--  et gesendet (17 : métadonnées posées par le serveur ou l'envoi du plan),
--  l'ordre des Kästen. Donc : ajouter un Kasten qui n'a rien un jour clos,
--  écrire les jours ouverts d'une semaine à cheval, réécrire la semaine à
--  l'identique : permis. Le serveur reste plus clément que l'écran, jamais
--  plus sévère (l'écran ferme aussi les champs du Kasten d'un Kasten vide).
--
--  RÉOUVERTURE OFFICIELLE : le mois rouvert (Abschluss « wieder öffnen »)
--  n'est plus « geschlossen » → l'écriture passe, sans autre geste.
--
--  RIEN D'AUTRE : aucune policy, aucun droit, aucune donnée réécrite. La
--  réponse d'un refus ne contient rien de plus que ce que plan_woche_lesen
--  rend déjà à l'appelant (avec SES droits).
--
--  RENOMMAGE : la fonction d'avant garde son nom neuf ; les greffes qui
--  visent plan_woche_schreiben_kern (20261111429900/429950) ne sont pas
--  touchées. Rejouable (renommage seulement si le nom neuf n'existe pas).
--  Fiche : docs/schalter/planung-monat-zu-server.md.
--  ROLLBACK : AUS (retirer la clé) suffit. Code :
--    drop trigger if exists trg_14_plan_week_monat_zu on public.app_state;
--    drop trigger if exists trg_14_plan_week_monat_zu_weg on public.app_state;
--    drop function public.plan_woche_schreiben(text, jsonb, jsonb);
--    alter function public.plan_woche_schreiben_monat_vorher(text, jsonb, jsonb)
--      rename to plan_woche_schreiben;
--    grant execute on function public.plan_woche_schreiben(text, jsonb, jsonb)
--      to authenticated, service_role;
--    Si 20261111429970 a été posée APRÈS ce fichier, sa garde était dans
--    l'enveloppe supprimée : rejouer 20261111429970 (elle greffe alors le
--    corps rendu, qui porte son motif).
--  Banc : src/__tests__/t14-1112/plan-monat-zu-server-pglite.test.js
-- =============================================================================

create or replace function public.plan_monat_zu_server_ein()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'planung:monat_zu_server'
                     from public.app_config c where c.key = 'read_from') = 'ein', false)
$$;
revoke all on function public.plan_monat_zu_server_ein() from public, anon;
grant execute on function public.plan_monat_zu_server_ein() to authenticated, service_role;

-- Les mois clos parmi les sept jours de la semaine (vide si aucun).
create or replace function public.plan_monat_zu_monate(p_monday date, p_vor text default '')
returns text[]
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce(array_agg(m.monat order by m.monat), '{}')
    from (select distinct to_char(p_monday + g, 'YYYY-MM') as monat from generate_series(0, 6) g) m
   where p_monday is not null and public.lohnmonat_geschlossen(m.monat, coalesce(p_vor, ''))
$$;
revoke all on function public.plan_monat_zu_monate(date, text) from public, anon, authenticated;

-- Une case vide : « », null, false, ou un tableau/objet qui n'en contient que.
create or replace function public.plan_monat_zu_leer(p jsonb)
returns boolean
language sql
immutable
set search_path = public, pg_temp
as $$
  select p is null or not exists (
    select 1 from jsonb_path_query(p, 'strict $.**') v
     where jsonb_typeof(v) = 'number' or v = 'true'::jsonb
        or (jsonb_typeof(v) = 'string' and btrim(v #>> '{}') <> ''))
$$;
revoke all on function public.plan_monat_zu_leer(jsonb) from public, anon, authenticated;

-- Une case de jour ou de personne, normalisée : index 0–15 sans la sid (13),
-- vides → « », vides de queue retirés.
create or replace function public.plan_monat_zu_zelle(p jsonb)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  with c as (
    select (e.i - 1)::int as i,
           case when public.plan_monat_zu_leer(e.v) then '""'::jsonb else e.v end as v
      from jsonb_array_elements(case when jsonb_typeof(p) = 'array' then p else '[]'::jsonb end)
           with ordinality e(v, i)
     where e.i - 1 < 16 and e.i - 1 <> 13
  )
  select coalesce(jsonb_agg(c.v order by c.i)
                    filter (where c.i <= (select max(x.i) from c x where x.v <> '""'::jsonb)), '[]'::jsonb)
    from c
$$;
revoke all on function public.plan_monat_zu_zelle(jsonb) from public, anon, authenticated;

-- L'image des jours clos d'une semaine compacte (voir l'en-tête). Tableau trié.
create or replace function public.plan_monat_zu_bild(p_woche jsonb, p_monday date, p_monate text[])
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  with tage as (
    select g.d from generate_series(0, 6) g(d)
     where p_monday is not null and to_char(p_monday + g.d, 'YYYY-MM') = any(coalesce(p_monate, '{}'))
  ), bl as (
    select b.i, b.v from jsonb_array_elements(public.als_array(p_woche -> 'blocks')) with ordinality b(v, i)
     where jsonb_typeof(b.v) = 'object'
  ), tag as (
    select bl.i, jsonb_build_object(
             'd', t.d,
             't', case when public.plan_monat_zu_leer(bl.v -> 't' -> t.d) then '""'::jsonb else bl.v -> 't' -> t.d end,
             's', public.plan_monat_zu_zelle(bl.v -> 'd' -> t.d),
             'p', (select coalesce(jsonb_agg(public.plan_monat_zu_zelle(r.v -> t.d) order by r.i), '[]'::jsonb)
                     from jsonb_array_elements(public.als_array(bl.v -> 'p')) with ordinality r(v, i)
                    where not public.plan_monat_zu_leer(public.plan_monat_zu_zelle(r.v -> t.d))),
             'm', (select coalesce(jsonb_agg(m.v order by m.i), '[]'::jsonb)
                     from jsonb_array_elements(public.als_array(bl.v -> 'm')) with ordinality m(v, i)
                    where jsonb_typeof(m.v) = 'array' and m.v ->> 0 = t.d::text)) as e
      from bl cross join tage t
  ), voll as (
    select tag.i, tag.e from tag where not public.plan_monat_zu_leer(tag.e - 'd')
  ), alles as (
    select voll.e from voll
    union all
    select jsonb_build_object('k', bl.v - 't' - 'd' - 'p' - 'm')
      from bl where exists (select 1 from voll where voll.i = bl.i)
  )
  select coalesce(jsonb_agg(alles.e order by alles.e::text), '[]'::jsonb) from alles
$$;
revoke all on function public.plan_monat_zu_bild(jsonb, date, text[]) from public, anon, authenticated;

-- La semaine compacte relue des tables, SANS juger les droits de l'appelant
-- (même requête que plan_woche_lesen, 20261111425300) : l'image doit voir ce
-- qui est écrit, même pour un profil « une colonne », semaine archivée comprise.
-- Jamais rendue au client.
create or replace function public.plan_monat_zu_tabellen(p_tag text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_w      public.plan_wochen%rowtype;
  v_blocks jsonb;
begin
  -- Une semaine ARCHIVÉE (deleted_at, T21) garde ses lignes : l'image les lit aussi —
  -- sinon un client resté ouvert réécrirait un mois clos d'une semaine archivée.
  select * into v_w from public.plan_wochen where tag = p_tag;
  if not found or v_w.kopf is null then return null; end if;
  with sch as (
    select s.id, s.block_id, s.wochentag, s.roh
      from public.schichten s
     where s.block_id in (select b.id from public.plan_bloecke b where b.woche_id = v_w.id)
  ), zei as materialized (
    select sch.block_id, sch.wochentag, z.zeilen_index, z.roh
      from sch cross join lateral (
        select z.zeilen_index, z.roh from public.schicht_zeilen z where z.schicht_id = sch.id offset 0) z
  )
  select coalesce(jsonb_agg(
           coalesce(b.kasten, '{}'::jsonb)
             || jsonb_build_object('d', d.tage, 'p', p.zeilen, 'm', coalesce(b.material, '[]'::jsonb))
           order by b.block_index), '[]'::jsonb)
    into v_blocks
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
  return v_w.kopf || jsonb_build_object('blocks', v_blocks);
end;
$$;
revoke all on function public.plan_monat_zu_tabellen(text) from public, anon, authenticated;

-- La copie KV d'une semaine, lue comme JSON (null si absente ou illisible).
create or replace function public.plan_monat_zu_kv(p_key text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare v text;
begin
  select a.value into v from public.app_state a where a.key = p_key;
  if v is null or v !~ '^\s*\{' then return null; end if;
  return v::jsonb;
exception when others then
  return null;
end;
$$;
revoke all on function public.plan_monat_zu_kv(text) from public, anon, authenticated;

create or replace function public.plan_monat_zu_meldung(p_monate text[])
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  select 'Monat ' || array_to_string(p_monate, ', ')
         || ' ist abgeschlossen — keine Änderung mehr möglich. Zuerst den Monat wieder öffnen.'
$$;
revoke all on function public.plan_monat_zu_meldung(text[]) from public, anon, authenticated;

-- ① l'enveloppe ---------------------------------------------------------------
-- REJEU après 20261112431170 (garde « semaine archivée », T21) : si l'enveloppe
-- en place porte déjà sa greffe, on garde le bloc exact pour le remettre dans
-- l'enveloppe neuve (filet $union$ plus bas) — sinon create or replace l'effacerait.
do $garde_t21$
declare
  v_alt text;
  v_a   int;
  v_e   int;
begin
  perform set_config('t14.garde_431170', '', false);
  if to_regprocedure('public.plan_woche_schreiben_monat_vorher(text, jsonb, jsonb)') is not null
     and to_regprocedure('public.plan_woche_schreiben(text, jsonb, jsonb)') is not null then
    v_alt := pg_get_functiondef('public.plan_woche_schreiben(text,jsonb,jsonb)'::regprocedure);
    v_a := strpos(v_alt, E'  /* 20261112431170');
    if v_a > 0 then
      v_e := strpos(substr(v_alt, v_a), E'\n  end if;\n');
      if v_e = 0 then
        raise exception '20261112431130 : greffe 20261112431170 trouvée sans sa fin « end if; » — rejeu arrêté, rien n''est changé';
      end if;
      perform set_config('t14.garde_431170', substr(v_alt, v_a, v_e + length(E'\n  end if;\n') - 1), false);
    end if;
  end if;
end
$garde_t21$;
do $$
begin
  if to_regprocedure('public.plan_woche_schreiben_monat_vorher(text, jsonb, jsonb)') is null then
    alter function public.plan_woche_schreiben(text, jsonb, jsonb) rename to plan_woche_schreiben_monat_vorher;
  end if;
end $$;
revoke execute on function public.plan_woche_schreiben_monat_vorher(text, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.plan_woche_schreiben_monat_vorher(text, jsonb, jsonb) to service_role;

create or replace function public.plan_woche_schreiben(p_tag text, p_woche jsonb, p_gelesen jsonb default null)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_tag    text := btrim(coalesce(p_tag, ''));
  v_monday date;
  v_monate text[];
  v_quelle jsonb;
  v_vor    jsonb;
  v_nach   jsonb;
  v_r      jsonb;
  v_l      jsonb;
begin
  -- Point d'accroche de la greffe d'archivage (20261111429970, motif exact
  -- « end if; /* aud_b */ ») : si 429970 est posée APRÈS ce fichier, sa garde
  -- tombe ICI, avant toute autre décision (AUS compris). Ne pas déplacer.
  if p_tag is null then
    null;
  end if; /* aud_b */
  if not public.plan_monat_zu_server_ein() or v_claims = ''
     or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' or v_tag = '' then
    return public.plan_woche_schreiben_monat_vorher(p_tag, p_woche, p_gelesen);
  end if;
  v_monday := coalesce((select w.monday from public.plan_wochen w where w.tag = v_tag),   -- archivée comprise
                       public.plan_montag(p_woche ->> 'monday'), public.plan_montag_aus_tag(v_tag));
  v_monate := public.plan_monat_zu_monate(v_monday);
  if cardinality(v_monate) = 0 then
    return public.plan_woche_schreiben_monat_vorher(p_tag, p_woche, p_gelesen);
  end if;
  perform 1 from public.plan_wochen w where w.tag = v_tag for update;
  v_quelle := coalesce(public.plan_monat_zu_tabellen(v_tag), public.plan_monat_zu_kv('plan:week:' || v_tag));
  v_vor := public.plan_monat_zu_bild(v_quelle, v_monday, v_monate);
  begin
    v_r := public.plan_woche_schreiben_monat_vorher(p_tag, p_woche, p_gelesen);
    if coalesce((v_r ->> 'ok')::boolean, false) then
      v_nach := public.plan_monat_zu_bild(public.plan_monat_zu_tabellen(v_tag), v_monday, v_monate);
      if v_nach is distinct from v_vor then
        raise exception using errcode = 'PMZ01', message = 'monat_geschlossen';
      end if;
    end if;
    return v_r;
  exception when sqlstate 'PMZ01' then
    v_l := public.plan_woche_lesen(v_tag);
    return jsonb_build_object('ok', false, 'code', 'monat_geschlossen',
             'meldung', public.plan_monat_zu_meldung(v_monate), 'monate', to_jsonb(v_monate),
             'kaesten', '[]'::jsonb, 'zeilen', '[]'::jsonb,
             'woche', v_l -> 'woche', 'gelesen', v_l -> 'gelesen');
  end;
end $$;
revoke execute on function public.plan_woche_schreiben(text, jsonb, jsonb) from public, anon;
grant execute on function public.plan_woche_schreiben(text, jsonb, jsonb) to authenticated, service_role;

-- UNION avec l'archivage (20261111429970) : si sa greffe est DÉJÀ dans le corps
-- renommé (ordre des numéros), l'enveloppe porte sa marque en commentaire — le
-- rejeu de 429970 voit « déjà greffé » et ne greffe pas une seconde fois ; la
-- garde vit dans plan_woche_schreiben_monat_vorher, que l'enveloppe appelle.
do $union$
declare
  v_huelle text := pg_get_functiondef('public.plan_woche_schreiben(text,jsonb,jsonb)'::regprocedure);
  v_motiv  constant text := E'  end if; /* aud_b */\n';
  v_garde  text;
begin
  if strpos(pg_get_functiondef('public.plan_woche_schreiben_monat_vorher(text,jsonb,jsonb)'::regprocedure), '/* 20261111429970') > 0
     and strpos(v_huelle, '/* 20261111429970') = 0 then
    if (length(v_huelle) - length(replace(v_huelle, v_motiv, ''))) / length(v_motiv) <> 1 then
      raise exception '20261112431130 : motif « end if; /* aud_b */ » absent ou double dans l''enveloppe';
    end if;
    execute replace(v_huelle, v_motiv, v_motiv
      || E'  /* 20261111429970 : la garde d''archivage vit dans plan_woche_schreiben_monat_vorher (greffée avant T14) */\n');
  end if;
  -- 20261112431170 (garde « semaine archivée », T21, train 35) :
  --  a) rejeu de ce fichier APRÈS 431170 : sa greffe était dans l'enveloppe remplacée → on remet le bloc exact,
  --     au même endroit (après le motif, avant l'interrupteur T14) ;
  --  b) 431170 posée AVANT ce fichier : sa garde vit dans _monat_vorher, que l'enveloppe appelle → une marque
  --     de lecture seulement (« /* 431170 … », pas la marque de greffe : 431170 ⑤ compte toujours 1 greffe).
  v_garde := coalesce(current_setting('t14.garde_431170', true), '');
  v_huelle := pg_get_functiondef('public.plan_woche_schreiben(text,jsonb,jsonb)'::regprocedure);
  if v_garde <> '' and strpos(v_huelle, '/* 20261112431170') = 0
     and strpos(pg_get_functiondef('public.plan_woche_schreiben_monat_vorher(text,jsonb,jsonb)'::regprocedure), '/* 20261112431170') = 0 then
    if (length(v_huelle) - length(replace(v_huelle, v_motiv, ''))) / length(v_motiv) <> 1 then
      raise exception '20261112431130 : motif « end if; /* aud_b */ » absent ou double dans l''enveloppe (garde 431170)';
    end if;
    execute replace(v_huelle, v_motiv, v_motiv || v_garde);
  elsif strpos(pg_get_functiondef('public.plan_woche_schreiben_monat_vorher(text,jsonb,jsonb)'::regprocedure), '/* 20261112431170') > 0
     and strpos(v_huelle, '/* 431170') = 0 then
    if (length(v_huelle) - length(replace(v_huelle, v_motiv, ''))) / length(v_motiv) <> 1 then
      raise exception '20261112431130 : motif « end if; /* aud_b */ » absent ou double dans l''enveloppe (marque 431170)';
    end if;
    execute replace(v_huelle, v_motiv, v_motiv
      || E'  /* 431170 (T21) : la garde « semaine archivée » vit dans plan_woche_schreiben_monat_vorher (greffée avant T14) */\n');
  end if;
  perform set_config('t14.garde_431170', '', false);
end
$union$;

comment on function public.plan_woche_schreiben(text, jsonb, jsonb) is
  'T14 (12.11.2026) : enveloppe de plan_woche_schreiben_monat_vorher (Papierkorb EXT-21 → noyau). Interrupteur read_from["planung:monat_zu_server"] = ein : un jour d''un mois clos (lohnmonat_geschlossen) ne change pas — sinon rien n''est écrit et la réponse est { ok:false, code:''monat_geschlossen'' }. AUS : la fonction d''avant, telle quelle.';

-- ② la copie KV ---------------------------------------------------------------
-- Rend le texte du refus, ou null si l'écriture passe.
create or replace function public.plan_monat_zu_kv_pruefen(p_key text, p_alt text, p_neu text)
returns text
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_vor    text := case when p_key like 'demo:%' then 'demo:' else '' end;
  v_tag    text := substring(p_key from length(v_vor) + 11);
  v_alt    jsonb;
  v_neu    jsonb;
  v_monday date;
  v_monate text[];
  v_b_neu  jsonb;
  v_tab    jsonb;
begin
  begin
    v_alt := case when p_alt ~ '^\s*\{' then p_alt::jsonb end;
    v_neu := case when p_neu ~ '^\s*\{' then p_neu::jsonb end;
  exception when others then
    return null;   -- illisible : les autres gardes en jugent
  end;
  v_monday := coalesce(case when v_vor = '' then (select w.monday from public.plan_wochen w
                                                    where w.tag = v_tag) end,
                       public.plan_montag(v_neu ->> 'monday'), public.plan_montag(v_alt ->> 'monday'),
                       public.plan_montag_aus_tag(v_tag));
  v_monate := public.plan_monat_zu_monate(v_monday, v_vor);
  if cardinality(v_monate) = 0 then return null; end if;
  v_b_neu := public.plan_monat_zu_bild(v_neu, v_monday, v_monate);
  if v_b_neu = public.plan_monat_zu_bild(v_alt, v_monday, v_monate) then return null; end if;
  if v_vor = '' then
    v_tab := public.plan_monat_zu_tabellen(v_tag);
    if v_tab is not null and v_b_neu = public.plan_monat_zu_bild(v_tab, v_monday, v_monate) then return null; end if;
  end if;
  return public.plan_monat_zu_meldung(v_monate);
end;
$$;
revoke all on function public.plan_monat_zu_kv_pruefen(text, text, text) from public, anon, authenticated;
grant execute on function public.plan_monat_zu_kv_pruefen(text, text, text) to authenticated;

create or replace function public.plan_week_monat_zu_wache()
returns trigger
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_text   text;
begin
  if current_user <> 'authenticated' or v_claims = ''
     or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role'
     or not public.plan_monat_zu_server_ein() then
    return case when tg_op = 'DELETE' then old else new end;
  end if;
  if tg_op = 'UPDATE' and new.value is not distinct from old.value then return new; end if;
  v_text := public.plan_monat_zu_kv_pruefen(
              case when tg_op = 'DELETE' then old.key else new.key end,
              case when tg_op = 'INSERT' then (select a.value from public.app_state a where a.key = new.key)
                   else old.value end,
              case when tg_op = 'DELETE' then null else new.value end);
  if v_text is not null then
    raise exception '%', v_text using errcode = '42501';
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end;
$$;
revoke all on function public.plan_week_monat_zu_wache() from public, anon;

-- Deux déclencheurs : un WHEN de DELETE ne peut pas lire NEW.
drop trigger if exists trg_14_plan_week_monat_zu on public.app_state;
create trigger trg_14_plan_week_monat_zu
  before insert or update on public.app_state
  for each row when (left(new.key, 10) = 'plan:week:' or left(new.key, 15) = 'demo:plan:week:')
  execute function public.plan_week_monat_zu_wache();
drop trigger if exists trg_14_plan_week_monat_zu_weg on public.app_state;
create trigger trg_14_plan_week_monat_zu_weg
  before delete on public.app_state
  for each row when (left(old.key, 10) = 'plan:week:' or left(old.key, 15) = 'demo:plan:week:')
  execute function public.plan_week_monat_zu_wache();
