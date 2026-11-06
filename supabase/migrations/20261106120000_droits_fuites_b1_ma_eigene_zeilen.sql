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
--  ③ app_state_ma_projektion : ces arts GREFFÉS sur la version en place (lot C compris).
--  ④ app_state_ma_verborgen : ces sept clés GREFFÉES sur la version en place.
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
-- TOUR 2 (relecture B1, 06.11.2026 — corrigé dans ce fichier, jamais posé en base) :
--  ① homonymes : app_state_ma_wochen_zellen.eigen — une cellule qui porte un maId est à CETTE personne ;
--    le nom ne sert qu'en repli, quand la cellule n'a pas de maId (bert-b ne reçoit plus la cellule de bert-x).
--    LIMITE CONNUE DU LOT : conf, conf2, wa et durchfuehrung sont rangés par « <tag>_<nom> » ; deux
--    homonymes partagent cette clé (la carte ne porte pas de maId). Pas de refonte dans ce lot.
--    La même règle est greffée dans app_state_ma_schichten_sicht (lot C : stammdaten, anträge, ln, karte).
--  ③ fail-closed : ist, verf, qualis et les cartes — une valeur d'un type inattendu donne une part
--    VIDE (et un warning), jamais la valeur entière.
--  ⑥ le coût : seules les semaines utiles (app_state_ma_woche_im_fenster : lundi entre J − 76 et J + 63)
--    sont lues ; le plan d'une semaine se résume une fois par transaction pour la MA
--    (app_state_ma_wochen_kurz, josan.ma_wochen) et ist / conf2 / durchfuehrung le partagent ;
--    les tests par entrée sont des recherches dans un ensemble (jsonb ?), plus des balayages.
--    Effet : une entrée ist SANS maId d'une semaine hors de la fenêtre ne part plus chez la MA (ses
--    entrées à sa maId, si) ; la Dispo lit toujours tout.
-- TOUR 3 (relecture T2, décisions du coordinateur 06.11 — corrigé dans ce fichier, jamais posé) :
--  a  une session Mitarbeiter sans maId ne résout plus par le nom de son profil (app_state_eigene_ids,
--     app_state_eigener_name : ma_von_name / profiles.name seulement hors session MA) — fail-closed ;
--  b  une entrée ist sans maId posée dans une cellule dont la maId est la sienne lui est livrée QUELLE
--     QUE SOIT la semaine ; la fenêtre ne borne plus que le repli par le nom (app_state_ma_wochen_kurz) ;
--     une semaine hors fenêtre où son id n'apparaît pas n'est pas lue. Coût (pglite, b1-kosten-perf) :
--     monde du tour 2 68–71 ms ; ist sur 26 semaines (16 hors fenêtre) 86–98 ms.
-- Banc : src/__tests__/droits-fuites/b1-ma-eigene-zeilen-pglite.test.js, b1-tour2-pglite.test.js et b3-tour3-pglite.test.js
--   (rouges sans ce fichier).
-- ROLLBACK (immédiat, sans deploy) :
--   update public.app_state_eigen_spec set spec = spec - 'ma'
--    where grundschluessel in ('state:ist','state:conf','state:conf2','state:verf','state:wa','state:qualis','state:durchfuehrung');
--   delete from public.app_state_eigen_spec where spec = '{}'::jsonb;
--   (ma_verborgen ne cache que si la spec porte « ma »/« verbergen » ; les
--    fonctions restent inoffensives.)
--   La règle des homonymes de app_state_ma_schichten_sicht : rejouer sa définition de
--    20261103172100 (« maid = moi OU nom = mon nom »).
--   (tour 3) app_state_eigene_ids / app_state_eigener_name : rejouer leur définition de 20261027040100.
-- =============================================================================

-- ② ---------------------------------------------------------------------------
-- TOUR 2 (relecture B1, 06.11.2026) ① LES HOMONYMES. Une cellule du plan qui porte un maId est à
-- CETTE personne et à nulle autre : le nom ne sert qu'en repli, quand la cellule n'a pas de maId.
-- Avant : « maid = moi OU nom = mon nom » — bert-b recevait la cellule ist de bert-x, et l'inverse.
-- (La version de 20261031144500, ce seul prédicat changé.)
create or replace function public.app_state_ma_wochen_zellen(p_praefix text, p_tags text[], p_id text, p_name text)
returns table (tag text, montag date, bi int, d int, pi int, name text, maid text, funktion text, zweit text, eigen boolean)
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
#variable_conflict use_column
begin
  return query
  with roh as materialized (
         select t, public.app_state_ma_json(s.value) as j
           from unnest(coalesce(p_tags, '{}'::text[])) t
           join public.app_state s on s.key = coalesce(p_praefix, '') || 'plan:week:' || t),
       w as materialized (
         select roh.t, roh.j,
                (case when (roh.j ->> 'monday') ~ '^\d{4}-\d{2}-\d{2}T'
                      then ((roh.j ->> 'monday')::timestamptz at time zone 'Europe/Berlin')::date end) as montag
           from roh)
  select w.t, w.montag, z.bi, z.d, z.pi, z.name, z.maid, z.funktion, z.zweit,
         case when nullif(btrim(coalesce(z.maid, '')), '') is not null
              then p_id is not null and btrim(z.maid) = p_id
              -- sans maId : l'expression d'avant, à l'identique (même null à trois valeurs que 20261031144500)
              else (p_id is not null and z.maid = p_id) or (p_name is not null and public.app_state_ma_namensschluessel(z.name) = p_name) end
    from w
   cross join lateral public.app_state_ma_woche_zellen(w.j) z;
end;
$$;
revoke all on function public.app_state_ma_wochen_zellen(text, text[], text, text) from public, anon, authenticated;

-- La même règle dans app_state_ma_schichten_sicht (lot C, 20261103172100 : stammdaten, anträge, ln,
-- karte) — GREFFÉE sur la version en place, ce seul prédicat changé ; absente (monde sans le lot C) : rien.
do $do$
declare
  v_oid oid := to_regprocedure('public.app_state_ma_schichten_sicht(text, text[], text, text)');
  v_def text := case when v_oid is not null then pg_get_functiondef(v_oid) end;
  v_alt text := '((p_id is not null and z.maid = p_id) or (p_name is not null and n.nk = p_name)) as eigen';
  v_neu text := 'case when z.maid is not null then p_id is not null and z.maid = p_id'
             || ' else (p_id is not null and z.maid = p_id) or (p_name is not null and n.nk = p_name) end as eigen  /* DROITS-FUITES B1 tour 2 ① */';
begin
  if v_def is null or position('DROITS-FUITES B1 tour 2' in v_def) > 0 then return; end if;
  if (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt) <> 1 then
    raise exception 'B1 : app_state_ma_schichten_sicht — le prédicat « eigen » n''est pas unique' using errcode = 'P0001';
  end if;
  execute replace(v_def, v_alt, v_neu);
end
$do$;
do $do$ begin
  if to_regprocedure('public.app_state_ma_schichten_sicht(text, text[], text, text)') is not null then
    revoke all on function public.app_state_ma_schichten_sicht(text, text[], text, text) from public, anon, authenticated;
  end if;
end $do$;

-- TOUR 2 ⑥ LE COÛT. La projection ne lit que les semaines UTILES à la MA : la paie du mois précédent
-- (le lundi au plus 70 jours avant aujourd'hui) jusqu'à la planification (+ 63 jours), jours de Berlin.
-- Une étiquette de semaine « jj.mm-jj.mm.aa » (weekTagFor, lib/dates.js) se date sans lire le plan ;
-- une étiquette d'une autre forme (KW45…) reste prise : on ne devine pas.
-- TOUR 3 (relecture T2, mineur a) : UNE MA SANS maId NE RÉSOUT PLUS PAR LE NOM DE SON PROFIL.
-- Avant (20261027040100) : sans mitarbeiter_uuid ni mitarbeiter_id, ma_von_name(profiles.name) désignait
-- une fiche — une MA « Bert Brandt » sans maId recevait verf / qualis / ist de la fiche Bert Brandt, et
-- était « porteuse » de ses cloches et de son journal. Pour une session Mitarbeiter (app_state_ma_sitzung),
-- seuls mitarbeiter_uuid et mitarbeiter_id comptent : sans eux, rien (fail-closed). Les sessions Dispo :
-- inchangées. (Mesuré en prod par le coordinateur : 1 MA réelle active sans mitarbeiter_id, à relier.)
create or replace function public.app_state_eigene_ids()
returns text[]
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select coalesce(array_agg(distinct i) filter (where i is not null and i <> ''), '{}')
    from public.profiles p
    left join public.mitarbeiter m
      on m.id = coalesce(p.mitarbeiter_uuid, public.ma_von_source(p.mitarbeiter_id),
                         case when not public.app_state_ma_sitzung() then public.ma_von_name(p.name) end)
    cross join lateral unnest(array[p.mitarbeiter_id, m.source_key,
                                    regexp_replace(coalesce(m.source_key, ''), '^ma:', ''), m.id::text]) as t(i)
   where p.id = auth.uid() and coalesce(p.aktiv, true);
$$;
revoke all on function public.app_state_eigene_ids() from public, anon;
grant execute on function public.app_state_eigene_ids() to authenticated, service_role;

create or replace function public.app_state_eigener_name()
returns text
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select nullif(lower(btrim(coalesce(m.name, case when not public.app_state_ma_sitzung() then p.name end, ''))), '')
    from public.profiles p
    left join public.mitarbeiter m
      on m.id = coalesce(p.mitarbeiter_uuid, public.ma_von_source(p.mitarbeiter_id),
                         case when not public.app_state_ma_sitzung() then public.ma_von_name(p.name) end)
   where p.id = auth.uid() and coalesce(p.aktiv, true)
   limit 1;
$$;
revoke all on function public.app_state_eigener_name() from public, anon;
grant execute on function public.app_state_eigener_name() to authenticated, service_role;

create or replace function public.app_state_ma_woche_im_fenster(p_tag text)
returns boolean
language plpgsql
stable
as $$
declare
  m text[] := regexp_match(coalesce(p_tag, ''), '^(\d{2})\.(\d{2})-(\d{2})\.(\d{2})\.(\d{2})$');
  v_ende date;
  v_heute date := (now() at time zone 'Europe/Berlin')::date;
begin
  if m is null then return true; end if;
  begin
    v_ende := make_date(2000 + m[5]::int, m[4]::int, m[3]::int);
  exception when others then return true;
  end;
  return v_ende - 6 between v_heute - 76 and v_heute + 63;
end;
$$;
revoke all on function public.app_state_ma_woche_im_fenster(text) from public, anon, authenticated;

-- TOUR 2 ⑥ (suite) : le résumé d'une semaine POUR CETTE MA — ses cellules (« bi_d_pi »), ses Schichten
-- de Sakra (« bi_d »), et pour celles-ci les collègues (clé de nom → préfixes « b<bi>:t<d>:p »). ist, conf2
-- et durchfuehrung le lisent tous trois : le plan d'une semaine se lit UNE fois par transaction
-- (josan.ma_wochen, clé = préfixe, maId, nom ; une semaine dont la version a bougé se relit).
create or replace function public.app_state_ma_wochen_kurz(p_praefix text, p_tags text[], p_id text, p_name text)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_schl  text := md5(coalesce(p_praefix, '') || '|' || coalesce(p_id, '') || '|' || coalesce(p_name, ''));
  v_roh   text := coalesce(current_setting('josan.ma_wochen', true), '');
  v_cache jsonb := '{}'::jsonb;
  v_vers  jsonb;
  v_fehlt text[];
  v_neu   jsonb;
  v_id_ok   boolean := p_id is not null and p_id !~ '["\\[:cntrl:]]';
  v_name_ok boolean := p_name is not null and p_name ~ '^[ -~]+$' and p_name !~ '["\\]';
  v_alle    boolean := (p_id is not null and not v_id_ok) or (p_name is not null and not v_name_ok);
  v_worte   text[] := case when v_name_ok then array(select x from unnest(string_to_array(p_name, ' ')) x where x <> '') end;
begin
  if coalesce(cardinality(p_tags), 0) = 0 then return '{}'::jsonb; end if;
  if v_roh <> '' and split_part(v_roh, '§', 1) = v_schl then v_cache := split_part(v_roh, '§', 2)::jsonb; end if;
  select coalesce(jsonb_object_agg(t, s.version), '{}'::jsonb) into v_vers
    from unnest(p_tags) t join public.app_state s on s.key = coalesce(p_praefix, '') || 'plan:week:' || t;
  v_fehlt := array(select t from unnest(p_tags) t where v_vers ? t and (v_cache -> t ->> 'v') is distinct from (v_vers ->> t));
  if coalesce(cardinality(v_fehlt), 0) > 0 then
    -- Seuls les Blocks qui PEUVENT porter une cellule à elle sont découpés (le préfiltre du lot C,
    -- app_state_ma_schichten_sicht 20261103172100 : l'id, ou chaque mot du nom, dans le texte des
    -- personnes du Block ; une id ou un nom hors de l'ASCII simple : tous les Blocks).
    with roh as materialized (
           select x.t, public.app_state_ma_json(x.value) as j, x.im_fenster
             from (select t, s.value, public.app_state_ma_woche_im_fenster(t) as im_fenster
                     from unnest(v_fehlt) t
                     join public.app_state s on s.key = coalesce(p_praefix, '') || 'plan:week:' || t) x
            -- hors de la fenêtre, seule la maId compte : une semaine où son id n'apparaît pas n'est pas lue
            where x.im_fenster or v_alle or not v_id_ok or strpos(x.value, '"' || p_id || '"') > 0),
         -- TOUR 3 (mineur b) : la maId de la cellule vaut pour TOUTES les semaines ; la fenêtre
         -- (app_state_ma_woche_im_fenster) ne borne que le repli par le nom.
         w as materialized (
           select f.t, f.im_fenster,
                  case when v_alle or jsonb_typeof(f.j -> 'blocks') is distinct from 'array' then f.j
                       else jsonb_build_object('blocks', (
                         select coalesce(jsonb_agg(case
                                  when jsonb_typeof(b.blk -> 'p') = 'array'
                                       and ((v_id_ok and strpos((b.blk -> 'p')::text, p_id) > 0)
                                            or (f.im_fenster and v_name_ok and cardinality(v_worte) > 0
                                                and not exists (select 1 from unnest(v_worte) x(wort)
                                                                 where strpos(lower((b.blk -> 'p')::text), x.wort) = 0)))
                                  then jsonb_build_object('p', b.blk -> 'p') else '{}'::jsonb end order by b.nr), '[]'::jsonb)
                           from jsonb_array_elements(f.j -> 'blocks') with ordinality b(blk, nr))) end as j
             from roh f),
         c as materialized (select w.t as tag, w.im_fenster, c.* from w cross join lateral public.app_state_ma_woche_zellen(w.j) c),
         z as materialized (
           select c.tag, c.bi, c.d, c.pi, c.name, c.funktion, c.zweit,
                  case when nullif(btrim(coalesce(c.maid, '')), '') is not null
                       then p_id is not null and btrim(c.maid) = p_id
                       else (p_id is not null and c.maid = p_id)
                            or (c.im_fenster and p_name is not null and public.app_state_ma_namensschluessel(c.name) = p_name) end as eigen
             from c),
         sk as materialized (select distinct z.tag, z.bi, z.d from z
                              where z.eigen and (public.app_state_ma_ist_sakra(z.funktion) or public.app_state_ma_ist_sakra(z.zweit))),
         e as (select z.tag, jsonb_object_agg(z.bi || '_' || z.d || '_' || z.pi, true) j from z where z.eigen group by z.tag),
         s as (select sk.tag, jsonb_object_agg(sk.bi || '_' || sk.d, true) j from sk group by sk.tag),
         tm as (select x.tag, jsonb_object_agg(x.nk, x.pfs) j from (
                  select z.tag, public.app_state_ma_namensschluessel(z.name) nk, jsonb_agg(distinct 'b' || z.bi || ':t' || z.d || ':p') pfs
                    from z join sk on sk.tag = z.tag and sk.bi = z.bi and sk.d = z.d
                   where not z.eigen group by 1, 2) x
                 where x.nk is not null group by x.tag)
    select jsonb_object_agg(f.t, jsonb_build_object('v', v_vers -> f.t, 'e', coalesce(e.j, '{}'::jsonb), 's', coalesce(s.j, '{}'::jsonb),
                                                    't', coalesce(tm.j, '{}'::jsonb)))
      into v_neu
      from unnest(v_fehlt) f(t) left join e on e.tag = f.t left join s on s.tag = f.t left join tm on tm.tag = f.t;
    v_cache := v_cache || coalesce(v_neu, '{}'::jsonb);
    perform set_config('josan.ma_wochen', v_schl || '§' || v_cache::text, true);
  end if;
  return coalesce((select jsonb_object_agg(t, v_cache -> t) from unnest(p_tags) t where v_cache ? t), '{}'::jsonb);
end;
$$;
revoke all on function public.app_state_ma_wochen_kurz(text, text[], text, text) from public, anon, authenticated;

create or replace function public.app_state_ma_ist_sicht(p_praefix text, p_wert jsonb, p_id text, p_name text)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_tags  text[];
  v_eigen jsonb;   -- « <tag>_<bi>_<d>_<pi> » de ses cellules (TOUR 2 ⑥ : un ensemble, pas un balayage par entrée)
  v_sakra jsonb;   -- « <tag>_<bi>_<d> » des Schichten où il est Sakra
begin
  if p_wert is null then return null; end if;
  -- TOUR 2 ③ fail-closed : un type inattendu ne part pas entier chez la MA — une valeur vide, et une trace
  if jsonb_typeof(p_wert) <> 'object' then
    raise warning 'DROITS-FUITES B1 : state:ist de type % — part MA vide', jsonb_typeof(p_wert);
    return '{}'::jsonb;
  end if;
  -- l'étiquette = la clé sans ses trois derniers segments (sans expression régulière par entrée : une clé
  -- mal formée donne une étiquette sans plan, sans effet)
  -- TOUR 3 : l'étiquette n'a jamais de « _ » (« jj.mm-jj.mm.aa ») — le premier segment d'une clé à quatre segments
  v_tags := array(select distinct split_part(k, '_', 1) from jsonb_object_keys(p_wert) k where split_part(k, '_', 4) <> '');
  -- TOUR 3 (mineur b) : toutes les semaines — la fenêtre ne borne plus que le repli par le nom (wochen_kurz)
  with k as (select w.tag, w.j from jsonb_each(public.app_state_ma_wochen_kurz(p_praefix, v_tags, p_id, p_name)) w(tag, j))
  select coalesce((select jsonb_object_agg(k.tag || '_' || e.x, true) from k, jsonb_object_keys(k.j -> 'e') e(x)), '{}'::jsonb),
         coalesce((select jsonb_object_agg(k.tag || '_' || e.x, true) from k, jsonb_object_keys(k.j -> 's') e(x)), '{}'::jsonb)
    into v_eigen, v_sakra;
  -- (->> sur une valeur qui n'est pas un objet rend null : pas de test de type par entrée)
  return coalesce((
    select jsonb_object_agg(x.k, x.v)
      from jsonb_each(p_wert) x(k, v)
     where (p_id is not null and nullif(btrim(x.v ->> 'maId'), '') = p_id)                         -- à sa maId
        or (v_eigen ? x.k and coalesce(nullif(btrim(x.v ->> 'maId'), ''), p_id, '') = coalesce(p_id, ''))   -- sa cellule, sans maId d'un autre
        or (v_sakra <> '{}'::jsonb and v_sakra ? left(x.k, length(x.k) - strpos(reverse(x.k), '_')))), '{}'::jsonb);  -- Sakra : sa Schicht (« tag_bi_d » ← « tag_bi_d_pi »)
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
  v_team jsonb;    -- « <tag>|<nk du collègue> » → ['b<bi>:t<d>:p', …] : ses Block-Tag de Sakra (TOUR 2 ⑥ : un ensemble)
begin
  if p_wert is null then return null; end if;
  -- TOUR 2 ③ fail-closed : un type inattendu donne une valeur vide (et une trace)
  if jsonb_typeof(p_wert) <> 'object' then
    raise warning 'DROITS-FUITES B1 : carte « <tag>_<nom> » de type % — part MA vide', jsonb_typeof(p_wert);
    return '{}'::jsonb;
  end if;
  if p_name is null then return '{}'::jsonb; end if;
  if not coalesce(p_team, false) then
    -- « endet:_{name} » (app_state_ma_schluessel_eigen) ; TOUR 3 : la clé de nom une fois par NOM distinct
    return coalesce((select jsonb_object_agg(x.k, x.v)
                       from jsonb_each(p_wert) x(k, v)
                       join (select a.s from (select distinct substr(k, strpos(k, '_') + 1) as s from jsonb_object_keys(p_wert) k
                                               where strpos(k, '_') > 0) a
                              where public.app_state_ma_namensschluessel(a.s) = p_name) n
                         on n.s = substr(x.k, strpos(x.k, '_') + 1)
                      where strpos(x.k, '_') > 0 and length(x.k) > length(p_name) + 1), '{}'::jsonb);
  end if;
  v_tags := array(select distinct split_part(k, '_', 1) from jsonb_object_keys(p_wert) k where strpos(k, '_') > 1);   -- TOUR 3 : toutes les semaines (la fenêtre : repli par nom, wochen_kurz)
  select coalesce(jsonb_object_agg(w.tag || '|' || t.nk, t.pfs), '{}'::jsonb) into v_team
    from jsonb_each(public.app_state_ma_wochen_kurz(p_praefix, v_tags, p_id, p_name)) w(tag, j),
         jsonb_each(w.j -> 't') t(nk, pfs);
  return coalesce((
    select jsonb_object_agg(y.k, y.v) from (
      select x.k,
             case when length(x.k) > length(p_name) + 1 and n.nk = p_name then x.v      -- « endet:_{name} » : la sienne
                  when v_team ? (split_part(x.k, '_', 1) || '|' || n.nk) and jsonb_typeof(x.v -> 'schichten') = 'object'
                  then (select case when count(*) = 0 then null
                                    else jsonb_build_object('schichten', jsonb_object_agg(s.k, s.v)) end
                          from jsonb_each(x.v -> 'schichten') s(k, v)
                         where exists (select 1 from jsonb_array_elements_text(v_team -> (split_part(x.k, '_', 1) || '|' || n.nk)) p(pf)
                                        where left(s.k, length(p.pf)) = p.pf))
             end as v
        from jsonb_each(p_wert) x(k, v)
        join (select a.s, public.app_state_ma_namensschluessel(a.s) as nk   -- TOUR 3 : une fois par nom distinct
                from (select distinct substr(k, strpos(k, '_') + 1) as s from jsonb_object_keys(p_wert) k where strpos(k, '_') > 1) a) n
          on n.s = substr(x.k, strpos(x.k, '_') + 1)
       where strpos(x.k, '_') > 1) y
     where y.v is not null), '{}'::jsonb);
end;
$$;
revoke all on function public.app_state_ma_wkarte_sicht(text, jsonb, text, text, boolean) from public, anon, authenticated;

-- TOUR 2 ③ : la trace d'une valeur de type inattendu, et la valeur vide qui part à sa place.
create or replace function public.app_state_ma_leer_typ(p_art text, p_wert jsonb, p_leer jsonb)
returns jsonb
language plpgsql
stable
as $$
begin
  raise warning 'DROITS-FUITES B1 : % de type % — part MA vide', p_art, jsonb_typeof(p_wert);
  return p_leer;
end;
$$;
revoke all on function public.app_state_ma_leer_typ(text, jsonb, jsonb) from public, anon, authenticated;

-- ③ LE VERTEILER : les sept arts de B1 GREFFÉS sur la version en place (TOUR 2 : plus de copie — la copie
-- de 20261103160000 effaçait le geste du lot C, 20261103172100 : anwesen / psaq par app_state_ma_karte_sicht).
do $do$
declare
  v_def text := pg_get_functiondef('public.app_state_ma_projektion(text, text, jsonb)'::regprocedure);
  v_alt text := E'    else null end;\n';
  v_ids text := 'array_remove(array[v_akte.ma_id], null) || coalesce(public.app_state_eigene_ids(), ''{}''::text[])';
  v_neu text;
begin
  if position('app_state_ma_ist_sicht' in v_def) > 0 then return; end if;
  if (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt) <> 1 then
    raise exception 'B1 : app_state_ma_projektion — le motif « else null end » n''est pas unique' using errcode = 'P0001';
  end if;
  v_neu := E'    -- DROITS-FUITES B1 (06.11.2026)\n'
    || E'    when ''ist''         then public.app_state_ma_ist_sicht(v_pf, p_wert, v_akte.ma_id, v_akte.ma_name)\n'
    || E'    when ''wkarte''      then public.app_state_ma_wkarte_sicht(v_pf, p_wert, v_akte.ma_id, v_akte.ma_name, false)\n'
    || E'    when ''wkarte_team'' then public.app_state_ma_wkarte_sicht(v_pf, p_wert, v_akte.ma_id, v_akte.ma_name, true)\n'
    || E'    when ''verf''        then case when jsonb_typeof(p_wert) = ''object''\n'
    || E'                                 then coalesce((select jsonb_object_agg(x.k, x.v) from jsonb_each(p_wert) x(k, v)\n'
    || E'                                                 where x.k = any (' || v_ids || E')), ''{}''::jsonb)\n'
    || E'                                 when p_wert is null then null\n'
    || E'                                 else public.app_state_ma_leer_typ(''verf'', p_wert, ''{}''::jsonb) end\n'
    || E'    when ''qualis''      then case when jsonb_typeof(p_wert) = ''array''\n'
    || E'                                 then coalesce((select jsonb_agg(q.e order by q.n) from jsonb_array_elements(p_wert) with ordinality q(e, n)\n'
    || E'                                                 where jsonb_typeof(q.e) = ''object''\n'
    || E'                                                   and btrim(coalesce(q.e ->> ''maId'', '''')) = any (' || v_ids || E')), ''[]''::jsonb)\n'
    || E'                                 when p_wert is null then null\n'
    || E'                                 else public.app_state_ma_leer_typ(''qualis'', p_wert, ''[]''::jsonb) end\n'
    || v_alt;
  execute replace(v_def, v_alt, v_neu);
end
$do$;
revoke all on function public.app_state_ma_projektion(text, text, jsonb) from public, anon, authenticated;

-- ④ app_state_ma_verborgen : les sept clés GREFFÉES sur la version en place (TOUR 2 : plus de copie de
-- 20261101566000 — un monde sans elle, r3638 « heute », recevait son corps par ce fichier).
do $do$
declare
  v_def text := pg_get_functiondef('public.app_state_ma_verborgen(text)'::regprocedure);
  v_alt text := E'''state:fahrgemeinschaft_vorschlaege'', ''state:fahrgemeinschaft_probleme'')) then';
  v_neu text := E'''state:fahrgemeinschaft_vorschlaege'', ''state:fahrgemeinschaft_probleme'',\n'
             || E'                                               -- DROITS-FUITES B1 (06.11.)\n'
             || E'                                               ''state:ist'', ''state:conf'', ''state:conf2'', ''state:verf'', ''state:wa'',\n'
             || E'                                               ''state:qualis'', ''state:durchfuehrung'')) then';
begin
  if position('''state:durchfuehrung''' in v_def) > 0 then return; end if;
  if (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt) <> 1 then
    raise exception 'B1 : app_state_ma_verborgen — la liste des clés n''est pas celle attendue' using errcode = 'P0001';
  end if;
  execute replace(v_def, v_alt, v_neu);
end
$do$;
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
