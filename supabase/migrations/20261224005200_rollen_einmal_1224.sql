-- =============================================================================
-- 20261224005200 · Z1 (24.12.2026, compte 4, audit du serveur V3) : LES RÔLES D'UNE PERSONNE, UNE FOIS PAR QUESTION.
-- ÉCRITE SEULEMENT : COORD la pose. AUCUN DROIT NE CHANGE.
--
-- CONSTAT (banc PostgreSQL 17, 1 253 vraies demandes de l'app) :
--   ① hat_recht_fuer(personne, droit) redemandait rollen_von(personne) pour CHAQUE ligne de role_permissions qui porte ce droit ;
--   ② rolle_aus_drole, fix_vertretung_* et hat_recht sont en « language sql » : Postgres 17 les analyse et les planifie à chaque appel (70 à 100 µs) ;
--   ③ app_state_ma_sitzung parcourait toute role_permissions pour un compte Mitarbeiter (ses lignes sont à la fin de la table) ;
--   ④ aktuelle_rollen_enum recalculait les mêmes rôles pour chaque droit demandé dans la même requête.
-- CORRECTIF : ① les rôles sont lus une fois avant la recherche ; ② plpgsql, qui garde le plan ; ③ la recherche passe par l'index
--   (rolle, permission) ; ④ le résultat est gardé pour CET instantané et CE jeton, tant que la transaction n'a rien écrit
--   (la garde de app_state_ma_sitzung, 20261223670000, déjà en production).
-- CE QUI NE CHANGE PAS : signature, volatilité, SECURITY DEFINER, search_path, propriétaire, droits d'exécution, aucune donnée.
-- SÛRETÉ : chaque corps n'est remplacé que si son md5 est celui attendu ; sinon la fonction reste telle quelle, avec un avertissement.
-- ROLLBACK : supabase/rollback/20261224005200_rollen_einmal_1224_inverse.sql
-- BANC : src/__tests__/serveur-1224/rechte-gleich-pglite.test.js
-- =============================================================================
do $lot$
declare
  f     record;
  v_oid oid;
  v_src text;
  v_def text;
begin
  for f in select * from (values
    -- public.aktuelle_rollen_enum()
    ('public.aktuelle_rollen_enum()', '65231b5fc0f652e990d835805d3b8139', 'plpgsql', $koerper$
declare
  v_sig  text;
  v_memo text;
  v_r    text[];
  v_aus  public.rolle[];
begin
  -- Z1 1224 : une fois par instantané et jeton, tant que cette transaction n'a rien écrit (même garde que app_state_ma_sitzung, 20261223670000)
  if pg_current_xact_id_if_assigned() is null then
    v_sig := pg_current_snapshot()::text || '|' || coalesce(current_setting('request.jwt.claims', true), '') || '|'
             || coalesce(current_setting('request.jwt.claim.sub', true), '') || '|';
    v_memo := current_setting('josan.rollen_enum', true);
    if v_memo is not null and left(v_memo, length(v_sig)) = v_sig then return substr(v_memo, length(v_sig) + 1)::public.rolle[]; end if;
  end if;
  v_r := public.aktuelle_rollen();
  v_aus := array(select e from unnest(enum_range(null::public.rolle)) e where e::text = any (v_r));
  if v_sig is not null then perform set_config('josan.rollen_enum', v_sig || v_aus::text, true); end if;
  return v_aus;
end;
$koerper$),
    -- public.app_state_ma_sitzung()
    ('public.app_state_ma_sitzung()', '20647e9f1c90d152f3e8e6d278a071eb', 'plpgsql', $koerper$
-- 20261223670000 : une fois par instantané, personne et jeton (tant que rien n'est écrit)
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_rollen public.rolle[];
  v_sig  text;
  v_memo text;
  v_aus  boolean;
begin
  if v_claims = '' then return false; end if;
  -- Z1 1224 : le souvenir avant la lecture du jeton (il porte le jeton entier et n'est posé qu'après ces deux contrôles)
  if pg_current_xact_id_if_assigned() is null then
    v_sig := pg_current_snapshot()::text || '|' || v_claims || '|';
    v_memo := current_setting('josan.ma_sitzung', true);
    if v_memo = v_sig || 't' then return true; elsif v_memo = v_sig || 'f' then return false; end if;
  end if;
  if coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return false; end if;
  -- EXT-13 : une fois, pas une par ligne de role_permissions (PERF : sans cast, par le PK)
  v_rollen := public.aktuelle_rollen_enum();
  -- Z1 1224 : par l'index (rolle, permission). Avant, la table entière était parcourue pour un rôle dont les lignes sont à la fin.
  if not exists (select 1 from unnest(v_rollen) r(x), lateral (
                   select rp.permission from public.role_permissions rp where rp.rolle = r.x order by rp.permission limit 1) y) then
    v_aus := true;   -- la règle de prod (20261103120000), inchangée
  -- 433010 (k1 S1) : sous read_from[ma:schutz_kontoart] = an, le type de compte décide aussi
  elsif not coalesce((select c.value ->> 'ma:schutz_kontoart' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    v_aus := false;   -- AUS : la prod d'aujourd'hui
  else
    v_aus := v_rollen = array['mitarbeiter']::public.rolle[]
        or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'mitarbeiter');
  end if;
  if v_sig is not null and v_aus is not null then perform set_config('josan.ma_sitzung', v_sig || case when v_aus then 't' else 'f' end, true); end if;
  return v_aus;
end 
$koerper$),
    -- public.fix_vertretung_recht_1217_an()
    ('public.fix_vertretung_recht_1217_an()', '51179299f47a52a2d1cbc154d8f11e97', 'plpgsql', $koerper$
begin
  return coalesce((select c.value ->> 'fix:vertretung_recht_1217' = 'an' from public.app_config c where c.key = 'read_from'), false);
end;
$koerper$),
    -- public.fix_vertretung_rollen_dazu(uuid,text,text[])
    ('public.fix_vertretung_rollen_dazu(uuid,text,text[])', '9c7ca604acc54f0362ad974bea01ca98', 'plpgsql', $koerper$
begin
  -- Z1 1224 : personne à remplacer aujourd'hui (le cas courant) et un seul rôle : rien à réunir ni à trier.
  if coalesce(cardinality(p_rollen), 0) <= 1 and not exists (
       select 1 from public.zwilling_vertretung_recht g
        where g.konto = p_uid and g.entzogen_am is null
          and (now() at time zone 'Europe/Berlin')::date between g.von and g.bis) then
    return array_remove(coalesce(p_rollen, '{}'), null);
  end if;
  return (
  select coalesce(array_agg(distinct r order by r), '{}')
    from (select unnest(p_rollen) as r
          union
          select public.rolle_aus_drole(p_role, g.profil)::text
            from public.zwilling_vertretung_recht g
           where g.konto = p_uid and g.entzogen_am is null
             and (now() at time zone 'Europe/Berlin')::date between g.von and g.bis) x
   where r is not null);
end;
$koerper$),
    -- public.hat_recht(text)
    ('public.hat_recht(text)', 'c7527736758e2ff3ee29349cd0c5d2ec', 'plpgsql', $koerper$
begin
  return public.authorize(p_recht);
end;
$koerper$),
    -- public.hat_recht_fuer(uuid,text)
    ('public.hat_recht_fuer(uuid,text)', '0cf2700d08363d6070c6d953dbe3abce', 'plpgsql', $koerper$
declare
  -- Z1 1224 : les rôles UNE fois. Avant, rollen_von(p_uid) était rejouée pour chaque ligne de role_permissions qui porte ce droit.
  v_rollen text[] := coalesce(public.rollen_von(p_uid), '{}');
begin
  return exists (
    select 1 from public.role_permissions rp
     where rp.permission = p_recht
       and rp.rolle::text = any (v_rollen))
    or /* 420700 je_konto */ (p_recht = 'baustellen.adresse_bearbeiten' and public.rechte_je_konto_gilt_fuer(p_uid, p_recht));
end;
$koerper$),
    -- public.rolle_aus_drole(text,text)
    ('public.rolle_aus_drole(text,text)', '072118b1fe50d485a30a0cb525569916', 'plpgsql', $koerper$
begin
  return case
    when p_role  = 'mitarbeiter'   then 'mitarbeiter'::public.rolle
    when p_drole = 'master'        then 'administrator'::public.rolle
    when p_drole = 'chefin'        then 'geschaeftsfuehrung'::public.rolle
    when p_drole = 'teamleiter'    then 'teamleiter'::public.rolle
    when p_drole = 'einsatzleiter' then 'einsatzleiter'::public.rolle
    when p_drole = 'statistiker'   then 'statistiker'::public.rolle
    when p_drole = 'kraftstoff'    then 'kraftstoff'::public.rolle
    when p_drole = 'fuhrpark'      then 'fuhrpark'::public.rolle
    when p_drole = 'verwaltung'    then 'verwaltung'::public.rolle
    when p_drole = 'lohn'          then 'lohn'::public.rolle
    when p_drole = 'material'      then 'materialwirtschaft'::public.rolle
    when p_drole = 'lnb'           then 'ln_manager'::public.rolle
    when p_drole = 'unterkunft'       then 'unterkunft'::public.rolle
    when p_drole = 'fahrgemeinschaft' then 'fahrgemeinschaft'::public.rolle
    when p_drole = 'projektmanager'   then 'projektmanager'::public.rolle
    when p_drole = 'qm'               then 'qualitaetsmanagement'::public.rolle
    else null
  end;
end;
$koerper$)
  ) w(sig, md5_vorher, sprache, koerper) loop
    v_oid := to_regprocedure(f.sig);
    if v_oid is null then raise warning 'Z1 20261224005200 : % fehlt', f.sig; continue; end if;
    select replace(p.prosrc, E'\r', '') into v_src from pg_catalog.pg_proc p where p.oid = v_oid;
    if v_src = f.koerper then continue; end if;   -- schon da
    if md5(v_src) <> f.md5_vorher then
      raise warning 'Z1 20261224005200 : % n''est pas le corps attendu (md5 %), laissée telle quelle', f.sig, md5(v_src);
      continue;
    end if;
    -- signature, volatilité, SECURITY DEFINER, search_path, propriétaire et droits d'exécution : repris de la base, inchangés
    v_def := pg_catalog.pg_get_functiondef(v_oid);
    v_def := left(v_def, position(E'\nAS $function$' in v_def) - 1);
    execute regexp_replace(v_def, E'\n LANGUAGE [a-z]+\n', E'\n LANGUAGE ' || f.sprache || E'\n') || E'\nAS ' || quote_literal(f.koerper);
  end loop;
end
$lot$;
