-- =============================================================================
-- R3.2 (27.10.2026) — INTÉGRATION 3.1 → 3.2 : LA PROJECTION DE LECTURE ET LA
-- PROJECTION PAR CHAMP SE COMPLÈTENT
-- =============================================================================
-- BEFUND (bancs r32-feldprojektion-* sur integration/r32, après 040750–040790) :
-- les lignes state:antraege, state:sonstige_antraege et app:stammdaten sont
-- cachées à la plupart des profils ; le client lit et écrit alors par
-- app_state_eigen_lesen / _schreiben (kvEigen.js). Trois écarts avec la
-- projection par champ (trg_17_app_state_feldprojektion, 020000–020400) :
--  ① un champ caché reprenait TOUJOURS la valeur du serveur : la décision
--    « abgelehnt, grund » d'un Krank par la Lohnbuchhaltung, l'AU déposée par
--    l'Unterkunft se perdaient sans bruit ; un dispoPin posé sans config.write
--    passait « inchangé » au lieu du refus d'avant 3.1 ;
--  ② app_state_eigen_schreiben ne connaissait que la matrice : la part qu'un
--    groupe `oeffnet` donne (kraftstoff : fuelParameter, lohn : vertrag) était
--    refusée, alors que app_state_schreibbar l'accorde (020400) ;
--  ③ la RPC écrivait la valeur non projetée : app_state_schreibrechte_garde_trg
--    (avant trg_17) voyait l'effacement de ce que la session ne tient pas.
--
-- LE GESTE (rien n'est élargi à la lecture ; app_state_eigen_ohne et la règle
-- « entfernen » de 040820 restent intactes — elles restaurent toujours) :
--  ① deux marques de règle « ohne », valeur = la clé, actives à l'ÉCRITURE et
--    sous projection par champ ARMÉE seulement (app_state_feld_scharf) :
--    « durch »  : un champ caché ENVOYÉ est gardé, trg_17 le juge (part tenue :
--                 passe ; sinon 42501) ; ABSENT, il reprend le serveur. Une
--                 seule règle : state:antraege, Krank d'un autre sans
--                 personal.gesundheit_lesen (detail, grund, fileId, fname,
--                 auNachgereicht) — le domaine abwesenheit les écrit ;
--    « streng » : un champ réservé envoyé autrement que le serveur le tient :
--                 42501. app:stammdaten dispoPin et rollen (la règle
--                 config.write est scindée ; le PIN d'une fiche tombe toujours
--                 sans bruit : Verwaltung crée une fiche avec PIN, la fiche
--                 passe, le PIN non — trg_17 ne le protège pas, il est dans la
--                 fiche). La liste blanche « ! » et le masque « champ=valeur »
--                 (Krank → abwesend) reprennent toujours le serveur ;
--  ② la porte de la clé entière suit app_state_schreibbar : matrice OU
--    app_state_feld_oeffnet ;
--  ③ sous projection armée, la RPC projette par champ AVANT l'update (comme
--    l'upsert REST, que trg_17 projette dès sa phase INSERT) ; trg_17 juge après.
--  ④ trg_17 se tait aussi sans compte (auth.uid() nul), comme les autres gardes
--    W4 : un script de service écrit la ligne entière, rien ne se perd.
-- Le corps de app_state_eigen_schreiben part de 040820 (RLS-Lesen, Personalakte-
-- QM : v_spec || _schluessel), sans effet là où 040820 n'est pas encore joué.
-- DÉPLOIEMENT : ORDRE 20261027040820 → 20261028020700. Si 040820 arrive APRÈS
-- (train de la Rechte-Einheit), il écrase la porte ② et la projection ③ :
-- rejouer alors 020700 (create or replace, rejouable).

-- Les marques ① se posent par update de app_state_eigen_spec (fin du fichier) ;
-- rejouer est sans effet (la règle déjà scindée ne correspond plus).
--
-- ROLLBACK : rejouer app_state_pfad_ohne de 20261027040770, app_state_eigen_
--   schreiben de 20261027040820 (sinon 040770), app_state_feldprojektion_garde
--   de 20261028020000 ; retirer « durch »/« streng » des specs
--   (update public.app_state_eigen_spec set spec = … - 'durch' …).
-- =============================================================================

create or replace function public.app_state_feld_scharf(p_key text)
returns boolean
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select p_key is not null
     and coalesce((select f.scharf from public.app_state_feldprojektion f
                    where f.grundschluessel = public.app_state_grundschluessel(p_key)), false)
     and coalesce((select s.feld_scharf from public.app_state_ma_schalter s limit 1), false);
$$;
revoke all on function public.app_state_feld_scharf(text) from public, anon;
grant execute on function public.app_state_feld_scharf(text) to authenticated, service_role;

create or replace function public.app_state_pfad_ohne(p_neu jsonb, p_alt jsonb, p_pfad text[], p_ids text[],
                                                      p_regel jsonb)
returns jsonb
language plpgsql
stable
set search_path to 'public', 'pg_temp'
as $$
declare
  h    text;
  rest text[];
  aus  jsonb;
  k    text;
  e    jsonb;
  a    jsonb;
  i    bigint;
  mein boolean;
  nur  text[];
begin
  if p_neu is null or coalesce(array_length(p_pfad, 1), 0) = 0 then return p_neu; end if;
  h := p_pfad[1];
  rest := p_pfad[2:];
  if array_length(p_pfad, 1) = 1 then
    if jsonb_typeof(p_neu) <> 'object' then return p_neu; end if;
    if position('=' in h) > 1 then
      -- 27.10.2026 : « champ=valeur » — à la LECTURE le champ montre la valeur
      -- (Krank → abwesend) ; à l'écriture il reprend la valeur du serveur.
      k := split_part(h, '=', 1);
      if not (p_neu ? k) then return p_neu; end if;
      if coalesce((p_regel ->> 'lesen')::boolean, false) then
        return p_neu || jsonb_build_object(k, substr(h, length(k) + 2));
      end if;
      if jsonb_typeof(p_alt) = 'object' and p_alt ? k then
        return p_neu || jsonb_build_object(k, p_alt -> k);
      end if;
      return p_neu;
    end if;
    if left(h, 1) = '!' then
      -- 27.10.2026 : liste blanche — ces champs restent, le reste revient du serveur.
      nur := string_to_array(substr(h, 2), ',');
      aus := coalesce((select jsonb_object_agg(x.key, x.value) from jsonb_each(p_neu) x where x.key = any(nur)), '{}');
      if jsonb_typeof(p_alt) = 'object' then
        aus := coalesce((select jsonb_object_agg(x.key, x.value) from jsonb_each(p_alt) x where not (x.key = any(nur))), '{}') || aus;
      end if;
      return aus;
    end if;
    -- 27.10.2026 (R3.2, 020700) : « durch » / « streng » nomment la clé ; ils
    -- n'agissent qu'à l'ÉCRITURE et sous projection par champ ARMÉE.
    if not coalesce((p_regel ->> 'lesen')::boolean, false) and p_neu ? h then
      -- « streng » : un champ réservé envoyé autrement que le serveur le tient
      -- est un geste interdit, pas un oubli : 42501.
      if public.app_state_feld_scharf(p_regel ->> 'streng')
         and (p_neu -> h) is distinct from (case when jsonb_typeof(p_alt) = 'object' then p_alt -> h end) then
        raise exception 'Keine Berechtigung — % ändert nur, wer das Recht dazu hat', h using errcode = '42501';
      end if;
      -- « durch » : l'écran n'a jamais reçu ce champ ; l'envoyer est une
      -- écriture voulue, que trg_17_app_state_feldprojektion juge.
      if public.app_state_feld_scharf(p_regel ->> 'durch') then
        return p_neu;
      end if;
    end if;
    aus := p_neu - h;
    if jsonb_typeof(p_alt) = 'object' and p_alt ? h then
      aus := aus || jsonb_build_object(h, p_alt -> h);
    end if;
    return aus;
  end if;
  if h in ('*', '*fremd') then
    if jsonb_typeof(p_neu) = 'object' then
      aus := '{}';
      for k, e in select * from jsonb_each(p_neu) loop
        aus := aus || jsonb_build_object(k, case when h = '*fremd' and (k = any(coalesce(p_ids, '{}'))
                                                    or ('email:' || lower(btrim(k))) = any(coalesce(p_ids, '{}'))) then e
                 else public.app_state_pfad_ohne(e, case when jsonb_typeof(p_alt) = 'object' then p_alt -> k end, rest, p_ids, p_regel) end);
      end loop;
      return aus;
    elsif jsonb_typeof(p_neu) = 'array' then
      aus := '[]';
      for e, i in select x, n from jsonb_array_elements(p_neu) with ordinality as t(x, n) loop
        a := null;
        if jsonb_typeof(p_alt) = 'array' then
          if jsonb_typeof(e) = 'object' and nullif(e ->> 'id', '') is not null then
            select y into a from jsonb_array_elements(p_alt) y
             where jsonb_typeof(y) = 'object' and y ->> 'id' = e ->> 'id' limit 1;
          else
            a := p_alt -> (i - 1)::int;
          end if;
        end if;
        -- « *fremd » : une entrée à moi reste entière (règle « eigen » : maId, nom ;
        -- sinon id ou e-mail) ; « wenn » : la règle ne touche que les entrées qui le portent.
        mein := h = '*fremd' and jsonb_typeof(e) = 'object'
                and case when p_regel ? 'eigen'
                         then public.app_state_ohne_mein(e, p_regel -> 'eigen', p_ids, p_regel ->> 'name')
                              or (a is not null and public.app_state_ohne_mein(a, p_regel -> 'eigen', p_ids, p_regel ->> 'name'))
                         else coalesce(e ->> 'id', '') = any(coalesce(p_ids, '{}'))
                              or ('email:' || lower(btrim(coalesce(e ->> 'email', '')))) = any(coalesce(p_ids, '{}')) end;
        if mein or (p_regel ? 'wenn' and not (e @> (p_regel -> 'wenn') or coalesce(a @> (p_regel -> 'wenn'), false))) then
          aus := aus || jsonb_build_array(e);
          continue;
        end if;
        aus := aus || jsonb_build_array(public.app_state_pfad_ohne(e, a, rest, p_ids, p_regel));
      end loop;
      return aus;
    end if;
    return p_neu;
  end if;
  if jsonb_typeof(p_neu) = 'object' and p_neu ? h then
    return jsonb_set(p_neu, array[h], public.app_state_pfad_ohne(p_neu -> h,
             case when jsonb_typeof(p_alt) = 'object' then p_alt -> h end, rest, p_ids, p_regel));
  end if;
  return p_neu;
end;
$$;

revoke all on function public.app_state_pfad_ohne(jsonb, jsonb, text[], text[], jsonb) from public, anon;
grant execute on function public.app_state_pfad_ohne(jsonb, jsonb, text[], text[], jsonb) to authenticated, service_role;

create or replace function public.app_state_eigen_schreiben(p_key text, p_wert text, p_version bigint)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_spec  jsonb;
  v_row   record;
  v_voll  jsonb;
  v_neu   jsonb;
  v_ids   text[] := public.app_state_eigene_ids();
  v_name  text := public.app_state_eigener_name();
  v_aus   jsonb;
  v_teile boolean;
  v_halt  text[];
  v_proj  jsonb;
begin
  if auth.uid() is null then
    raise exception 'app_state_eigen_schreiben : pas de session' using errcode = '42501';
  end if;
  select s.spec into v_spec from public.app_state_eigen_spec s
   where s.grundschluessel = public.app_state_grundschluessel(p_key);
  if v_spec is null
     or (v_spec ? 'lesen_mit' and not public.app_state_lese_recht(v_spec ->> 'lesen_mit')) then
    raise exception 'app_state_eigen_schreiben : % n''a pas de part' , p_key using errcode = '42501';
  end if;
  -- 27.10.2026 — « ganz_mit » : qui le porte écrit la clé entière (moins « ohne »),
  -- jugé par la matrice d'écriture comme une clé sans « teile ».
  v_teile := v_spec ? 'teile' and not (v_spec ? 'ganz_mit' and public.app_state_lese_recht(v_spec ->> 'ganz_mit'));
  if not v_teile
     and ((not (v_spec ? 'ganz_mit') and coalesce(v_spec ->> 'schreiben', 'nein') <> 'ganz')
          -- R3.2 (020700) : comme app_state_schreibbar (020400), la part d'un groupe `oeffnet`
          or not (coalesce(public.app_state_matrix_urteil(p_key), true)
                  or public.app_state_feld_oeffnet(p_key))) then
    raise exception 'app_state_eigen_schreiben : % ne s''ecrit pas ainsi', p_key using errcode = '42501';
  end if;
  begin v_neu := p_wert::jsonb; exception when others then
    raise exception 'app_state_eigen_schreiben : valeur illisible' using errcode = '22023';
  end;
  select a.value, a.version into v_row from public.app_state a where a.key = p_key for update;
  if not found then
    v_neu := public.app_state_eigen_ohne(v_spec || jsonb_build_object('_schluessel', p_key), v_neu, null, false);
    v_aus := case when v_teile then public.app_state_eigen_mischen(v_spec, '{}', v_neu, v_ids, v_name) else v_neu end;
    insert into public.app_state (key, value, version, updated_at) values (p_key, v_aus::text, 1, now());
    return jsonb_build_object('version', 1);
  end if;
  if p_version is not null and v_row.version is distinct from p_version then
    raise exception 'Kollision: %', p_key using errcode = 'PT409';
  end if;
  begin v_voll := v_row.value::jsonb; exception when others then
    raise exception 'app_state_eigen_schreiben : % illisible au serveur', p_key using errcode = '22023';
  end;
  v_neu := public.app_state_eigen_ohne(v_spec || jsonb_build_object('_schluessel', p_key), v_neu, v_voll, false);
  v_aus := case when v_teile then public.app_state_eigen_mischen(v_spec, v_voll, v_neu, v_ids, v_name) else v_neu end;
  -- R3.2 (020700) : la valeur arrive projetée par champ, comme l'upsert REST que
  -- trg_17 projette dès sa phase INSERT — sans quoi une garde qui passe avant
  -- trg_17 (app_state_schreibrechte_garde_trg) juge ce que la session ne tient
  -- pas. Rien hors de la part : trg_17 juge ensuite (et refuse le geste vide).
  if public.app_state_feld_scharf(p_key) and not public.app_state_ma_sitzung() then
    v_halt := public.app_state_feld_halt(public.app_state_grundschluessel(p_key));
    if coalesce(cardinality(v_halt), 0) > 0 and not ('ganz' = any (v_halt)) then
      v_proj := public.app_state_feld_projizieren(
        (select f.form from public.app_state_feldprojektion f
          where f.grundschluessel = public.app_state_grundschluessel(p_key)), v_voll, v_aus, v_halt);
      if v_proj is distinct from v_voll then v_aus := v_proj; end if;
    end if;
  end if;
  if v_aus is not distinct from v_voll then
    return jsonb_build_object('version', v_row.version, 'unveraendert', true);
  end if;
  update public.app_state set value = v_aus::text, version = coalesce(v_row.version, 0) + 1, updated_at = now()
   where key = p_key;
  return jsonb_build_object('version', coalesce(v_row.version, 0) + 1);
end;
$$;
revoke all on function public.app_state_eigen_schreiben(text, text, bigint) from public, anon;
grant execute on function public.app_state_eigen_schreiben(text, text, bigint) to authenticated, service_role;

-- ④ trg_17 : sans compte, la base se tait.
create or replace function public.app_state_feldprojektion_garde()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_claims   text := coalesce(current_setting('request.jwt.claims', true), '');
  v_gk       text;
  v_def      record;
  v_alt_text text;
  v_alt      jsonb;
  v_neu      jsonb;
  v_halt     text[];
  v_drole    text;
  v_erg      jsonb;
begin
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return new; end if;
  -- 27.10.2026 (020700) : sans compte (claims sans sub), pas de session à projeter —
  -- comme les autres gardes W4 ; un script de service écrit la ligne entière.
  if auth.uid() is null then return new; end if;
  v_gk := public.app_state_grundschluessel(new.key);
  select f.form, f.leer, f.still_ergaenzt into v_def from public.app_state_feldprojektion f where f.grundschluessel = v_gk and f.scharf;
  if not found then return new; end if;
  if not coalesce((select s.feld_scharf from public.app_state_ma_schalter s limit 1), false) then return new; end if;
  -- le Mitarbeiter est jugé par trg_15, entrée par entrée
  if public.app_state_ma_sitzung() then return new; end if;

  v_alt_text := case when tg_op = 'UPDATE' then old.value
                     else (select s.value from public.app_state s where s.key = new.key) end;
  begin
    v_alt := v_alt_text::jsonb;
    v_neu := new.value::jsonb;
  exception when others then
    raise exception 'Keine Berechtigung — der Speicher ist nicht lesbar, es wird nichts geschrieben'
      using errcode = '42501';
  end;
  if v_alt is null or v_alt = 'null'::jsonb then v_alt := v_def.leer; v_alt_text := null; end if;
  if v_neu = 'null'::jsonb then v_neu := null; end if;
  if v_alt is not distinct from v_neu then return new; end if;

  v_halt := public.app_state_feld_halt(v_gk);
  if 'ganz' = any (v_halt) then return new; end if;
  if coalesce(cardinality(v_halt), 0) = 0 then
    v_drole := public.app_state_drole();
    -- hors session Dispo et sans permission nommée : la base se tait, comme
    -- la matrice (app_state_matrix_urteil) et trg_16
    if v_drole is null or not exists (select 1 from public.app_state_dispo_profil p where p.drole = v_drole) then
      return new;
    end if;
    raise exception 'Keine Berechtigung — kein Schreibbereich für %', v_gk using errcode = '42501';
  end if;

  v_erg := public.app_state_feld_projizieren(v_def.form, v_alt, v_neu, v_halt);
  if v_erg is not distinct from v_neu then return new; end if;
  if v_erg is not distinct from v_alt then
    if v_def.still_ergaenzt and public.app_state_feld_nur_ergaenzt(v_alt, v_neu) then
      new.value := coalesce(v_alt_text, v_alt::text);
      return new;
    end if;
    raise exception 'Keine Berechtigung — diese Änderung an % gehört nicht zum eigenen Schreibbereich', v_gk
      using errcode = '42501';
  end if;
  new.value := v_erg::text;
  return new;
end $function$;


revoke all on function public.app_state_feldprojektion_garde() from public, anon, authenticated;

-- ① « durch » : le Krank d'un autre, domaine abwesenheit.
update public.app_state_eigen_spec
   set spec = jsonb_set(spec, '{ohne}', (
         select jsonb_agg(case when r ->> 'recht' = 'personal.gesundheit_lesen'
                               then r || '{"durch": "state:antraege"}'::jsonb else r end order by n)
           from jsonb_array_elements(spec -> 'ohne') with ordinality as t(r, n)))
 where grundschluessel = 'state:antraege' and jsonb_typeof(spec -> 'ohne') = 'array';

-- ① « streng » : dispoPin et rollen ; le PIN des fiches comme avant (règle scindée).
update public.app_state_eigen_spec
   set spec = jsonb_set(spec, '{ohne}', (
         select jsonb_agg(x order by n, m)
           from jsonb_array_elements(spec -> 'ohne') with ordinality as t(r, n)
          cross join lateral (
            select 1 as m, case when r -> 'pfade' = '[["dispoPin"], ["rollen"], ["mitarbeiter", "*", "pin"]]'::jsonb
                                then r || '{"streng": "app:stammdaten", "pfade": [["dispoPin"], ["rollen"]]}'::jsonb
                                else r end as x
            union all
            select 2, r || '{"pfade": [["mitarbeiter", "*", "pin"]]}'::jsonb
             where r -> 'pfade' = '[["dispoPin"], ["rollen"], ["mitarbeiter", "*", "pin"]]'::jsonb) z))
 where grundschluessel = 'app:stammdaten' and jsonb_typeof(spec -> 'ohne') = 'array';
