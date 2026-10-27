-- =============================================================================
-- W4 « RLS-Schreiben » (27.10.2026) — LE MITARBEITER N'ÉCRIT QUE SES PROPRES
-- ENTRÉES DANS LES CLÉS PARTAGÉES
-- =============================================================================
-- BEFUND (DB-Agent, vérifié au banc) : app_state garde la valeur ENTIÈRE d'une
-- clé ; app_state_schreibbar juge la CLÉ, jamais son contenu. Pour un compte
-- de rôle `mitarbeiter`, aktuelle_rollen() rend ['mitarbeiter'], un rôle SANS
-- AUCUNE permission ; son drole (« mitarbeiter » ou vide) n'est pas un profil
-- Dispo, la matrice d'écriture se tait, et app_state_lesbar finit par
-- « else true » : le MA pouvait réécrire PAR REST presque toutes les clés —
-- la carte state:tankbelegzuordnung entière, les demandes et l'argent de
-- state:fuelreq, le plan, les Stammdaten de tout le monde.
--
-- POURQUOI UN DÉCLENCHEUR (variante c) ET NON UNE TABLE OU UNE RPC PAR CLÉ :
-- l'application écrit TOUJOURS la valeur entière (sSet, compare-and-swap sur
-- `version`, file hors ligne qui rejoue le JSON). Un déclencheur qui compare
-- l'ancienne et la nouvelle valeur ENTRÉE PAR ENTRÉE laisse passer chacun de
-- ces gestes tel quel — aucun client à changer, aucune file à migrer — et
-- refuse ce que l'écran ne fait jamais : toucher l'entrée d'un autre, ou
-- remplacer la carte entière. Une table « une ligne par entité » (variante a)
-- aurait demandé de réécrire trente chemins d'écriture et leur file hors
-- ligne ; une RPC (variante b) de même. Inventaire et décision par clé :
-- docs/W4-RLS-SCHREIBEN.md.
--
-- CE QUI EST POSÉ :
--  · app_state_ma_sitzung() : la session est un client JWT (pas service_role,
--    pas de session SQL) dont AUCUN rôle courant ne porte une permission —
--    le Mitarbeiter (Sakra compris), un compte désactivé, un compte sans
--    profil connu. Tout profil Dispo (même `qualitaetsmanagement`) a au moins
--    une permission et n'est PAS jugé ici : la matrice d'écriture le juge.
--  · app_state_ma_akte() : l'identité du MA (id de fiche + nom normalisé),
--    comme eigeneAkte (src/lib/profil-laden.js:236) : profiles.mitarbeiter_id
--    puis l'e-mail dans app:stammdaten.mitarbeiter ; repli sur la table
--    mitarbeiter (ma_von_source).
--  · app_state_ma_schreibregel : UNE ligne par clé (ou préfixe « …* ») que le
--    MA écrit, avec sa règle en JSON (forme liste/karte/objekt…, à qui
--    appartient une entrée). Une clé SANS ligne est REFUSÉE au MA.
--  · app_state_ma_dateiautor : qui a déposé un file:<id> (le MA ne réécrit
--    que ses propres fichiers).
--  · trg_15_app_state_ma_eigene (BEFORE INSERT OR UPDATE) : juge.
--    Aussi : la clé ne se renomme pas, la version ne recule ni ne saute
--    (même règle que trg_20_lohnklaerung : inchangée ou +1).
--
-- LES LEVIERS (sans migration) :
--   update public.app_state_ma_schalter set scharf = false;             -- tout éteint
--   update public.app_state_ma_schalter set unbekannt_sperren = false;  -- clé sans règle : passe
--   update public.app_state_ma_schreibregel set scharf = false where muster = '<clé>';
--
-- ROLLBACK :
--   drop trigger if exists trg_15_app_state_ma_eigene on public.app_state;
--   drop function if exists public.app_state_ma_eigene_garde();
--   drop function if exists public.app_state_ma_pruefen(jsonb, jsonb, jsonb, text, text, jsonb);
--   drop function if exists public.app_state_ma_eintrag_eigen(jsonb, jsonb, text, text, jsonb);
--   drop function if exists public.app_state_ma_schluessel_eigen(text, text, text, text, jsonb);
--   drop function if exists public.app_state_ma_zelle_eigen(text, int, int, int, text, text);
--   drop function if exists public.app_state_ma_tankbeleg_eigen(text, text);
--   drop function if exists public.app_state_ma_leer(jsonb);
--   drop function if exists public.app_state_ma_namensschluessel(text);
--   drop function if exists public.app_state_ma_akte();
--   drop function if exists public.app_state_ma_sitzung();
--   drop table if exists public.app_state_ma_dateiautor, public.app_state_ma_schreibregel, public.app_state_ma_schalter;
-- =============================================================================

create table if not exists public.app_state_ma_schalter (
  einzig            boolean primary key default true check (einzig),
  scharf            boolean not null default true,
  unbekannt_sperren boolean not null default true
);
insert into public.app_state_ma_schalter (einzig, scharf, unbekannt_sperren)
values (true, true, true) on conflict (einzig) do nothing;

create table if not exists public.app_state_ma_schreibregel (
  muster text primary key,          -- clé de base exacte, ou préfixe terminé par '*'
  regel  jsonb not null,
  scharf boolean not null default true,
  notiz  text
);

create table if not exists public.app_state_ma_dateiautor (
  key         text primary key,
  profil      uuid not null,
  angelegt_am timestamptz not null default now()
);

alter table public.app_state_ma_schalter     enable row level security;
alter table public.app_state_ma_schreibregel enable row level security;
alter table public.app_state_ma_dateiautor   enable row level security;
revoke all on public.app_state_ma_schalter, public.app_state_ma_schreibregel,
              public.app_state_ma_dateiautor from public, anon, authenticated;

-- -----------------------------------------------------------------------------
-- La session à juger : un client JWT dont aucun rôle ne porte de permission.
-- -----------------------------------------------------------------------------
create or replace function public.app_state_ma_sitzung()
returns boolean
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
begin
  if v_claims = '' then return false; end if;
  if coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return false; end if;
  return not exists (select 1 from public.role_permissions rp
                      where rp.rolle::text = any (public.aktuelle_rollen()));
end $function$;

-- namensSchluessel (src/lib/format.js:103) : espaces repliés, trim, minuscules.
create or replace function public.app_state_ma_namensschluessel(p text)
returns text
language sql
immutable
as $function$
  select nullif(lower(btrim(regexp_replace(coalesce(p, ''), '\s+', ' ', 'g'))), '')
$function$;

-- Absent, null, [], {} : la même chose (les dépôts normalisent leurs listes).
create or replace function public.app_state_ma_leer(p jsonb)
returns boolean
language sql
immutable
as $function$
  select p is null or p = 'null'::jsonb or p = '[]'::jsonb or p = '{}'::jsonb
$function$;

create or replace function public.app_state_ma_akte(out ma_id text, out ma_name text)
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_mid  text;
  v_mail text;
  v_sd   jsonb;
  v_e    jsonb;
begin
  select nullif(btrim(coalesce(p.mitarbeiter_id, '')), ''), lower(btrim(coalesce(p.email, '')))
    into v_mid, v_mail
    from public.profiles p where p.id = auth.uid();
  begin
    select s.value::jsonb into v_sd from public.app_state s where s.key = 'app:stammdaten';
  exception when others then v_sd := null;
  end;
  if jsonb_typeof(v_sd -> 'mitarbeiter') = 'array' then
    if v_mid is not null then
      select e into v_e from jsonb_array_elements(v_sd -> 'mitarbeiter') e
       where jsonb_typeof(e) = 'object' and btrim(coalesce(e ->> 'id', '')) = v_mid limit 1;
    end if;
    if v_e is null and coalesce(v_mail, '') <> '' then
      select e into v_e from jsonb_array_elements(v_sd -> 'mitarbeiter') e
       where jsonb_typeof(e) = 'object' and lower(btrim(coalesce(e ->> 'email', ''))) = v_mail limit 1;
    end if;
  end if;
  ma_id   := coalesce(nullif(btrim(coalesce(v_e ->> 'id', '')), ''), v_mid);
  ma_name := public.app_state_ma_namensschluessel(v_e ->> 'name');
  if ma_name is null and v_mid is not null then
    -- la fiche table (lecture déjà basculée) : même identité, même nom
    select public.app_state_ma_namensschluessel(m.name) into ma_name
      from public.mitarbeiter m
     where m.id = public.ma_von_source(v_mid) and m.deleted_at is null;
  end if;
end $function$;

-- -----------------------------------------------------------------------------
-- Une cellule du plan (plan:week:<tag>, forme packWeek de src/lib/woche.js:437 :
-- blocks[bi].p[pi][d] = [funktion, gemeldet, abgerechnet, auto, maId, abMaId…])
-- est-elle au MA ? La personne EFFECTIVE (effektiveZelle, woche.js:773) :
-- abgerechnet prime sur gemeldet. pi null : n'importe quelle personne du bloc
-- ce jour-là (l'équipe du Block-Tag).
-- -----------------------------------------------------------------------------
create or replace function public.app_state_ma_zelle_eigen(p_tag text, p_bi int, p_d int, p_pi int, p_id text, p_name text)
returns boolean
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_w jsonb;
begin
  if p_tag is null or p_bi is null or p_d is null then return false; end if;
  begin
    select s.value::jsonb into v_w from public.app_state s where s.key = 'plan:week:' || p_tag;
  exception when others then return false;
  end;
  return exists (
    select 1
      from jsonb_array_elements(case when jsonb_typeof(v_w -> 'blocks' -> p_bi -> 'p') = 'array'
                                     then v_w -> 'blocks' -> p_bi -> 'p' else '[]'::jsonb end)
           with ordinality as t(pers, nr)
     where (p_pi is null or t.nr - 1 = p_pi)
       and jsonb_typeof(t.pers -> p_d) = 'array'
       and (case when btrim(coalesce(t.pers -> p_d ->> 2, '')) <> ''
                 then (p_id is not null and btrim(coalesce(t.pers -> p_d ->> 5, '')) = p_id)
                      or public.app_state_ma_namensschluessel(t.pers -> p_d ->> 2) = p_name
                 else (p_id is not null and btrim(coalesce(t.pers -> p_d ->> 4, '')) = p_id)
                      or public.app_state_ma_namensschluessel(t.pers -> p_d ->> 1) = p_name
            end));
end $function$;

-- Le Tankbeleg est-il au MA ? belege[id].transaktionId → transaktionen[id].anfrageId
-- → anfragen[id].maId, dans state:fuelreq (p_fuel : la valeur à juger si l'on
-- juge state:fuelreq lui-même, sinon la ligne en base).
create or replace function public.app_state_ma_tankbeleg_eigen(p_beleg text, p_id text, p_fuel jsonb default null)
returns boolean
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_f  jsonb := p_fuel;
  v_tx text;
begin
  if p_id is null or p_beleg is null then return false; end if;
  if v_f is null then
    begin
      select s.value::jsonb into v_f from public.app_state s where s.key = 'state:fuelreq';
    exception when others then return false;
    end;
  end if;
  select b ->> 'transaktionId' into v_tx
    from jsonb_array_elements(case when jsonb_typeof(v_f -> 'belege') = 'array' then v_f -> 'belege' else '[]'::jsonb end) b
   where b ->> 'id' = p_beleg limit 1;
  return public.app_state_ma_eintrag_eigen('"fuelreq_tx:transaktionId"'::jsonb,
           jsonb_build_object('transaktionId', v_tx), p_id, null, jsonb_build_object('neu', v_f));
end $function$;

-- -----------------------------------------------------------------------------
-- UNE ENTRÉE est-elle au MA ? p_pruef : une chaîne ou un tableau de chaînes
-- (toutes doivent tenir) :
--   'id:<champ>'        le champ vaut l'id de fiche du MA
--   'name:<champ>'      le champ, normalisé, vaut son nom
--   'idname:<champ>'    l'un ou l'autre
--   'wert:<champ>=<v>'  le champ vaut littéralement v
--   'fuelreq_tx:<champ>' le champ est une transaktionId d'une demande du MA
--                       (contexte : la valeur state:fuelreq jugée, ou la base)
--   'immer' / 'nie'
-- -----------------------------------------------------------------------------
create or replace function public.app_state_ma_eintrag_eigen(p_pruef jsonb, p_e jsonb, p_id text, p_name text, p_ctx jsonb)
returns boolean
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_p    text;
  v_art  text;
  v_feld text;
  v_wert text;
  v_f    jsonb;
  v_anf  text;
begin
  if jsonb_typeof(p_pruef) = 'array' then
    if jsonb_array_length(p_pruef) = 0 then return false; end if;
    for v_p in select jsonb_array_elements_text(p_pruef) loop
      if not public.app_state_ma_eintrag_eigen(to_jsonb(v_p), p_e, p_id, p_name, p_ctx) then return false; end if;
    end loop;
    return true;
  end if;
  v_p := p_pruef #>> '{}';
  if v_p = 'immer' then return true; end if;
  if v_p is null or v_p = 'nie' or jsonb_typeof(p_e) is distinct from 'object' then return false; end if;
  v_art  := split_part(v_p, ':', 1);
  v_feld := substr(v_p, length(v_art) + 2);
  if v_art = 'id' then
    return p_id is not null and btrim(coalesce(p_e ->> v_feld, '')) = p_id;
  elsif v_art = 'name' then
    return p_name is not null and public.app_state_ma_namensschluessel(p_e ->> v_feld) = p_name;
  elsif v_art = 'idname' then
    return (p_id is not null and btrim(coalesce(p_e ->> v_feld, '')) = p_id)
        or (p_name is not null and public.app_state_ma_namensschluessel(p_e ->> v_feld) = p_name);
  elsif v_art = 'wert' then
    v_wert := substr(v_feld, strpos(v_feld, '=') + 1);
    v_feld := split_part(v_feld, '=', 1);
    return coalesce(p_e ->> v_feld, '') = v_wert;
  elsif v_art = 'fuelreq_tx' then
    if p_id is null or coalesce(p_e ->> v_feld, '') = '' then return false; end if;
    v_f := p_ctx -> 'neu';
    if jsonb_typeof(v_f -> 'transaktionen') is distinct from 'array' then
      begin
        select s.value::jsonb into v_f from public.app_state s where s.key = 'state:fuelreq';
      exception when others then return false;
      end;
    end if;
    select t ->> 'anfrageId' into v_anf
      from jsonb_array_elements(case when jsonb_typeof(v_f -> 'transaktionen') = 'array' then v_f -> 'transaktionen' else '[]'::jsonb end) t
     where t ->> 'id' = p_e ->> v_feld limit 1;
    if v_anf is null then return false; end if;
    return exists (select 1
      from jsonb_array_elements(case when jsonb_typeof(v_f -> 'anfragen') = 'array' then v_f -> 'anfragen' else '[]'::jsonb end) a
     where a ->> 'id' = v_anf and btrim(coalesce(a ->> 'maId', '')) = p_id);
  end if;
  return false;
end $function$;

-- -----------------------------------------------------------------------------
-- UNE CLÉ de carte (ou la clé app_state elle-même) est-elle au MA ?
--   'gleich:<modèle>'  la clé vaut le modèle ({id} et {name} remplacés)
--   'praefix:<modèle>' la clé commence par le modèle
--   'endet:<modèle>'   la clé finit par le modèle
--   'schicht'          « <tag>_<bi>_<d>_<pi> » : sa propre cellule du plan
--   'schicht_team'     « <tag>_<bi>_<d>_<pi> » : une cellule de son Block-Tag
--   'blocktag'         « <tag>|<bi>|<d> »       : son Block-Tag
--   'tankbeleg'        un Beleg d'une de ses demandes (state:fuelreq)
-- -----------------------------------------------------------------------------
create or replace function public.app_state_ma_schluessel_eigen(p_pruef text, p_k text, p_id text, p_name text, p_ctx jsonb)
returns boolean
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_art    text := split_part(p_pruef, ':', 1);
  v_modell text := substr(p_pruef, length(split_part(p_pruef, ':', 1)) + 2);
  v_teile  text[];
  v_n      int;
begin
  if p_k is null then return false; end if;
  if v_art in ('gleich', 'praefix', 'endet') then
    if (strpos(v_modell, '{id}') > 0 and p_id is null) or (strpos(v_modell, '{name}') > 0 and p_name is null) then
      return false;
    end if;
    v_modell := replace(replace(v_modell, '{id}', coalesce(p_id, '')), '{name}', coalesce(p_name, ''));
    if v_art = 'gleich'  then return p_k = v_modell; end if;
    if v_art = 'praefix' then return left(p_k, length(v_modell)) = v_modell; end if;
    -- conf/conf2 : « <tag>_<nom> », le nom normalisé comme namensSchluessel
    return lower(right(p_k, length(v_modell))) = v_modell;
  elsif v_art in ('schicht', 'schicht_team') then
    v_teile := string_to_array(p_k, '_');
    v_n := coalesce(array_length(v_teile, 1), 0);
    if v_n < 4 or v_teile[v_n] !~ '^\d+$' or v_teile[v_n - 1] !~ '^\d+$' or v_teile[v_n - 2] !~ '^\d+$' then
      return false;
    end if;
    return public.app_state_ma_zelle_eigen(array_to_string(v_teile[1:v_n - 3], '_'),
             v_teile[v_n - 2]::int, v_teile[v_n - 1]::int,
             case when v_art = 'schicht' then v_teile[v_n]::int end, p_id, p_name);
  elsif v_art = 'blocktag' then
    v_teile := string_to_array(p_k, '|');
    if coalesce(array_length(v_teile, 1), 0) <> 3 or v_teile[2] !~ '^\d+$' or v_teile[3] !~ '^\d+$' then
      return false;
    end if;
    return public.app_state_ma_zelle_eigen(v_teile[1], v_teile[2]::int, v_teile[3]::int, null, p_id, p_name);
  elsif v_art = 'tankbeleg' then
    return public.app_state_ma_tankbeleg_eigen(p_k, p_id, null);
  end if;
  return false;
end $function$;

-- -----------------------------------------------------------------------------
-- LE JUGE : rend NULL si le passage de p_alt à p_neu respecte la règle, sinon
-- le motif (allemand, pour l'écran). Formes :
--   {"form":"frei"}                    tout passe
--   {"form":"gleich"}                  rien ne change (absent = null = [] = {})
--   {"form":"objekt","teile":{k:r},"rest":r}   champ par champ (rest : gleich)
--   {"form":"liste","id":"id","eigen":P,"nur_neu":b,"kein_weg":b,"fremd":r,"weg":P}
--        éléments appariés par leur id (un élément sans id par son contenu) ;
--        une entrée qui change doit être au MA avant ET après (P, voir
--        app_state_ma_eintrag_eigen) ; nur_neu : seulement ajouter ;
--        kein_weg : ne rien retirer ; fremd : ce qu'il peut changer dans une
--        entrée qui n'est pas la sienne ; weg : ce qu'il peut retirer d'autrui ;
--        eigen_regel : ce qu'il peut changer dans la sienne ; kein_neu : rien créer.
--   {"form":"karte","schluessel":S,"eigen":P,"wert":r}
--        clé par clé : clé au MA (S), ou valeur au MA avant/après (P), ou
--        changement admis par la sous-règle r.
--   {"form":"menge","wer":"id"|"name"} liste de scalaires : n'ajouter/retirer que soi.
--   {"form":"anhaengen","eigen":P,"kappen":n}  journal : on ajoute à la fin ;
--        on ne retire que les plus anciennes, et seulement au-delà de n.
-- -----------------------------------------------------------------------------
create or replace function public.app_state_ma_pruefen(p_regel jsonb, p_alt jsonb, p_neu jsonb, p_id text, p_name text, p_ctx jsonb)
returns text
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_form text := coalesce(p_regel ->> 'form', 'gleich');
  v_alt  jsonb := case when p_alt = 'null'::jsonb then null else p_alt end;
  v_neu  jsonb := case when p_neu = 'null'::jsonb then null else p_neu end;
  v_k    text;
  v_a    jsonb;
  v_b    jsonb;
  v_r    text;
  v_idf  text;
  v_ok   boolean;
  v_wer  text;
  v_n    int;
  v_wegn int;
begin
  if v_alt is not distinct from v_neu then return null; end if;
  if public.app_state_ma_leer(v_alt) and public.app_state_ma_leer(v_neu) then return null; end if;

  if v_form = 'frei' then
    return null;

  elsif v_form = 'gleich' then
    return 'dieser Teil wird vom Mitarbeiterkonto nicht verändert';

  elsif v_form = 'objekt' then
    if (v_alt is not null and jsonb_typeof(v_alt) <> 'object') or (v_neu is not null and jsonb_typeof(v_neu) <> 'object') then
      return 'unerwartete Form';
    end if;
    for v_k in select k from (select jsonb_object_keys(coalesce(v_alt, '{}'::jsonb)) k
                              union select jsonb_object_keys(coalesce(v_neu, '{}'::jsonb))) x loop
      v_r := public.app_state_ma_pruefen(coalesce(p_regel -> 'teile' -> v_k, p_regel -> 'rest', '{"form":"gleich"}'::jsonb),
               v_alt -> v_k, v_neu -> v_k, p_id, p_name, p_ctx);
      if v_r is not null then return v_k || ': ' || v_r; end if;
    end loop;
    return null;

  elsif v_form = 'liste' then
    if (v_alt is not null and jsonb_typeof(v_alt) <> 'array') or (v_neu is not null and jsonb_typeof(v_neu) <> 'array') then
      return 'unerwartete Form';
    end if;
    v_idf := coalesce(p_regel ->> 'id', 'id');
    for v_k, v_a, v_b in
      with a as (select distinct on (k) k, e from (
                   select case when jsonb_typeof(e) = 'object' and coalesce(e ->> v_idf, '') <> ''
                               then 'i:' || (e ->> v_idf) else 'h:' || md5(e::text) end k, e
                     from jsonb_array_elements(coalesce(v_alt, '[]'::jsonb)) e) x),
           b as (select distinct on (k) k, e from (
                   select case when jsonb_typeof(e) = 'object' and coalesce(e ->> v_idf, '') <> ''
                               then 'i:' || (e ->> v_idf) else 'h:' || md5(e::text) end k, e
                     from jsonb_array_elements(coalesce(v_neu, '[]'::jsonb)) e) x)
      select coalesce(a.k, b.k), a.e, b.e from a full join b on a.k = b.k
       where a.e is distinct from b.e
    loop
      v_ok := (v_a is null or public.app_state_ma_eintrag_eigen(p_regel -> 'eigen', v_a, p_id, p_name, p_ctx))
          and (v_b is null or public.app_state_ma_eintrag_eigen(p_regel -> 'eigen', v_b, p_id, p_name, p_ctx))
          and not (coalesce((p_regel ->> 'nur_neu')::boolean, false) and v_a is not null)
          and not (coalesce((p_regel ->> 'kein_weg')::boolean, false) and v_b is null);
      if v_ok and coalesce((p_regel ->> 'kein_neu')::boolean, false) and v_a is null then
        return 'neuer Eintrag wird vom Mitarbeiterkonto nicht angelegt';
      end if;
      if v_ok and p_regel ? 'eigen_regel' and v_a is not null and v_b is not null then
        v_r := public.app_state_ma_pruefen(p_regel -> 'eigen_regel', v_a, v_b, p_id, p_name, p_ctx);
        if v_r is null then continue; end if;
        return 'eigener Eintrag: ' || v_r;
      end if;
      if v_ok then continue; end if;
      if v_b is null and v_a is not null and p_regel ? 'weg'
         and public.app_state_ma_eintrag_eigen(p_regel -> 'weg', v_a, p_id, p_name, p_ctx) then
        continue;
      end if;
      if v_a is not null and v_b is not null and p_regel ? 'fremd' then
        v_r := public.app_state_ma_pruefen(p_regel -> 'fremd', v_a, v_b, p_id, p_name, p_ctx);
        if v_r is null then continue; end if;
        return 'Eintrag ' || substr(v_k, 3) || ': ' || v_r;
      end if;
      return case when v_a is null then 'neuer Eintrag gehört nicht zum eigenen Konto'
                  when v_b is null then 'fremder Eintrag wird nicht entfernt'
                  else 'fremder Eintrag wird nicht verändert' end;
    end loop;
    return null;

  elsif v_form = 'karte' then
    if (v_alt is not null and jsonb_typeof(v_alt) <> 'object') or (v_neu is not null and jsonb_typeof(v_neu) <> 'object') then
      return 'unerwartete Form';
    end if;
    for v_k in select k from (select jsonb_object_keys(coalesce(v_alt, '{}'::jsonb)) k
                              union select jsonb_object_keys(coalesce(v_neu, '{}'::jsonb))) x loop
      v_a := case when v_alt -> v_k = 'null'::jsonb then null else v_alt -> v_k end;
      v_b := case when v_neu -> v_k = 'null'::jsonb then null else v_neu -> v_k end;
      continue when v_a is not distinct from v_b;
      if p_regel ? 'schluessel'
         and public.app_state_ma_schluessel_eigen(p_regel ->> 'schluessel', v_k, p_id, p_name, p_ctx) then
        continue;
      end if;
      if p_regel ? 'eigen'
         and (v_a is null or public.app_state_ma_eintrag_eigen(p_regel -> 'eigen', v_a, p_id, p_name, p_ctx))
         and (v_b is null or public.app_state_ma_eintrag_eigen(p_regel -> 'eigen', v_b, p_id, p_name, p_ctx)) then
        continue;
      end if;
      if p_regel ? 'wert' then
        v_r := public.app_state_ma_pruefen(p_regel -> 'wert', v_a, v_b, p_id, p_name, p_ctx);
        if v_r is null then continue; end if;
        return 'Eintrag ' || v_k || ': ' || v_r;
      end if;
      return 'fremder Eintrag ' || v_k || ' wird nicht verändert';
    end loop;
    return null;

  elsif v_form = 'menge' then
    if (v_alt is not null and jsonb_typeof(v_alt) <> 'array') or (v_neu is not null and jsonb_typeof(v_neu) <> 'array') then
      return 'unerwartete Form';
    end if;
    v_wer := case when p_regel ->> 'wer' = 'name' then p_name else p_id end;
    if exists (select 1 from (
                 (select e from jsonb_array_elements(coalesce(v_alt, '[]'::jsonb)) e
                  except select e from jsonb_array_elements(coalesce(v_neu, '[]'::jsonb)) e)
                 union
                 (select e from jsonb_array_elements(coalesce(v_neu, '[]'::jsonb)) e
                  except select e from jsonb_array_elements(coalesce(v_alt, '[]'::jsonb)) e)) d
                where v_wer is null
                   or (case when p_regel ->> 'wer' = 'name' then public.app_state_ma_namensschluessel(d.e #>> '{}')
                            else btrim(coalesce(d.e #>> '{}', '')) end) is distinct from v_wer) then
      return 'nur der eigene Name/die eigene Kennung wird gesetzt oder entfernt';
    end if;
    return null;

  elsif v_form = 'anhaengen' then
    if (v_alt is not null and jsonb_typeof(v_alt) <> 'array') or (v_neu is not null and jsonb_typeof(v_neu) <> 'array') then
      return 'unerwartete Form';
    end if;
    -- Ce qui disparaît : les plus anciennes seulement (un préfixe de l'ancienne
    -- liste), et seulement si la nouvelle liste atteint le plafond.
    select count(*) into v_wegn
      from jsonb_array_elements(coalesce(v_alt, '[]'::jsonb)) with ordinality a(e, nr)
     where not exists (select 1 from jsonb_array_elements(coalesce(v_neu, '[]'::jsonb)) b(e) where b.e = a.e);
    if v_wegn > 0 then
      if not (p_regel ? 'kappen')
         or jsonb_array_length(coalesce(v_neu, '[]'::jsonb)) < (p_regel ->> 'kappen')::int
         or exists (select 1 from jsonb_array_elements(coalesce(v_alt, '[]'::jsonb)) with ordinality a(e, nr)
                     where a.nr > v_wegn
                       and not exists (select 1 from jsonb_array_elements(coalesce(v_neu, '[]'::jsonb)) b(e) where b.e = a.e)) then
        return 'bestehende Einträge werden nicht entfernt';
      end if;
    end if;
    if p_regel ? 'eigen' and exists (
         select 1 from jsonb_array_elements(coalesce(v_neu, '[]'::jsonb)) b(e)
          where not exists (select 1 from jsonb_array_elements(coalesce(v_alt, '[]'::jsonb)) a(e) where a.e = b.e)
            and not public.app_state_ma_eintrag_eigen(p_regel -> 'eigen', b.e, p_id, p_name, p_ctx)) then
      return 'neuer Eintrag gehört nicht zum eigenen Konto';
    end if;
    return null;
  end if;
  return 'unbekannte Regel';
end $function$;

-- -----------------------------------------------------------------------------
-- plan:week:<tag> : le MA (MaterialMaBereich.jsx) ne change que la QUANTITÉ
-- d'un matériel (blocks[bi].m[mi][2], forme packWeek), et seulement dans un
-- bloc où il travaille cette semaine. Tout le reste de la semaine est égal.
-- -----------------------------------------------------------------------------
create or replace function public.app_state_ma_plan_woche(p_key text, p_alt jsonb, p_neu jsonb, p_id text, p_name text)
returns text
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_tag text := substr(public.app_state_grundschluessel(p_key), length('plan:week:') + 1);
  v_ohne_a jsonb;
  v_ohne_b jsonb;
  v_bi int;
begin
  if p_alt is null then return 'eine Planwoche legt das Mitarbeiterkonto nicht an'; end if;
  if jsonb_typeof(p_alt -> 'blocks') is distinct from 'array' or jsonb_typeof(p_neu -> 'blocks') is distinct from 'array'
     or jsonb_array_length(p_alt -> 'blocks') <> jsonb_array_length(p_neu -> 'blocks') then
    return 'die Blöcke der Woche ändert das Mitarbeiterkonto nicht';
  end if;
  -- la semaine sans les quantités : doit être identique
  select jsonb_agg(case when jsonb_typeof(b -> 'm') = 'array'
                        then jsonb_set(b, '{m}', (select coalesce(jsonb_agg(case when jsonb_typeof(m) = 'array' and jsonb_array_length(m) > 2
                                                                                 then jsonb_set(m, '{2}', 'null'::jsonb) else m end order by mn), '[]'::jsonb)
                                                    from jsonb_array_elements(b -> 'm') with ordinality mm(m, mn)))
                        else b end order by bn)
    into v_ohne_a from jsonb_array_elements(p_alt -> 'blocks') with ordinality bb(b, bn);
  select jsonb_agg(case when jsonb_typeof(b -> 'm') = 'array'
                        then jsonb_set(b, '{m}', (select coalesce(jsonb_agg(case when jsonb_typeof(m) = 'array' and jsonb_array_length(m) > 2
                                                                                 then jsonb_set(m, '{2}', 'null'::jsonb) else m end order by mn), '[]'::jsonb)
                                                    from jsonb_array_elements(b -> 'm') with ordinality mm(m, mn)))
                        else b end order by bn)
    into v_ohne_b from jsonb_array_elements(p_neu -> 'blocks') with ordinality bb(b, bn);
  if (p_alt - 'blocks') is distinct from (p_neu - 'blocks') or v_ohne_a is distinct from v_ohne_b then
    return 'in der Planwoche ändert das Mitarbeiterkonto nur Materialmengen';
  end if;
  for v_bi in select (bn - 1)::int from jsonb_array_elements(p_neu -> 'blocks') with ordinality bb(b, bn)
               where b -> 'm' is distinct from p_alt -> 'blocks' -> (bn::int - 1) -> 'm' loop
    if not exists (select 1 from generate_series(0, 6) d
                    where public.app_state_ma_zelle_eigen(v_tag, v_bi, d, null, p_id, p_name)) then
      return 'Materialmengen nur im eigenen Einsatzblock';
    end if;
  end loop;
  return null;
end $function$;

-- -----------------------------------------------------------------------------
-- LE DÉCLENCHEUR. Avant trg_20_lohnklaerung (ordre alphabétique des BEFORE).
-- -----------------------------------------------------------------------------
create or replace function public.app_state_ma_eigene_garde()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_schalter record;
  v_gk       text;
  v_regel    record;
  v_alt_text text;
  v_alt      jsonb;
  v_neu      jsonb;
  v_akte     record;
  v_grund    text;
  v_form     text;
begin
  if not public.app_state_ma_sitzung() then return new; end if;
  select s.scharf, s.unbekannt_sperren into v_schalter from public.app_state_ma_schalter s limit 1;
  if not coalesce(v_schalter.scharf, false) then return new; end if;

  if tg_op = 'UPDATE' and new.key is distinct from old.key then
    raise exception 'Keine Berechtigung — das Mitarbeiterkonto benennt keinen Speicher um'
      using errcode = '42501';
  end if;
  -- La version est le verrou du compare-and-swap de tous les postes : seuls
  -- « inchangée » et « +1 » sont une réponse (même règle que trg_20).
  if tg_op = 'UPDATE' and new.version is distinct from old.version
     and new.version is distinct from old.version + 1 then
    raise exception 'Keine Berechtigung — das Mitarbeiterkonto verstellt die Version nicht'
      using errcode = '42501';
  end if;
  if tg_op = 'INSERT' and coalesce(new.version, 0) > 1 then
    raise exception 'Keine Berechtigung — das Mitarbeiterkonto verstellt die Version nicht'
      using errcode = '42501';
  end if;

  v_gk := public.app_state_grundschluessel(new.key);
  select r.muster, r.regel, r.scharf into v_regel
    from public.app_state_ma_schreibregel r
   where r.muster = v_gk
      or (right(r.muster, 1) = '*' and left(v_gk, length(r.muster) - 1) = left(r.muster, length(r.muster) - 1))
   order by (r.muster = v_gk) desc, length(r.muster) desc
   limit 1;
  if v_regel.muster is null then
    if coalesce(v_schalter.unbekannt_sperren, true) then
      raise exception 'Keine Berechtigung — diesen Speicher schreibt das Mitarbeiterkonto nicht (%)', v_gk
        using errcode = '42501';
    end if;
    return new;
  end if;
  if not v_regel.scharf then return new; end if;

  -- UPSERT : en INSERT, `old` est vide alors que la ligne existe peut-être
  -- (piège mesuré au banc de S35) : on relit la ligne.
  v_alt_text := case when tg_op = 'UPDATE' then old.value
                     else (select s.value from public.app_state s where s.key = new.key) end;
  begin
    v_alt := v_alt_text::jsonb;
    v_neu := new.value::jsonb;
  exception when others then
    raise exception 'Keine Berechtigung — der Speicher ist nicht lesbar, es wird nichts geschrieben'
      using errcode = '42501';
  end;
  if v_alt = 'null'::jsonb then v_alt := null; end if;
  if v_neu = 'null'::jsonb then v_neu := null; end if;

  select a.ma_id, a.ma_name into v_akte from public.app_state_ma_akte() a;
  v_form := v_regel.regel ->> 'form';

  if v_form = 'ganz' then
    -- la clé entière est au MA (foto:<id>)
    if not public.app_state_ma_schluessel_eigen(v_regel.regel ->> 'schluessel', v_gk, v_akte.ma_id, v_akte.ma_name, null) then
      v_grund := 'fremder Speicher';
    end if;
  elsif v_form = 'datei' then
    -- file:<id> : déposer un fichier neuf, ou réécrire SON fichier
    if v_alt_text is null then
      insert into public.app_state_ma_dateiautor (key, profil) values (new.key, auth.uid())
      on conflict (key) do nothing;
    elsif not exists (select 1 from public.app_state_ma_dateiautor d
                       where d.key = new.key and d.profil = auth.uid()) then
      v_grund := 'fremde Datei';
    end if;
  elsif v_form = 'plan_woche' then
    v_grund := public.app_state_ma_plan_woche(v_gk, v_alt, v_neu, v_akte.ma_id, v_akte.ma_name);
  else
    v_grund := public.app_state_ma_pruefen(v_regel.regel, v_alt, v_neu, v_akte.ma_id, v_akte.ma_name,
                 jsonb_build_object('key', v_gk, 'neu', v_neu));
  end if;
  if v_grund is not null then
    raise exception 'Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (%: %)', v_gk, v_grund
      using errcode = '42501';
  end if;
  return new;
end $function$;

drop trigger if exists trg_15_app_state_ma_eigene on public.app_state;
create trigger trg_15_app_state_ma_eigene
  before insert or update on public.app_state
  for each row execute function public.app_state_ma_eigene_garde();

-- Aucune de ces fonctions n'est une porte cliente.
revoke all on function public.app_state_ma_sitzung() from public, anon, authenticated;
revoke all on function public.app_state_ma_akte() from public, anon, authenticated;
revoke all on function public.app_state_ma_zelle_eigen(text, int, int, int, text, text) from public, anon, authenticated;
revoke all on function public.app_state_ma_tankbeleg_eigen(text, text, jsonb) from public, anon, authenticated;
revoke all on function public.app_state_ma_eintrag_eigen(jsonb, jsonb, text, text, jsonb) from public, anon, authenticated;
revoke all on function public.app_state_ma_schluessel_eigen(text, text, text, text, jsonb) from public, anon, authenticated;
revoke all on function public.app_state_ma_pruefen(jsonb, jsonb, jsonb, text, text, jsonb) from public, anon, authenticated;
revoke all on function public.app_state_ma_plan_woche(text, jsonb, jsonb, text, text) from public, anon, authenticated;
revoke all on function public.app_state_ma_eigene_garde() from public, anon, authenticated;

-- (règles par clé : plus bas)
