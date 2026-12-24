-- Inverse de 20261224005300 (Z1, 24.12.2026) : rend chaque corps au caractère, seulement si le corps en place est celui de la migration.
do $lot$
declare
  f     record;
  v_oid oid;
  v_src text;
  v_def text;
begin
  for f in select * from (values
    -- public._dispo_dispomsgs_testkonto_zu(text)
    ('public._dispo_dispomsgs_testkonto_zu(text)', 'e792add6e3882aeca7b064a3ae0bd72b', 'plpgsql', $koerper$#variable_conflict use_column
begin return ( /* SRV2 20261223621000 : le texte d'hier, mot pour mot */
  select public.app_state_grundschluessel(p_key) = 'state:dispomsgs'
     and exists (select 1 from public.profiles p where p.id = auth.uid() and public.ist_testkonto(p.email))
/* SRV2 ende */ );
end;$koerper$),
    -- public.app_state_datei_waise_urteil(text)
    ('public.app_state_datei_waise_urteil(text)', 'a248ce521667d6d8b85332a85876e67b', 'plpgsql', $koerper$
declare
  v_drole text;
  v_autor uuid;
begin
  if not public.app_state_datei_waise_an() then return null; end if;          -- AUS : comme aujourd'hui
  if public.app_state_grundschluessel(p_key) not like 'file:%' then return null; end if;
  v_drole := public.app_state_drole();
  if v_drole is null or not exists (select 1 from public.app_state_dispo_profil d where d.drole = v_drole) then
    return null;                                                               -- hors session Dispo
  end if;
  select w.autor into v_autor from public.app_state_datei_waise w where w.key = p_key and w.waise;
  if not found then return null; end if;                                       -- pas marqué : inchangé
  return coalesce(v_autor = auth.uid(), false) or public.authorize('sonder.vollzugriff');
end;
$koerper$),
    -- public.app_state_lesbar(text)
    ('public.app_state_lesbar(text)', '6f40140ff693d8bc42d8e3f0b510bf17', 'plpgsql', $koerper$#variable_conflict use_column
begin if public.planspiel_liest_schluessel(p_key) /* 659100 */ then return true; end if; return ( /* SRV2 20261223621000 : le texte d'hier, mot pour mot */
  select case when public.c15_tuer_zu('e20') and public.app_state_grundschluessel(p_key) = 'state:finanzen'
                   then public.authorize('rentabilitaet.select')
                    and coalesce(public.app_state_ma_lese_urteil(p_key),
                                 public.app_state_lese_urteil(p_key), true)
              when public.app_state_grundschluessel(p_key) = 'state:lohnsaetze'
                   then public.authorize('lohnsatz.select') and public.app_state_lohn_enger(p_key)
              when public.app_state_grundschluessel(p_key) = 'state:lohnkosten'
                   then public.authorize('lohn.select') or public.authorize('personalkosten.select')
              when public.app_state_ist_lohn(p_key)
                   then public.authorize('lohn.select') and public.app_state_lohn_enger(p_key)
              when public.app_state_ist_personal(p_key) then public.authorize('personal.select')
              when /* 20261122110000 g10kv */ starts_with(p_key, 'state:eventlog') and public.verlauf_kv_fix_verdeckt_1122(p_key)
                   then false   -- read_from["verlauf:lohn_verdeckt_kv_1122"] = "an" : tranche du journal qui porte un Fixgehalt, lecteur sans lohn.betraege_lesen
              when /* 20261111429930 */ public.app_state_grundschluessel(p_key) = 'state:smart-bilanz'
                   and public.smart_bilanz_lesen_recht_an()
                   then public.authorize('sonder.josan_bilanz')
                    and coalesce(public.app_state_ma_lese_urteil(p_key),
                                 public.app_state_ma_lesen_urteil(p_key),
                                 public.app_state_lese_urteil(p_key), true)
              -- r35 : die MA-Sitzung liest ihre Projektion (app_state_eigen_lesen) ; sonst das
              -- Leseurteil ; sonst offen. PERF 03.11 : coalesce, jedes Teilurteil höchstens EINMAL.
              -- S1 03.11 : dahinter die Weißliste der MA-Sitzung (null ausser lesen_scharf).
              else coalesce(public.app_state_ma_lese_urteil(p_key),
                            public.app_state_ma_lesen_urteil(p_key),
                            public.app_state_lese_urteil(p_key), public.app_state_datei_waise_urteil(p_key) /* WAISE 13.11 */, public.app_state_fileindex_dispo_urteil(p_key) /* 20261113432350 */, public.app_state_lese_rest_urteil(p_key) /* 20261111429500 AUS-06 */, true) end
/* SRV2 ende */ );
end;$koerper$),
    -- public.app_state_lese_recht(text)
    ('public.app_state_lese_recht(text)', 'be4b3f4282aaadcb673c0f79ddca03f0', 'plpgsql', $koerper$#variable_conflict use_column
begin return ( /* SRV2 20261223621000 : le texte d'hier, mot pour mot */
  select exists (
    select 1 from unnest(string_to_array(coalesce(p_permission, ''), '|')) as t(p)
     where btrim(t.p) <> ''
       and case when btrim(t.p) in ('antraege.motiv_urlaub', 'antraege.motiv_sonstige')
                then public.antraege_motiv_recht(substr(btrim(t.p), 16))   -- 17.11.2026 (20261118090000)
                else public.authorize(btrim(t.p)) end)
/* SRV2 ende */ );
end;$koerper$),
    -- public.app_state_lese_rest_recht(text)
    ('public.app_state_lese_rest_recht(text)', 'b979286595fc5bd0daaef3ea3794baee', 'plpgsql', $koerper$#variable_conflict use_column
begin return ( /* SRV2 20261223621000 : le texte d'hier, mot pour mot */
  select r.permission
    from public.app_state_lese_rest r, (select public.app_state_grundschluessel(p_key) as k) g
   where r.muster = g.k
      or (right(r.muster, 1) = '*' and left(g.k, length(r.muster) - 1) = left(r.muster, length(r.muster) - 1))
   order by (r.muster = g.k) desc, length(r.muster) desc
   limit 1
/* SRV2 ende */ );
end;$koerper$),
    -- public.app_state_lese_rest_urteil(text)
    ('public.app_state_lese_rest_urteil(text)', 'b1d91369036816633c85ebef163b38db', 'plpgsql', $koerper$
declare
  v_drole text;
  v_recht text;
begin
  if coalesce((select c.value ->> 'app_state.lesbar_ohne_else' from public.app_config c
                where c.key = 'read_from' and jsonb_typeof(c.value) = 'object'), '') <> 'ein' then
    return null;   -- AUS : muet, le « true » d'aujourd'hui décide
  end if;
  v_drole := public.app_state_drole();
  if v_drole is null or not exists (select 1 from public.app_state_dispo_profil d where d.drole = v_drole) then
    return null;   -- hors session Dispo (MA, service, anonyme) : inchangé
  end if;
  v_recht := public.app_state_lese_rest_recht(p_key);
  if v_recht is null then return false; end if;
  if v_recht = '*' then return true; end if;
  return public.app_state_lese_recht(v_recht);
end;
$koerper$),
    -- public.app_state_lese_urteil(text)
    ('public.app_state_lese_urteil(text)', 'dd3524623d370019ceece4c9c1ac4ab5', 'plpgsql', $koerper$#variable_conflict use_column
begin return ( /* SRV2 20261223621000 : le texte d'hier, mot pour mot */
  select case when public.c15_e19_01_urteil(p_key, false) is false then false
  else (
  select case when public._dispo_dispomsgs_testkonto_zu(p_key) then false
  else (
  select case when public.c15_e19_urteil(p_key) is false then false
  else (
  with g as (
    select case when public.app_state_grundschluessel(p_key) like 'backup:vor_wiederherstellung:t:%'
                then 'backup:vor_wiederherstellung:latest'
                else public.app_state_grundschluessel(p_key) end as k
  )
  select coalesce(
           case when g.k like 'file:%'
                then coalesce(public.app_state_datei_urteil(p_key), public.app_state_datei_gesundheit(p_key)) end,
           case when m.grundschluessel is null then null
                when not m.scharf             then null
                else public.app_state_lese_recht(m.permission) end)
    from g
    left join lateral (
      select lm.grundschluessel, lm.permission, lm.scharf
        from public.app_state_lesematrix lm
       where lm.grundschluessel = g.k
          or (right(lm.grundschluessel, 1) = '*'
              and left(g.k, length(lm.grundschluessel) - 1) = left(lm.grundschluessel, length(lm.grundschluessel) - 1))
       order by (lm.grundschluessel = g.k) desc, length(lm.grundschluessel) desc
       limit 1) m on true
  ) end
  ) end
  ) end
/* SRV2 ende */ );
end;$koerper$),
    -- public.app_state_lohn_enger(text)
    ('public.app_state_lohn_enger(text)', '0554118bfb6c98430e8dfe7d148632d1', 'plpgsql', $koerper$#variable_conflict use_column
begin return ( /* SRV2 20261223621000 : le texte d'hier, mot pour mot */
  select coalesce(public.app_state_lese_urteil(p_key), true)
/* SRV2 ende */ );
end;$koerper$),
    -- public.app_state_ma_lese_urteil(text)
    ('public.app_state_ma_lese_urteil(text)', 'df3e9d39e3a107c6d8726010a4e2e89d', 'plpgsql', $koerper$#variable_conflict use_column
begin return ( /* SRV2 20261223621000 : le texte d'hier, mot pour mot */
  select case when public.app_state_ma_verborgen(p_key) then false
              when public.c15_tuer_zu('e16') and public.c15_e16_schluessel(p_key)
                   and public.app_state_ma_sitzung()
                   and not public.c15_e16_dokp_beteiligt(p_key) then false end
/* SRV2 ende */ );
end;$koerper$),
    -- public.app_state_ma_lesen_urteil(text)
    ('public.app_state_ma_lesen_urteil(text)', '7f0eb1ae73660c744fdbe2ce270a763c', 'plpgsql', $koerper$
declare
  v_gk     text;
  v_regel  text;
  v_claims text;
  v_merk   text;
  v_ma     boolean;
begin
  -- AUS (défaut) : muet — lesbar juge comme avant.
  if not coalesce((select s.lesen_scharf from public.app_state_ma_schalter s limit 1), false) then return null; end if;
  -- PERF (mesure S1) : la règle d'abord — « teil » est muet pour tous, sans juger la session.
  v_gk := public.app_state_grundschluessel(p_key);
  select l.regel into v_regel from public.app_state_ma_leseliste l
   where l.muster = v_gk
      or (right(l.muster, 1) = '*' and left(v_gk, length(l.muster) - 1) = left(l.muster, length(l.muster) - 1))
   order by (l.muster = v_gk) desc, length(l.muster) desc
   limit 1;
  if v_regel = 'teil' then return null; end if;
  -- PERF (mesure S1) : app_state_ma_sitzung() une fois par transaction (une requête PostgREST), pas une
  -- par ligne. Le souvenir est local à la transaction et lié aux claims mot pour mot : d'autres claims,
  -- un autre souvenir. Seul du SQL de la même session peut poser ce réglage (PostgREST ne pose que
  -- request.*) ; il est effacé en fin de transaction.
  v_claims := coalesce(current_setting('request.jwt.claims', true), '');
  v_merk := coalesce(current_setting('app_state.s1_ma_sitzung', true), '');
  if v_merk = v_claims || '#t' then v_ma := true;
  elsif v_merk = v_claims || '#f' then v_ma := false;
  else
    v_ma := public.app_state_ma_sitzung();
    perform set_config('app_state.s1_ma_sitzung', v_claims || case when v_ma then '#t' else '#f' end, true);
  end if;
  if not v_ma then return null; end if;
  if v_regel = 'zu' then return false; end if;
  if v_regel = 'offen' then return true; end if;
  -- participant / sa pièce : null — les urteile d'aujourd'hui (Lesematrix, fichiers de santé…) jugent
  -- encore ; sinon : non.
  if v_regel = 'beteiligt' then return case when public.app_state_ma_lese_beteiligt(p_key) then null else false end; end if;
  if v_regel = 'eigene_datei' then return case when public.app_state_ma_lese_datei(p_key) then null else false end; end if;
  -- sa part : les urteile d'aujourd'hui décident (ligne entière ou part par la RPC).
  if public.app_state_eigen_spec_von(v_gk) is not null then return null; end if;
  -- ce qu'il écrit, il le lit (le client relit la ligne avant son compare-and-swap).
  if exists (select 1 from public.app_state_ma_schreibregel r
              where r.muster = v_gk
                 or (right(r.muster, 1) = '*' and left(v_gk, length(r.muster) - 1) = left(r.muster, length(r.muster) - 1))) then
    return true;
  end if;
  return false;
end;
$koerper$),
    -- public.c15_tuer_zu(text)
    ('public.c15_tuer_zu(text)', '8cd67ede58f9d14ac62da71e7bf791f7', 'plpgsql', $koerper$#variable_conflict use_column
begin return ( /* SRV2 20261223621000 : le texte d'hier, mot pour mot */
  select coalesce((select s.scharf from public.app_state_c15_schalter s where s.tuer = p_tuer), false)
/* SRV2 ende */ );
end;$koerper$)
  ) w(sig, md5_vorher, sprache, koerper) loop
    v_oid := to_regprocedure(f.sig);
    if v_oid is null then raise warning 'Z1 20261224005300 inverse : % fehlt', f.sig; continue; end if;
    select replace(p.prosrc, E'\r', '') into v_src from pg_catalog.pg_proc p where p.oid = v_oid;
    if v_src = f.koerper then continue; end if;   -- schon da
    if md5(v_src) <> f.md5_vorher then
      raise warning 'Z1 20261224005300 inverse : % n''est pas le corps attendu (md5 %), laissée telle quelle', f.sig, md5(v_src);
      continue;
    end if;
    -- signature, volatilité, SECURITY DEFINER, search_path, propriétaire et droits d'exécution : repris de la base, inchangés
    v_def := pg_catalog.pg_get_functiondef(v_oid);
    v_def := left(v_def, position(E'\nAS $function$' in v_def) - 1);
    execute regexp_replace(v_def, E'\n LANGUAGE [a-z]+\n', E'\n LANGUAGE ' || f.sprache || E'\n') || E'\nAS ' || quote_literal(f.koerper);
  end loop;
end
$lot$;
