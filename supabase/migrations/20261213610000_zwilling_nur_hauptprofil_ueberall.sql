-- =============================================================================
-- 20261213610000 · ZWILLING — LE PROFIL PRINCIPAL PARTOUT (Z1 HOTFIX 2, suite ; clé fix:nur_hauptprofil_1213, AUS par défaut).
-- Fiche : docs/schalter/fix-nur-hauptprofil-1213.md. Dépend de 20261213121300 (zwilling_hp_konten, zwilling_verteil_profile).
-- Horodatage après 20261213600300/600400 (N1) : rien de N1 n'est réécrit ici.
--
-- Revue (13.12) des endroits qui additionnaient encore les profils secondaires (droles) :
--   · zwilling_profil_konten(profil) — « les comptes d'un profil » : jamais une garde de droit ; elle sert à la matrice du
--     Regler (zwilling_regler_lesen, corps 090000 comme corps N1 600300 : `cardinality(zwilling_profil_konten(b))`), au
--     compteur de zwilling_katalog_lesen, aux « depuis quand absent » de zwilling_ablauf_kontrolle, à la liste de comptes de
--     20261213170000. Re-posée ici : clé AN → les comptes résolus (choisis par la propriétaire, sinon profil principal,
--     sinon secondaire hors direction, sinon aucun) ; clé AUS → son corps d'hier, à l'octet. Ainsi la matrice du Regler
--     suit la clé SANS que zwilling_regler_lesen soit réécrite (quel que soit le corps posé, 090000 ou N1 600300).
--   · zwilling_ablauf_kontrolle (corps de 20261213120000) : AN, ce que je vois par le catalogue = mon profil principal ;
--     le profil d'une personne qui porte une étape = son profil principal. « La Leitung voit tout » reste un droit (inchangé).
--   · Restent volontairement sur drole + droles (GARDES DE DROIT, décision Z1 « gardes conservées ») : zwilling_konto_profile
--     dans les gardes « Nur für das Büro », zwilling_darf_regeln, zwilling_regler_leitung, les gestes Leitung de 110500, les
--     traces « von_profil » ; zwilling_katalog_lesen.ich (sert au droit chefin de D1).
-- ADDITIF : une fonction neuve (zwilling_hp_hauptprofil), deux re-posées. Inverse : leurs corps d'hier, rien d'effacé.
-- =============================================================================

-- le profil principal d'un compte actif du bureau (un tableau d'au plus un profil)
create or replace function public.zwilling_hp_hauptprofil(p_uid uuid)
returns text[] language sql stable security definer set search_path = '' as $$
  select coalesce((select array[p.drole] from public.profiles p
                    where p.id = p_uid and p.role = 'disposition' and coalesce(p.aktiv, true)
                      and p.drole = any (public.zwilling_buero_profile())), '{}'::text[]);
$$;
revoke all on function public.zwilling_hp_hauptprofil(uuid) from public, anon, authenticated;
grant execute on function public.zwilling_hp_hauptprofil(uuid) to service_role;

-- les comptes d'un profil : AN, les Träger résolus ; AUS, le corps d'hier (drole ou droles)
create or replace function public.zwilling_profil_konten(p_profil text)
returns uuid[] language sql stable security definer set search_path = '' as $$
  select case when public.zwilling_nur_hauptprofil_an() then public.zwilling_hp_konten(p_profil)
              else (select coalesce(array_agg(p.id order by p.id), '{}'::uuid[])
                        from public.profiles p
                       where p_profil = any (public.zwilling_buero_profile())
                         and p.role = 'disposition' and coalesce(p.aktiv, true)
                         and (p.drole = p_profil or p_profil = any (coalesce(p.droles, '{}'::text[])))) end;
$$;

-- l'Ablauf-Kontrolle (corps de 20261213120000, deux lignes sous la clé)
create or replace function public.zwilling_ablauf_kontrolle()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid := auth.uid();
  v_meine text[];
  v_alles boolean;
  v_mail text;
  v_tag date := (now() at time zone 'Europe/Berlin')::date;
  v_ketten jsonb; v_todos jsonb; v_roh text; v_tmap jsonb;
  v_d jsonb; v_s jsonb; v_t jsonb; v_vor jsonb;
  v_id text; v_modell text; v_name text; v_anz int; v_nr int; v_max int;
  v_kat text[]; v_start text; v_frist date; v_traeger jsonb; v_tprofile text[]; v_uid uuid; v_seit date; v_vertr text;
  v_urs jsonb; v_out jsonb := '[]'::jsonb; v_sicht boolean; v_eigen boolean;
  v_kmap jsonb; v_kcode text; v_kref text; v_nschritte int; v_titel text; v_ktitel text; v_kn int;   -- Z1 fix 4 (hier : —)
begin
  if ich is null or cardinality(public.zwilling_konto_profile(ich)) = 0 then
    raise exception 'Nur für das Büro' using errcode = '42501';
  end if;
  if not public.zwilling_ablauf_kontrolle_an() then
    raise exception 'Die Ablauf-Kontrolle ist ausgeschaltet' using errcode = '55000';
  end if;
  v_meine := public.zwilling_konto_profile(ich);
  v_alles := v_meine && array['chefin', 'master']::text[];
  -- HF2 (fix:nur_hauptprofil_1213 AN) : ce que je vois par le catalogue = mon profil principal (résolu) ; « Leitung sieht alles »
  -- reste un droit, jugé comme hier (v_alles ci-dessus). Clé AUS : v_meine inchangé.
  if public.zwilling_nur_hauptprofil_an() then v_meine := public.zwilling_verteil_profile(ich); end if;
  select lower(btrim(p.email)) into v_mail from public.profiles p where p.id = ich;

  begin
    v_ketten := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:ketten'), ''), '[]')::jsonb;
  exception when others then v_ketten := null;
  end;
  select a.value into v_roh from public.app_state a where a.key = 'state:koordination';
  begin
    v_todos := case when coalesce(v_roh, '') = '' then '[]'::jsonb else (v_roh::jsonb) -> 'todos' end;
  exception when others then v_todos := null;
  end;
  if jsonb_typeof(v_ketten) is distinct from 'array' or jsonb_typeof(v_todos) is distinct from 'array' then
    return jsonb_build_object('gelesen', false, 'tag', v_tag, 'befunde', '[]'::jsonb);
  end if;
  select coalesce(jsonb_object_agg(t.value ->> 'id', t.value), '{}'::jsonb) into v_tmap
    from (select distinct on (e.value ->> 'id') e.value from jsonb_array_elements(v_todos) e(value)
           where jsonb_typeof(e.value) = 'object' and coalesce(e.value ->> 'id', '') like 'kette:funktion\_folge:%'
           order by e.value ->> 'id') t;

  for v_d in select e.value from jsonb_array_elements(v_ketten) e(value) loop
    continue when jsonb_typeof(v_d) is distinct from 'object' or v_d ->> 'kette' is distinct from 'funktion_folge'
      or coalesce(v_d ->> 'id', '') !~ '^funktion_folge:[a-z0-9_]{2,40}:' or jsonb_typeof(v_d #> '{kontext,folge,schritte}') is distinct from 'array';
    continue when (v_d -> 'abgebrochen') is not null and jsonb_typeof(v_d -> 'abgebrochen') <> 'null';
    v_id := v_d ->> 'id';
    v_modell := coalesce(nullif(v_d #>> '{kontext,folge,modell,id}', ''), split_part(v_id, ':', 2));
    v_name := coalesce(nullif(v_d #>> '{kontext,folge,modell,name}', ''), (select a.name from public.tagesbericht_ablaeufe a where a.id = v_modell), v_modell);
    v_anz := jsonb_array_length(v_d #> '{kontext,folge,schritte}');
    select public.zwilling_zeile_profile(k.profile) into v_kat
      from public.zwilling_anker a join public.zwilling_katalog k on k.id = a.katalog_id
     where a.art = 'modell' and a.element = v_modell;
    v_kat := coalesce(v_kat, '{}'::text[]);
    -- le début de l'Ablauf : la plus ancienne tâche de ses étapes
    select min(coalesce(x.value ->> 'createdAt', '')) filter (where coalesce(x.value ->> 'createdAt', '') <> '') into v_start
      from jsonb_each(v_tmap) x where x.key like 'kette:' || v_id || ':folge\_%';
    -- l'étape la plus loin qui existe
    select max((substring(x.key from ':folge_([0-9]+)'))::int) into v_max
      from jsonb_each(v_tmap) x where x.key like 'kette:' || v_id || ':folge\_%';

    for v_s in select s.value from jsonb_array_elements(v_d #> '{kontext,folge,schritte}') s(value) loop
      continue when jsonb_typeof(v_s) is distinct from 'object' or (v_s ->> 'nr') !~ '^[1-8]$';
      v_nr := (v_s ->> 'nr')::int;
      v_t := v_tmap -> ('kette:' || v_id || ':folge_' || v_nr);
      v_urs := '[]'::jsonb;
      v_traeger := null; v_tprofile := '{}'::text[]; v_uid := null; v_seit := null; v_vertr := null;
      if v_t is not null then
        if coalesce(v_t ->> 'besitzerRolle', '') <> '' then
          v_tprofile := array[v_t ->> 'besitzerRolle'];
          v_traeger := jsonb_build_object('art', 'profil', 'profil', v_t ->> 'besitzerRolle');
          if public.zwilling_profil_abwesend(v_t ->> 'besitzerRolle', v_tag) then
            select min(public.zwilling_e6_abwesend_seit(k.id, v_tag)) into v_seit from unnest(public.zwilling_profil_konten(v_t ->> 'besitzerRolle')) k(id);
          end if;
        elsif coalesce(v_t ->> 'besitzerId', '') <> '' then
          select p.id into v_uid from public.profiles p where lower(btrim(p.email)) = lower(btrim(v_t ->> 'besitzerId')) limit 1;
          v_tprofile := coalesce(case when public.zwilling_nur_hauptprofil_an() then public.zwilling_hp_hauptprofil(v_uid) else public.zwilling_konto_profile(v_uid) end, '{}'::text[]);   -- HF2 : AN, le profil principal de la personne
          v_traeger := jsonb_build_object('art', 'person', 'profil', coalesce(v_tprofile[1], 'buero'), 'ich', lower(btrim(v_t ->> 'besitzerId')) = v_mail);
          v_seit := public.zwilling_e6_abwesend_seit(v_uid, v_tag);
        end if;
        if v_seit is not null then v_vertr := public.zwilling_e6_vertretung(v_tprofile, v_s ->> 'funktion_id', v_tag); end if;
      end if;
      v_eigen := v_traeger is not null and ((v_traeger ->> 'ich') = 'true' or (v_traeger ->> 'art' = 'profil' and (v_traeger ->> 'profil') = any (v_meine)));
      v_sicht := v_alles or v_eigen or v_kat && v_meine;
      continue when not v_sicht;

      -- uebersprungen : pas de tâche (ou écartée) alors qu'une étape plus loin existe
      if v_nr < coalesce(v_max, 0) and (v_t is null or coalesce(v_t ->> 'status', '') in ('verworfen', 'storniert')) then
        v_urs := jsonb_build_array(
          jsonb_build_object('art', 'schritt', 'text', case when v_t is null then 'Schritt ' || v_nr || ' wurde nie angelegt.' else 'Schritt ' || v_nr || ' wurde verworfen.' end),
          jsonb_build_object('art', 'weiter', 'text', 'Schritt ' || v_max || ' läuft bereits.'),
          jsonb_build_object('art', 'start', 'text', 'Ablauf gestartet.', 'am', nullif(v_start, '')));
        v_out := v_out || jsonb_build_array(jsonb_build_object('art', 'uebersprungen', 'kette_id', v_id, 'ablauf_id', v_modell, 'name', v_name,
          'nr', v_nr, 'anzahl', v_anz, 'titel', coalesce(v_s ->> 'titel', ''), 'traeger', v_traeger, 'profile', to_jsonb(v_kat), 'ursachen', v_urs));
        continue;
      end if;
      continue when v_t is null or coalesce(v_t ->> 'status', '') in ('erledigt', 'geprueft', 'storniert', 'verworfen');

      v_frist := case when coalesce(v_t ->> 'deadline', '') ~ '^\d{4}-\d{2}-\d{2}' then left(v_t ->> 'deadline', 10)::date end;
      -- la chaîne des causes, de l'écart vers le premier événement
      if v_seit is not null then
        v_urs := v_urs || jsonb_build_array(jsonb_build_object('art', 'abwesend', 'text', 'Träger abwesend.', 'am', v_seit, 'profil', v_traeger ->> 'profil'));
        v_urs := v_urs || jsonb_build_array(case when v_vertr is null
          then jsonb_build_object('art', 'keine_vertretung', 'text', 'Keine anwesende Vertretung eingetragen.')
          else jsonb_build_object('art', 'vertretung', 'text', 'Vertretung vorhanden.', 'profil', v_vertr) end);
      end if;
      if v_nr > 1 then
        v_vor := v_tmap -> ('kette:' || v_id || ':folge_' || (v_nr - 1));
        if v_vor is not null and coalesce(v_vor ->> 'erledigtAm', '') <> '' and coalesce(v_vor ->> 'deadline', '') ~ '^\d{4}-\d{2}-\d{2}'
           and left(v_vor ->> 'erledigtAm', 10) > left(v_vor ->> 'deadline', 10) then
          v_urs := v_urs || jsonb_build_array(jsonb_build_object('art', 'vorgaenger_spaet', 'text', 'Schritt ' || (v_nr - 1) || ' wurde verspätet erledigt.',
            'am', left(v_vor ->> 'erledigtAm', 10), 'frist', left(v_vor ->> 'deadline', 10)));
        end if;
      end if;
      v_urs := v_urs || jsonb_build_array(jsonb_build_object('art', 'start', 'text', 'Ablauf gestartet.', 'am', nullif(v_start, '')));

      if v_frist is not null and v_frist < v_tag then
        v_out := v_out || jsonb_build_array(jsonb_build_object('art', 'verspaetet', 'kette_id', v_id, 'ablauf_id', v_modell, 'name', v_name,
          'nr', v_nr, 'anzahl', v_anz, 'titel', coalesce(v_s ->> 'titel', ''), 'frist', v_frist, 'tage', v_tag - v_frist,
          'traeger', v_traeger, 'profile', to_jsonb(v_kat),
          'ursachen', jsonb_build_array(jsonb_build_object('art', 'frist', 'text', 'Frist überschritten.', 'am', v_frist)) || v_urs));
      end if;
      if v_seit is not null and v_vertr is null then
        v_out := v_out || jsonb_build_array(jsonb_build_object('art', 'ohne_vertretung', 'kette_id', v_id, 'ablauf_id', v_modell, 'name', v_name,
          'nr', v_nr, 'anzahl', v_anz, 'titel', coalesce(v_s ->> 'titel', ''), 'frist', v_frist, 'traeger', v_traeger, 'profile', to_jsonb(v_kat),
          'ursachen', v_urs));
      end if;
    end loop;
    v_max := null; v_start := null;
  end loop;
  -- ② Z1 fix 4 (clé zwilling:alle_sinne_1213) — LES KETTEN CONTRE LEUR MODÈLE (hier : —). Le modèle d'une Kette = ses lignes
  --   « <kette>#n » de zwilling_anker (titre et profils de la ligne du catalogue) ; le dossier = state:ketten (étapes dans
  --   l'ordre du modèle), ses tâches « kette:<id>:<code> » dans state:koordination (porteur, Frist, statut).
  if public.zwilling_alle_sinne_an() then
    select coalesce(jsonb_object_agg(t.value ->> 'id', t.value), '{}'::jsonb) into v_kmap
      from (select distinct on (e.value ->> 'id') e.value from jsonb_array_elements(v_todos) e(value)
             where jsonb_typeof(e.value) = 'object' and coalesce(e.value ->> 'id', '') like 'kette:%'
               and coalesce(e.value ->> 'id', '') not like 'kette:funktion\_folge:%'
             order by e.value ->> 'id') t;
    for v_d in select e.value from jsonb_array_elements(v_ketten) e(value) loop
      continue when jsonb_typeof(v_d) is distinct from 'object'
        or coalesce(v_d ->> 'kette', '') not in ('abwesenheit', 'ersatz_schichten', 'neuer_auftrag', 'baustellenende', 'aufnahme', 'audit_probe')
        or coalesce(v_d ->> 'id', '') = '' or jsonb_typeof(v_d -> 'schritte') is distinct from 'array';
      continue when (v_d -> 'abgebrochen') is not null and jsonb_typeof(v_d -> 'abgebrochen') <> 'null';
      v_kcode := v_d ->> 'kette';
      v_kref := 'kette:' || v_kcode || ':' || left(md5(v_d ->> 'id'), 16);   -- l'identifiant du dossier peut porter un nom : il sort haché
      select count(*)::int into v_anz from public.zwilling_anker a where a.art = 'kette' and a.element ~ ('^' || v_kcode || '#[0-9]+$');
      continue when v_anz = 0;
      select coalesce(nullif(k.bildschirm, ''), v_kcode) into v_name
        from public.zwilling_anker a join public.zwilling_katalog k on k.id = a.katalog_id where a.art = 'kette' and a.element = v_kcode || '#1';
      v_name := coalesce(v_name, v_kcode);
      v_start := nullif(v_d ->> 'eroeffnetAm', '');
      v_nschritte := jsonb_array_length(v_d -> 'schritte');
      select max(s.o)::int into v_max from jsonb_array_elements(v_d -> 'schritte') with ordinality s(value, o) where s.value ->> 'stand' = 'erledigt';
      for v_kn in 1 .. v_anz loop
        v_titel := null; v_kat := null;
        select k.eintrag, public.zwilling_zeile_profile(k.profile) into v_titel, v_kat
          from public.zwilling_anker a join public.zwilling_katalog k on k.id = a.katalog_id where a.art = 'kette' and a.element = v_kcode || '#' || v_kn;
        v_kat := coalesce(v_kat, '{}'::text[]);
        v_ktitel := coalesce(v_titel, 'Schritt ' || v_kn);
        v_s := case when v_kn <= v_nschritte then (v_d -> 'schritte') -> (v_kn - 1) end;
        v_t := case when jsonb_typeof(v_s) = 'object' and coalesce(v_s ->> 'code', '') <> '' then v_kmap -> ('kette:' || (v_d ->> 'id') || ':' || (v_s ->> 'code')) end;
        v_traeger := null; v_tprofile := '{}'::text[]; v_seit := null; v_vertr := null;
        if v_t is not null and coalesce(v_t ->> 'besitzerRolle', '') <> '' then
          v_tprofile := array[v_t ->> 'besitzerRolle'];
        elsif cardinality(v_kat) > 0 and v_kat[1] <> all (array['mitarbeiter', 'sakra']) then
          v_tprofile := array[v_kat[1]];
        end if;
        if cardinality(v_tprofile) > 0 then
          v_traeger := jsonb_build_object('art', 'profil', 'profil', v_tprofile[1]);
        end if;
        v_eigen := v_traeger is not null and (v_traeger ->> 'profil') = any (v_meine);
        continue when not (v_alles or v_eigen or v_kat && v_meine);
        -- une étape du modèle absente du dossier
        if v_s is null then
          v_out := v_out || jsonb_build_array(jsonb_build_object('art', 'uebersprungen', 'quelle', 'kette', 'kette_id', v_kref, 'ablauf_id', v_kcode, 'name', v_name,
            'nr', v_kn, 'anzahl', v_anz, 'titel', v_ktitel, 'traeger', v_traeger, 'profile', to_jsonb(v_kat),
            'ursachen', jsonb_build_array(
              jsonb_build_object('art', 'modell', 'text', 'Schritt ' || v_kn || ' fehlt im Dossier (Modell: ' || v_anz || ' Schritte).'),
              jsonb_build_object('art', 'kette_start', 'text', 'Kette eröffnet.', 'am', v_start))));
          continue;
        end if;
        continue when v_s ->> 'stand' = 'erledigt';
        -- sautée : pas faite alors qu'une étape plus loin l'est
        if v_kn < coalesce(v_max, 0) then
          v_out := v_out || jsonb_build_array(jsonb_build_object('art', 'uebersprungen', 'quelle', 'kette', 'kette_id', v_kref, 'ablauf_id', v_kcode, 'name', v_name,
            'nr', v_kn, 'anzahl', v_anz, 'titel', v_ktitel, 'traeger', v_traeger, 'profile', to_jsonb(v_kat),
            'ursachen', jsonb_build_array(
              jsonb_build_object('art', 'schritt', 'text', 'Schritt ' || v_kn || ' ist nicht erledigt.'),
              jsonb_build_object('art', 'weiter', 'text', 'Schritt ' || v_max || ' ist bereits erledigt.'),
              jsonb_build_object('art', 'kette_start', 'text', 'Kette eröffnet.', 'am', v_start))));
          continue;
        end if;
        -- l'étape en cours seulement (tâche posée, ou étape déjà touchée) : une étape à venir n'est pas un écart
        continue when v_t is null and coalesce(v_s ->> 'stand', 'offen') = 'offen';
        if v_traeger is not null and public.zwilling_profil_abwesend(v_traeger ->> 'profil', v_tag) then
          select min(public.zwilling_e6_abwesend_seit(k.id, v_tag)) into v_seit from unnest(public.zwilling_profil_konten(v_traeger ->> 'profil')) k(id);
          v_seit := coalesce(v_seit, v_tag);
          v_vertr := public.zwilling_e6_vertretung(v_tprofile, null, v_tag);
        end if;
        v_frist := case when v_t is not null and coalesce(v_t ->> 'deadline', '') ~ '^\d{4}-\d{2}-\d{2}'
                          and coalesce(v_t ->> 'status', '') not in ('erledigt', 'geprueft', 'storniert', 'verworfen') then left(v_t ->> 'deadline', 10)::date end;
        v_urs := '[]'::jsonb;
        if v_seit is not null then
          v_urs := v_urs || jsonb_build_array(jsonb_build_object('art', 'abwesend', 'text', 'Träger abwesend.', 'am', v_seit, 'profil', v_traeger ->> 'profil'));
          v_urs := v_urs || jsonb_build_array(case when v_vertr is null
            then jsonb_build_object('art', 'keine_vertretung', 'text', 'Keine anwesende Vertretung eingetragen.')
            else jsonb_build_object('art', 'vertretung', 'text', 'Vertretung vorhanden.', 'profil', v_vertr) end);
        end if;
        if v_s ->> 'stand' = 'fehlgeschlagen' then
          v_urs := v_urs || jsonb_build_array(jsonb_build_object('art', 'fehlgeschlagen', 'text', 'Schritt ist fehlgeschlagen.'));
        end if;
        v_urs := v_urs || jsonb_build_array(jsonb_build_object('art', 'kette_start', 'text', 'Kette eröffnet.', 'am', v_start));
        if v_frist is not null and v_frist < v_tag then
          v_out := v_out || jsonb_build_array(jsonb_build_object('art', 'verspaetet', 'quelle', 'kette', 'kette_id', v_kref, 'ablauf_id', v_kcode, 'name', v_name,
            'nr', v_kn, 'anzahl', v_anz, 'titel', v_ktitel, 'frist', v_frist, 'tage', v_tag - v_frist, 'traeger', v_traeger, 'profile', to_jsonb(v_kat),
            'ursachen', jsonb_build_array(jsonb_build_object('art', 'frist', 'text', 'Frist überschritten.', 'am', v_frist)) || v_urs));
        end if;
        if v_seit is not null and v_vertr is null then
          v_out := v_out || jsonb_build_array(jsonb_build_object('art', 'ohne_vertretung', 'quelle', 'kette', 'kette_id', v_kref, 'ablauf_id', v_kcode, 'name', v_name,
            'nr', v_kn, 'anzahl', v_anz, 'titel', v_ktitel, 'frist', v_frist, 'traeger', v_traeger, 'profile', to_jsonb(v_kat), 'ursachen', v_urs));
        end if;
      end loop;
      v_max := null; v_start := null;
    end loop;
  end if;   -- Z1 fix 4
  return jsonb_build_object('gelesen', true, 'tag', v_tag, 'alles', v_alles, 'befunde', v_out);
end;
$$;
revoke all on function public.zwilling_ablauf_kontrolle() from public, anon;
grant execute on function public.zwilling_ablauf_kontrolle() to authenticated, service_role;
