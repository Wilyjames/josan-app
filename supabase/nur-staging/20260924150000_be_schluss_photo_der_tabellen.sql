-- =============================================================================
-- supabase/nur-staging/20260924150000_be_schluss_photo_der_tabellen.sql
-- LA PHOTO A DES TABLES, POUR LA SEQUENCE FINALE DU BLOC BE. LE STAGING SEUL.
-- =============================================================================
-- POURQUOI. Decision de Wilfrid du 24.09 : la sequence finale joue la sortie
-- d usine (master-werksreset) et le backfill (master-backfill-tables) « sur le
-- staging seul, photo A avant et restauration apres, jamais en production ».
-- La photo A de l application (BACKUP_KEYS de app_state) ne porte que le
-- magasin. Les deux gestes, eux, ecrivent les TABLES : la sortie d usine veut
-- vider la classe « betrieb » et remettre a zero le consomme d urlaub_konto ;
-- le backfill ecrit des tables de reference (mitarbeiter, fahrzeuge,
-- fuehrerscheine, fahrzeug_dokumente), le lien profiles.mitarbeiter_uuid, et
-- des lignes de saisie, et il SUPPRIME des schichten et des zuweisungen
-- trouvees. Et leurs declencheurs ecrivent a leur tour (audit_zeile dans
-- event_log, verbuchung, cloches, ma_konto_bewegung_anwenden).
--
-- CE QUI EXISTAIT NE SUFFISAIT PAS. `wiederherstellung_tabellen` (k3b) ne rend
-- que « betrieb » et « gemischt », s arrete en 42501 au staging (le
-- declencheur d immuabilite de ma_konto_bewegungen), et le jour ou elle
-- porterait elle abimerait les tables : select * dans l ordre alphabetique
-- sous « exception when others », event_log (identite ALWAYS) et les tables a
-- colonne generee perdus, les enfants tries avant leurs parents, les
-- declencheurs d insertion qui sonnent. On ne la touche pas : elle sert
-- l application. Ce fichier pose A COTE un outil de campagne, prive, que
-- seul le conducteur be-schluss.mjs appelle.
--
-- CE QUE CE FICHIER POSE.
--  · deux schemas prives, jamais exposes par l API : « be_schluss_photo »
--    (le registre et les fonctions) et « be_schluss_photo_kopie » (une copie
--    TYPEE de chaque table, `create table ... as table`, sans passage par
--    JSON) ;
--  · photo_nehmen()   : verrouille les tables en SHARE (une photo coherente,
--    aucune ecriture ne passe pendant la prise), copie chacune, et prouve la
--    copie par son empreinte (compte + md5 de chaque ligne, triees) ;
--  · photo_pruefen()  : LECTURE : l empreinte de la photo et celle des tables
--    vivantes, table par table ;
--  · photo_zurueck(p_photo_id) : refuse d abord de rendre une AUTRE photo que
--    celle que l appelant nomme (le conducteur la nomme toujours), puis
--    verrouille en EXCLUSIVE, tient les declencheurs a
--    l ecart (session_replication_role = replica, le temps du retour
--    seulement), vide les enfants avant les parents, recharge les parents
--    avant les enfants, colonnes generees exclues (elles se recalculent),
--    identites conservees (OVERRIDING SYSTEM VALUE), puis revient en mode
--    ordinaire, VERIFIE chaque clef etrangere qui touche une table de la photo
--    (un orphelin annule TOUT le retour), recale les sequences (jamais en
--    arriere) et rend la comparaison des empreintes ;
--  · photo_verwerfen() : efface la photo une fois rendue (elle porte des
--    donnees du personnel), jamais une photo pas encore rendue.
--
-- CE QUE LA PHOTO PORTE. Chaque table de base du schema public, SAUF celles
-- que voici, NOMMEES (une garde par motif se contourne) :
--    app_state                  le magasin : la photo A de l app le rend ;
--    tabellen_klassen           le catalogue, ecrit par migration seulement ;
--    sicherungen, sicherung_tabellen, reset_protokolle,
--    wiederherstellung_abbrueche, divergenz_marken
--                               les traces et les photos des actes : la
--                               trace d un acte survit a l acte ;
--    event_idempotenz, geo_cache, distanz_matrix, push_subscriptions
--                               technique, cache, appareil.
-- `presence` est photographiee malgre sa classe « system » : c est la table
-- des ABSENCES (Urlaub, Krank, datei_id d une AU), pas une presence de
-- session, et trois tables de saisie la referencent.
-- `profiles` est rendue LIGNE A LIGNE (update des lignes de la photo) : elle
-- pend a auth.users ; une ligne nee pendant la fenetre (un compte invite)
-- reste, et une ligne perdue ne peut pas renaitre (son compte Auth est parti) :
-- l empreinte le dit.
--
-- LA GARDE DU MONDE. Le staging se reconnait a l identifiant de son cluster
-- (pg_control_system(), lu en lecture seule dans les deux mondes le 24.09 :
-- ils different ; les deux valeurs sont dans docs/AUTOPILOT/VT2609/
-- BE-SCHLUSS.md). Celle du staging est ecrite DEUX fois ci-dessous, et nulle
-- part ailleurs : dans la premiere instruction (ce fichier ne pose RIEN
-- ailleurs) et dans be_schluss_photo.wache() (chaque porte refuse de tourner
-- ailleurs). Un staging regenere dans un autre cluster refuse aussi : on relit
-- alors l identifiant et on met ce fichier a jour, a la main.
--
-- LES DROITS : PERSONNE, SAUF LE PROPRIETAIRE. Fonctions security definer,
-- search_path fixe, EXECUTE retire a public, anon, authenticated ET
-- service_role ; le schema n est ouvert a aucun de ces quatre. Il ne reste
-- que le proprietaire, et c est assez : le conducteur appelle ces portes par
-- scripts/v10/balayage/sql-mondes.mjs, qui passe par l API de gestion
-- (api.supabase.com/v1/projects/<ref>/database/query) ; `current_user` y vaut
-- « postgres » (lu le 24.09), qui est aussi le proprietaire des tables de
-- public et donc de ces fonctions, et un proprietaire garde son EXECUTE apres
-- tout revoke. Aucun autre appelant n existe. Donner ces portes a
-- service_role aurait donne a la clef la plus distribuee de l application
-- (fonctions edge, .env, tout porteur de la service key) le pouvoir de vider
-- et de recharger les 205 tables en un appel : un pouvoir qui n existait pas
-- avant ce fichier, pour zero besoin. Monde « staging » force, requetes
-- figees.
--
-- APPLIQUER : node scripts/v10/balayage/migration-anwenden.mjs staging
--   supabase/nur-staging/20260924150000_be_schluss_photo_der_tabellen.sql --anwenden
-- JAMAIS production (la premiere instruction refuse, et migration-anwenden
-- refuse deja tout fichier de supabase/nur-staging/ pour la production).
-- Hors de supabase/migrations/ a dessein : la garde des migrations et les
-- outils qui appliquent « toutes les migrations » ne le voient pas.
-- Rejouable : tout est « if not exists » ou « create or replace ».
-- =============================================================================

-- 0. LE MONDE. Rien n est pose si ce cluster n est pas le staging.
do $wache$
declare v_sid bigint := (select system_identifier from pg_control_system());
begin
  if v_sid is distinct from 7666007964130682852 then
    raise exception 'be_schluss_photo : ce monde n est pas le staging (cluster %), rien n est pose', v_sid
      using errcode = '42501';
  end if;
end $wache$;

-- 1. LES SCHEMAS ET LE REGISTRE.
create schema if not exists be_schluss_photo;
create schema if not exists be_schluss_photo_kopie;
revoke all on schema be_schluss_photo from public, anon, authenticated, service_role;
revoke all on schema be_schluss_photo_kopie from public, anon, authenticated, service_role;

-- La signature de photo_zurueck a gagne son argument le 24.09 (la photo que
-- l appelant NOMME). Une version sans argument, posee avant, resterait a cote
-- de la neuve et « photo_zurueck() » deviendrait ambigu : on la retire par sa
-- signature exacte, jamais par son nom seul.
drop function if exists be_schluss_photo.photo_zurueck();

create table if not exists be_schluss_photo.kopf (
  id              uuid primary key,
  einzige         boolean not null default true unique check (einzige),  -- une seule photo a la fois
  genommen_am     timestamptz not null,
  status          text not null check (status in ('genommen', 'zurueckgegeben')),
  zurueck_am      timestamptz,
  zurueck_anzahl  int not null default 0,
  tabellen        int not null,
  zeilen          bigint not null,
  empreinte       text not null
);
create table if not exists be_schluss_photo.tabellen (
  tabelle     text primary key,
  modus       text not null check (modus in ('ersetzen', 'nur_update')),
  spalten     text[] not null,     -- les colonnes rechargees : ni generees, ni supprimees
  schluessel  text[] not null,     -- la clef primaire
  identitaet  boolean not null,    -- une colonne d identite : OVERRIDING SYSTEM VALUE
  anzahl      bigint not null,
  md5         text not null
);
alter table be_schluss_photo.kopf enable row level security;
alter table be_schluss_photo.tabellen enable row level security;
revoke all on be_schluss_photo.kopf from public, anon, authenticated, service_role;
revoke all on be_schluss_photo.tabellen from public, anon, authenticated, service_role;

-- 2. LES AIDES INTERNES (proprietaire seul).

-- La garde, rejouee par chaque porte.
create or replace function be_schluss_photo.wache()
returns void
language plpgsql
stable
set search_path = pg_catalog, pg_temp
as $$
declare v_sid bigint := (select system_identifier from pg_control_system());
begin
  if v_sid is distinct from 7666007964130682852 then
    raise exception 'be_schluss_photo : ce monde n est pas le staging (cluster %) : refus', v_sid
      using errcode = '42501';
  end if;
end $$;

-- Les tables que la photo porte, et comment chacune se rend.
create or replace function be_schluss_photo.menge()
returns table (tabelle text, modus text)
language sql
stable
set search_path = pg_catalog, pg_temp
as $$
  select c.relname::text,
         case when c.relname = 'profiles' then 'nur_update' else 'ersetzen' end
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public'
     and c.relkind in ('r', 'p')
     and not c.relispartition
     and c.relname <> all (array[
       'app_state', 'tabellen_klassen',
       'sicherungen', 'sicherung_tabellen', 'reset_protokolle', 'wiederherstellung_abbrueche', 'divergenz_marken',
       'event_idempotenz', 'geo_cache', 'distanz_matrix', 'push_subscriptions']::name[])
   order by 1
$$;

-- L empreinte d une table : le compte, et le md5 des md5 de ses lignes triees.
-- `p_nur_schluessel` : ne compter que les lignes dont la clef est dans la
-- copie (une table rendue ligne a ligne).
create or replace function be_schluss_photo.abdruck(p_schema text, p_tabelle text, p_nur_schluessel text[] default null)
returns jsonb
language plpgsql
stable
set search_path = pg_catalog, pg_temp
as $$
declare v_n bigint; v_md5 text; v_filter text := '';
begin
  if p_nur_schluessel is not null then
    v_filter := format(' where (%s) in (select %s from be_schluss_photo_kopie.%I)',
      (select string_agg(format('be_zeile.%I', s), ', ' order by i) from unnest(p_nur_schluessel) with ordinality u(s, i)),
      (select string_agg(format('%I', s), ', ' order by i) from unnest(p_nur_schluessel) with ordinality u(s, i)),
      p_tabelle);
  end if;
  -- L alias « be_zeile » : une table peut avoir une colonne « t », et « t::text »
  -- rendrait alors la colonne, pas la ligne.
  execute format('select count(*), md5(coalesce(string_agg(be_h, %L order by be_h collate "C"), %L)) from (select md5(be_zeile::text) as be_h from %I.%I be_zeile%s) be_s',
                 '', '', p_schema, p_tabelle, v_filter)
     into v_n, v_md5;
  return jsonb_build_object('n', v_n, 'md5', v_md5);
end $$;

-- L ordre des clefs etrangeres entre les tables de la photo : 0 = parent.
-- Les auto-references sont ignorees ; un cycle est borne (profondeur 50).
create or replace function be_schluss_photo.reihenfolge()
returns table (tabelle text, tiefe int)
language sql
stable
set search_path = pg_catalog, pg_temp
as $$
  with recursive
  menge as (select t.tabelle from be_schluss_photo.tabellen t),
  -- `relname` est un `name` (collation « C ») : une requete recursive exige
  -- la meme collation dans ses deux termes (le piege de k1, 12.09).
  kante as (
    select cr.relname::text collate "default" as kind, cf.relname::text collate "default" as eltern
      from pg_constraint c
      join pg_class cr on cr.oid = c.conrelid
      join pg_class cf on cf.oid = c.confrelid
     where c.contype = 'f' and c.conparentid = 0 and c.conrelid <> c.confrelid
       and cr.relnamespace = 'public'::regnamespace and cf.relnamespace = 'public'::regnamespace
       and cr.relname::text in (select m.tabelle from menge m)
       and cf.relname::text in (select m.tabelle from menge m)
  ),
  tiefe(tabelle, d) as (
    select m.tabelle, 0 from menge m
    union
    select k.kind, t.d + 1 from tiefe t join kante k on k.eltern = t.tabelle where t.d < 50
  )
  select t.tabelle, max(t.d)::int from tiefe t group by t.tabelle
$$;

-- La comparaison de la photo et des tables vivantes, table par table.
create or replace function be_schluss_photo.vergleich()
returns jsonb
language plpgsql
stable
set search_path = pg_catalog, pg_temp
as $$
declare
  r record; v_live jsonb; v_ab jsonb := '[]'::jsonb; v_teile text[] := '{}'; v_neu text[];
  v_neue_zeilen jsonb := '{}'::jsonb; v_n bigint;
begin
  for r in select t.* from be_schluss_photo.tabellen t order by t.tabelle collate "C" loop
    if to_regclass(format('public.%I', r.tabelle)) is null then
      v_ab := v_ab || jsonb_build_object('tabelle', r.tabelle, 'photo', jsonb_build_object('n', r.anzahl, 'md5', r.md5), 'live', null);
      v_teile := v_teile || format('%s:absente', r.tabelle);
      continue;
    end if;
    v_live := be_schluss_photo.abdruck('public', r.tabelle, case when r.modus = 'nur_update' then r.schluessel end);
    v_teile := v_teile || format('%s:%s:%s', r.tabelle, v_live->>'n', v_live->>'md5');
    if (v_live->>'n')::bigint <> r.anzahl or v_live->>'md5' <> r.md5 then
      v_ab := v_ab || jsonb_build_object('tabelle', r.tabelle, 'photo', jsonb_build_object('n', r.anzahl, 'md5', r.md5), 'live', v_live);
    end if;
    if r.modus = 'nur_update' then
      execute format('select count(*) from public.%I', r.tabelle) into v_n;
      if v_n > (v_live->>'n')::bigint then
        v_neue_zeilen := v_neue_zeilen || jsonb_build_object(r.tabelle, v_n - (v_live->>'n')::bigint);
      end if;
    end if;
  end loop;
  select coalesce(array_agg(m.tabelle order by m.tabelle), '{}') into v_neu
    from be_schluss_photo.menge() m
   where not exists (select 1 from be_schluss_photo.tabellen t where t.tabelle = m.tabelle);
  return jsonb_build_object(
    'gleich', jsonb_array_length(v_ab) = 0 and coalesce(array_length(v_neu, 1), 0) = 0,
    'empreinte_live', md5(array_to_string(v_teile, ',')),
    'abweichungen', v_ab,
    'neu_seit_photo', to_jsonb(v_neu),
    'neue_zeilen_behalten', v_neue_zeilen);
end $$;

-- 3. LES QUATRE PORTES (le proprietaire, et lui seul).

create or replace function be_schluss_photo.photo_nehmen(p_ersetzen boolean default false)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, pg_temp
as $$
declare
  r record; v_alt record; v_pruef jsonb; v_id uuid := gen_random_uuid();
  v_spalten text[]; v_schl text[]; v_ident boolean; v_live jsonb; v_kopie jsonb;
  v_n int := 0; v_z bigint := 0; v_teile text[] := '{}'; v_empreinte text;
begin
  perform be_schluss_photo.wache();
  -- Une photo prise et PAS rendue est peut-etre le seul filet d une sequence
  -- interrompue : on ne l ecrase pas si les tables ont bouge depuis.
  select * into v_alt from be_schluss_photo.kopf;
  if found and v_alt.status = 'genommen' and not coalesce(p_ersetzen, false) then
    v_pruef := be_schluss_photo.vergleich();
    if not (v_pruef->>'gleich')::boolean then
      raise exception 'be_schluss_photo : la photo % (prise le %) n a pas ete rendue et les tables ont bouge depuis : la rendre d abord (photo_zurueck), ou la remplacer en connaissance de cause (photo_nehmen(true)). Ecarts : %',
        v_alt.id, v_alt.genommen_am, left((v_pruef->'abweichungen')::text, 1500)
        using errcode = '55000';
    end if;
  end if;

  -- Une photo COHERENTE : plus aucune ecriture ne passe pendant la prise.
  set local lock_timeout = '30s';
  for r in select m.tabelle from be_schluss_photo.menge() m order by m.tabelle collate "C" loop
    execute format('lock table public.%I in share mode', r.tabelle);
  end loop;

  -- L ancienne photo part, table par table, par son nom, jamais « cascade ».
  for r in select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
            where n.nspname = 'be_schluss_photo_kopie' and c.relkind in ('r', 'p') order by 1 loop
    execute format('drop table be_schluss_photo_kopie.%I', r.relname);
  end loop;
  delete from be_schluss_photo.tabellen;
  delete from be_schluss_photo.kopf;

  for r in select m.tabelle, m.modus from be_schluss_photo.menge() m order by m.tabelle collate "C" loop
    select array_agg(a.attname::text order by a.attnum) into v_spalten
      from pg_attribute a
     where a.attrelid = format('public.%I', r.tabelle)::regclass
       and a.attnum > 0 and not a.attisdropped and a.attgenerated = '';
    select array_agg(a.attname::text order by array_position(k.conkey, a.attnum)) into v_schl
      from pg_constraint k
      join pg_attribute a on a.attrelid = k.conrelid and a.attnum = any (k.conkey)
     where k.conrelid = format('public.%I', r.tabelle)::regclass and k.contype = 'p';
    if v_schl is null then
      raise exception 'be_schluss_photo : public.% n a pas de clef primaire : pas de photo fidele possible', r.tabelle
        using errcode = '55000';
    end if;
    v_ident := exists (select 1 from pg_attribute a
                        where a.attrelid = format('public.%I', r.tabelle)::regclass
                          and a.attnum > 0 and not a.attisdropped and a.attidentity <> '');
    execute format('create table be_schluss_photo_kopie.%I as table public.%I', r.tabelle, r.tabelle);
    execute format('alter table be_schluss_photo_kopie.%I enable row level security', r.tabelle);
    v_live := be_schluss_photo.abdruck('public', r.tabelle, case when r.modus = 'nur_update' then v_schl end);
    v_kopie := be_schluss_photo.abdruck('be_schluss_photo_kopie', r.tabelle, null);
    if v_live is distinct from v_kopie then
      raise exception 'be_schluss_photo : la copie de public.% ne rend pas la table (% contre %)', r.tabelle, v_kopie, v_live
        using errcode = 'XX000';
    end if;
    insert into be_schluss_photo.tabellen (tabelle, modus, spalten, schluessel, identitaet, anzahl, md5)
    values (r.tabelle, r.modus, v_spalten, v_schl, v_ident, (v_kopie->>'n')::bigint, v_kopie->>'md5');
    v_n := v_n + 1;
    v_z := v_z + (v_kopie->>'n')::bigint;
    v_teile := v_teile || format('%s:%s:%s', r.tabelle, v_kopie->>'n', v_kopie->>'md5');
  end loop;
  revoke all on all tables in schema be_schluss_photo_kopie from public, anon, authenticated, service_role;

  v_empreinte := md5(array_to_string(v_teile, ','));
  insert into be_schluss_photo.kopf (id, genommen_am, status, tabellen, zeilen, empreinte)
  values (v_id, now(), 'genommen', v_n, v_z, v_empreinte);

  return jsonb_build_object('photo_id', v_id, 'genommen_am', now(), 'tabellen', v_n, 'zeilen', v_z,
                            'empreinte', v_empreinte);
end $$;

create or replace function be_schluss_photo.photo_pruefen()
returns jsonb
language plpgsql
stable
security definer
set search_path = pg_catalog, pg_temp
as $$
declare k record; v jsonb;
begin
  perform be_schluss_photo.wache();
  select * into k from be_schluss_photo.kopf;
  if not found then return jsonb_build_object('da', false); end if;
  v := be_schluss_photo.vergleich();
  return jsonb_build_object('da', true, 'photo_id', k.id, 'status', k.status, 'genommen_am', k.genommen_am,
                            'zurueck_am', k.zurueck_am, 'zurueck_anzahl', k.zurueck_anzahl,
                            'tabellen', k.tabellen, 'zeilen', k.zeilen, 'empreinte_photo', k.empreinte) || v;
end $$;

-- `p_photo_id` : la photo que l appelant CROIT rendre. Quand il la nomme, la
-- porte refuse de tourner si la base en porte une autre : un remplacement a
-- la main, une photo d une sequence d avant, un fichier d etat repris. Sans
-- ce controle, le geste le plus destructeur de la sequence (vider et
-- recharger les 205 tables) partirait sur la foi d un fichier, et l ecart se
-- constaterait une fois la destruction faite. `null` garde l ancien
-- comportement, pour la main.
create or replace function be_schluss_photo.photo_zurueck(p_photo_id uuid default null)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, pg_temp
as $$
declare
  k record; r record; fk record; s record;
  v_fehlt text[]; v_liste text; v_ohne text[]; v_setz text; v_join text; v_bed text; v_eq text;
  v_n bigint; v_max bigint; v_last bigint;
  v_geloescht bigint := 0; v_eingefuegt bigint := 0; v_aktualisiert bigint := 0; v_fehlend jsonb := '{}'::jsonb;
  v_reihe text[] := '{}'; v_seq jsonb := '[]'::jsonb; v_waisen jsonb := '[]'::jsonb; v_vgl jsonb;
begin
  perform be_schluss_photo.wache();
  select * into k from be_schluss_photo.kopf;
  if not found then
    raise exception 'be_schluss_photo : aucune photo des tables : rien a rendre' using errcode = '55000';
  end if;
  -- ⓪ LA PHOTO NOMMEE EST CELLE DE LA BASE. Avant le moindre verrou.
  if p_photo_id is not null and k.id is distinct from p_photo_id then
    raise exception 'be_schluss_photo : la base porte la photo % (%), pas celle demandee (%) : retour refuse, rien n a ete touche', k.id, k.status, p_photo_id
      using errcode = '55000';
  end if;

  -- ① LE SCHEMA N A PAS BOUGE : chaque table de la photo existe, et chacune
  --    de ses colonnes est encore une colonne ordinaire.
  for r in select t.tabelle, t.spalten from be_schluss_photo.tabellen t order by t.tabelle collate "C" loop
    if to_regclass(format('public.%I', r.tabelle)) is null then
      raise exception 'be_schluss_photo : public.% a disparu depuis la photo : retour refuse', r.tabelle using errcode = '55000';
    end if;
    select array_agg(x.s) into v_fehlt from unnest(r.spalten) x(s)
     where not exists (select 1 from pg_attribute a
                        where a.attrelid = format('public.%I', r.tabelle)::regclass
                          and a.attname = x.s and a.attnum > 0 and not a.attisdropped and a.attgenerated = '');
    if v_fehlt is not null then
      raise exception 'be_schluss_photo : public.% a perdu les colonnes % depuis la photo : retour refuse', r.tabelle, v_fehlt
        using errcode = '55000';
    end if;
  end loop;

  -- ② PERSONNE N ECRIT PENDANT LE RETOUR (les lectures passent).
  set local lock_timeout = '30s';
  for r in select t.tabelle from be_schluss_photo.tabellen t order by t.tabelle collate "C" loop
    execute format('lock table public.%I in exclusive mode', r.tabelle);
  end loop;

  -- ③ LES DECLENCHEURS A L ECART, le temps du retour seulement : ni audit, ni
  --    verbuchung, ni cloche, ni immuabilite, ni created_by reecrit. Les
  --    clefs etrangeres non plus : elles sont verifiees en ⑤, toutes.
  set local session_replication_role = replica;

  -- Vider : les enfants d abord.
  for r in select o.tabelle from be_schluss_photo.reihenfolge() o
             join be_schluss_photo.tabellen t on t.tabelle = o.tabelle
            where t.modus = 'ersetzen'
            order by o.tiefe desc, o.tabelle collate "C" desc loop
    execute format('delete from public.%I', r.tabelle);
    get diagnostics v_n = row_count;
    v_geloescht := v_geloescht + v_n;
  end loop;

  -- Recharger : les parents d abord ; colonnes generees exclues, identites gardees.
  for r in select t.*, o.tiefe from be_schluss_photo.reihenfolge() o
             join be_schluss_photo.tabellen t on t.tabelle = o.tabelle
            order by o.tiefe, o.tabelle collate "C" loop
    v_reihe := v_reihe || r.tabelle;
    if r.modus = 'ersetzen' then
      select string_agg(format('%I', x.s), ', ' order by x.i) into v_liste
        from unnest(r.spalten) with ordinality x(s, i);
      execute format('insert into public.%I (%s) overriding system value select %s from be_schluss_photo_kopie.%I',
                     r.tabelle, v_liste, v_liste, r.tabelle);
      get diagnostics v_n = row_count;
      if v_n <> r.anzahl then
        raise exception 'be_schluss_photo : public.% a repris % ligne(s), la photo en porte %', r.tabelle, v_n, r.anzahl
          using errcode = 'XX000';
      end if;
      v_eingefuegt := v_eingefuegt + v_n;
    else
      -- Ligne a ligne : les lignes de la photo reprennent chacune de leurs
      -- colonnes ; celles nees depuis restent ; celles perdues se comptent.
      select array_agg(x.s order by x.i) into v_ohne
        from unnest(r.spalten) with ordinality x(s, i) where not (x.s = any (r.schluessel));
      select string_agg(format('z.%I = k.%I', x.s, x.s), ' and ') into v_join from unnest(r.schluessel) x(s);
      if v_ohne is not null then
        select string_agg(format('%I', x.s), ', ' order by x.i) into v_setz from unnest(v_ohne) with ordinality x(s, i);
        execute format('update public.%I z set (%s) = row(%s) from be_schluss_photo_kopie.%I k where %s',
                       r.tabelle, v_setz,
                       (select string_agg(format('k.%I', x.s), ', ' order by x.i) from unnest(v_ohne) with ordinality x(s, i)),
                       r.tabelle, v_join);
        get diagnostics v_n = row_count;
        v_aktualisiert := v_aktualisiert + v_n;
      end if;
      execute format('select count(*) from be_schluss_photo_kopie.%I k where not exists (select 1 from public.%I z where %s)',
                     r.tabelle, r.tabelle, v_join) into v_n;
      if v_n > 0 then v_fehlend := v_fehlend || jsonb_build_object(r.tabelle, v_n); end if;
    end if;
  end loop;

  -- ④ LE MODE ORDINAIRE REVIENT avant toute verification.
  set local session_replication_role = origin;

  -- ⑤ CHAQUE CLEF ETRANGERE QUI TOUCHE UNE TABLE DE LA PHOTO, dans les deux
  --    sens, meme depuis une table que la photo ne porte pas : un seul
  --    orphelin et le retour entier est annule (la photo reste, intacte).
  for fk in select c.conname, c.conrelid, c.confrelid, c.conkey, c.confkey
              from pg_constraint c
             where c.contype = 'f' and c.conparentid = 0
               and (c.conrelid in (select format('public.%I', t.tabelle)::regclass from be_schluss_photo.tabellen t)
                 or c.confrelid in (select format('public.%I', t.tabelle)::regclass from be_schluss_photo.tabellen t))
             order by c.conname loop
    select string_agg(format('c.%I is not null', a.attname), ' and ') into v_bed
      from unnest(fk.conkey) x(n) join pg_attribute a on a.attrelid = fk.conrelid and a.attnum = x.n;
    select string_agg(format('p.%I = c.%I', pa.attname, ca.attname), ' and ') into v_eq
      from unnest(fk.conkey, fk.confkey) x(ck, pk)
      join pg_attribute ca on ca.attrelid = fk.conrelid and ca.attnum = x.ck
      join pg_attribute pa on pa.attrelid = fk.confrelid and pa.attnum = x.pk;
    execute format('select count(*) from %s c where %s and not exists (select 1 from %s p where %s)',
                   fk.conrelid::regclass, v_bed, fk.confrelid::regclass, v_eq) into v_n;
    if v_n > 0 then
      v_waisen := v_waisen || jsonb_build_object('fk', fk.conname, 'tabelle', fk.conrelid::regclass::text,
                                                 'eltern', fk.confrelid::regclass::text, 'zeilen', v_n);
    end if;
  end loop;
  if jsonb_array_length(v_waisen) > 0 then
    raise exception 'be_schluss_photo : retour ANNULE, des lignes perdraient leur parent : %', left(v_waisen::text, 1500)
      using errcode = '23503';
  end if;

  -- ⑥ LES SEQUENCES : au moins le plus grand numero rendu, jamais en arriere
  --    (un numero donne pendant la fenetre ne se redonne pas).
  for s in select d.objid::regclass as seq, d.refobjid::regclass as tab, a.attname
             from pg_depend d
             join pg_class sc on sc.oid = d.objid and sc.relkind = 'S'
             join pg_attribute a on a.attrelid = d.refobjid and a.attnum = d.refobjsubid
            where d.classid = 'pg_class'::regclass and d.refclassid = 'pg_class'::regclass
              and d.deptype in ('a', 'i')
              and d.refobjid in (select format('public.%I', t.tabelle)::regclass from be_schluss_photo.tabellen t) loop
    execute format('select max(%I)::bigint from %s', s.attname, s.tab) into v_max;
    execute format('select last_value from %s', s.seq) into v_last;
    if v_max is not null and v_max > v_last then
      perform setval(s.seq, v_max, true);
      v_seq := v_seq || jsonb_build_object('sequenz', s.seq::text, 'von', v_last, 'auf', v_max);
    end if;
  end loop;

  -- ⑦ LES EMPREINTES, dans la meme transaction, verrous tenus.
  v_vgl := be_schluss_photo.vergleich();
  if (v_vgl->>'gleich')::boolean then
    update be_schluss_photo.kopf set status = 'zurueckgegeben', zurueck_am = now(), zurueck_anzahl = zurueck_anzahl + 1;
  end if;

  return jsonb_build_object('photo_id', k.id, 'empreinte_photo', k.empreinte,
                            'geloescht', v_geloescht, 'eingefuegt', v_eingefuegt, 'aktualisiert', v_aktualisiert,
                            'fehlend', v_fehlend, 'sequenzen', v_seq, 'reihenfolge', to_jsonb(v_reihe)) || v_vgl;
end $$;

create or replace function be_schluss_photo.photo_verwerfen()
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, pg_temp
as $$
declare k record; r record; v_n int := 0;
begin
  perform be_schluss_photo.wache();
  select * into k from be_schluss_photo.kopf;
  if found and k.status <> 'zurueckgegeben' then
    raise exception 'be_schluss_photo : la photo % n a pas ete rendue : elle est peut-etre le seul filet des tables, on ne l efface pas', k.id
      using errcode = '55000';
  end if;
  for r in select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
            where n.nspname = 'be_schluss_photo_kopie' and c.relkind in ('r', 'p') order by 1 loop
    execute format('drop table be_schluss_photo_kopie.%I', r.relname);
    v_n := v_n + 1;
  end loop;
  delete from be_schluss_photo.tabellen;
  delete from be_schluss_photo.kopf;
  return jsonb_build_object('verworfen', v_n, 'photo_id', k.id);
end $$;

-- 4. LES DROITS. Les neuf fonctions : le proprietaire seul. Aucun grant, ici
--    ni ailleurs : ce fichier n ouvre RIEN a personne.
revoke all on function be_schluss_photo.wache() from public, anon, authenticated, service_role;
revoke all on function be_schluss_photo.menge() from public, anon, authenticated, service_role;
revoke all on function be_schluss_photo.abdruck(text, text, text[]) from public, anon, authenticated, service_role;
revoke all on function be_schluss_photo.reihenfolge() from public, anon, authenticated, service_role;
revoke all on function be_schluss_photo.vergleich() from public, anon, authenticated, service_role;
revoke all on function be_schluss_photo.photo_nehmen(boolean) from public, anon, authenticated, service_role;
revoke all on function be_schluss_photo.photo_pruefen() from public, anon, authenticated, service_role;
revoke all on function be_schluss_photo.photo_zurueck(uuid) from public, anon, authenticated, service_role;
revoke all on function be_schluss_photo.photo_verwerfen() from public, anon, authenticated, service_role;

comment on schema be_schluss_photo is
  'Photo A des tables de la sequence finale du bloc BE (staging seul, be-schluss.mjs). Jamais en production.';
comment on function be_schluss_photo.photo_zurueck(uuid) is
  'Rend les tables a la photo : declencheurs a l ecart le temps du retour, parents d abord, identites gardees, colonnes generees recalculees, clefs etrangeres verifiees, sequences recalees.';
