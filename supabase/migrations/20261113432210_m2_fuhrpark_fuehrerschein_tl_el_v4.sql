-- =============================================================================
-- M2.chef-serveur-2 · 12.11.2026 — FUITE DES PERMIS : Teamleiter et
-- Einsatzleiter voient la CLASSE et la VALIDITÉ d'un permis, sans le numéro
-- ni les coûts de véhicule (décision du propriétaire, M2 16:00Z). La même
-- règle couvre les cinq profils qui ne lisent que la part « dispo ».
-- v4 (M2.s-wagons37a, 13.11.2026, décision M2 03:50Z) de 20261112431500 v3
-- (f166500f, jamais posée, gardée telle quelle sur m2/fuehrerschein-tl-el-1112).
-- SEULE DIFFÉRENCE : aucun droit n'est plus refusé PAR NOM DE RÔLE dans le code
-- (Rechte-Regel ③, banc rechte/rollen-inventar-wache). La v3 calculait
-- fuhrpark.voll_lesen / fuhrpark.kosten_lesen par une fonction « sauf teamleiter
-- et einsatzleiter », rappelée à chaque AN. La v4 AMORCE une fois les 13 lignes
-- de la fiche (donnée, éditable ensuite dans l'éditeur de droits) et
-- fuhrpark_fs_anwenden() ne touche plus aux droits.
-- NUMÉRO 20261113432210 (A.mig, bus …amfv). NON POSÉE : M2 fait
-- staging et sonde. Fiche : docs/schalter/fuhrpark-fuehrerschein-tl-el.md
-- Banc : src/__tests__/m2-fuehrerschein-tl-el-1112/fuehrerschein-tl-el-pglite.test.js
-- =============================================================================
-- MESURE (PGlite, migrations de c502a3e5b3, droits rollenrechte-produktion.json,
-- permis FICTIF d'un tiers) :
--  · state:fuhrpark porte fuehrerscheine{maId:{nummer, klasse, gueltigBis, …}},
--    kfzKosten, versicherungen… Lesematrix « fuhrpark.daten_lesen|schreiben.abschluss » :
--    teamleiter (schreiben.abschluss) et einsatzleiter (fuhrpark.daten_lesen)
--    lisent la ligne ENTIÈRE, numéros et coûts compris ;
--  · unterkunft, statistiker, projektmanager, material, lnb : la part « dispo »
--    (r35, 20261029180500:337-341) garde fuehrerscheine ENTIER, numéro compris ;
--  · table fuehrerscheine : select = fuhrpark.select (20260724130000:185) ;
--    table fahrzeug_kosten : select = fuhrpark.select (20260717200000:335).
--
-- CE QUE CE FICHIER POSE (rejouable, aucune donnée de la maison touchée) :
--  ① deux droits NEUFS (role_permissions, ajout seul), AMORCÉS UNE FOIS par les
--     13 lignes de la fiche (mesurées sur les droits de production : qui lit
--     aujourd'hui la ligne entière → fuhrpark.voll_lesen ; qui a une vue de coûts
--     → fuhrpark.kosten_lesen ; ni teamleiter ni einsatzleiter). Ensuite, c'est
--     l'éditeur de droits qui décide : aucune règle par nom de rôle dans le code.
--     Ils ne servent qu'avec l'interrupteur AN. Aucun droit n'est retiré.
--  ② app_state_fuhrpark_dispo_sicht(wert) : la valeur avec fuehrerscheine[*].nummer
--     remplacé par « ••• » (présent → le client garde « a un permis » :
--     fuhrpark/logic.js:840), sauf pour les ids de la session ; et, pour qui n'a
--     ni fuhrpark.voll_lesen ni fuhrpark.kosten_lesen, les champs de coût de
--     fuhrpark_fs_kostenfelder() retirés : versicherungen[*].beitrag et
--     .beitragBisJanuar, ereignisse[*].kosten (M2 16:20Z / 16:31Z). Projecteur
--     « fuhrpark_dispo » greffé dans app_state_ma_projektion (même greffe que B2).
--  ③ app_state_fuhrpark_garde(voll, aus) : une écriture par la part ne change
--     ni n'ajoute aucun numéro de permis, ni kfzKosten ni champ de coût
--     (sauf fuhrpark.kosten.write) ;
--     sinon 42501. Greffée dans app_state_eigen_schreiben après la garde B2.
--  ④ fuhrpark_fs_anwenden() : met la lesematrix et la part « dispo » de
--     state:fuhrpark d'accord avec l'interrupteur. AN → ligne entière pour
--     fuhrpark.voll_lesen ; part dispo avec projecteur ② et coûts réservés à
--     fuhrpark.voll_lesen|fuhrpark.kosten_lesen. AUS → EXACTEMENT les valeurs
--     d'avant ce fichier (gardées dans fuhrpark_fs_vorher). service_role seul.
--  ⑤ tables : fuehrerscheine (ligne entière) et fahrzeug_kosten suivent la même
--     règle par fuhrpark_fs_voll() / fuhrpark_fs_kosten() ; sous AUS, ces
--     fonctions rendent authorize('fuhrpark.select') — la policy d'aujourd'hui.
--     fuehrerscheine_planung() : classe et validité, pour fuhrpark.select.
--
-- INTERRUPTEUR : app_config.read_from["fuhrpark:fuehrerschein_tl_el"] = "an",
--   PUIS select public.fuhrpark_fs_anwenden();   (Standard : AUS)
-- CE QUE TL ET EL PERDENT SOUS AN : le numéro du permis d'un tiers (« ••• ») et
--   les coûts de véhicule (kfzKosten, table fahrzeug_kosten, primes des assurances,
--   coût d'un événement). Ils gardent tout le
--   reste de state:fuhrpark (fahrzeuge, zuordnungen, Anfragen, versicherungen,
--   ereignisse…) et écrivent par la part, comme la Verwaltung en B2.
-- =============================================================================

-- ① ---------------------------------------------------------------------------
-- Amorçage UNIQUE (donnée, pas de fonction) : les 13 lignes de la fiche.
insert into public.role_permissions (rolle, permission) values
  ('administrator',        'fuhrpark.voll_lesen'),
  ('fahrgemeinschaft',     'fuhrpark.voll_lesen'),
  ('fuhrpark',             'fuhrpark.voll_lesen'),
  ('geschaeftsfuehrung',   'fuhrpark.voll_lesen'),
  ('kraftstoff',           'fuhrpark.voll_lesen'),
  ('lohn',                 'fuhrpark.voll_lesen'),
  ('qualitaetsmanagement', 'fuhrpark.voll_lesen'),
  ('verwaltung',           'fuhrpark.voll_lesen'),
  ('administrator',        'fuhrpark.kosten_lesen'),
  ('geschaeftsfuehrung',   'fuhrpark.kosten_lesen'),
  ('projektmanager',       'fuhrpark.kosten_lesen'),
  ('qualitaetsmanagement', 'fuhrpark.kosten_lesen'),
  ('statistiker',          'fuhrpark.kosten_lesen')
on conflict do nothing;
-- fin de l'amorçage ①

-- l'état d'avant, pour un retour EXACT (une ligne)
create table if not exists public.fuhrpark_fs_vorher (
  id         int primary key default 1 check (id = 1),
  permission text,
  dispo      jsonb,
  gesetzt_am timestamptz not null default now()
);
alter table public.fuhrpark_fs_vorher enable row level security;
revoke all on public.fuhrpark_fs_vorher from public, anon, authenticated;
insert into public.fuhrpark_fs_vorher (id, permission, dispo)
select 1,
       (select lm.permission from public.app_state_lesematrix lm where lm.grundschluessel = 'state:fuhrpark'),
       (select s.spec -> 'dispo' from public.app_state_eigen_spec s where s.grundschluessel = 'state:fuhrpark')
on conflict (id) do nothing;
-- A.mig (c) : toute table neuve a sa classe (sinon la sortie d'usine refuse)
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('fuhrpark_fs_vorher', 'system',
        'M2 permis (12.11.2026) : une ligne, la lesematrix et la part dispo de state:fuhrpark d''avant 20261113432210 (v4 de 431500), pour le retour AUS exact (fuhrpark_fs_anwenden). Aucune donnée de la maison.',
        null)
on conflict (tabelle) do nothing;

create or replace function public.fuhrpark_fs_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'fuhrpark:fuehrerschein_tl_el'
                     from public.app_config c where c.key = 'read_from'), '') = 'an';
$$;
revoke all on function public.fuhrpark_fs_an() from public, anon, authenticated;

-- ② ---------------------------------------------------------------------------
-- les champs de coût DANS les parties visibles de state:fuhrpark (fuhrpark/repository.js :
-- versicherungSpeichern ~l.828 « beitrag est la PRIME » ; ereignisSpeichern ~l.615 « kosten »)
create or replace function public.fuhrpark_fs_kostenfelder()
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select '{"versicherungen": ["beitrag", "beitragBisJanuar"], "ereignisse": ["kosten"]}'::jsonb;
$$;
revoke all on function public.fuhrpark_fs_kostenfelder() from public, anon, authenticated;

create or replace function public.app_state_fuhrpark_dispo_sicht(p_wert jsonb)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_fs   jsonb;
  v_neu  jsonb := '{}'::jsonb;
  v_ids  text[] := coalesce(public.app_state_eigene_ids(), '{}'::text[]);
  v_aus  jsonb := p_wert;
  k text;
  e jsonb;
begin
  if jsonb_typeof(p_wert) <> 'object' then
    return p_wert;
  end if;
  if jsonb_typeof(p_wert -> 'fuehrerscheine') = 'object' then
    v_fs := p_wert -> 'fuehrerscheine';
    for k, e in select * from jsonb_each(v_fs) loop
      if jsonb_typeof(e) = 'object' and not (k = any (v_ids))
         and nullif(btrim(e ->> 'nummer'), '') is not null then
        e := jsonb_set(e, '{nummer}', to_jsonb('•••'::text));
      end if;
      v_neu := v_neu || jsonb_build_object(k, e);
    end loop;
    v_aus := jsonb_set(v_aus, '{fuehrerscheine}', v_neu);
  end if;
  -- M2 16:20Z / 16:31Z : primes d'assurance et coût d'un événement sont des coûts —
  -- hors de la vue de qui n'a ni fuhrpark.voll_lesen ni fuhrpark.kosten_lesen
  if not (public.authorize('fuhrpark.voll_lesen') or public.authorize('fuhrpark.kosten_lesen')) then
    for k, e in select * from jsonb_each(public.fuhrpark_fs_kostenfelder()) loop
      if jsonb_typeof(p_wert -> k) = 'array' then
        v_aus := jsonb_set(v_aus, array[k], coalesce((
          select jsonb_agg(case when jsonb_typeof(x) = 'object'
                                then x - array(select jsonb_array_elements_text(e)) else x end order by o)
            from jsonb_array_elements(p_wert -> k) with ordinality as t(x, o)), '[]'::jsonb));
      end if;
    end loop;
  end if;
  return v_aus;
end;
$$;
revoke all on function public.app_state_fuhrpark_dispo_sicht(jsonb) from public, anon, authenticated;

do $do$
declare
  v_def text;
  v_alt text := E'    else null end;\n';
  v_neu text := E'    -- M2 permis (12.11.2026) : la part Dispo de state:fuhrpark, numéro de permis masqué\n'
             || E'    when ''fuhrpark_dispo'' then public.app_state_fuhrpark_dispo_sicht(p_wert)\n'
             || E'    else null end;\n';
begin
  if to_regprocedure('public.app_state_ma_projektion(text, text, jsonb)') is null then
    raise notice 'permis ② : app_state_ma_projektion absente dans ce monde — rien à greffer';
    return;
  end if;
  v_def := pg_get_functiondef('public.app_state_ma_projektion(text, text, jsonb)'::regprocedure);
  if position('fuhrpark_dispo' in v_def) > 0 then return; end if;
  if (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt) <> 1 then
    raise exception 'permis : app_state_ma_projektion — le motif « else null end » n''est pas unique' using errcode = 'P0001';
  end if;
  execute replace(v_def, v_alt, v_neu);
end
$do$;
revoke all on function public.app_state_ma_projektion(text, text, jsonb) from public, anon, authenticated;

-- ③ ---------------------------------------------------------------------------
create or replace function public.app_state_fuhrpark_garde(p_voll jsonb, p_aus jsonb)
returns void
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_a jsonb;
  v_b jsonb;
  v_teil text;
  v_felder jsonb;
begin
  if jsonb_typeof(p_voll) <> 'object' then return; end if;
  if jsonb_typeof(p_aus) <> 'object' then
    raise exception 'state:fuhrpark : la valeur doit rester un objet' using errcode = '42501';
  end if;
  -- les numéros : pour chaque permis (avant ET après), le même numéro, ou aucun des deux côtés
  select coalesce(jsonb_object_agg(k, n), '{}'::jsonb) into v_a from (
    select e.key k, nullif(btrim(e.value ->> 'nummer'), '') n
      from jsonb_each(case when jsonb_typeof(p_voll -> 'fuehrerscheine') = 'object' then p_voll -> 'fuehrerscheine' else '{}' end) e
     where nullif(btrim(e.value ->> 'nummer'), '') is not null) x;
  select coalesce(jsonb_object_agg(k, n), '{}'::jsonb) into v_b from (
    select e.key k, nullif(btrim(e.value ->> 'nummer'), '') n
      from jsonb_each(case when jsonb_typeof(p_aus -> 'fuehrerscheine') = 'object' then p_aus -> 'fuehrerscheine' else '{}' end) e
     where jsonb_typeof(e.value) = 'object' and nullif(btrim(e.value ->> 'nummer'), '') is not null) x;
  if v_a is distinct from v_b then
    raise exception 'Keine Berechtigung — Führerscheinnummern ändert nur, wer sie lesen darf (fuhrpark.voll_lesen)'
      using errcode = '42501';
  end if;
  if not public.authorize('fuhrpark.kosten.write')
     and (p_voll -> 'kfzKosten') is distinct from (p_aus -> 'kfzKosten') then
    raise exception 'Keine Berechtigung — Fahrzeugkosten (kfzKosten) bleiben unverändert' using errcode = '42501';
  end if;
  -- les champs de coût (fuhrpark_fs_kostenfelder : primes, coût d'un événement) : pour chaque entrée
  -- présente avant ET après, les mêmes ; une entrée nouvelle n'en porte pas (une suppression reste possible)
  if not public.authorize('fuhrpark.kosten.write') then
    for v_teil, v_felder in select * from jsonb_each(public.fuhrpark_fs_kostenfelder()) loop
      select coalesce(jsonb_object_agg(x ->> 'id',
               (select coalesce(jsonb_agg(x -> f order by f), '[]'::jsonb) from jsonb_array_elements_text(v_felder) f)), '{}'::jsonb)
        into v_a
        from jsonb_array_elements(case when jsonb_typeof(p_voll -> v_teil) = 'array' then p_voll -> v_teil else '[]' end) x
       where jsonb_typeof(x) = 'object' and x ? 'id';
      if exists (
        select 1 from jsonb_array_elements(case when jsonb_typeof(p_aus -> v_teil) = 'array' then p_aus -> v_teil else '[]' end) y
         where jsonb_typeof(y) = 'object'
           and case when y ? 'id' and v_a ? (y ->> 'id')
                    then (select coalesce(jsonb_agg(y -> f order by f), '[]'::jsonb) from jsonb_array_elements_text(v_felder) f)
                         is distinct from (v_a -> (y ->> 'id'))
                    else exists (select 1 from jsonb_array_elements_text(v_felder) f
                                  where coalesce(y -> f, 'null') not in ('0'::jsonb, 'null'::jsonb, '""'::jsonb)) end) then
        raise exception 'Keine Berechtigung — Kostenfelder (%) bleiben unverändert', v_teil using errcode = '42501';
      end if;
    end loop;
  end if;
end;
$$;
revoke all on function public.app_state_fuhrpark_garde(jsonb, jsonb) from public, anon, authenticated;

do $do$
declare
  v_def text;
  v_alt text := E'      perform public.app_state_verwaltung_med_garde(v_voll, v_aus);\n    end if;\n';
  v_neu text := E'      perform public.app_state_verwaltung_med_garde(v_voll, v_aus);\n    end if;\n'
             || E'    -- M2 permis (12.11.2026) : la part Dispo de state:fuhrpark ne touche ni numéro ni coûts\n'
             || E'    if (v_spec ->> ''projektor'') = ''fuhrpark_dispo'' then\n'
             || E'      perform public.app_state_fuhrpark_garde(v_voll, v_aus);\n'
             || E'    end if;\n';
begin
  if to_regprocedure('public.app_state_eigen_schreiben(text, text, bigint)') is null then
    raise notice 'permis ③ : app_state_eigen_schreiben absente dans ce monde — rien à greffer';
    return;
  end if;
  v_def := pg_get_functiondef('public.app_state_eigen_schreiben(text, text, bigint)'::regprocedure);
  if position('fuhrpark_dispo' in v_def) > 0 then return; end if;
  -- un monde sans la voie B2 (écriture par la part d'un projecteur) n'écrit pas par la part : rien à garder
  if position('app_state_verwaltung_med_garde' in v_def) = 0 then
    raise notice 'permis ③ : voie B2 absente de app_state_eigen_schreiben dans ce monde — garde non greffée (aucune écriture par la part)';
    return;
  end if;
  if (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt) <> 1 then
    raise exception 'permis : app_state_eigen_schreiben — le motif de la garde B2 est introuvable ou multiple' using errcode = 'P0001';
  end if;
  execute replace(v_def, v_alt, v_neu);
end
$do$;

-- ④ ---------------------------------------------------------------------------
create or replace function public.fuhrpark_fs_anwenden()
returns text
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_vor  record;
  v_kost text := 'ansicht.rentab|ansicht.statkosten|ansicht.statzuord|ansicht.defizit|ansicht.finanzen|ansicht.cockpit|ansicht.gfcockpit';
begin
  select * into v_vor from public.fuhrpark_fs_vorher where id = 1;
  if not found or v_vor.permission is null or v_vor.dispo is null then
    raise exception 'fuhrpark_fs_anwenden : état d''avant introuvable' using errcode = 'P0001';
  end if;
  if public.fuhrpark_fs_an() then
    update public.app_state_lesematrix set permission = 'fuhrpark.voll_lesen'
     where grundschluessel = 'state:fuhrpark' and permission is distinct from 'fuhrpark.voll_lesen';
    update public.app_state_eigen_spec
       set spec = jsonb_set(spec, '{dispo}', jsonb_build_object(
             'quelle_pflicht', true,
             'projektor', 'fuhrpark_dispo',
             'ohne', jsonb_build_array(
               jsonb_build_object('recht', 'fuhrpark.daten_lesen|schreiben.abschluss',
                                  'pfade', '[["fahrzeugAnfragen"]]'::jsonb),
               jsonb_build_object('recht', 'fuhrpark.voll_lesen|fuhrpark.kosten_lesen',
                                  'pfade', '[["kfzKosten"]]'::jsonb),
               jsonb_build_object('recht', 'fuhrpark.daten_lesen|schreiben.abschluss|' || v_kost,
                                  'pfade', '[["versicherungen"], ["ereignisse"]]'::jsonb))))
     where grundschluessel = 'state:fuhrpark';
    return 'an';
  end if;
  update public.app_state_lesematrix set permission = v_vor.permission
   where grundschluessel = 'state:fuhrpark' and permission is distinct from v_vor.permission;
  update public.app_state_eigen_spec set spec = jsonb_set(spec, '{dispo}', v_vor.dispo)
   where grundschluessel = 'state:fuhrpark' and (spec -> 'dispo') is distinct from v_vor.dispo;
  return 'aus';
end;
$$;
revoke all on function public.fuhrpark_fs_anwenden() from public, anon, authenticated;
grant execute on function public.fuhrpark_fs_anwenden() to service_role;

-- ⑤ ---------------------------------------------------------------------------
create or replace function public.fuhrpark_fs_voll()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select case when public.fuhrpark_fs_an()
              then public.authorize('fuhrpark.voll_lesen') or public.authorize('fuhrpark.write')
                   or public.authorize('sonder.fuehrerschein_pflegen')
              else public.authorize('fuhrpark.select') end;
$$;
create or replace function public.fuhrpark_fs_kosten()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select case when public.fuhrpark_fs_an()
              then public.authorize('fuhrpark.select')
                   and (public.authorize('fuhrpark.voll_lesen') or public.authorize('fuhrpark.kosten_lesen')
                        or public.authorize('fuhrpark.kosten.write'))
              else public.authorize('fuhrpark.select') end;
$$;
revoke all on function public.fuhrpark_fs_voll() from public, anon;
revoke all on function public.fuhrpark_fs_kosten() from public, anon;
grant execute on function public.fuhrpark_fs_voll() to authenticated, service_role;
grant execute on function public.fuhrpark_fs_kosten() to authenticated, service_role;

drop policy if exists fuehrerscheine_select on public.fuehrerscheine;
create policy fuehrerscheine_select on public.fuehrerscheine
  for select to authenticated
  using (
    (select public.fuhrpark_fs_voll())
    or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
  );

drop policy if exists fahrzeug_kosten_select on public.fahrzeug_kosten;
create policy fahrzeug_kosten_select on public.fahrzeug_kosten
  for select to authenticated
  using ((select public.fuhrpark_fs_kosten()));

create or replace function public.fuehrerscheine_planung()
returns table (mitarbeiter_id uuid, klasse text, gueltig_bis date)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select f.mitarbeiter_id, f.klasse, f.gueltig_bis
    from public.fuehrerscheine f
   where public.authorize('fuhrpark.select')
      or f.mitarbeiter_id = public.eigene_mitarbeiter_id();
$$;
revoke all on function public.fuehrerscheine_planung() from public, anon;
grant execute on function public.fuehrerscheine_planung() to authenticated, service_role;

do $do$
begin
  if exists (select 1 from public.fuhrpark_fs_vorher where id = 1 and permission is not null and dispo is not null) then
    perform public.fuhrpark_fs_anwenden();
  else
    raise notice 'permis ④ : lesematrix ou part dispo de state:fuhrpark absente dans ce monde — rien à appliquer';
  end if;
end
$do$;
