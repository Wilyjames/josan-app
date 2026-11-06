-- =============================================================================
-- KV-DROITS (LAUF 4, lot « kv-droits », 06.11.2026) — LES DEUX PROJECTIONS
-- DÉCIDÉES ET JAMAIS FAITES : state:unterkunft et state:hinweise.
-- =============================================================================
-- CONSTAT (balayage C.aud-droits, origin/coord/audit-droits 29baf9425,
-- BALAYAGE-REGLES-KV.md §1 ; alerte 20261106T211420Z-C_aud-droits-B-gu1v,
-- points 1 et 2) : la liste blanche de lecture MA (20261103180000 ②) range
--   state:unterkunft  'offen'  « DÉCISION : projection. »  — jamais faite ;
--   state:hinweise    'offen'  — les Hinweise de TOUS les Kästen, toutes semaines.
-- La session Mitarbeiter lit donc la clé entière par REST : toutes les maisons,
-- leurs coûts, et les séjours (nom, maId, dates, notes) de tous les collègues ;
-- les consignes de chantier (codes, accès) des Kästen où elle n'est pas.
--
-- CE QUE LIT L'ÉCRAN MA (le chemin légitime, inchangé) :
--  · MaUnterkunftPanel / SchichtUnterkunftAnzeige / MaUnterkunftKommendListe
--    (unterkunftRepository.liste, maUnterkunftAm, kommendeAufenthalte) : les
--    maisons où il a un séjour — id, name, adresse, kontakt — et SES séjours.
--  · MaPlan / la cloche (hinweiseZuNotifications) : le Hinweis « <wi>_<bloc> »
--    du Kasten où il travaille (wi = rang de la semaine dans plan:index).
--
-- CE QUE CE FICHIER POSE (rejouable ; aucune donnée métier touchée) :
--  ① app_state_ma_unterkunft_sicht(wert, id, name) : { unterkuenfte: [les
--    maisons où il a un séjour, réduites à id/name/adresse/kontakt/baustelle,
--    avec SES séjours seulement] }. Un séjour qui porte un maId est à CETTE
--    personne ; le nom ne sert qu'en repli, quand le séjour n'a pas de maId
--    (homonymes, comme B1 de droits-fuites). Valeur d'un type inattendu : part
--    VIDE (fail-closed), jamais la valeur entière.
--  ② app_state_ma_hinweise_sicht(praefix, wert, id, name) : les seules entrées
--    « <wi>_<bloc> » dont le Kasten (plan:index[wi], bloc) porte une cellule à
--    lui (même règle id d'abord, nom en repli). plan:index illisible : vide.
--  ③ app_state_ma_projektion : deux arts GREFFÉS sur la version en place
--    (motif « else null end; » unique, comme droits-fuites B1 — pas de copie).
--  ④ app_state_ma_verborgen : les deux clés GREFFÉES en tête de la liste
--    (avant 'state:msgs' ; la fin de liste reste le motif de droits-fuites B1) → app_state_lesbar = false pour la
--    session MA (ligne existante) ; les miroirs *_kv_* (policy
--    app_state_lesbar(quelle)) suivent ; le client lit la part
--    (app_state_eigen_lesen ; src/lib/kvEigen.js EIGEN_SCHLUESSEL).
--  ⑤ app_state_eigen_spec : deux lignes { "ma": { "projektor": …, "verbergen": true } }.
--  ⑥ app_state_ma_leseliste : les deux lignes 'offen' → 'teil' (la part seulement).
-- La MA n'écrit aucune des deux clés (aucune ligne app_state_ma_schreibregel) :
-- pas de fusion d'écriture à prévoir.
--
-- NON TOUCHÉ : unterkunft/repository.js (B.unterkunft), les droits, trg_15
--   (app_state_ma_eigene_garde, B.ps01), les WHEN des déclencheurs (B.trig),
--   les profils Dispo (ils lisent la ligne comme avant : spec sans « dispo »).
-- LIMITE CONNUE : un séjour ou une cellule SANS maId se juge par le nom — deux
--   homonymes le voient tous deux (comme droits-fuites B1).
--
-- Bancs : src/__tests__/kv-droits/kv-droits-pglite.test.js (P1, P2 ; rouges
--   avec KVD_ROT=1, c.-à-d. sans ce fichier ni 20261108100100).
-- ROLLBACK (sans perte) :
--   update public.app_state_ma_leseliste set regel = 'offen' where muster in ('state:unterkunft', 'state:hinweise');
--   delete from public.app_state_eigen_spec where grundschluessel in ('state:unterkunft', 'state:hinweise');
--   (verborgen exige une spec « verbergen » : sans elle, la greffe ④ est muette ;
--    la greffe ③ rend null pour un art que plus aucune spec ne nomme.)
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create or replace function public.app_state_ma_kvd_meins(p_mid text, p_name text, p_id text, p_ich text)
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
begin
  -- une entrée qui porte un maId est à CETTE personne ; sans maId, le nom (repli)
  return case when btrim(coalesce(p_mid, '')) <> '' then p_id is not null and btrim(p_mid) = p_id
              else p_ich is not null and public.app_state_ma_namensschluessel(p_name) = p_ich end;
end;
$$;
revoke all on function public.app_state_ma_kvd_meins(text, text, text, text) from public, anon, authenticated;

create or replace function public.app_state_ma_unterkunft_sicht(p_wert jsonb, p_id text, p_name text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
begin
  if p_wert is null then return null; end if;
  if jsonb_typeof(p_wert) <> 'object' or jsonb_typeof(coalesce(p_wert -> 'unterkuenfte', '[]'::jsonb)) <> 'array' then
    raise warning 'KV-DROITS : state:unterkunft de forme inattendue — part MA vide';
    return jsonb_build_object('unterkuenfte', '[]'::jsonb);
  end if;
  return jsonb_build_object('unterkuenfte', coalesce((
    select jsonb_agg(
             (select coalesce(jsonb_object_agg(f.key, f.value), '{}'::jsonb) from jsonb_each(h.u) f
               where f.key in ('id', 'name', 'adresse', 'kontakt', 'baustelle'))
             || jsonb_build_object('belegungen', h.meine)
             order by h.n)
      from (select u.u, u.n,
                   (select jsonb_agg(b.e order by b.m)
                      from jsonb_array_elements(case when jsonb_typeof(u.u -> 'belegungen') = 'array' then u.u -> 'belegungen' else '[]'::jsonb end)
                           with ordinality b(e, m)
                     where jsonb_typeof(b.e) = 'object'
                       and public.app_state_ma_kvd_meins(b.e ->> 'maId', b.e ->> 'name', p_id, p_name)) as meine
              from jsonb_array_elements(coalesce(p_wert -> 'unterkuenfte', '[]'::jsonb)) with ordinality u(u, n)
             where jsonb_typeof(u.u) = 'object') h
     where h.meine is not null), '[]'::jsonb));
end;
$$;
revoke all on function public.app_state_ma_unterkunft_sicht(jsonb, text, text) from public, anon, authenticated;

-- ② ---------------------------------------------------------------------------
create or replace function public.app_state_ma_hinweise_sicht(p_praefix text, p_wert jsonb, p_id text, p_name text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_idx jsonb;
begin
  if p_wert is null then return null; end if;
  if jsonb_typeof(p_wert) <> 'object' then
    raise warning 'KV-DROITS : state:hinweise de forme inattendue — part MA vide';
    return '{}'::jsonb;
  end if;
  begin
    select public.app_state_ma_json(s.value) into v_idx from public.app_state s where s.key = coalesce(p_praefix, '') || 'plan:index';
  exception when others then v_idx := null;
  end;
  if jsonb_typeof(v_idx) is distinct from 'array' then return '{}'::jsonb; end if;
  return coalesce((
    select jsonb_object_agg(h.k, h.v)
      from jsonb_each(p_wert) h(k, v)
      join lateral (select (regexp_match(h.k, '^(\d+)_(\d+)$')) m) x on x.m is not null
      join lateral (select v_idx ->> (x.m[1])::int as tag, (x.m[2])::int as bi) o on o.tag is not null
      join lateral (select public.app_state_ma_json(s.value) w from public.app_state s
                     where s.key = coalesce(p_praefix, '') || 'plan:week:' || o.tag) wk on true
     where exists (
       select 1
         from jsonb_array_elements(case when jsonb_typeof(wk.w -> 'blocks' -> o.bi -> 'p') = 'array'
                                        then wk.w -> 'blocks' -> o.bi -> 'p' else '[]'::jsonb end) pers(p)
        cross join lateral jsonb_array_elements(case when jsonb_typeof(pers.p) = 'array' then pers.p else '[]'::jsonb end) z(c)
        where jsonb_typeof(z.c) = 'array'
          and case when btrim(coalesce(z.c ->> 2, '')) <> ''
                   then public.app_state_ma_kvd_meins(z.c ->> 5, z.c ->> 2, p_id, p_name)
                   else public.app_state_ma_kvd_meins(z.c ->> 4, z.c ->> 1, p_id, p_name) end)), '{}'::jsonb);
end;
$$;
revoke all on function public.app_state_ma_hinweise_sicht(text, jsonb, text, text) from public, anon, authenticated;

-- ③ LE VERTEILER : deux arts GREFFÉS sur la version en place ------------------
do $do$
declare
  v_oid regprocedure := to_regprocedure('public.app_state_ma_projektion(text, text, jsonb)');
  v_def text := case when v_oid is not null then pg_get_functiondef(v_oid) end;
  v_alt text := E'    else null end;\n';
  v_neu text;
begin
  if position('app_state_ma_unterkunft_sicht' in v_def) > 0 then return; end if;
  if v_def is null or position(v_alt in v_def) = 0 then
    raise notice 'KV-DROITS : greffe sautée — fonction ou motif absent dans cette base (%)', coalesce(v_oid::text, 'fonction absente');
    return;
  end if;
  if (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt) <> 1 then
    raise exception 'KV-DROITS : app_state_ma_projektion — le motif « else null end » n''est pas unique' using errcode = 'P0001';
  end if;
  v_neu := E'    -- KV-DROITS (06.11.2026)\n'
    || E'    when ''unterkunft''  then public.app_state_ma_unterkunft_sicht(p_wert, v_akte.ma_id, v_akte.ma_name)\n'
    || E'    when ''hinweise''    then public.app_state_ma_hinweise_sicht(v_pf, p_wert, v_akte.ma_id, v_akte.ma_name)\n'
    || v_alt;
  execute replace(v_def, v_alt, v_neu);
end
$do$;
-- (create or replace garde les droits de la fonction greffée)

-- ④ app_state_ma_verborgen : les deux clés GREFFÉES -----------------------------
do $do$
declare
  v_oid regprocedure := to_regprocedure('public.app_state_ma_verborgen(text)');
  v_def text := case when v_oid is not null then pg_get_functiondef(v_oid) end;
  -- en TÊTE de la liste : le motif de fin de liste ('…vorschlaege', '…probleme')) then) reste celui
  -- que droits-fuites B1 (20261106120000 ④) greffe — un banc qui rejoue B1 après ce fichier le retrouve.
  v_alt text := 'v_gk in (''state:msgs'',';
begin
  if position('''state:hinweise''' in v_def) > 0 then return; end if;
  if v_def is null or position(v_alt in v_def) = 0 then
    raise notice 'KV-DROITS : greffe sautée — fonction ou motif absent dans cette base (%)', coalesce(v_oid::text, 'fonction absente');
    return;
  end if;
  if (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt) <> 1 then
    raise exception 'KV-DROITS : app_state_ma_verborgen — la liste des clés n''est pas celle attendue' using errcode = 'P0001';
  end if;
  execute replace(v_def, v_alt, 'v_gk in (''state:unterkunft'', ''state:hinweise'', ''state:msgs'',');
end
$do$;
-- (create or replace garde les droits de la fonction greffée)

-- ⑤ ⑥ (une base de banc sans la part MA / sans S1 : NOTICE, rien d'autre) ------
do $do$
begin
  if to_regclass('public.app_state_eigen_spec') is null then
    raise notice 'KV-DROITS : app_state_eigen_spec absente dans cette base — rien';
  else
    insert into public.app_state_eigen_spec (grundschluessel, spec, notiz) values
      ('state:unterkunft', '{"ma": {"projektor": "unterkunft", "verbergen": true}}',
       'KV-DROITS 06.11.2026 (décision 20261103180000) : MA = les maisons où il a un séjour (id, name, adresse, kontakt), SES séjours.'),
      ('state:hinweise', '{"ma": {"projektor": "hinweise", "verbergen": true}}',
       'KV-DROITS 06.11.2026 : MA = les Hinweise des Kästen où il a une cellule (plan:index[wi], bloc).')
    on conflict (grundschluessel) do update
      set spec = (public.app_state_eigen_spec.spec - 'ma') || (excluded.spec), notiz = excluded.notiz;
  end if;
  if to_regclass('public.app_state_ma_leseliste') is null then
    raise notice 'KV-DROITS : app_state_ma_leseliste absente dans cette base — rien';
  else
    update public.app_state_ma_leseliste
       set regel = 'teil',
           notiz = notiz || ' — KV-DROITS 06.11.2026 : projection faite (app_state_ma_'
                   || case muster when 'state:unterkunft' then 'unterkunft' else 'hinweise' end || '_sicht).'
     where muster in ('state:unterkunft', 'state:hinweise') and regel = 'offen';
  end if;
end
$do$;
