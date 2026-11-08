-- =============================================================================
-- KV-DROITS A10 (LAUF 4, 07.11.2026) — FIN DU BALAYAGE KV, CÔTÉ LECTURE : six
-- clés que la session Mitarbeiter lisait encore ENTIÈRES (« sonst offen »).
-- =============================================================================
-- CONSTAT (C.aud-droits, BALAYAGE-REGLES-KV.md §1 ; mesure bancs/a2 sur la tête
-- du train 24 bed9473e4 : 11 clés entières, dont 3 voulues — app:ui,
-- app:demoglobal, state:abschluss) :
--   state:chatindex, state:fileindex       les fils et les pièces de tous ;
--   state:notifstatus                      les « lu » / accusés de tous ;
--   state:nichtkonformitaeten              les écarts QM et les explications de tous ;
--   (state:dokumente, mesurée aussi : elle a SON interrupteur, r363.8 e16_01 —
--    dokumente_ma_eingeschraenkt(), décision du propriétaire — ce lot n'y touche pas ;
--    state:notifv2 de même : la porte C15 E16 (c15-e16-ma-lesung) et la règle umzug-u3
--    « aucun chemin d'écriture à côté de la porte » la gouvernent.)
--   state:dokumentregister(_zeiger)        le registre du Datencenter entier.
--
-- LE GESTE : le mécanisme de 20261108100000 (une part « ma » à projecteur,
-- app_state_ma_verborgen ⇒ la MA relit sa part par app_state_eigen_lesen ; elle
-- écrit par app_state_eigen_schreiben, qui fond sa part dans le vrai). La MA ne
-- voit que :
--   chatindex             les fils dont elle est participante (app_state_ma_lese_beteiligt) ;
--   fileindex             les pièces qu'elle peut ouvrir (app_state_ma_lese_datei) ;
--   notifstatus           sa sous-carte « ma:<id> » ;
--   nichtkonformitaeten   les écarts qu'elle a saisis, ou qui lui demandent une explication —
--                         et, dans ceux-ci, SES explications seulement (erklaerungenFuer) ;
--   dokumentregister      les fiches dont elle a déposé tous les fichiers (app_state_ma_fiche_eigen) ;
--   dokumentregister_zeiger  les liens vers ces fiches.
-- Une entrée qui porte un maId est à cette personne ; sans maId, le nom (repli, comme 100000).
-- Une forme inattendue rend une part VIDE (fail-closed), jamais la valeur entière.
--
-- ÉCRITURE (sans changer une règle) : trg_15 juge comme avant (anhaengen, liste,
-- karte, register…). app_state_ma_einblenden (K4) savait fondre une liste d'objets
-- à id ; chatindex et fileindex sont des listes de CHAÎNES (ou d'objets {id}) : la
-- greffe ③ y ajoute la même règle (vu et plus envoyé : retiré ; jamais vu : gardé ;
-- neuf : ajouté), sans quoi l'ajout d'une pièce par la MA réécrirait l'index entier.
--
-- Objets de droits-fuites : aucun redéfini. Greffes à motif unique, gardées
-- (rejouables ; motif absent ⇒ NOTICE, motif double ⇒ P0001) sur
-- app_state_ma_projektion (ancre « else null end; », qui reste), app_state_ma_verborgen
-- (tête de liste, comme 100000), app_state_ma_einblenden (K4).
--
-- Bancs : src/__tests__/kv-droits/kv-droits-balayage-pglite.test.js (rouge avec KVD_ROT=1).
-- ROLLBACK : delete from public.app_state_eigen_spec where notiz like 'KV-DROITS A10%' ;
--   puis rejouer 20261108100000 (projektion, verborgen) et 20261031110000 (einblenden).
-- =============================================================================

-- ① les projecteurs -----------------------------------------------------------
create or replace function public.app_state_ma_kvd_index_sicht(p_art text, p_praefix text, p_wert jsonb)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_vor text := coalesce(p_praefix, '');
begin
  if p_wert is null then return null; end if;
  if jsonb_typeof(p_wert) <> 'array' then
    raise warning 'KV-DROITS A10 : state:% de forme inattendue — part MA vide', p_art;
    return '[]'::jsonb;
  end if;
  return coalesce((
    select jsonb_agg(i.e order by i.n)
      from jsonb_array_elements(p_wert) with ordinality i(e, n)
      cross join lateral (select btrim(case when jsonb_typeof(i.e) = 'object' then coalesce(i.e ->> 'id', '')
                                            when jsonb_typeof(i.e) = 'string' then i.e #>> '{}' else '' end) as id) x
     where x.id <> ''
       and case p_art
             when 'chatindex' then exists (select 1 from public.app_state a where a.key = v_vor || 'chat:konv:' || x.id)
                                   and public.app_state_ma_lese_beteiligt(v_vor || 'chat:konv:' || x.id)
             when 'fileindex' then exists (select 1 from public.app_state_ma_dateiautor d
                                            where d.profil = auth.uid() and d.key = v_vor || 'file:' || x.id)
                                   or (exists (select 1 from public.app_state a where a.key = v_vor || 'file:' || x.id)
                                       and public.app_state_ma_lese_datei(v_vor || 'file:' || x.id))
             else false end), '[]'::jsonb);
end;
$$;
revoke all on function public.app_state_ma_kvd_index_sicht(text, text, jsonb) from public, anon, authenticated;

create or replace function public.app_state_ma_kvd_notif_sicht(p_art text, p_wert jsonb, p_id text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
begin
  if p_wert is null then return null; end if;
  if jsonb_typeof(p_wert) <> 'object' then
    raise warning 'KV-DROITS A10 : state:% de forme inattendue — part MA vide', p_art;
    return '{}'::jsonb;
  end if;
  -- state:notifstatus = { "ma:<id>" | "dispo:<drole>" : { notifId : {g,b} } } : sa sous-carte seulement
  return case when btrim(coalesce(p_id, '')) <> '' and p_wert ? ('ma:' || btrim(p_id))
              then jsonb_build_object('ma:' || btrim(p_id), p_wert -> ('ma:' || btrim(p_id)))
              else '{}'::jsonb end;
end;
$$;
revoke all on function public.app_state_ma_kvd_notif_sicht(text, jsonb, text) from public, anon, authenticated;

create or replace function public.app_state_ma_kvd_nk_sicht(p_wert jsonb, p_id text, p_name text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
begin
  if p_wert is null then return null; end if;
  if jsonb_typeof(p_wert) <> 'array' then
    raise warning 'KV-DROITS A10 : state:nichtkonformitaeten de forme inattendue — part MA vide';
    return '[]'::jsonb;
  end if;
  return coalesce((
    select jsonb_agg(case when h.eigen then h.e else h.e || jsonb_build_object('erklaerungen', coalesce(h.meine, '[]'::jsonb)) end
                     order by h.n)
      from (select n.e, n.n,
                   (p_name is not null and public.app_state_ma_namensschluessel(n.e ->> 'erfasstVon') = p_name) as eigen,
                   (select jsonb_agg(x.k order by x.m)
                      from jsonb_array_elements(case when jsonb_typeof(n.e -> 'erklaerungen') = 'array'
                                                     then n.e -> 'erklaerungen' else '[]'::jsonb end) with ordinality x(k, m)
                     where jsonb_typeof(x.k) = 'object'
                       and public.app_state_ma_kvd_meins(x.k ->> 'maId', x.k ->> 'name', p_id, p_name)) as meine
              from jsonb_array_elements(p_wert) with ordinality n(e, n)
             where jsonb_typeof(n.e) = 'object') h
     where h.eigen or h.meine is not null), '[]'::jsonb);
end;
$$;
revoke all on function public.app_state_ma_kvd_nk_sicht(jsonb, text, text) from public, anon, authenticated;

create or replace function public.app_state_ma_kvd_dok_sicht(p_art text, p_praefix text, p_wert jsonb)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_w text[];
begin
  if p_wert is null then return null; end if;
  if jsonb_typeof(p_wert) <> 'array' then
    raise warning 'KV-DROITS A10 : state:% de forme inattendue — part MA vide', p_art;
    return '[]'::jsonb;
  end if;
  if p_art = 'dokumentregister' then
    return coalesce((select jsonb_agg(f.e order by f.n) from jsonb_array_elements(p_wert) with ordinality f(e, n)
                      where jsonb_typeof(f.e) = 'object' and public.app_state_ma_fiche_eigen(f.e)), '[]'::jsonb);
  end if;
  -- dokumentregister_zeiger : un lien vers une fiche à lui (dans le registre stocké)
  select coalesce(array_agg(f.e ->> 'wurzel'), '{}'::text[]) into v_w
    from public.app_state a
    cross join lateral jsonb_array_elements(case when jsonb_typeof(public.app_state_ma_json(a.value)) = 'array'
                                                 then public.app_state_ma_json(a.value) else '[]'::jsonb end) f(e)
   where a.key = coalesce(p_praefix, '') || 'state:dokumentregister'
     and jsonb_typeof(f.e) = 'object' and public.app_state_ma_fiche_eigen(f.e);
  return coalesce((select jsonb_agg(z.e order by z.n) from jsonb_array_elements(p_wert) with ordinality z(e, n)
                    where jsonb_typeof(z.e) = 'object' and (z.e ->> 'wurzel') = any (v_w)), '[]'::jsonb);
end;
$$;
revoke all on function public.app_state_ma_kvd_dok_sicht(text, text, jsonb) from public, anon, authenticated;

-- ② greffe : app_state_ma_projektion (ancre « else null end; » de 20261108100000) ------------
do $do$
declare
  v_oid regprocedure := to_regprocedure('public.app_state_ma_projektion(text, text, jsonb)');
  v_def text := case when v_oid is not null then pg_get_functiondef(v_oid) end;
  v_alt text := E'    else null end;\n';
  v_neu text;
begin
  if position('app_state_ma_kvd_index_sicht' in v_def) > 0 then return; end if;
  if v_def is null or position(v_alt in v_def) = 0 then
    raise notice 'KV-DROITS A10 : greffe sautée — fonction ou motif absent dans cette base (%)', coalesce(v_oid::text, 'fonction absente');
    return;
  end if;
  if (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt) <> 1 then
    raise exception 'KV-DROITS A10 : app_state_ma_projektion — le motif « else null end » n''est pas unique' using errcode = 'P0001';
  end if;
  v_neu := E'    -- KV-DROITS A10 (07.11.2026)\n'
    || E'    when ''chatindex''  then public.app_state_ma_kvd_index_sicht(p_art, v_pf, p_wert)\n'
    || E'    when ''fileindex''  then public.app_state_ma_kvd_index_sicht(p_art, v_pf, p_wert)\n'
    || E'    when ''notifstatus'' then public.app_state_ma_kvd_notif_sicht(p_art, p_wert, v_akte.ma_id)\n'
    || E'    when ''nichtkonformitaeten'' then public.app_state_ma_kvd_nk_sicht(p_wert, v_akte.ma_id, v_akte.ma_name)\n'
    || E'    when ''dokumentregister'' then public.app_state_ma_kvd_dok_sicht(p_art, v_pf, p_wert)\n'
    || E'    when ''dokumentregister_zeiger'' then public.app_state_ma_kvd_dok_sicht(p_art, v_pf, p_wert)\n'
    || v_alt;
  execute replace(v_def, v_alt, v_neu);
end
$do$;

-- ③ greffe : app_state_ma_einblenden — une liste de chaînes (ou d'objets {id} mêlés) -----
do $do$
declare
  v_oid regprocedure := to_regprocedure('public.app_state_ma_einblenden(jsonb, jsonb, jsonb)');
  v_def text := case when v_oid is not null then pg_get_functiondef(v_oid) end;
  v_alt text := E'    if jsonb_array_length(p_voll) = jsonb_array_length(p_sicht) and jsonb_array_length(p_sicht) = jsonb_array_length(p_neu) then\n';
  v_neu text;
begin
  if position('KV-DROITS A10' in v_def) > 0 then return; end if;
  if v_def is null or position(v_alt in v_def) = 0 then
    raise notice 'KV-DROITS A10 : greffe sautée — fonction ou motif absent dans cette base (%)', coalesce(v_oid::text, 'fonction absente');
    return;
  end if;
  if (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt) <> 1 then
    raise exception 'KV-DROITS A10 : app_state_ma_einblenden — le motif n''est pas unique' using errcode = 'P0001';
  end if;
  v_neu := E'    -- KV-DROITS A10 (07.11.2026) : une liste d''identifiants (chaînes, ou objets {id} mêlés) —\n'
    || E'    -- vu et plus envoyé : retiré ; jamais vu : gardé ; neuf : ajouté (trg_15 urteilt).\n'
    || E'    if not exists (select 1 from jsonb_array_elements(p_sicht || p_neu) x\n'
    || E'                    where not (jsonb_typeof(x) = ''string'' and x #>> ''{}'' <> '''')\n'
    || E'                      and not (jsonb_typeof(x) = ''object'' and coalesce(x ->> ''id'', '''') <> ''''))\n'
    || E'       and exists (select 1 from jsonb_array_elements(p_sicht || p_neu) x where jsonb_typeof(x) = ''string'') then\n'
    || E'      aus := coalesce((select jsonb_agg(v.x order by v.n) from jsonb_array_elements(p_voll) with ordinality v(x, n)\n'
    || E'                        where not (exists (select 1 from jsonb_array_elements(p_sicht) s\n'
    || E'                                            where coalesce(s ->> ''id'', s #>> ''{}'') = coalesce(v.x ->> ''id'', v.x #>> ''{}''))\n'
    || E'                                   and not exists (select 1 from jsonb_array_elements(p_neu) s\n'
    || E'                                            where coalesce(s ->> ''id'', s #>> ''{}'') = coalesce(v.x ->> ''id'', v.x #>> ''{}'')))), ''[]''::jsonb);\n'
    || E'      aus := aus || coalesce((select jsonb_agg(w.x order by w.n) from jsonb_array_elements(p_neu) with ordinality w(x, n)\n'
    || E'                               where not exists (select 1 from jsonb_array_elements(p_voll) s\n'
    || E'                                                  where coalesce(s ->> ''id'', s #>> ''{}'') = coalesce(w.x ->> ''id'', w.x #>> ''{}''))), ''[]''::jsonb);\n'
    || E'      return aus;\n'
    || E'    end if;\n'
    || v_alt;
  execute replace(v_def, v_alt, v_neu);
end
$do$;

-- ④ greffe : app_state_ma_verborgen (tête de liste, comme 20261108100000) ----------------
do $do$
declare
  v_oid regprocedure := to_regprocedure('public.app_state_ma_verborgen(text)');
  v_def text := case when v_oid is not null then pg_get_functiondef(v_oid) end;
  v_alt text := 'v_gk in (''state:unterkunft'', ''state:hinweise'',';
begin
  if position('''state:chatindex''' in v_def) > 0 then return; end if;
  if v_def is null or position(v_alt in v_def) = 0 then
    raise notice 'KV-DROITS A10 : greffe sautée — fonction ou motif absent dans cette base (%)', coalesce(v_oid::text, 'fonction absente');
    return;
  end if;
  if (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt) <> 1 then
    raise exception 'KV-DROITS A10 : app_state_ma_verborgen — la liste des clés n''est pas celle attendue' using errcode = 'P0001';
  end if;
  execute replace(v_def, v_alt, 'v_gk in (''state:chatindex'', ''state:fileindex'', ''state:notifstatus'', '
    || '''state:nichtkonformitaeten'', ''state:dokumentregister'', ''state:dokumentregister_zeiger'', '
    || '''state:unterkunft'', ''state:hinweise'',');
end
$do$;

-- ⑤ les parts « ma » ------------------------------------------------------------------
do $do$
begin
  if to_regclass('public.app_state_eigen_spec') is null then
    raise notice 'KV-DROITS A10 : app_state_eigen_spec absente dans cette base — rien';
    return;
  end if;
  insert into public.app_state_eigen_spec (grundschluessel, spec, notiz) values
    ('state:chatindex', '{"ma": {"projektor": "chatindex", "verbergen": true}}',
     'KV-DROITS A10 07.11.2026 : MA = les fils dont elle est participante.'),
    ('state:fileindex', '{"ma": {"projektor": "fileindex", "verbergen": true}}',
     'KV-DROITS A10 07.11.2026 : MA = les pièces qu''elle peut ouvrir.'),
    ('state:notifstatus', '{"ma": {"projektor": "notifstatus", "verbergen": true}}',
     'KV-DROITS A10 07.11.2026 : MA = sa sous-carte ma:<id>.'),
    ('state:nichtkonformitaeten', '{"ma": {"projektor": "nichtkonformitaeten", "verbergen": true}}',
     'KV-DROITS A10 07.11.2026 : MA = ses saisies, et ses explications demandées.'),
    ('state:dokumentregister', '{"ma": {"projektor": "dokumentregister", "verbergen": true}}',
     'KV-DROITS A10 07.11.2026 : MA = les fiches dont elle a déposé tous les fichiers.'),
    ('state:dokumentregister_zeiger', '{"ma": {"projektor": "dokumentregister_zeiger", "verbergen": true}}',
     'KV-DROITS A10 07.11.2026 : MA = les liens vers ses fiches.')
  on conflict (grundschluessel) do update
    set spec = (public.app_state_eigen_spec.spec - 'ma') || (excluded.spec), notiz = excluded.notiz;
end
$do$;
