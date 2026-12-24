-- Inverse de 20261224005200 (Z1, 24.12.2026) : rend chaque corps au caractère, seulement si le corps en place est celui de la migration.
do $lot$
declare
  f     record;
  v_oid oid;
  v_src text;
  v_def text;
begin
  for f in select * from (values
    -- public.aktuelle_rollen_enum()
    ('public.aktuelle_rollen_enum()', '6f90514e2750823a6a1d37fe1c64edff', 'plpgsql', $koerper$
declare
  v_r text[] := public.aktuelle_rollen();
begin
  return array(select e from unnest(enum_range(null::public.rolle)) e where e::text = any (v_r));
end;
$koerper$),
    -- public.app_state_ma_sitzung()
    ('public.app_state_ma_sitzung()', 'f636c3ab2844f7677ff46a410ee5655b', 'plpgsql', $koerper$
-- 20261223670000 : une fois par instantané, personne et jeton (tant que rien n'est écrit)
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_rollen public.rolle[];
  v_sig  text;
  v_memo text;
  v_aus  boolean;
begin
  if v_claims = '' then return false; end if;
  if coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return false; end if;
  if pg_current_xact_id_if_assigned() is null then
    v_sig := pg_current_snapshot()::text || '|' || v_claims || '|';
    v_memo := current_setting('josan.ma_sitzung', true);
    if v_memo = v_sig || 't' then return true; elsif v_memo = v_sig || 'f' then return false; end if;
  end if;
  -- EXT-13 : une fois, pas une par ligne de role_permissions (PERF : sans cast, par le PK)
  v_rollen := public.aktuelle_rollen_enum();
  if not exists (select 1 from public.role_permissions rp
                  where rp.rolle = any (v_rollen)) then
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
end $koerper$),
    -- public.fix_vertretung_recht_1217_an()
    ('public.fix_vertretung_recht_1217_an()', 'db340fca48f7d74bfca289705aedd5be', 'sql', $koerper$
  select coalesce((select c.value ->> 'fix:vertretung_recht_1217' = 'an' from public.app_config c where c.key = 'read_from'), false);
$koerper$),
    -- public.fix_vertretung_rollen_dazu(uuid,text,text[])
    ('public.fix_vertretung_rollen_dazu(uuid,text,text[])', '8b7509b63b04492e41a1195c0a855389', 'sql', $koerper$
  select coalesce(array_agg(distinct r order by r), '{}')
    from (select unnest(p_rollen) as r
          union
          select public.rolle_aus_drole(p_role, g.profil)::text
            from public.zwilling_vertretung_recht g
           where g.konto = p_uid and g.entzogen_am is null
             and (now() at time zone 'Europe/Berlin')::date between g.von and g.bis) x
   where r is not null;
$koerper$),
    -- public.hat_recht(text)
    ('public.hat_recht(text)', '91a5bc64cf99a30c04c62935e93e8814', 'sql', $koerper$
  select public.authorize(p_recht);
$koerper$),
    -- public.hat_recht_fuer(uuid,text)
    ('public.hat_recht_fuer(uuid,text)', '06cf81b0e42de66b8d94f6849a62fd33', 'sql', $koerper$
  select exists (
    select 1 from public.role_permissions rp
     where rp.permission = p_recht
       and rp.rolle::text = any (coalesce(public.rollen_von(p_uid), '{}')))
    or /* 420700 je_konto */ (p_recht = 'baustellen.adresse_bearbeiten' and public.rechte_je_konto_gilt_fuer(p_uid, p_recht));
$koerper$),
    -- public.rolle_aus_drole(text,text)
    ('public.rolle_aus_drole(text,text)', '9f785127e10d7b8ea284357f0094a006', 'sql', $koerper$
  select case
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
    -- 03.09.2026 — LES TROIS QUE LE n°389 N'AVAIT PAS PU CONNAÎTRE. Valeurs
    -- d'enum créées le 09.08 (20260809000000), correspondance tranchée le
    -- même jour (20260809000100) : le même mot des deux côtés.
    when p_drole = 'unterkunft'       then 'unterkunft'::public.rolle
    when p_drole = 'fahrgemeinschaft' then 'fahrgemeinschaft'::public.rolle
    when p_drole = 'projektmanager'   then 'projektmanager'::public.rolle
    -- 01.10.2026 — LE QUINZIÈME. Valeur d'enum créée par le fichier
    -- précédent. Sans cette ligne, un compte portant ce profil tombait sur
    -- `else null` et n'avait AUCUN droit : le profil aurait vécu dans les
    -- menus et n'aurait rien lu.
    when p_drole = 'qm'               then 'qualitaetsmanagement'::public.rolle
    else null
  end;
$koerper$)
  ) w(sig, md5_vorher, sprache, koerper) loop
    v_oid := to_regprocedure(f.sig);
    if v_oid is null then raise warning 'Z1 20261224005200 inverse : % fehlt', f.sig; continue; end if;
    select replace(p.prosrc, E'\r', '') into v_src from pg_catalog.pg_proc p where p.oid = v_oid;
    if v_src = f.koerper then continue; end if;   -- schon da
    if md5(v_src) <> f.md5_vorher then
      raise warning 'Z1 20261224005200 inverse : % n''est pas le corps attendu (md5 %), laissée telle quelle', f.sig, md5(v_src);
      continue;
    end if;
    -- signature, volatilité, SECURITY DEFINER, search_path, propriétaire et droits d'exécution : repris de la base, inchangés
    v_def := pg_catalog.pg_get_functiondef(v_oid);
    v_def := left(v_def, position(E'\nAS $function$' in v_def) - 1);
    execute regexp_replace(v_def, E'\n LANGUAGE [a-z]+\n', E'\n LANGUAGE ' || f.sprache || E'\n') || E'\nAS ' || quote_literal(f.koerper);
  end loop;
end
$lot$;
