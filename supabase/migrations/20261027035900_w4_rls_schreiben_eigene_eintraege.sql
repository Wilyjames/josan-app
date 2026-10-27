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
--  · trg_15_app_state_ma_eigene (BEFORE INSERT OR UPDATE) : juge. Trois clés
--    que l'écran RENORMALISE en entier à chaque écriture (app:stammdaten,
--    plan:week:*, state:dokumente) ne se jugent pas entrée par entrée : le
--    serveur y PROJETTE l'écriture du MA sur ce qu'il a le droit de changer,
--    à partir de la valeur en base (le reste de son blob ne passe pas).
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
--   drop function if exists public.app_state_ma_datei(text, boolean, text, text);
--   drop function if exists public.app_state_ma_dokumente(jsonb, jsonb, text, text);
--   drop function if exists public.app_state_ma_plan_woche(text, jsonb, jsonb, text, text);
--   drop function if exists public.app_state_ma_stammdaten(jsonb, jsonb, text, text);
--   drop function if exists public.app_state_ma_pruefen(jsonb, jsonb, jsonb, text, text, jsonb);
--   drop function if exists public.app_state_ma_karte_norm(jsonb);
--   drop function if exists public.app_state_ma_schluessel_eigen(text, text, text, text, jsonb);
--   drop function if exists public.app_state_ma_eintrag_eigen(jsonb, jsonb, text, text, jsonb);
--   drop function if exists public.app_state_ma_tankbeleg_eigen(text, text, jsonb);
--   drop function if exists public.app_state_ma_zelle_eigen(text, int, int, int, text, text);
--   drop function if exists public.app_state_ma_akte();
--   drop function if exists public.app_state_ma_leer(jsonb);
--   drop function if exists public.app_state_ma_namensschluessel(text);
--   drop function if exists public.app_state_ma_sitzung();
--   delete from public.tabellen_klassen where tabelle like 'app_state_ma_%';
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

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key) values
  ('app_state_ma_schalter', 'referenz',
   'W4 RLS-Schreiben (27.10.2026) : le levier de la garde du Mitarbeiter. Reglage, survit a la sortie d usine.', null),
  ('app_state_ma_schreibregel', 'referenz',
   'W4 RLS-Schreiben (27.10.2026) : une regle par cle que le Mitarbeiter ecrit. Reglage, survit a la sortie d usine.', null),
  ('app_state_ma_dateiautor', 'betrieb',
   'W4 RLS-Schreiben (27.10.2026) : qui a depose un file:<id>. Suit les fichiers : la sortie d usine les vide ensemble.', null)
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung, quelle_key = excluded.quelle_key;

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
-- UNE ENTRÉE est-elle au MA ? p_pruef : une chaîne, ou un tableau de chaînes
-- (toutes doivent tenir) ; dans une chaîne, « || » sépare des alternatives.
--   'id:<champ>'               le champ vaut l'id de fiche du MA
--   'name:<champ>'             le champ, normalisé, vaut son nom
--   'wert:<champ>=<v>'         le champ vaut littéralement v
--   'gleich:<champ>=<modèle>'  le champ vaut le modèle ({id}, {name})
--   'praefixe:<champ>=a|b'     le champ commence par a, ou par b…
--   'in:<champ>=a,b'           le champ vaut a, ou b…
--   'ohne:<champ>'             le champ est absent ou vide
--   'fuelreq_tx:<champ>'       une transaktionId d'une demande du MA
--   'ort_team'                 ort {weekTag, bi, d} : son Block-Tag au plan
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
  v_p     text;
  v_art   text;
  v_feld  text;
  v_wert  text;
  v_f     jsonb;
  v_anf   text;
begin
  if p_pruef is null then return false; end if;
  if jsonb_typeof(p_pruef) = 'array' then
    if jsonb_array_length(p_pruef) = 0 then return false; end if;
    for v_p in select jsonb_array_elements_text(p_pruef) loop
      if not public.app_state_ma_eintrag_eigen(to_jsonb(v_p), p_e, p_id, p_name, p_ctx) then return false; end if;
    end loop;
    return true;
  end if;
  v_p := p_pruef #>> '{}';
  if strpos(v_p, '||') > 0 then
    return exists (select 1 from unnest(string_to_array(v_p, '||')) alt(p)
                    where public.app_state_ma_eintrag_eigen(to_jsonb(btrim(alt.p)), p_e, p_id, p_name, p_ctx));
  end if;
  if v_p = 'immer' then return true; end if;
  if v_p = 'nie' or jsonb_typeof(p_e) is distinct from 'object' then return false; end if;
  v_art  := split_part(v_p, ':', 1);
  v_feld := substr(v_p, length(v_art) + 2);
  if v_art in ('gleich', 'praefixe', 'in', 'wert') then
    v_wert := substr(v_feld, strpos(v_feld, '=') + 1);
    v_feld := split_part(v_feld, '=', 1);
  end if;
  if v_art = 'id' then
    return p_id is not null and btrim(coalesce(p_e ->> v_feld, '')) = p_id;
  elsif v_art = 'name' then
    return p_name is not null and public.app_state_ma_namensschluessel(p_e ->> v_feld) = p_name;
  elsif v_art = 'wert' then
    return coalesce(p_e ->> v_feld, '') = v_wert;
  elsif v_art = 'gleich' then
    if (strpos(v_wert, '{id}') > 0 and p_id is null) or (strpos(v_wert, '{name}') > 0 and p_name is null) then
      return false;
    end if;
    return coalesce(p_e ->> v_feld, '') = replace(replace(v_wert, '{id}', coalesce(p_id, '')), '{name}', coalesce(p_name, ''));
  elsif v_art = 'praefixe' then
    return exists (select 1 from unnest(string_to_array(v_wert, '|')) x(pr)
                    where x.pr <> '' and left(coalesce(p_e ->> v_feld, ''), length(x.pr)) = x.pr);
  elsif v_art = 'in' then
    return coalesce(p_e ->> v_feld, '') = any (string_to_array(v_wert, ','));
  elsif v_art = 'ohne' then
    return coalesce(p_e ->> v_feld, '') = '';
  elsif v_art = 'ort_team' then
    return (p_e -> 'ort' ->> 'bi') ~ '^\d+$' and (p_e -> 'ort' ->> 'd') ~ '^\d+$'
       and public.app_state_ma_zelle_eigen(p_e -> 'ort' ->> 'weekTag', (p_e -> 'ort' ->> 'bi')::int,
                                           (p_e -> 'ort' ->> 'd')::int, null, p_id, p_name);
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
--   'gleich:<modèle>' / 'praefix:<modèle>' / 'endet:<modèle>'  ({id}, {name})
--   'schicht'       « <tag>_<bi>_<d>_<pi> » : sa propre cellule du plan
--   'schicht_team'  « <tag>_<bi>_<d>_<pi> » : une cellule de son Block-Tag
--   'blocktag'      « <tag>|<bi>|<d> »       : son Block-Tag
--   'tankbeleg'     un Beleg d'une de ses demandes (state:fuelreq)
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
  if p_k is null or p_pruef is null then return false; end if;
  if v_art in ('gleich', 'praefix', 'endet') then
    if (strpos(v_modell, '{id}') > 0 and p_id is null) or (strpos(v_modell, '{name}') > 0 and p_name is null) then
      return false;
    end if;
    v_modell := replace(replace(v_modell, '{id}', coalesce(p_id, '')), '{name}', coalesce(p_name, ''));
    if v_art = 'gleich'  then return p_k = v_modell; end if;
    if v_art = 'praefix' then return left(p_k, length(v_modell)) = v_modell; end if;
    -- conf/conf2 : « <tag>_<nom> », le nom comparé comme namensSchluessel
    return length(p_k) > length(v_modell)
       and public.app_state_ma_namensschluessel(substr(p_k, strpos(p_k, '_') + 1)) = substr(v_modell, 2)
       and left(v_modell, 1) = '_';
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

-- Une carte « <préfixe>_<nom> » ramenée à ses clés normalisées, comme
-- schluesselKarteNormalisieren (src/lib/format.js) : à collision, le JSON le
-- plus grand (texte) gagne. Le rattrapage que TOUTE session fait au démarrage
-- (App.jsx confGeladen/waGeladen/conf2Geladen/dfGeladen) ne change rien de plus.
create or replace function public.app_state_ma_karte_norm(p jsonb)
returns jsonb
language sql
immutable
as $function$
  select case when jsonb_typeof(p) <> 'object' then p else coalesce((
    select jsonb_object_agg(nk, v) from (
      select distinct on (nk) nk, v from (
        select case when strpos(k, '_') = 0 then k
                    else left(k, strpos(k, '_')) || coalesce(public.app_state_ma_namensschluessel(substr(k, strpos(k, '_') + 1)), '')
               end nk, v
          from jsonb_each(p) e(k, v)) x
       order by nk, v::text desc) y), '{}'::jsonb) end
$function$;

-- -----------------------------------------------------------------------------
-- LE JUGE : rend NULL si le passage de p_alt à p_neu respecte la règle, sinon
-- le motif (allemand, pour l'écran). Absent = null = [] = {} partout (les
-- dépôts normalisent leurs collections). Formes :
--   frei | gleich | weg (seulement retirer) | selbst (poser son id, ou retirer
--     la sienne) | wert_in {"werte":[…]} (la nouvelle valeur est l'une d'elles)
--   objekt  {"teile":{champ:r},"rest":r}            champ par champ (rest : gleich)
--   liste   {"id","eigen","neu","nur_neu","kein_neu","kein_weg","eigen_regel",
--            "fremd","fremd_wenn","weg","kappen"}
--        éléments appariés par leur id (sans id : par leur contenu). Une
--        entrée qui change est au MA avant ET après (eigen) ; une entrée
--        AJOUTÉE se juge par `neu` s'il est donné ; eigen_regel borne ce qu'il
--        change dans la sienne ; fremd (si fremd_wenn tient) ce qu'il change
--        dans celle d'autrui ; weg : ce qu'il retire d'autrui ; kappen : la
--        liste plafonnée (au plafond, les retraits passent).
--   karte   {"schluessel","eigen","beide","wert","wert_wenn","norm"}
--        clé par clé : clé au MA (schluessel) OU valeur au MA avant et après
--        (eigen) — les DEUX si beide — OU changement admis par la sous-règle
--        wert (si wert_wenn tient). norm : clés « préfixe_nom » normalisées
--        d'abord.
--   menge   {"wer":"id"|"name"}     liste de scalaires : n'ajouter/retirer que soi
--   anhaengen {"eigen","prefix_weg"} journal : ajouter ; ne retirer que les plus
--        anciennes (préfixe de l'ancienne liste) si prefix_weg.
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
  v_wegn int;
begin
  if v_alt is not distinct from v_neu then return null; end if;
  if public.app_state_ma_leer(v_alt) and public.app_state_ma_leer(v_neu) then return null; end if;

  if v_form = 'frei' then
    return null;
  elsif v_form = 'gleich' then
    return 'dieser Teil wird vom Mitarbeiterkonto nicht verändert';
  elsif v_form = 'weg' then
    if public.app_state_ma_leer(v_neu) then return null; end if;
    return 'dieser Teil wird vom Mitarbeiterkonto nur entfernt';
  elsif v_form = 'selbst' then
    if p_id is not null and ((v_neu #>> '{}') = p_id or (v_neu is null and (v_alt #>> '{}') = p_id)) then
      return null;
    end if;
    return 'nur die eigene Kennung wird gesetzt oder entfernt';
  elsif v_form = 'wert_in' then
    if exists (select 1 from jsonb_array_elements(coalesce(p_regel -> 'werte', '[]'::jsonb)) w(x)
                where w.x = coalesce(v_neu, 'null'::jsonb)) then
      return null;
    end if;
    return 'dieser Wert wird vom Mitarbeiterkonto nicht gesetzt';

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
      -- une entrée AJOUTÉE
      if v_a is null then
        if coalesce((p_regel ->> 'kein_neu')::boolean, false) then
          return 'neuer Eintrag wird vom Mitarbeiterkonto nicht angelegt';
        end if;
        if public.app_state_ma_eintrag_eigen(case when p_regel ? 'neu' then p_regel -> 'neu' else p_regel -> 'eigen' end,
                                             v_b, p_id, p_name, p_ctx) then
          continue;
        end if;
        return 'neuer Eintrag gehört nicht zum eigenen Konto';
      end if;
      -- une entrée RETIRÉE
      if v_b is null then
        if not coalesce((p_regel ->> 'kein_weg')::boolean, false)
           and public.app_state_ma_eintrag_eigen(p_regel -> 'eigen', v_a, p_id, p_name, p_ctx) then
          continue;
        end if;
        if public.app_state_ma_eintrag_eigen(p_regel -> 'weg', v_a, p_id, p_name, p_ctx) then continue; end if;
        if p_regel ? 'kappen' and jsonb_array_length(coalesce(v_neu, '[]'::jsonb)) >= (p_regel ->> 'kappen')::int then
          continue;
        end if;
        return 'fremder Eintrag wird nicht entfernt';
      end if;
      -- une entrée MODIFIÉE
      v_ok := not coalesce((p_regel ->> 'nur_neu')::boolean, false)
          and public.app_state_ma_eintrag_eigen(p_regel -> 'eigen', v_a, p_id, p_name, p_ctx)
          and public.app_state_ma_eintrag_eigen(p_regel -> 'eigen', v_b, p_id, p_name, p_ctx);
      if v_ok then
        if not (p_regel ? 'eigen_regel') then continue; end if;
        v_r := public.app_state_ma_pruefen(p_regel -> 'eigen_regel', v_a, v_b, p_id, p_name, p_ctx);
        if v_r is null then continue; end if;
        return 'eigener Eintrag ' || substr(v_k, 3) || ': ' || v_r;
      end if;
      if p_regel ? 'fremd'
         and (not (p_regel ? 'fremd_wenn')
              or (public.app_state_ma_eintrag_eigen(p_regel -> 'fremd_wenn', v_a, p_id, p_name, p_ctx)
                  and public.app_state_ma_eintrag_eigen(p_regel -> 'fremd_wenn', v_b, p_id, p_name, p_ctx))) then
        v_r := public.app_state_ma_pruefen(p_regel -> 'fremd', v_a, v_b, p_id, p_name, p_ctx);
        if v_r is null then continue; end if;
        return 'Eintrag ' || substr(v_k, 3) || ': ' || v_r;
      end if;
      return 'fremder Eintrag wird nicht verändert';
    end loop;
    return null;

  elsif v_form = 'karte' then
    if (v_alt is not null and jsonb_typeof(v_alt) <> 'object') or (v_neu is not null and jsonb_typeof(v_neu) <> 'object') then
      return 'unerwartete Form';
    end if;
    if coalesce((p_regel ->> 'norm')::boolean, false) then
      v_alt := public.app_state_ma_karte_norm(v_alt);
      v_neu := public.app_state_ma_karte_norm(v_neu);
    end if;
    for v_k in select k from (select jsonb_object_keys(coalesce(v_alt, '{}'::jsonb)) k
                              union select jsonb_object_keys(coalesce(v_neu, '{}'::jsonb))) x loop
      v_a := case when v_alt -> v_k = 'null'::jsonb then null else v_alt -> v_k end;
      v_b := case when v_neu -> v_k = 'null'::jsonb then null else v_neu -> v_k end;
      continue when v_a is not distinct from v_b;
      if coalesce((p_regel ->> 'beide')::boolean, false) then
        if public.app_state_ma_schluessel_eigen(p_regel ->> 'schluessel', v_k, p_id, p_name, p_ctx)
           and (v_b is null or public.app_state_ma_eintrag_eigen(p_regel -> 'eigen', v_b, p_id, p_name, p_ctx)) then
          continue;
        end if;
      else
        if p_regel ? 'schluessel'
           and public.app_state_ma_schluessel_eigen(p_regel ->> 'schluessel', v_k, p_id, p_name, p_ctx) then
          continue;
        end if;
        if p_regel ? 'eigen'
           and (v_a is null or public.app_state_ma_eintrag_eigen(p_regel -> 'eigen', v_a, p_id, p_name, p_ctx))
           and (v_b is null or public.app_state_ma_eintrag_eigen(p_regel -> 'eigen', v_b, p_id, p_name, p_ctx)) then
          continue;
        end if;
      end if;
      if p_regel ? 'wert'
         and (not (p_regel ? 'wert_wenn')
              or ((v_a is null or public.app_state_ma_eintrag_eigen(p_regel -> 'wert_wenn', v_a, p_id, p_name, p_ctx))
                  and (v_b is null or public.app_state_ma_eintrag_eigen(p_regel -> 'wert_wenn', v_b, p_id, p_name, p_ctx)))) then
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
    -- ce qui disparaît : seulement les plus anciennes (un préfixe)
    select count(*) into v_wegn
      from jsonb_array_elements(coalesce(v_alt, '[]'::jsonb)) a(e)
     where not exists (select 1 from jsonb_array_elements(coalesce(v_neu, '[]'::jsonb)) b(e) where b.e = a.e);
    if v_wegn > 0 then
      if not coalesce((p_regel ->> 'prefix_weg')::boolean, false)
         or exists (select 1 from jsonb_array_elements(coalesce(v_alt, '[]'::jsonb)) with ordinality a(e, nr)
                     where a.nr > v_wegn
                       and not exists (select 1 from jsonb_array_elements(coalesce(v_neu, '[]'::jsonb)) b(e) where b.e = a.e)) then
        return 'bestehende Einträge werden nicht entfernt';
      end if;
    end if;
    -- une entrée qui revient sous la même id avec un autre contenu : réécrite
    if exists (select 1 from jsonb_array_elements(coalesce(v_neu, '[]'::jsonb)) b(e)
                where jsonb_typeof(b.e) = 'object' and coalesce(b.e ->> 'id', '') <> ''
                  and not exists (select 1 from jsonb_array_elements(coalesce(v_alt, '[]'::jsonb)) a(e) where a.e = b.e)
                  and exists (select 1 from jsonb_array_elements(coalesce(v_alt, '[]'::jsonb)) a(e)
                               where jsonb_typeof(a.e) = 'object' and a.e ->> 'id' = b.e ->> 'id')) then
      return 'bestehende Einträge werden nicht umgeschrieben';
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
-- LES TROIS CLÉS QUE L'ÉCRAN NORMALISE EN ENTIER. Le MA y écrit un blob que
-- son client a RENORMALISÉ (tri, défauts, repack) : comparer entrée par entrée
-- refuserait son geste légitime. Le serveur PROJETTE donc l'écriture sur ce
-- que le MA a le droit de changer, à partir de la valeur EN BASE, et refuse
-- ce qui touche réellement autrui. Rend {grund} ou {wert} (la valeur à poser).
-- -----------------------------------------------------------------------------

-- app:stammdaten : sa propre fiche, six champs (MaProfil updMe, FirstLogin —
-- App.jsx:21576/21874). Le reste du blob reste celui de la base.
create or replace function public.app_state_ma_stammdaten(p_alt jsonb, p_neu jsonb, p_id text, p_name text)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_felder constant text[] := array['start', 'tel', 'geburtstag', 'notfallName', 'notfallTel', 'setupOk'];
  v_zeile_regel constant jsonb := '{"form":"objekt","teile":{"funktionen":{"form":"frei"}},"rest":{"form":"gleich"}}';
  v_a jsonb;
  v_b jsonb;
  v_r text;
  v_k text;
  v_eigen jsonb;
begin
  if p_id is null or jsonb_typeof(p_alt -> 'mitarbeiter') is distinct from 'array'
     or jsonb_typeof(p_neu -> 'mitarbeiter') is distinct from 'array' then
    return jsonb_build_object('grund', 'die Stammdaten sind nicht in der erwarteten Form');
  end if;
  for v_k, v_a, v_b in
    with a as (select e ->> 'id' k, e from jsonb_array_elements(p_alt -> 'mitarbeiter') e),
         b as (select e ->> 'id' k, e from jsonb_array_elements(p_neu -> 'mitarbeiter') e)
    select coalesce(a.k, b.k), a.e, b.e from a full join b on a.k = b.k
  loop
    if v_a is null or v_b is null then
      return jsonb_build_object('grund', 'Mitarbeiter werden vom Mitarbeiterkonto nicht angelegt oder entfernt');
    end if;
    if v_k = p_id then
      v_r := public.app_state_ma_pruefen(v_zeile_regel, v_a - v_felder, v_b - v_felder, p_id, p_name, null);
      v_eigen := v_b;
    else
      v_r := public.app_state_ma_pruefen(v_zeile_regel, v_a, v_b, p_id, p_name, null);
    end if;
    if v_r is not null then
      return jsonb_build_object('grund', case when v_k = p_id then 'eigene Fiche: ' else 'fremde Fiche: ' end || v_r);
    end if;
  end loop;
  if v_eigen is null then return jsonb_build_object('grund', 'die eigene Fiche fehlt'); end if;
  return jsonb_build_object('wert', jsonb_set(p_alt, '{mitarbeiter}', (
    select jsonb_agg(case when e ->> 'id' = p_id
                          then (e - v_felder) || (select coalesce(jsonb_object_agg(f, v_eigen -> f), '{}'::jsonb)
                                                    from unnest(v_felder) f where v_eigen ? f)
                          else e end order by nr)
      from jsonb_array_elements(p_alt -> 'mitarbeiter') with ordinality m(e, nr))));
end $function$;

-- plan:week:<tag> : la QUANTITÉ d'un matériel (blocks[bi].m[mi][2], forme
-- packWeek de src/lib/woche.js:437), dans un bloc où il travaille cette
-- semaine (MaterialMaBereich.jsx:473). Le repack du client (sid dérivés,
-- tampons `stand`, cellules complétées) n'entre pas : la semaine reste celle
-- de la base, quantités du MA mises à part.
create or replace function public.app_state_ma_plan_woche(p_key text, p_alt jsonb, p_neu jsonb, p_id text, p_name text)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_tag  text := substr(p_key, length('plan:week:') + 1);
  v_wert jsonb := p_alt;
  v_bi   int;
  v_mi   int;
  v_bm   jsonb;
  v_am   jsonb;
  v_geaendert boolean := false;
begin
  if p_alt is null or jsonb_typeof(p_alt -> 'blocks') is distinct from 'array' then
    return jsonb_build_object('grund', 'eine Planwoche legt das Mitarbeiterkonto nicht an');
  end if;
  if jsonb_typeof(p_neu -> 'blocks') is distinct from 'array'
     or jsonb_array_length(p_neu -> 'blocks') <> jsonb_array_length(p_alt -> 'blocks') then
    return jsonb_build_object('grund', 'die Blöcke der Woche ändert das Mitarbeiterkonto nicht');
  end if;
  for v_bi in 0 .. jsonb_array_length(p_alt -> 'blocks') - 1 loop
    v_am := p_alt -> 'blocks' -> v_bi -> 'm';
    v_bm := p_neu -> 'blocks' -> v_bi -> 'm';
    continue when jsonb_typeof(v_am) is distinct from 'array' or jsonb_typeof(v_bm) is distinct from 'array'
               or jsonb_array_length(v_am) <> jsonb_array_length(v_bm);
    for v_mi in 0 .. jsonb_array_length(v_am) - 1 loop
      continue when (v_am -> v_mi -> 2) is not distinct from (v_bm -> v_mi -> 2)
                 or jsonb_typeof(v_am -> v_mi) <> 'array' or jsonb_typeof(v_bm -> v_mi) <> 'array'
                 or (v_am -> v_mi -> 0) is distinct from (v_bm -> v_mi -> 0)
                 or (v_am -> v_mi -> 1) is distinct from (v_bm -> v_mi -> 1);
      if not exists (select 1 from generate_series(0, 6) d
                      where public.app_state_ma_zelle_eigen(v_tag, v_bi, d, null, p_id, p_name)) then
        return jsonb_build_object('grund', 'Materialmengen nur im eigenen Einsatzblock');
      end if;
      v_wert := jsonb_set(v_wert, array['blocks', v_bi::text, 'm', v_mi::text, '2'], coalesce(v_bm -> v_mi -> 2, 'null'::jsonb));
      v_geaendert := true;
    end loop;
  end loop;
  return jsonb_build_object('wert', v_wert);
end $function$;

-- state:dokumente : le MA ouvre, signe, demande une correction, rend un
-- document (src/lib/dokument/ablage.js). Le client renormalise TOUS les
-- documents (normDokument) : on garde ceux de la base et on n'y reporte que
-- ce que le MA y ajoute À SON NOM — umlauf/unterschriften à son id,
-- entscheidungen et verlauf à son nom — et, dans un document où il vient
-- d'agir, la fin de circuit que son geste produit (geaendertAm, zustand
-- « unterschrieben », ausgabe, rueckmeldung signées de son nom).
create or replace function public.app_state_ma_dokumente(p_alt jsonb, p_neu jsonb, p_id text, p_name text)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_aus  jsonb := '[]'::jsonb;
  v_doc  jsonb;
  v_neu  jsonb;
  v_feld text;
  v_dazu jsonb;
  v_gehandelt boolean;
begin
  if jsonb_typeof(p_alt) is distinct from 'array' or jsonb_typeof(p_neu) is distinct from 'array' then
    return jsonb_build_object('grund', 'die Dokumente sind nicht in der erwarteten Form');
  end if;
  if exists (select 1 from jsonb_array_elements(p_neu) b where not exists (
               select 1 from jsonb_array_elements(p_alt) a where a ->> 'id' = b ->> 'id'))
     or exists (select 1 from jsonb_array_elements(p_alt) a where not exists (
               select 1 from jsonb_array_elements(p_neu) b where a ->> 'id' = b ->> 'id')) then
    return jsonb_build_object('grund', 'Dokumente werden vom Mitarbeiterkonto nicht angelegt oder entfernt');
  end if;
  for v_doc in select a from jsonb_array_elements(p_alt) with ordinality x(a, nr) order by nr loop
    select b into v_neu from jsonb_array_elements(p_neu) b where b ->> 'id' = v_doc ->> 'id' limit 1;
    v_gehandelt := false;
    foreach v_feld in array array['umlauf', 'unterschriften', 'entscheidungen', 'verlauf'] loop
      select coalesce(jsonb_agg(b order by nr), '[]'::jsonb) into v_dazu
        from jsonb_array_elements(case when jsonb_typeof(v_neu -> v_feld) = 'array' then v_neu -> v_feld else '[]'::jsonb end)
             with ordinality y(b, nr)
       where not exists (select 1 from jsonb_array_elements(case when jsonb_typeof(v_doc -> v_feld) = 'array'
                                                                 then v_doc -> v_feld else '[]'::jsonb end) a
                          where a = b
                             or (coalesce(a ->> 'id', '') <> '' and a ->> 'id' = b ->> 'id'))
         and (case when v_feld in ('umlauf', 'unterschriften')
                   then btrim(coalesce(b ->> 'maId', '')) = coalesce(p_id, '#')
                   else public.app_state_ma_namensschluessel(coalesce(b ->> 'von', b ->> 'name')) = p_name end);
      if jsonb_array_length(v_dazu) > 0 then
        v_doc := jsonb_set(v_doc, array[v_feld],
                   (case when jsonb_typeof(v_doc -> v_feld) = 'array' then v_doc -> v_feld else '[]'::jsonb end) || v_dazu, true);
        v_gehandelt := true;
      end if;
    end loop;
    if (v_neu -> 'rueckmeldung') is distinct from (v_doc -> 'rueckmeldung')
       and public.app_state_ma_namensschluessel(v_neu -> 'rueckmeldung' ->> 'von') = p_name then
      v_doc := v_doc || jsonb_build_object('rueckmeldung', v_neu -> 'rueckmeldung', 'ausgabe', v_neu -> 'ausgabe');
      v_gehandelt := true;
    end if;
    if v_gehandelt then
      if v_neu ? 'geaendertAm' then v_doc := v_doc || jsonb_build_object('geaendertAm', v_neu -> 'geaendertAm'); end if;
      if v_neu ->> 'zustand' = 'unterschrieben' then
        v_doc := v_doc || jsonb_build_object('zustand', v_neu -> 'zustand');
        if (v_neu -> 'ausgabe') is not null then v_doc := v_doc || jsonb_build_object('ausgabe', v_neu -> 'ausgabe'); end if;
        if (v_neu -> 'rueckmeldung') is not null then v_doc := v_doc || jsonb_build_object('rueckmeldung', v_neu -> 'rueckmeldung'); end if;
      end if;
    end if;
    v_aus := v_aus || jsonb_build_array(v_doc);
  end loop;
  return jsonb_build_object('wert', v_aus);
end $function$;

-- file:<id> : déposer un fichier neuf (le dépôt est noté), réécrire ou vider
-- SON fichier — celui qu'il a déposé, ou qu'une de SES entrées désigne
-- (son LN, sa qualification, sa demande : App.jsx:21078 vide le fichier du LN
-- qu'il retire, déposé parfois avant cette migration).
create or replace function public.app_state_ma_datei(p_key text, p_neu_zeile boolean, p_id text, p_name text)
returns text
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_fid text := substr(p_key, length('file:') + 1);
  v_j   jsonb;
begin
  if p_neu_zeile then
    insert into public.app_state_ma_dateiautor (key, profil) values (p_key, auth.uid())
    on conflict (key) do nothing;
    return null;
  end if;
  if exists (select 1 from public.app_state_ma_dateiautor d where d.key = p_key and d.profil = auth.uid()) then
    return null;
  end if;
  begin
    select s.value::jsonb into v_j from public.app_state s where s.key = 'state:ln';
    if jsonb_typeof(v_j) = 'object' and exists (select 1 from jsonb_each(v_j) e(k, v)
         where v ->> 'fileId' = v_fid and public.app_state_ma_namensschluessel(v ->> 'wer') = p_name) then
      return null;
    end if;
    select s.value::jsonb into v_j from public.app_state s where s.key = 'state:qualis';
    if jsonb_typeof(v_j) = 'array' and exists (select 1 from jsonb_array_elements(v_j) e
         where e ->> 'fileId' = v_fid and btrim(coalesce(e ->> 'maId', '')) = p_id) then
      return null;
    end if;
    select s.value::jsonb into v_j from public.app_state s where s.key = 'state:antraege';
    if jsonb_typeof(v_j) = 'array' and exists (select 1 from jsonb_array_elements(v_j) e
         where e ->> 'fileId' = v_fid and public.app_state_ma_namensschluessel(e ->> 'name') = p_name) then
      return null;
    end if;
  exception when others then null;
  end;
  return 'fremde Datei';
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
  v_proj     jsonb;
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
  if (tg_op = 'UPDATE' and new.version is distinct from old.version
      and new.version is distinct from old.version + 1)
     or (tg_op = 'INSERT' and coalesce(new.version, 0) > 1) then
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
    if not public.app_state_ma_schluessel_eigen(v_regel.regel ->> 'schluessel', v_gk, v_akte.ma_id, v_akte.ma_name, null) then
      v_grund := 'fremder Speicher';
    end if;
  elsif v_form = 'datei' then
    v_grund := public.app_state_ma_datei(new.key, v_alt_text is null, v_akte.ma_id, v_akte.ma_name);
  elsif v_form in ('stammdaten', 'plan_woche', 'dokumente') then
    v_proj := case v_form
      when 'stammdaten' then public.app_state_ma_stammdaten(v_alt, v_neu, v_akte.ma_id, v_akte.ma_name)
      when 'plan_woche' then public.app_state_ma_plan_woche(v_gk, v_alt, v_neu, v_akte.ma_id, v_akte.ma_name)
      else public.app_state_ma_dokumente(v_alt, v_neu, v_akte.ma_id, v_akte.ma_name) end;
    v_grund := v_proj ->> 'grund';
    if v_grund is null then new.value := (v_proj -> 'wert')::text; end if;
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

-- -----------------------------------------------------------------------------
-- LES RÈGLES, clé par clé (inventaire et raisons : docs/W4-RLS-SCHREIBEN.md).
-- -----------------------------------------------------------------------------
insert into public.app_state_ma_schreibregel (muster, regel, notiz) values
-- ① écran MA historique (src/legacy/App.jsx, MA/MaPlan/MaProfil/MaChat)
('state:antraege',
 '{"form":"liste","eigen":"name:name"}',
 'Abwesenheitsantraege (abwesenheitTor.erfassen) : ses propres demandes, champ name.'),
('state:conf',
 '{"form":"karte","norm":true,"schluessel":"endet:_{name}"}',
 'Bestaetigung v1 : cle <tag>_<nom> ; rattrapage des cles au demarrage admis (norm).'),
('state:conf2',
 '{"form":"karte","norm":true,"schluessel":"endet:_{name}"}',
 'Bestaetigung v2 (bestaetigung/repository.js antwort, wocheBestaetigen) : cle <tag>_<nom>.'),
('state:wa',
 '{"form":"karte","norm":true}',
 'Seul le rattrapage des cles au demarrage (waGeladen) : rien d autre.'),
('state:durchfuehrung',
 '{"form":"karte","norm":true}',
 'Seul le rattrapage des cles au demarrage (dfGeladen) : le constat n est pas ecrit par le MA.'),
('state:msgs',
 '{"form":"liste","eigen":["id:maId","wert:from=ma"],"neu":["id:maId","wert:from=ma||praefixe:id=bday-"],"fremd_wenn":"id:maId","fremd":{"form":"objekt","teile":{"rm":{"form":"frei"},"rd":{"form":"frei"}}}}',
 'Fil MA/Dispo : ses messages (from ma) ; sur ceux de la Dispo de son fil, seulement rm/rd ; message d anniversaire bday-<id>.'),
('state:qualis',
 '{"form":"liste","eigen":"id:maId"}',
 'Qualifications : les siennes (maId).'),
('state:verf',
 '{"form":"karte","schluessel":"gleich:{id}"}',
 'Verfuegbarkeit : sa sous-carte (cle = son id).'),
('state:ist',
 '{"form":"karte","schluessel":"schicht"}',
 'Ist-Zeiten : ses Schichten (cle <tag>_<bi>_<d>_<pi>, cellule du plan a son nom).'),
('state:psaq',
 '{"form":"karte","schluessel":"schicht"}',
 'PSA-Quittung : ses Schichten.'),
('state:anwesen',
 '{"form":"karte","schluessel":"schicht_team"}',
 'Anwesenheit : une Schicht de son Block-Tag (lui, ou son equipe s il est Sakra : zeitbefund melden).'),
('state:ln',
 '{"form":"karte","schluessel":"blocktag"}',
 'Leistungsnachweis : cle <tag>|<bi>|<d> de son Block-Tag (equipe).'),
('plan:week:*',
 '{"form":"plan_woche"}',
 'Projection : seulement les quantites de materiel de ses blocs (MaterialMaBereich).'),
('foto:*',
 '{"form":"ganz","schluessel":"gleich:foto:{id}"}',
 'Sa photo de profil.'),
('file:*',
 '{"form":"datei"}',
 'Fichiers : deposer ; reecrire/vider les siens (depose par lui, ou designe par son LN/sa qualification/sa demande).'),
('state:fileindex',
 '{"form":"anhaengen"}',
 'Index des fichiers : ajouter seulement.'),
('app:stammdaten',
 '{"form":"stammdaten"}',
 'Projection : sa fiche, champs start, tel, geburtstag, notfallName, notfallTel, setupOk.'),
-- ② Kraftstoff
('state:fuelreq',
 '{"form":"objekt","rest":{"form":"gleich"},"teile":{
   "anfragen":{"form":"liste","eigen":"id:maId","neu":["id:maId","in:status=eingereicht"],"kein_weg":true,
               "eigen_regel":{"form":"objekt","teile":{"status":{"form":"wert_in","werte":["beleg_erhalten"]}}}},
   "belege":{"form":"liste","eigen":"fuelreq_tx:transaktionId","kein_weg":true,
             "eigen_regel":{"form":"objekt","rest":{"form":"frei"},"teile":{"status":{"form":"wert_in","werte":["eingereicht"]}}}},
   "bewegungen":{"form":"liste","nur_neu":true,"kein_weg":true,"eigen":["id:maId","in:grund=tankbeleg_differenz,korrektur"]},
   "chats":{"form":"liste","nur_neu":true,"kein_weg":true,"eigen":["fuelreq_tx:transaktionId","wert:von=ma"]}}}',
 'Kraftstoff : ses demandes (einreichen), ses Belege (belegEinreichen/belegErgaenzen), leurs mouvements, son fil (von ma).'),
('state:tankbelegzuordnung',
 '{"form":"karte","schluessel":"tankbeleg"}',
 'Attribution de Tankbeleg : seulement les Belege de ses demandes (fuelreq belege -> transaktionen -> anfragen.maId).'),
-- ③ cloche, journal, chat
('state:notifstatus',
 '{"form":"karte","schluessel":"gleich:ma:{id}","wert":{"form":"karte","wert":{"form":"weg"}}}',
 'Lu/quittance : son espace ma:<id> ; ailleurs seulement l oubli d un statut (statusVergessen, erinnern).'),
('state:notifv2',
 '{"form":"liste","kappen":2000,"eigen":"gleich:an=ma:{id}","neu":"immer",
   "weg":"praefixe:id=beleg-fehlt:|chat:|stellungnahme:|antrag:|antrag-|tausch-|fg-fahrer-fehlt|nk-erklaerung:|relais",
   "fremd":{"form":"frei"},
   "fremd_wenn":"praefixe:id=beleg-fehlt:|chat:|stellungnahme:|antrag:|antrag-|tausch-|fg-fahrer-fehlt|nk-erklaerung:|relais"}',
 'Avis : il en emet (sende) ; retire ceux de ses gestes (prefixes) ; re-emet ceux de ses gestes ; son propre avis (an ma:<id>) librement ; la liste plafonnee a 2000 (kuerzen).'),
('state:eventlog',
 '{"form":"anhaengen","prefix_weg":true}',
 'Verlauf (fenetre du jour) : ajouter ; la rotation/le plafond retirent les plus anciennes.'),
('state:eventlog_tag_*',
 '{"form":"anhaengen","prefix_weg":true}',
 'Verlauf (tranches de jour) : ajouter ; le plafond retire les plus anciennes.'),
('state:eventlog_archiv_tag_*',
 '{"form":"anhaengen"}',
 'Verlauf (archives) : ajouter seulement.'),
('state:eventlog_stand',
 '{"form":"frei"}',
 'Compteur du Verlauf.'),
('state:eventlog_archiv_stand',
 '{"form":"frei"}',
 'Compteur des archives du Verlauf.'),
('chat:konv:*',
 '{"form":"objekt","teile":{
   "messages":{"form":"liste","kappen":300,"eigen":"id:vonId",
               "fremd":{"form":"objekt","teile":{"gelesenVon":{"form":"menge","wer":"id"}}}},
   "archiviertAm":{"form":"weg"},"archiviertVon":{"form":"weg"},"archivGrund":{"form":"weg"}}}',
 'Chat : ses messages (vonId) ; sur ceux d autrui seulement son id dans gelesenVon ; fil plafonne a 300 ; la reactivation retire l archive.'),
('state:chatindex',
 '{"form":"anhaengen"}',
 'Index des fils : ajouter seulement.'),
('state:anschlag_lesungen',
 '{"form":"karte","wert":{"form":"karte","schluessel":"gleich:{id}"}}',
 'Lecture des Aushaenge : sa propre marque, par Aushang.'),
-- ④ modules MA
('state:material',
 '{"form":"objekt","rest":{"form":"gleich"},"teile":{
   "bewegungen":{"form":"liste","kein_weg":true,"eigen":"id:empfaengerId||name:empfaenger||name:wer"},
   "rueckgaben":{"form":"liste","nur_neu":true,"kein_weg":true,"eigen":"id:maId"},
   "audit":{"form":"anhaengen"},
   "inventar":{"form":"liste","kein_neu":true,"kein_weg":true,"fremd":{"form":"objekt","teile":{"verbrauchSaldo":{"form":"weg"}},"rest":{"form":"gleich"}}}}}',
 'Material : ses mouvements (ausgabe a lui, uebergabe, rueckgabe), ses retours, le journal ; inventaire intact (sauf verbrauchSaldo retire par norm).'),
('state:notation',
 '{"form":"objekt","rest":{"form":"gleich"},"teile":{
   "stellungnahmen":{"form":"liste","kein_neu":true,"kein_weg":true,
                     "fremd":{"form":"objekt","teile":{"antworten":{"form":"karte","schluessel":"gleich:{id}"},
                                                       "updatedAt":{"form":"frei"},"status":{"form":"wert_in","werte":["erledigt"]},
                                                       "erledigtAm":{"form":"frei"}}}},
   "notenVorschlaege":{"form":"liste","kein_weg":true,"eigen":["id:mitarbeiterId","in:status=vorgeschlagen","in:quelle=puenktlichkeit"]}}}',
 'Notation : sa reponse a une Stellungnahme ; la proposition de ponctualite de son propre check-in.'),
('state:sonstige_antraege',
 '{"form":"objekt","rest":{"form":"gleich"},"teile":{
   "antraege":{"form":"liste","kein_weg":true,"eigen":"id:mitarbeiterId","neu":["id:mitarbeiterId","in:status=kollege,beantragt"],
               "eigen_regel":{"form":"objekt","teile":{"status":{"form":"wert_in","werte":["entfallen"]},"entfallenAm":{"form":"frei"},
                                                       "entfallenGrund":{"form":"frei"},"entfallenVon":{"form":"frei"},"updatedAt":{"form":"frei"}}},
               "fremd_wenn":["id:zielMitarbeiterId","in:status=kollege,beantragt,abgelehnt"],
               "fremd":{"form":"objekt","teile":{"kollegeAntwort":{"form":"frei"},"kollegeAm":{"form":"frei"},"kollegeGrund":{"form":"frei"},
                                                 "updatedAt":{"form":"frei"},"status":{"form":"wert_in","werte":["beantragt","abgelehnt"]}}}},
   "checkins":{"form":"liste","nur_neu":true,"kein_weg":true,"eigen":"id:mitarbeiterId"}}}',
 'Sonstige Antraege : les siens (deposer, retirer) ; repondre a un Tausch qui le vise ; ses check-ins.'),
('state:nichtkonformitaeten',
 '{"form":"liste","kein_weg":true,"neu":["name:erfasstVon","in:erfasstRolle=mitarbeiter"],"weg":"ohne:id","fremd_wenn":"immer",
   "fremd":{"form":"objekt","teile":{"erklaerungen":{"form":"karte","wert_wenn":"id:maId||name:name",
            "wert":{"form":"objekt","teile":{"antwort":{"form":"frei"},"antwortAm":{"form":"frei"}}}}}}}',
 'Nichtkonformitaeten : signaler (erfasstVon lui) ; repondre a son explication ; les elements sans id tombent (nurListe).'),
('state:zeitbefunde',
 '{"form":"karte","eigen":"ort_team"}',
 'Zeitbefund (Sakra melden) : les entrees de son Block-Tag (ort weekTag/bi/d).'),
('state:fahrgemeinschaften',
 '{"form":"objekt","rest":{"form":"weg"},"teile":{"fahrgemeinschaften":{"form":"liste","kein_neu":true,"kein_weg":true,
   "fremd":{"form":"objekt","teile":{"empfangen":{"form":"karte","schluessel":"gleich:{id}"},
                                     "empfangZurueckgezogen":{"form":"karte","schluessel":"gleich:{id}"},
                                     "absagen":{"form":"karte","schluessel":"gleich:{id}"},
                                     "status":{"form":"wert_in","werte":["Problem"]}}}}}}',
 'Fahrgemeinschaft : reception, retrait, desistement a son id.'),
('state:fahrgemeinschaft_probleme',
 '{"form":"objekt","rest":{"form":"weg"},"teile":{"probleme":{"form":"liste","nur_neu":true,"kein_weg":true,"eigen":"name:von"}}}',
 'Probleme de covoiturage : signaler (von lui).'),
('state:fuhrpark',
 '{"form":"objekt","rest":{"form":"gleich"},"teile":{
   "fahrzeugAnfragen":{"form":"liste","nur_neu":true,"kein_weg":true,"eigen":"id:maId"},
   "protokolle":{"form":"liste","nur_neu":true,"kein_weg":true,"eigen":"id:maId"},
   "ereignisse":{"form":"liste","nur_neu":true,"kein_weg":true,"eigen":"id:meldungMaId"},
   "fahrzeuge":{"form":"liste","kein_neu":true,"kein_weg":true,"fremd":{"form":"objekt","teile":{"mitarbeiterId":{"form":"selbst"}}}},
   "zuordnungen":{"form":"liste","kein_weg":true,"eigen":"id:mitarbeiterId",
                  "fremd":{"form":"objekt","teile":{"bis":{"form":"frei"},"beendetVon":{"form":"frei"},"beendetAm":{"form":"frei"}}}}}}',
 'Fuhrpark : ses demandes, protocoles, pannes ; prendre/rendre un vehicule a son id (et clore la periode precedente).'),
('state:dokumente',
 '{"form":"dokumente"}',
 'Projection : ses ouvertures, signatures, demandes de correction, retours.')
on conflict (muster) do update set regel = excluded.regel, notiz = excluded.notiz;

-- Aucune de ces fonctions n'est une porte cliente.
revoke all on function public.app_state_ma_sitzung() from public, anon, authenticated;
revoke all on function public.app_state_ma_akte() from public, anon, authenticated;
revoke all on function public.app_state_ma_zelle_eigen(text, int, int, int, text, text) from public, anon, authenticated;
revoke all on function public.app_state_ma_tankbeleg_eigen(text, text, jsonb) from public, anon, authenticated;
revoke all on function public.app_state_ma_eintrag_eigen(jsonb, jsonb, text, text, jsonb) from public, anon, authenticated;
revoke all on function public.app_state_ma_schluessel_eigen(text, text, text, text, jsonb) from public, anon, authenticated;
revoke all on function public.app_state_ma_pruefen(jsonb, jsonb, jsonb, text, text, jsonb) from public, anon, authenticated;
revoke all on function public.app_state_ma_stammdaten(jsonb, jsonb, text, text) from public, anon, authenticated;
revoke all on function public.app_state_ma_plan_woche(text, jsonb, jsonb, text, text) from public, anon, authenticated;
revoke all on function public.app_state_ma_dokumente(jsonb, jsonb, text, text) from public, anon, authenticated;
revoke all on function public.app_state_ma_datei(text, boolean, text, text) from public, anon, authenticated;
revoke all on function public.app_state_ma_eigene_garde() from public, anon, authenticated;
