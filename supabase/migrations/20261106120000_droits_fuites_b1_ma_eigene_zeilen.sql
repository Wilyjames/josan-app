-- =============================================================================
-- DROITS-FUITES · B1 (06.11.2026, décision du propriétaire) — LA SESSION
-- MITARBEITER NE REÇOIT PLUS LES BLOBS ENTIERS DE SES COLLÈGUES.
-- =============================================================================
-- CONSTAT (prod, comptes de test, lecture seule, 06.11.) : la session
-- Mitarbeiter (rôle mitarbeiter, aucun droit) lit par GET app_state les blobs
-- ENTIERS state:ist (143 entrées, comme l'administrateur), state:conf2 (137),
-- state:wa (63), state:verf (11 personnes), state:qualis (~6 personnes).
-- Contraire à r35 (« DER MITARBEITER SIEHT NUR SICH SELBST »).
-- CAUSE : S1 (20261103180000) — app_state_ma_lesen_urteil rend true pour toute
-- clé de app_state_ma_schreibregel (« qui écrit doit lire ») ; ces sept clés
-- n'avaient pas de part « ma ».
--
-- LE GESTE (comme plan:week, msgs, anwesen… en r35, 20261029180600) :
--  ① app_state_eigen_spec : sept lignes { "ma": { "projektor": …, "verbergen": true } }.
--     Pour une session Dispo, la spec « ma » ne vaut rien (eigen_spec_fuer
--     retire « ma ») : aucune lecture Dispo ne change.
--  ② les projecteurs (ses lignes seulement) :
--     ist            ses Schichten (cellule du plan à lui, Eintrag sans autre
--                    maId) ou une entrée à sa maId ; Sakra : les cellules de
--                    SA Schicht (Block + Tag), entières — la même règle que
--                    l'écriture « schicht_sakra » (EXT-20, 20261030260000).
--     conf, wa       ses clés « <tag>_<nom> » (règle d'écriture endet:_{name}).
--     conf2,         ses clés ; Sakra : pour les collègues de SA Schicht,
--     durchfuehrung  les seules « schichten » b<bi>:t<d>:p* de ce Block-Tag
--                    (Zeiterfassung, vue « sakra », App.jsx MaPlan).
--     verf           sa sous-carte (clé = un de ses ids).
--     qualis         ses entrées (maId = un de ses ids).
--  ③ app_state_ma_projektion : la version 20261103160000 + ces arts.
--  ④ app_state_ma_verborgen : la version 20261101566000 + ces sept clés.
--     Effet : app_state_lesbar = false pour la session MA (ligne existante),
--     donc aussi les miroirs *_kv_* (policy app_state_lesbar(quelle)), la porte
--     kv_tabellen_lesen et la porte kv_zeilen_lesen (« verweigert ») ; le
--     client lit la part (app_state_eigen_lesen, kvEigen.js EIGEN_SCHLUESSEL).
-- L'ÉCRITURE de la MA passe par app_state_eigen_schreiben (projektor) : la
-- différence entre ce qu'elle a vu et ce qu'elle envoie est fondue dans la
-- valeur entière (app_state_ma_einblenden) — une entrée qu'elle ne voit pas
-- reste telle quelle — puis trg_15 juge la valeur entière comme avant
-- (une entrée d'un autre : 42501).
-- NON TOUCHÉ : les droits, app_state_ma_schreibregel, trg_15, les tables
-- ist_zeiten / ma_verfuegbarkeit / wochenplan_versand (policies par personne).
--
-- Banc : src/__tests__/droits-fuites/b1-ma-eigene-zeilen-pglite.test.js
--   (rouge sans ce fichier).
-- ROLLBACK (immédiat, sans deploy) :
--   update public.app_state_eigen_spec set spec = spec - 'ma'
--    where grundschluessel in ('state:ist','state:conf','state:conf2','state:verf','state:wa','state:qualis','state:durchfuehrung');
--   delete from public.app_state_eigen_spec where spec = '{}'::jsonb;
--   (ma_verborgen ne cache que si la spec porte « ma »/« verbergen » ; les
--    fonctions restent inoffensives.)
-- =============================================================================

-- ② ---------------------------------------------------------------------------
create or replace function public.app_state_ma_ist_sicht(p_praefix text, p_wert jsonb, p_id text, p_name text)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_tags text[];
begin
  if jsonb_typeof(p_wert) is distinct from 'object' then return p_wert; end if;
  v_tags := array(select distinct substring(k from '^(.*)_\d+_\d+_\d+$') from jsonb_object_keys(p_wert) k
                   where k ~ '^.*_\d+_\d+_\d+$');
  return coalesce((
    with z as (select * from public.app_state_ma_wochen_zellen(p_praefix, v_tags, p_id, p_name)),
         sakra as (select distinct z.tag, z.bi, z.d from z
                    where z.eigen and (public.app_state_ma_ist_sakra(z.funktion) or public.app_state_ma_ist_sakra(z.zweit))),
         e as (select x.k, x.v,
                      substring(x.k from '^(.*)_\d+_\d+_\d+$') as tag,
                      substring(x.k from '_(\d+)_\d+_\d+$')::int as bi,
                      substring(x.k from '_(\d+)_\d+$')::int as d,
                      substring(x.k from '_(\d+)$')::int as pi,
                      nullif(btrim(case when jsonb_typeof(x.v) = 'object' then coalesce(x.v ->> 'maId', '') else '' end), '') as maid
                 from jsonb_each(p_wert) x(k, v))
    select jsonb_object_agg(e.k, e.v)
      from e
     where (p_id is not null and e.maid = p_id)
        or (e.tag is not null
            and ((e.maid is null or e.maid = p_id)
                 and exists (select 1 from z where z.eigen and z.tag = e.tag and z.bi = e.bi and z.d = e.d and z.pi = e.pi)))
        or (e.tag is not null
            and exists (select 1 from sakra s where s.tag = e.tag and s.bi = e.bi and s.d = e.d))), '{}'::jsonb);
end;
$$;
revoke all on function public.app_state_ma_ist_sicht(text, jsonb, text, text) from public, anon, authenticated;

-- Karten « <tag>_<nom> » (conf, conf2, wa, durchfuehrung). p_team : le Sakra voit,
-- pour les collègues de SA Schicht, les « schichten » b<bi>:t<d>:p* de ce Block-Tag.
create or replace function public.app_state_ma_wkarte_sicht(p_praefix text, p_wert jsonb, p_id text, p_name text, p_team boolean)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_tags text[];
begin
  if jsonb_typeof(p_wert) is distinct from 'object' then return p_wert; end if;
  if p_name is null then return '{}'::jsonb; end if;
  if not coalesce(p_team, false) then
    return coalesce((select jsonb_object_agg(x.k, x.v) from jsonb_each(p_wert) x(k, v)
                      where public.app_state_ma_schluessel_eigen('endet:_{name}', x.k, p_id, p_name, null)), '{}'::jsonb);
  end if;
  v_tags := array(select distinct split_part(k, '_', 1) from jsonb_object_keys(p_wert) k where strpos(k, '_') > 1);
  return coalesce((
    with z as (select * from public.app_state_ma_wochen_zellen(p_praefix, v_tags, p_id, p_name)),
         sakra as (select distinct z.tag, z.bi, z.d from z
                    where z.eigen and (public.app_state_ma_ist_sakra(z.funktion) or public.app_state_ma_ist_sakra(z.zweit))),
         team as (select distinct z.tag, public.app_state_ma_namensschluessel(z.name) as nk, z.bi, z.d
                    from z join sakra s on s.tag = z.tag and s.bi = z.bi and s.d = z.d
                   where not z.eigen),
         y as (select x.k,
                      case when public.app_state_ma_schluessel_eigen('endet:_{name}', x.k, p_id, p_name, null) then x.v
                           when jsonb_typeof(x.v) = 'object' and jsonb_typeof(x.v -> 'schichten') = 'object'
                                and exists (select 1 from team t where t.tag = split_part(x.k, '_', 1)
                                               and t.nk = public.app_state_ma_namensschluessel(substr(x.k, strpos(x.k, '_') + 1)))
                           then (select case when count(*) = 0 then null
                                             else jsonb_build_object('schichten', jsonb_object_agg(s.k, s.v)) end
                                   from jsonb_each(x.v -> 'schichten') s(k, v)
                                  where exists (select 1 from team t
                                                 where t.tag = split_part(x.k, '_', 1)
                                                   and t.nk = public.app_state_ma_namensschluessel(substr(x.k, strpos(x.k, '_') + 1))
                                                   and left(s.k, length('b' || t.bi || ':t' || t.d || ':p')) = 'b' || t.bi || ':t' || t.d || ':p'))
                      end as v
                 from jsonb_each(p_wert) x(k, v)
                where strpos(x.k, '_') > 1)
    select jsonb_object_agg(y.k, y.v) from y where y.v is not null), '{}'::jsonb);
end;
$$;
revoke all on function public.app_state_ma_wkarte_sicht(text, jsonb, text, text, boolean) from public, anon, authenticated;

-- ③ LE VERTEILER : la version de 20261103160000, plus les sept clés de B1 -----
create or replace function public.app_state_ma_projektion(p_art text, p_key text, p_wert jsonb)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_akte record;
  v_pf   text := case when p_key like 'demo:%' then 'demo:' else '' end;
  v_ids  text[];
begin
  select a.ma_id, a.ma_name into v_akte from public.app_state_ma_akte() a;
  if p_art in ('verf', 'qualis') then
    v_ids := array_remove(array[v_akte.ma_id], null) || coalesce(public.app_state_eigene_ids(), '{}'::text[]);
  end if;
  return case p_art
    when 'plan_woche'  then public.app_state_ma_plan_sicht(p_wert, v_akte.ma_id, v_akte.ma_name)
    when 'msgs'        then case when jsonb_typeof(p_wert) = 'array'
                                 then coalesce((select jsonb_agg(m.e order by m.n) from jsonb_array_elements(p_wert) with ordinality m(e, n)
                                                 where public.app_state_ma_ich(m.e, array['maId'], null, v_akte.ma_id, v_akte.ma_name)), '[]'::jsonb)
                                 else p_wert end
    when 'anwesen'     then public.app_state_ma_schicht_karte(v_pf, p_wert, v_akte.ma_id, v_akte.ma_name, array['st', 'grund'])
    when 'psaq'        then public.app_state_ma_schicht_karte(v_pf, p_wert, v_akte.ma_id, v_akte.ma_name, null)
    when 'ln'          then public.app_state_ma_ln_sicht(v_pf, p_wert, v_akte.ma_id, v_akte.ma_name)
    when 'antraege'    then public.app_state_ma_antraege_sicht(v_pf, p_wert, v_akte.ma_id, v_akte.ma_name)
    when 'stammdaten'  then public.app_state_ma_stammdaten_sicht(v_pf, p_wert, v_akte.ma_id, v_akte.ma_name)
    when 'material'    then public.app_state_ma_material_sicht(p_wert, v_akte.ma_id, v_akte.ma_name)
    when 'fahrgem'     then public.app_state_ma_fahrgem_sicht(p_wert, v_akte.ma_id, v_akte.ma_name)
    when 'fahrt'       then public.app_state_ma_fahrt_sicht(p_wert, v_akte.ma_id, v_akte.ma_name)
    when 'fg_vorschlaege' then case when jsonb_typeof(p_wert) = 'object'
                                    then jsonb_build_object('vorschlaege', '[]'::jsonb) else p_wert end
    when 'fg_probleme' then public.app_state_ma_fg_probleme_sicht(p_wert, v_akte.ma_id, v_akte.ma_name)
    when 'tankbeleg'   then public.app_state_ma_tankbeleg_sicht(v_pf, p_wert, v_akte.ma_id)
    -- DROITS-FUITES B1 (06.11.2026)
    when 'ist'         then public.app_state_ma_ist_sicht(v_pf, p_wert, v_akte.ma_id, v_akte.ma_name)
    when 'wkarte'      then public.app_state_ma_wkarte_sicht(v_pf, p_wert, v_akte.ma_id, v_akte.ma_name, false)
    when 'wkarte_team' then public.app_state_ma_wkarte_sicht(v_pf, p_wert, v_akte.ma_id, v_akte.ma_name, true)
    when 'verf'        then case when jsonb_typeof(p_wert) = 'object'
                                 then coalesce((select jsonb_object_agg(x.k, x.v) from jsonb_each(p_wert) x(k, v)
                                                 where x.k = any (v_ids)), '{}'::jsonb)
                                 else p_wert end
    when 'qualis'      then case when jsonb_typeof(p_wert) = 'array'
                                 then coalesce((select jsonb_agg(q.e order by q.n) from jsonb_array_elements(p_wert) with ordinality q(e, n)
                                                 where jsonb_typeof(q.e) = 'object'
                                                   and btrim(coalesce(q.e ->> 'maId', '')) = any (v_ids)), '[]'::jsonb)
                                 else p_wert end
    else null end;
end;
$$;
revoke all on function public.app_state_ma_projektion(text, text, jsonb) from public, anon, authenticated;

-- ④ app_state_ma_verborgen : la version de 20261101566000, plus les sept clés --
create or replace function public.app_state_ma_verborgen(p_key text)
returns boolean
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_gk   text := public.app_state_grundschluessel(p_key);
  v_spec jsonb;
begin
  -- r363.8 (Datenschutz, Schalter e16_01) : die eingeschränkte MA-Sitzung liest state:dokumente nicht ganz.
  if v_gk = 'state:dokumente' then
    return public.dokumente_ma_eingeschraenkt();
  end if;
  -- C1.b (Inhaber 30.10.) : chat:konv:* ohne Beteiligungs-Prüfung, wie am 27.10.
  -- DROITS-FUITES B1 (06.11.) : + ist, conf, conf2, verf, wa, qualis, durchfuehrung.
  if not (v_gk like 'plan:week:%' or v_gk in ('state:msgs', 'state:material', 'state:anwesen', 'state:ln',
                                               'state:psaq', 'state:fahrgemeinschaften', 'state:fahrgemeinschaft',
                                               'state:fahrgemeinschaft_vorschlaege', 'state:fahrgemeinschaft_probleme',
                                               'state:ist', 'state:conf', 'state:conf2', 'state:verf', 'state:wa',
                                               'state:qualis', 'state:durchfuehrung')) then
    return false;
  end if;
  v_spec := public.app_state_eigen_spec_von(v_gk);
  return v_spec is not null and coalesce((v_spec -> 'ma' ->> 'verbergen')::boolean, false)
     and public.app_state_ma_sitzung()
     and exists (select 1 from public.app_state a where a.key = p_key);
end;
$$;
revoke all on function public.app_state_ma_verborgen(text) from public, anon, authenticated;

-- ① ---------------------------------------------------------------------------
insert into public.app_state_eigen_spec (grundschluessel, spec, notiz) values
  ('state:ist', '{"ma": {"projektor": "ist", "verbergen": true}}',
   'DROITS-FUITES B1 06.11.2026 : MA = ses Ist-Zeiten ; Sakra = sa Schicht (Block+Tag).'),
  ('state:conf', '{"ma": {"projektor": "wkarte", "verbergen": true}}',
   'DROITS-FUITES B1 06.11.2026 : MA = ses clés <tag>_<nom>.'),
  ('state:conf2', '{"ma": {"projektor": "wkarte_team", "verbergen": true}}',
   'DROITS-FUITES B1 06.11.2026 : MA = ses clés ; Sakra = les schichten de sa Schicht.'),
  ('state:wa', '{"ma": {"projektor": "wkarte", "verbergen": true}}',
   'DROITS-FUITES B1 06.11.2026 : MA = ses clés <tag>_<nom> (plan reçu).'),
  ('state:durchfuehrung', '{"ma": {"projektor": "wkarte_team", "verbergen": true}}',
   'DROITS-FUITES B1 06.11.2026 : MA = ses clés ; Sakra = les schichten de sa Schicht.'),
  ('state:verf', '{"ma": {"projektor": "verf", "verbergen": true}}',
   'DROITS-FUITES B1 06.11.2026 : MA = sa sous-carte.'),
  ('state:qualis', '{"ma": {"projektor": "qualis", "verbergen": true}}',
   'DROITS-FUITES B1 06.11.2026 : MA = ses qualifications (maId).')
on conflict (grundschluessel) do update
  set spec = (public.app_state_eigen_spec.spec - 'ma') || (excluded.spec), notiz = excluded.notiz;

-- ⑤ LA PORTE DES LIGNES (kv_zeilen_setzen, SECURITY INVOKER) ------------------
-- Le client ne la prend jamais pour une clé lue en part (src/lib/storage.js
-- zeileEigen). La seconde sûreté du serveur (v2i, 20261101565000) ne valait que
-- pour les lots D9 / ZEILE-A ; elle vaut désormais aussi pour les SEPT clés de ce
-- fichier quand elles sont cachées à la session Mitarbeiter (app_state_zeile_nur_teil
-- → app_state_ma_verborgen) : { ok:false, grund:'aus', eigen:true }, rien n'est écrit,
-- le client prend la part. Les autres clés à part MA (state:material …) gardent
-- la réponse d'avant (« verweigert ») : mesuré, k1/umzug-u4-material-pglite (f). Le corps de la porte
-- est celui de la base (pg_get_functiondef), une seule condition change ; si la
-- condition n'est pas trouvée exactement une fois : NOTICE, la porte reste telle quelle.
-- La porte est SECURITY INVOKER : le juge, DEFINER, rend seulement « cette ligne est cachée à ta session MA ».
create or replace function public.app_state_zeile_nur_teil(p_key text)
returns boolean
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select public.app_state_grundschluessel(p_key) in ('state:ist', 'state:conf', 'state:conf2', 'state:verf',
                                                      'state:wa', 'state:qualis', 'state:durchfuehrung')
     and coalesce(public.app_state_ma_verborgen(p_key), false);
$$;
revoke all on function public.app_state_zeile_nur_teil(text) from public, anon;
grant execute on function public.app_state_zeile_nur_teil(text) to authenticated, service_role;

do $do$
declare
  v_def text := case when to_regprocedure('public.kv_zeilen_setzen(text, jsonb, jsonb)') is null then ''
                     else pg_get_functiondef('public.kv_zeilen_setzen(text, jsonb, jsonb)'::regprocedure) end;
  v_alt text := 'if v_dom.los in (''D9'', ''ZEILE-A'') and public.app_state_hat_eigen(p_key) and not public.app_state_lesbar(p_key) then';
  v_neu text := 'if (v_dom.los in (''D9'', ''ZEILE-A'') or public.app_state_zeile_nur_teil(p_key)) and public.app_state_hat_eigen(p_key) and not public.app_state_lesbar(p_key) then';
begin
  if position(v_neu in v_def) > 0 then return; end if;   -- déjà posée (rejouable)
  if v_def = '' or (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt) <> 1 then
    raise notice 'DROITS-FUITES B1 : kv_zeilen_setzen unveraendert (diese Welt traegt nicht die Fassung v2i)';
    return;
  end if;
  execute replace(v_def, v_alt, v_neu);
end
$do$;
