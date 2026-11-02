-- ============================================================
--  LA TABLE `mitarbeiter` PORTE LA FICHE ENTIÈRE, ET LE DÉVERSEMENT DU BLOC
--  `app:stammdaten` EXISTE ENFIN COMME FONCTION — REJOUABLE, SANS PERTE.
--  29.09.2026, concept F3 (clause 219), Wortlaut 225.
--
--  POURQUOI. Le câblage A2 du 28.09 (`src/data/repositories/stammdatenTabellen.js`)
--  a mesuré que la table n'avait de colonne que pour dix champs de la fiche,
--  et que la production en porte douze (id, name, start, tel, email,
--  geburtstag, pin, setupOk, sprache, vertrag, notfallTel, notfallName) ; le
--  staging, monde d'essai, en porte d'autres encore (personalnr,
--  steuerklasse, funktionen, adresse, startpunkt, urlaubTage). Tant que la
--  ligne ne porte pas TOUTE la fiche, deux mains sur deux salariés
--  différents écrivent encore le même blob, et l'update 14 ne peut pas
--  finir. La mesure 32 (A3) a montré que les 28 fonctions `uebernahme_*`
--  n'ont jamais tourné et qu'aucune ne déverse `app:stammdaten` lui-même.
--
--  CE QUE CETTE MIGRATION POSE.
--   ① Les colonnes qui manquaient, typées quand le champ a un type sûr
--      (`geburtstag` date, `urlaub_tage` numeric, `setup_ok` boolean), texte
--      sinon. Et deux colonnes de PONT : `weitere` (jsonb, NULL quand la fiche
--      n'a rien de plus : jamais `{}` par défaut) pour les champs qu'aucune
--      colonne ne porte, et `getragene_felder` (text[]) : la liste des champs
--      que la fiche portait VRAIMENT parmi ceux qui ont une colonne. Sans
--      elle, une colonne `not null` à défaut (`funktionen`, `aktiv`) rendrait
--      « [] » ou « true » pour une fiche qui ne disait rien, et un lecteur
--      qui fait `m.funktionen || autreSource` perdrait l'autre source (le
--      garde-fou qui cache le manque). La reconstruction ne prend que ce que
--      la fiche portait.
--   ② `uebernahme_stammdaten()` : une ligne par fiche vivante, clé
--      `source_key = id du bloc` — la convention que `ma_von_source` et
--      `lohn_ma_uuid` attendent et que la semence du 17.07 a posée. Rejouée,
--      elle met à jour (`on conflict (source_key) do update`), elle ne double
--      jamais. Une valeur d'un type inattendu (un nombre là où la colonne est
--      un texte, une date qui n'est pas AAAA-MM-JJ) n'est pas rabattue : elle
--      reste dans `weitere`, à l'identique, et la reconstruction la rend
--      telle quelle. Le registre des départs `austritte` (lib/stammdaten.js :
--      « le registre est à part, et il est un fait ») entre aussi : une ligne
--      inactive, `austritt` = le jour du registre, sauf si une fiche vivante
--      porte le même id (« qui revient n'est plus parti »).
--   ③ Rien n'est retiré du bloc, et le drapeau `read_from.verwaltung` ne
--      bouge pas ici : la bascule de lecture exige d'abord l'écriture ligne
--      par ligne dans l'application (fenêtre App.jsx suivante), sinon une
--      écriture posée au KV et un miroir en échec montreraient à l'écran une
--      valeur d'avant. La fonction est l'outil de synchronisation ; elle se
--      rejoue juste avant la bascule.
--
--  PREUVE. La fonction rend ses comptes (inserées, mises à jour, départs) ;
--  l'égalité fiche par fiche entre le bloc et les lignes reconstruites se
--  mesure depuis le dépôt (`ficheAusZeile` dans stammdatenTabellen.js et le
--  banc f3-*), monde par monde, avant toute bascule.
-- ============================================================

alter table public.mitarbeiter
  add column if not exists personalnr       text,
  add column if not exists geburtstag       date,
  add column if not exists sprache          text,
  add column if not exists vertrag          text,
  add column if not exists steuerklasse     text,
  add column if not exists notfall_name     text,
  add column if not exists notfall_tel      text,
  add column if not exists urlaub_tage      numeric,
  add column if not exists pin              text,
  add column if not exists setup_ok         boolean,
  add column if not exists weitere          jsonb,
  add column if not exists getragene_felder text[];

comment on column public.mitarbeiter.weitere is
  'Les champs de la fiche qu''aucune colonne ne porte, à l''identique (jsonb). NULL quand la fiche n''a rien de plus — jamais {} par défaut.';
comment on column public.mitarbeiter.getragene_felder is
  'Les champs que la fiche du bloc portait VRAIMENT parmi ceux qui ont une colonne. La reconstruction de la fiche ne prend que ceux-là : une colonne not null à défaut ne sait pas dire « absent ».';
comment on column public.mitarbeiter.pin is
  'PIN de la fiche (app:stammdaten.mitarbeiter[].pin), repris tel quel ; même exposition que le bloc, pas plus.';

-- ---------------------------------------------------------------------------
--  Lire une valeur du blob SANS la rabattre : chaque aide rend NULL quand le
--  champ manque OU quand son type ne convient pas à la colonne. La valeur
--  reste alors dans `weitere`. Immuables : elles ne touchent aucune table.
-- ---------------------------------------------------------------------------
create or replace function public.sd_text(f jsonb, k text)
returns text language sql immutable as $$
  select case when jsonb_typeof(f->k) = 'string' then f->>k end
$$;
create or replace function public.sd_bool(f jsonb, k text)
returns boolean language sql immutable as $$
  select case when jsonb_typeof(f->k) = 'boolean' then (f->>k)::boolean end
$$;
create or replace function public.sd_zahl(f jsonb, k text)
returns numeric language sql immutable as $$
  select case when jsonb_typeof(f->k) = 'number' then (f->>k)::numeric end
$$;
create or replace function public.sd_liste(f jsonb, k text)
returns text[] language sql immutable as $$
  select case when jsonb_typeof(f->k) = 'array'
                and not exists (select 1 from jsonb_array_elements(f->k) e where jsonb_typeof(e) <> 'string')
              then array(select jsonb_array_elements_text(f->k)) end
$$;
create or replace function public.sd_objekt(f jsonb, k text)
returns jsonb language sql immutable as $$
  select case when jsonb_typeof(f->k) = 'object' then f->k end
$$;
-- Un jour nu AAAA-MM-JJ, et seulement s'il existe (le 30 février reste dans `weitere`).
create or replace function public.sd_datum(f jsonb, k text)
returns date language plpgsql immutable as $$
begin
  if jsonb_typeof(f->k) <> 'string' or (f->>k) !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then return null; end if;
  return (f->>k)::date;
exception when others then return null;
end $$;

-- ---------------------------------------------------------------------------
--  Le déversement. Une fiche = une ligne ; le registre des départs aussi.
-- ---------------------------------------------------------------------------
create or replace function public.uebernahme_stammdaten()
returns table (tabelle text, eingefuegt int, aktualisiert int, ausgetreten int)
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  -- `ref_id`, pas `id` : une variable qui porte le nom d'une colonne rend
  -- chaque `where m.source_key = id` ambigu pour PL/pgSQL.
  v jsonb; r record; f jsonb; ref_id text; genommen text[]; ausserdem jsonb;
  n_neu int := 0; n_alt int := 0; n_aus int := 0; vorher uuid;
begin
  select value::jsonb into v from public.app_state where key = 'app:stammdaten';
  if v is null then
    tabelle := 'mitarbeiter'; eingefuegt := 0; aktualisiert := 0; ausgetreten := 0; return next; return;
  end if;

  -- ① Les fiches vivantes.
  for r in select m.value as fiche from jsonb_array_elements(public.als_array(v->'mitarbeiter')) m
  loop
    f := r.fiche;
    continue when jsonb_typeof(f) <> 'object';
    ref_id := public.sd_text(f, 'id');
    -- Sans id il n'y a pas de clé ; sans nom il n'y a pas de ligne (colonne
    -- not null sans défaut). Ni l'un ni l'autre ne s'invente : la fiche reste
    -- au bloc, et le compte rendu ne la compte pas.
    continue when coalesce(ref_id, '') = '' or coalesce(public.sd_text(f, 'name'), '') = '';

    genommen := array[]::text[];
    if public.sd_text(f, 'name')                is not null then genommen := array_append(genommen, 'name'); end if;
    if public.sd_text(f, 'tel')                 is not null then genommen := array_append(genommen, 'tel'); end if;
    if public.sd_text(f, 'email')               is not null then genommen := array_append(genommen, 'email'); end if;
    if public.sd_text(f, 'start')               is not null then genommen := array_append(genommen, 'start'); end if;
    if public.sd_objekt(f, 'geo')               is not null then genommen := array_append(genommen, 'geo'); end if;
    if public.sd_liste(f, 'funktionen')         is not null then genommen := array_append(genommen, 'funktionen'); end if;
    if public.sd_datum(f, 'eintritt')           is not null then genommen := array_append(genommen, 'eintritt'); end if;
    if public.sd_datum(f, 'austritt')           is not null then genommen := array_append(genommen, 'austritt'); end if;
    if public.sd_bool(f, 'aktiv')               is not null then genommen := array_append(genommen, 'aktiv'); end if;
    if public.sd_liste(f, 'gesperrteFunktionen') is not null then genommen := array_append(genommen, 'gesperrteFunktionen'); end if;
    if public.sd_text(f, 'personalnr')          is not null then genommen := array_append(genommen, 'personalnr'); end if;
    if public.sd_datum(f, 'geburtstag')         is not null then genommen := array_append(genommen, 'geburtstag'); end if;
    if public.sd_text(f, 'sprache')             is not null then genommen := array_append(genommen, 'sprache'); end if;
    if public.sd_text(f, 'vertrag')             is not null then genommen := array_append(genommen, 'vertrag'); end if;
    if public.sd_text(f, 'steuerklasse')        is not null then genommen := array_append(genommen, 'steuerklasse'); end if;
    if public.sd_text(f, 'notfallName')         is not null then genommen := array_append(genommen, 'notfallName'); end if;
    if public.sd_text(f, 'notfallTel')          is not null then genommen := array_append(genommen, 'notfallTel'); end if;
    if public.sd_zahl(f, 'urlaubTage')          is not null then genommen := array_append(genommen, 'urlaubTage'); end if;
    if public.sd_text(f, 'pin')                 is not null then genommen := array_append(genommen, 'pin'); end if;
    if public.sd_bool(f, 'setupOk')             is not null then genommen := array_append(genommen, 'setupOk'); end if;
    ausserdem := nullif((f - 'id') - genommen, '{}'::jsonb);

    select m.id into vorher from public.mitarbeiter m where m.source_key = ref_id;

    insert into public.mitarbeiter as m
      (name,tel, email, start_adresse, geo, funktionen, eintritt, austritt, aktiv,
       gesperrte_funktionen, personalnr, geburtstag, sprache, vertrag, steuerklasse,
       notfall_name, notfall_tel, urlaub_tage, pin, setup_ok, weitere, getragene_felder,
       quelle, source_key)
    values
      (public.sd_text(f, 'name'), public.sd_text(f, 'tel'), public.sd_text(f, 'email'),
       public.sd_text(f, 'start'), public.sd_objekt(f, 'geo'),
       coalesce(public.sd_liste(f, 'funktionen'), '{}'),
       public.sd_datum(f, 'eintritt'), public.sd_datum(f, 'austritt'),
       coalesce(public.sd_bool(f, 'aktiv'), true),
       coalesce(public.sd_liste(f, 'gesperrteFunktionen'), '{}'),
       public.sd_text(f, 'personalnr'), public.sd_datum(f, 'geburtstag'),
       public.sd_text(f, 'sprache'), public.sd_text(f, 'vertrag'), public.sd_text(f, 'steuerklasse'),
       public.sd_text(f, 'notfallName'), public.sd_text(f, 'notfallTel'),
       public.sd_zahl(f, 'urlaubTage'), public.sd_text(f, 'pin'), public.sd_bool(f, 'setupOk'),
       ausserdem, genommen, 'migration', ref_id)
    on conflict (source_key) do update set
       name          = excluded.name,
       tel           = excluded.tel,
       email         = excluded.email,
       start_adresse = excluded.start_adresse,
       geo           = excluded.geo,
       -- Les colonnes not null à défaut ne prennent la fiche que si elle
       -- portait le champ ; sinon la ligne garde ce qu'elle avait.
       funktionen    = case when 'funktionen' = any(excluded.getragene_felder) then excluded.funktionen else m.funktionen end,
       aktiv         = case when 'aktiv' = any(excluded.getragene_felder) then excluded.aktiv else m.aktiv end,
       gesperrte_funktionen = case when 'gesperrteFunktionen' = any(excluded.getragene_felder) then excluded.gesperrte_funktionen else m.gesperrte_funktionen end,
       eintritt      = excluded.eintritt,
       austritt      = excluded.austritt,
       personalnr    = excluded.personalnr,
       geburtstag    = excluded.geburtstag,
       sprache       = excluded.sprache,
       vertrag       = excluded.vertrag,
       steuerklasse  = excluded.steuerklasse,
       notfall_name  = excluded.notfall_name,
       notfall_tel   = excluded.notfall_tel,
       urlaub_tage   = excluded.urlaub_tage,
       pin           = excluded.pin,
       setup_ok      = excluded.setup_ok,
       weitere       = excluded.weitere,
       getragene_felder = excluded.getragene_felder,
       -- Une fiche vivante dans le bloc est vivante : une ligne éteinte
       -- (corbeille) qui la retrouve se rallume.
       deleted_at    = null,
       updated_at    = now();

    if vorher is null then n_neu := n_neu + 1; else n_alt := n_alt + 1; end if;
  end loop;

  -- ② Le registre des départs : { <id>: { name, datum, personalnr,
  --    steuerklasse, vertrag, satz } }. Une fiche vivante du même id fait foi.
  for r in select e.key as ref, e.value as eintrag from jsonb_each(public.als_objekt(v->'austritte')) e
  loop
    f := r.eintrag;
    continue when jsonb_typeof(f) <> 'object' or coalesce(public.sd_text(f, 'name'), '') = '';
    continue when exists (
      select 1 from jsonb_array_elements(public.als_array(v->'mitarbeiter')) m
       where m.value->>'id' = r.ref);
    genommen := array['name'];
    if public.sd_datum(f, 'datum')       is not null then genommen := array_append(genommen, 'datum'); end if;
    if public.sd_text(f, 'personalnr')   is not null then genommen := array_append(genommen, 'personalnr'); end if;
    if public.sd_text(f, 'steuerklasse') is not null then genommen := array_append(genommen, 'steuerklasse'); end if;
    if public.sd_text(f, 'vertrag')      is not null then genommen := array_append(genommen, 'vertrag'); end if;
    ausserdem := nullif(f - genommen, '{}'::jsonb);

    select m.id into vorher from public.mitarbeiter m where m.source_key = r.ref;

    insert into public.mitarbeiter as m
      (name,austritt, aktiv, planbar, personalnr, steuerklasse, vertrag, weitere, getragene_felder,
       quelle, migration_status, source_key)
    values
      (public.sd_text(f, 'name'), public.sd_datum(f, 'datum'), false, false,
       public.sd_text(f, 'personalnr'), public.sd_text(f, 'steuerklasse'), public.sd_text(f, 'vertrag'),
       ausserdem, genommen, 'migration',
       'ausgetreten laut Register app:stammdaten.austritte', r.ref)
    on conflict (source_key) do update set
       name         = excluded.name,
       austritt     = coalesce(excluded.austritt, m.austritt),
       aktiv        = false,
       planbar      = false,
       personalnr   = coalesce(excluded.personalnr, m.personalnr),
       steuerklasse = coalesce(excluded.steuerklasse, m.steuerklasse),
       vertrag      = coalesce(excluded.vertrag, m.vertrag),
       weitere      = excluded.weitere,
       getragene_felder = excluded.getragene_felder,
       migration_status = case
         when coalesce(m.migration_status, '') = '' then excluded.migration_status
         when m.migration_status like '%app:stammdaten.austritte%' then m.migration_status
         else m.migration_status || ' ; ' || excluded.migration_status end,
       updated_at   = now();
    n_aus := n_aus + 1;
  end loop;

  tabelle := 'mitarbeiter'; eingefuegt := n_neu; aktualisiert := n_alt; ausgetreten := n_aus;
  return next;
end $$;

comment on function public.uebernahme_stammdaten() is
  'Déverse app:stammdaten.mitarbeiter et .austritte dans mitarbeiter, une ligne par personne (source_key = id du bloc). Rejouable : met à jour, ne double jamais. Ne touche pas au bloc ni au drapeau read_from.';
revoke execute on function public.uebernahme_stammdaten() from public;
grant execute on function public.uebernahme_stammdaten() to service_role;
revoke execute on function public.sd_text(jsonb, text), public.sd_bool(jsonb, text), public.sd_zahl(jsonb, text),
  public.sd_liste(jsonb, text), public.sd_objekt(jsonb, text), public.sd_datum(jsonb, text) from public;
grant execute on function public.sd_text(jsonb, text), public.sd_bool(jsonb, text), public.sd_zahl(jsonb, text),
  public.sd_liste(jsonb, text), public.sd_objekt(jsonb, text), public.sd_datum(jsonb, text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
--  La vérification est dans la migration : les colonnes et la fonction sont là,
--  et les aides ne rabattent rien (un nombre n'entre pas dans un texte, un
--  30 février n'entre pas dans une date).
-- ---------------------------------------------------------------------------
do $$
declare fehlt text[];
begin
  select array_agg(c) into fehlt from unnest(array['personalnr','geburtstag','sprache','vertrag','steuerklasse',
    'notfall_name','notfall_tel','urlaub_tage','pin','setup_ok','weitere','getragene_felder']) c
   where not exists (select 1 from information_schema.columns
                      where table_schema = 'public' and table_name = 'mitarbeiter' and column_name = c);
  if fehlt is not null then raise exception 'colonnes manquantes sur mitarbeiter : %', fehlt; end if;
  if not exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
                  where n.nspname = 'public' and p.proname = 'uebernahme_stammdaten') then
    raise exception 'uebernahme_stammdaten() manque';
  end if;
  if public.sd_text('{"a": 3}'::jsonb, 'a') is not null then raise exception 'sd_text rabat un nombre en texte'; end if;
  if public.sd_datum('{"a": "2026-02-30"}'::jsonb, 'a') is not null then raise exception 'sd_datum accepte le 30 fevrier'; end if;
  if public.sd_datum('{"a": "2026-09-29"}'::jsonb, 'a') <> date '2026-09-29' then raise exception 'sd_datum ne lit pas un jour nu'; end if;
  if public.sd_liste('{"a": ["x", 1]}'::jsonb, 'a') is not null then raise exception 'sd_liste accepte une liste mixte'; end if;
  if public.sd_zahl('{"a": "30"}'::jsonb, 'a') is not null then raise exception 'sd_zahl rabat une chaine en nombre'; end if;
  raise notice 'mitarbeiter porte la fiche entiere ; uebernahme_stammdaten() est posee';
end $$;
