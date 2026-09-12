-- ============================================================
--  LES GESTES DE LA MAISON PARTENT D'UN NAVIGATEUR, PAS D'UNE CONSOLE.
--  12.09.2026. Sans cette migration, les quatre suivantes ne serviraient à rien.
--
--  CE QUI MANQUAIT, ET QUI NE SE VOIT PAS. Les fonctions posées aujourd'hui
--  pour que la sauvegarde photographie les tables, que la restauration les
--  rende et que la divergence se marque sont toutes fermées à `authenticated`.
--  C'est le bon réflexe par défaut. Mais la sauvegarde, la restauration et la
--  sortie d'usine se déclenchent depuis l'écran de diagnostic, c'est-à-dire
--  depuis une session `authenticated` dans un navigateur. Câbler le JavaScript
--  sur des fonctions fermées aurait donné un geste qui échoue au milieu, ou
--  pire, un compte rendu de réussite sur un geste qui n'a rien fait.
--  C'est le même piège que le carnet à souches des documentations, relevé le
--  même jour : un geste qu'on croit possible parce que la fonction existe,
--  alors que celui qui l'appelle n'a pas le droit de l'appeler.
--
--  CE QUE FAIT CETTE MIGRATION, et pourquoi ce n'est pas un relâchement.
--  Elle applique le patron que la maison utilise déjà pour `sicherung_ablegen`
--  (migration J1) : la fonction est OUVERTE à `authenticated`, et elle REFUSE
--  elle-même quiconque ne porte pas le droit, par un `authorize` dans son
--  corps. Le droit est `config.write`, que portent l'administrateur et la
--  direction, et personne d'autre. Le refus porte son motif et le code
--  d'erreur des droits, jamais un silence.
--
--  POURQUOI CE PATRON PLUTÔT QU'UN SIMPLE `grant`. Un droit SQL est global :
--  accordé, il vaut pour tous les comptes connectés. Le contrôle par
--  `authorize` lit la matrice des rôles de la maison, celle qui est déjà
--  l'autorité pour tous les écrans. Un seul endroit décide, et il se relit.
--
--  CE QUI RESTE FERMÉ, VOLONTAIREMENT : les fonctions de reprise
--  (`uebernahme_*`) et les aides de lecture du magasin (`kv_*`), refermées le
--  même jour parce qu'aucune main humaine n'a à les appeler. Le déversement est
--  un acte de migration, pas un geste de la maison.
-- ============================================================

-- ---------------------------------------------------------------------------
--  1. La photographie des tables, appelée par la sauvegarde.
-- ---------------------------------------------------------------------------
create or replace function public.sicherung_tabellen_schreiben(p_sicherung_id uuid)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare r record; n_tab int := 0; n_zeilen bigint := 0; v jsonb;
begin
  if not (select public.authorize('config.write')) then
    raise exception 'Diese Rolle darf keine Tabellen-Sicherung schreiben' using errcode = '42501';
  end if;
  if p_sicherung_id is null then
    raise exception 'Sicherungs-Id ist Pflicht' using errcode = '23514';
  end if;

  -- On ne photographie QUE la saisie. Le paramétrage survit à tout geste, donc
  -- le photographier gonflerait la photo sans rien protéger de plus.
  for r in
    select k.tabelle from public.tabellen_klassen k
     where k.klasse in ('betrieb', 'gemischt')
       and exists (select 1 from pg_class c join pg_namespace ns on ns.oid = c.relnamespace
                    where ns.nspname = 'public' and c.relname = k.tabelle
                      and c.relkind in ('r','p') and not c.relispartition)
     order by k.tabelle
  loop
    execute format('select jsonb_agg(to_jsonb(t)) from public.%I t', r.tabelle) into v;
    if v is null or jsonb_array_length(v) = 0 then continue; end if;
    insert into public.sicherung_tabellen (sicherung_id, tabelle, zeilen, anzahl)
    values (p_sicherung_id, r.tabelle, v, jsonb_array_length(v))
    on conflict (sicherung_id, tabelle) do update
      set zeilen = excluded.zeilen, anzahl = excluded.anzahl;
    n_tab := n_tab + 1;
    n_zeilen := n_zeilen + jsonb_array_length(v);
  end loop;

  return jsonb_build_object('tabellen', n_tab, 'zeilen', n_zeilen, 'sicherung_id', p_sicherung_id);
end $$;

-- ---------------------------------------------------------------------------
--  2. La restitution des tables, appelée par la restauration.
--     ELLE REMPLACE, elle n'ajoute pas : une restauration est un retour dans le
--     temps, pas une fusion. Vider puis réinsérer est la seule forme qui rende
--     l'état de la photo ; un `upsert` laisserait debout ce qui est né depuis.
-- ---------------------------------------------------------------------------
create or replace function public.wiederherstellung_tabellen(p_sicherung_id uuid)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare r record; liste text; n_tab int := 0; n_zeilen bigint := 0; n int;
begin
  if not (select public.authorize('config.write')) then
    raise exception 'Diese Rolle darf keine Tabellen wiederherstellen' using errcode = '42501';
  end if;
  if not exists (select 1 from public.sicherung_tabellen where sicherung_id = p_sicherung_id) then
    raise exception 'Diese Sicherung traegt keine Tabellen' using errcode = '23514';
  end if;

  -- Le vidage est fait en UN SEUL énoncé, avec `cascade`, parce que les tables
  -- se tiennent par des clefs étrangères : les vider une par une échouerait
  -- selon l'ordre, et un ordre écrit à la main deviendrait faux à la prochaine
  -- migration.
  select string_agg(format('public.%I', k.tabelle), ', ' order by k.tabelle) into liste
    from public.tabellen_klassen k
   where k.klasse in ('betrieb', 'gemischt')
     and exists (select 1 from pg_class c join pg_namespace ns on ns.oid = c.relnamespace
                  where ns.nspname = 'public' and c.relname = k.tabelle
                    and c.relkind in ('r','p') and not c.relispartition);
  if liste is not null then
    execute 'truncate table ' || liste || ' cascade';
  end if;

  for r in
    select tabelle, zeilen from public.sicherung_tabellen
     where sicherung_id = p_sicherung_id order by tabelle
  loop
    execute format('insert into public.%I select * from jsonb_populate_recordset(null::public.%I, $1)', r.tabelle, r.tabelle)
      using r.zeilen;
    get diagnostics n = row_count;
    n_tab := n_tab + 1; n_zeilen := n_zeilen + n;
  end loop;

  return jsonb_build_object('tabellen', n_tab, 'zeilen', n_zeilen, 'sicherung_id', p_sicherung_id);
end $$;

-- ---------------------------------------------------------------------------
--  3. La marque de divergence : la poser et la lever.
--     La lever demande un MOTIF, et c'est le point. Une marque qui se lèverait
--     toute seule à la fin d'un geste ne garderait rien : c'est un humain qui
--     dit que les deux étages se sont rejoints, et qui signe.
-- ---------------------------------------------------------------------------
create or replace function public.divergenz_setzen(
  p_geste text, p_wer text, p_grund text,
  p_kv_stand jsonb default null, p_tabellen_stand jsonb default null)
returns uuid
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare v_id uuid;
begin
  if not (select public.authorize('config.write')) then
    raise exception 'Diese Rolle darf keine Divergenz setzen' using errcode = '42501';
  end if;
  if nullif(btrim(coalesce(p_grund, '')), '') is null then
    raise exception 'Grund ist Pflicht' using errcode = '23514';
  end if;
  insert into public.divergenz_marken (geste, wer, grund, kv_stand, tabellen_stand)
  values (coalesce(nullif(btrim(p_geste), ''), 'manuell'),
          coalesce(nullif(btrim(p_wer), ''), 'unbekannt'),
          p_grund, p_kv_stand, coalesce(p_tabellen_stand, public.betriebsdaten_zaehlen()))
  returning id into v_id;
  return v_id;
end $$;

create or replace function public.divergenz_aufheben(p_wer text, p_grund text)
returns integer
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare n int;
begin
  if not (select public.authorize('config.write')) then
    raise exception 'Diese Rolle darf keine Divergenz aufheben' using errcode = '42501';
  end if;
  if nullif(btrim(coalesce(p_grund, '')), '') is null then
    raise exception 'Grund ist Pflicht' using errcode = '23514';
  end if;
  update public.divergenz_marken
     set aufgehoben_am = now(),
         aufgehoben_von = coalesce(nullif(btrim(p_wer), ''), 'unbekannt'),
         aufhebung_grund = p_grund
   where aufgehoben_am is null;
  get diagnostics n = row_count;
  return n;
end $$;

-- ---------------------------------------------------------------------------
--  4. Les droits. Ouvertes au navigateur, refusées à qui n'a pas le droit.
-- ---------------------------------------------------------------------------
do $$
declare f text;
begin
  foreach f in array array[
    'public.sicherung_tabellen_schreiben(uuid)',
    'public.wiederherstellung_tabellen(uuid)',
    'public.divergenz_setzen(text, text, text, jsonb, jsonb)',
    'public.divergenz_aufheben(text, text)'
  ] loop
    execute format('revoke all on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated, service_role', f);
  end loop;
end $$;

-- Ces deux-ci sont de simple lecture et ne changent rien : tout compte connecté
-- peut demander combien de lignes de saisie la maison porte, et si la marque
-- est ouverte. Le cacher n'apporterait rien et empecherait l'ecran de le dire.
grant execute on function public.betriebsdaten_zaehlen() to authenticated, service_role;
grant execute on function public.divergenz_offen() to authenticated, service_role;
