-- =============================================================================
-- 20261213030000 · ZWILLING — LE CATALOGUE DEVIENT LA TABLE DE DISTRIBUTION UNIQUE (Z1, étape 1, 13.12.2026 ;
-- clé zwilling:katalog_verteilung_1213). Fiche : docs/schalter/zwilling-katalog-verteilung-1213.md.
-- FICHIER ENGENDRÉ par scripts/zwilling/katalog-sql.mjs depuis docs/ZWILLING-1213/KATALOG-1213.json (1535 lignes,
-- choix de la propriétaire) et src/modules/zwillingRegler/anker.js (rattachement). Ne pas éditer à la main.
--
-- ADDITIF SEULEMENT : quatre tables neuves (RLS armée, aucun accès direct, tout passe par les fonctions), des fonctions
-- neuves. Aucune table existante n'est modifiée ; aucune table de Lohn, Urlaub, Abwesenheit, Zeitbefund ou Stundenzettel
-- n'est lue. La seule absence lue est la fenêtre d'absence d'une personne du bureau (tagesbericht_fenster : von–bis,
-- sans motif). Rien n'est jamais effacé : une Vertretung retirée passe à null, une ligne changée garde sa trace.
--
-- AUS (clé absente ou ≠ « an ») : les lectures répondent 55000, le client ne les appelle pas : l'app d'hier.
-- Inverse : rien à défaire pour revenir en arrière (la clé suffit) ; les tables restent, vides de tout effet.
-- =============================================================================

-- ① les tables ---------------------------------------------------------------------------------------------------------
create table if not exists public.zwilling_katalog (
  id                text primary key check (id ~ '^[0-9a-f]{10}$'),
  domaene           text not null,
  modul             text not null,
  bildschirm        text not null default '',
  eintrag           text not null,
  erklaerung        text not null default '',
  ausloeser         text not null default '',
  heute             text not null default '',
  art               text not null check (art in ('entscheidung', 'aktion', 'meldung')),
  profile           text[] not null,
  profile_vorschlag text[] not null,
  herkunft          text not null check (herkunft in ('inhaberin', 'vorschlag', 'administrator')),
  geladen_am        timestamptz not null default now(),
  geaendert_am      timestamptz,
  geaendert_von     uuid
);
comment on table public.zwilling_katalog is
  'Z1 (13.12.2026) : KATALOG-1213 — chaque décision, action, alerte de l''app et ses profils destinataires. Nur über RPC. Nie löschen.';
alter table public.zwilling_katalog enable row level security;
revoke all on table public.zwilling_katalog from public, anon, authenticated;

create table if not exists public.zwilling_vertretung (
  profil        text primary key,
  vertretung    text,
  geaendert_am  timestamptz not null default now(),
  geaendert_von uuid,
  check (vertretung is null or vertretung <> profil)
);
comment on table public.zwilling_vertretung is
  'Z1 (13.12.2026) : la Vertretung d''un profil (un autre profil). Titulaire absent ce jour → ses lignes vont à la Vertretung. Nur über RPC.';
alter table public.zwilling_vertretung enable row level security;
revoke all on table public.zwilling_vertretung from public, anon, authenticated;

create table if not exists public.zwilling_anker (
  art        text not null check (art in ('regel', 'signal', 'modell', 'kette')),
  element    text not null,
  katalog_id text not null references public.zwilling_katalog (id),
  sicher     boolean not null default true,
  notiz      text not null default '',
  primary key (art, element)
);
comment on table public.zwilling_anker is
  'Z1 (13.12.2026) : rattachement de l''existant (règles, signaux, modèles d''Ablauf, étapes des chaînes) à sa ligne du catalogue.';
alter table public.zwilling_anker enable row level security;
revoke all on table public.zwilling_anker from public, anon, authenticated;

create table if not exists public.zwilling_katalog_verlauf (
  id         bigint generated always as identity primary key,
  art        text not null check (art in ('zeile', 'vertretung')),
  ziel       text not null,
  vorher     jsonb,
  nachher    jsonb,
  grund      text,
  von        uuid,
  von_profil text,
  am         timestamptz not null default now()
);
comment on table public.zwilling_katalog_verlauf is
  'Z1 (13.12.2026) : chaque changement du catalogue ou d''une Vertretung, qui, quand, avant, après. Nie löschen.';
alter table public.zwilling_katalog_verlauf enable row level security;
revoke all on table public.zwilling_katalog_verlauf from public, anon, authenticated;

-- ② le catalogue et le rattachement (idempotent : une ligne déjà là n'est jamais réécrite) ------------------------------
insert into public.zwilling_katalog (id, domaene, modul, bildschirm, eintrag, erklaerung, ausloeser, heute, art, profile, profile_vorschlag, herkunft)
select z ->> 'id', z ->> 'd', z ->> 'm', coalesce(z ->> 'b', ''), z ->> 'e', coalesce(z ->> 'fr', ''), coalesce(z ->> 'a', ''),
       coalesce(z ->> 'h', ''), z ->> 'art',
       array(select jsonb_array_elements_text(z -> 'v')), array(select jsonb_array_elements_text(z -> 'v')),
       case when coalesce((z ->> 'eig')::boolean, false) then 'inhaberin' else 'vorschlag' end
  from jsonb_array_elements($katalog$__KATALOG_JSON__$katalog$::jsonb) z
on conflict (id) do nothing;

insert into public.zwilling_anker (art, element, katalog_id, sicher, notiz)
select a ->> 'art', a ->> 'element', a ->> 'id', coalesce((a ->> 'sicher')::boolean, true), coalesce(a ->> 'notiz', '')
  from jsonb_array_elements($anker$__ANKER_JSON__$anker$::jsonb) a
on conflict (art, element) do nothing;

-- un signal du Netz porte le code de sa règle : il prend la ligne de la règle
--  (gardé : un arbre de banc partiel peut ne pas avoir la table des signaux ; en prod elle existe)
do $sig$
begin
  if to_regclass('public.tagesbericht_signale') is not null then
    insert into public.zwilling_anker (art, element, katalog_id, sicher, notiz)
    select 'signal', s.typ, a.katalog_id, a.sicher, 'par la règle ' || a.element
      from public.tagesbericht_signale s join public.zwilling_anker a on a.art = 'regel' and a.element = s.typ
    on conflict (art, element) do nothing;
  end if;
end;
$sig$;

-- ③ l'interrupteur et les petites briques -------------------------------------------------------------------------------
create or replace function public.zwilling_verteilung_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'zwilling:katalog_verteilung_1213' from public.app_config where key = 'read_from'), '') = 'an';
$$;

create or replace function public.zwilling_buero_profile()
returns text[] language sql immutable security definer set search_path = '' as $$
  select array['master', 'chefin', 'teamleiter', 'einsatzleiter', 'statistiker', 'kraftstoff', 'fuhrpark', 'verwaltung', 'lohn',
               'material', 'lnb', 'projektmanager', 'unterkunft', 'fahrgemeinschaft', 'qm']::text[];
$$;

-- les profils du bureau d'un compte actif (drole + droles), dans l'ordre de la liste
create or replace function public.zwilling_konto_profile(p_uid uuid)
returns text[] language sql stable security definer set search_path = '' as $$
  select coalesce(array_agg(b order by o), '{}'::text[])
    from unnest(public.zwilling_buero_profile()) with ordinality u(b, o)
   where exists (select 1 from public.profiles p
                  where p.id = p_uid and p.role = 'disposition' and coalesce(p.aktiv, true)
                    and (p.drole = u.b or u.b = any (coalesce(p.droles, '{}'::text[]))));
$$;

-- les comptes actifs d'un profil
create or replace function public.zwilling_profil_konten(p_profil text)
returns uuid[] language sql stable security definer set search_path = '' as $$
  select coalesce(array_agg(p.id order by p.id), '{}'::uuid[])
    from public.profiles p
   where p_profil = any (public.zwilling_buero_profile())
     and p.role = 'disposition' and coalesce(p.aktiv, true)
     and (p.drole = p_profil or p_profil = any (coalesce(p.droles, '{}'::text[])));
$$;

-- une personne du bureau est-elle absente ce jour (fenêtre d'absence connue de l'app, non archivée) ?
create or replace function public.zwilling_konto_abwesend(p_uid uuid, p_tag date)
returns boolean language plpgsql stable security definer set search_path = '' as $$
begin
  if to_regclass('public.tagesbericht_fenster') is null then return false; end if;   -- arbre de banc partiel ; en prod la table existe
  return exists (select 1 from public.tagesbericht_fenster f
                  where f.profil_id = p_uid and f.archiviert_am is null
                    and f.von <= p_tag and (f.bis is null or f.bis >= p_tag));
end;
$$;

-- le titulaire d'un profil est absent quand le profil a des comptes et que TOUS sont absents ce jour
create or replace function public.zwilling_profil_abwesend(p_profil text, p_tag date)
returns boolean language sql stable security definer set search_path = '' as $$
  select cardinality(public.zwilling_profil_konten(p_profil)) > 0
     and not exists (select 1 from unnest(public.zwilling_profil_konten(p_profil)) k(id)
                      where not public.zwilling_konto_abwesend(k.id, p_tag));
$$;

-- les profils d'une ligne, « cockpit » déplié
create or replace function public.zwilling_zeile_profile(p_v text[])
returns text[] language sql immutable security definer set search_path = '' as $$
  select coalesce(array_agg(x order by o), '{}'::text[])
    from unnest(public.zwilling_buero_profile() || array['mitarbeiter', 'sakra']::text[]) with ordinality u(x, o)
   where x = any (coalesce(p_v, '{}'::text[]))
      or ('cockpit' = any (coalesce(p_v, '{}'::text[])) and x = any (public.zwilling_buero_profile()));
$$;

-- les profils que la personne couvre ce jour en Vertretung : [{profil, durch}]
create or replace function public.zwilling_vertreten_von(p_uid uuid, p_tag date)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('profil', v.profil, 'durch', v.vertretung) order by v.profil), '[]'::jsonb)
    from public.zwilling_vertretung v
   where v.vertretung is not null
     and v.vertretung = any (public.zwilling_konto_profile(p_uid))
     and not (v.profil = any (public.zwilling_konto_profile(p_uid)))
     and public.zwilling_profil_abwesend(v.profil, p_tag);
$$;

-- le garde commun : un compte du bureau, actif ; la clé allumée
create or replace function public.zwilling_buero_garde()
returns uuid language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid := auth.uid();
begin
  if ich is null or cardinality(public.zwilling_konto_profile(ich)) = 0 then
    raise exception 'Nur für das Büro' using errcode = '42501';
  end if;
  if not public.zwilling_verteilung_an() then
    raise exception 'Die Verteilung nach Katalog ist ausgeschaltet' using errcode = '55000';
  end if;
  return ich;
end;
$$;

-- la Leitung qui règle : Geschäftsführung (la propriétaire) ou Administrator
create or replace function public.zwilling_darf_regeln(p_uid uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select public.zwilling_konto_profile(p_uid) && array['chefin', 'master']::text[];
$$;

revoke all on function public.zwilling_verteilung_an() from public, anon, authenticated;
revoke all on function public.zwilling_buero_profile() from public, anon, authenticated;
revoke all on function public.zwilling_konto_profile(uuid) from public, anon, authenticated;
revoke all on function public.zwilling_profil_konten(text) from public, anon, authenticated;
revoke all on function public.zwilling_konto_abwesend(uuid, date) from public, anon, authenticated;
revoke all on function public.zwilling_profil_abwesend(text, date) from public, anon, authenticated;
revoke all on function public.zwilling_zeile_profile(text[]) from public, anon, authenticated;
revoke all on function public.zwilling_vertreten_von(uuid, date) from public, anon, authenticated;
revoke all on function public.zwilling_buero_garde() from public, anon, authenticated;
revoke all on function public.zwilling_darf_regeln(uuid) from public, anon, authenticated;
grant execute on function public.zwilling_verteilung_an() to service_role;
grant execute on function public.zwilling_buero_profile() to service_role;
grant execute on function public.zwilling_konto_profile(uuid) to service_role;
grant execute on function public.zwilling_profil_konten(text) to service_role;
grant execute on function public.zwilling_konto_abwesend(uuid, date) to service_role;
grant execute on function public.zwilling_profil_abwesend(text, date) to service_role;
grant execute on function public.zwilling_zeile_profile(text[]) to service_role;
grant execute on function public.zwilling_vertreten_von(uuid, date) to service_role;
grant execute on function public.zwilling_buero_garde() to service_role;
grant execute on function public.zwilling_darf_regeln(uuid) to service_role;

-- ④ LA FONCTION DE DISTRIBUTION : « cette ligne va à quels profils, donc à quelles personnes aujourd'hui » ---------------
--   Pour chaque profil de la ligne : ses comptes ; s'ils sont tous absents ce jour, la Vertretung du profil et ses comptes
--   (sans Vertretung réglée : la ligne reste au profil, marquée ohne_vertretung). « mitarbeiter » et « sakra » : la
--   personne concernée par le fait (aucun compte listé ici).
create or replace function public.zwilling_verteilung(p_katalog_id text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_tag date;
  v_z public.zwilling_katalog%rowtype;
  v_out jsonb := '[]'::jsonb;
  v_p text;
  v_v text;
  v_abw boolean;
begin
  perform public.zwilling_buero_garde();
  v_tag := (now() at time zone 'Europe/Berlin')::date;
  select * into v_z from public.zwilling_katalog where id = p_katalog_id;
  if not found then raise exception 'Unbekannte Katalogzeile' using errcode = '22023'; end if;
  foreach v_p in array public.zwilling_zeile_profile(v_z.profile) loop
    if v_p in ('mitarbeiter', 'sakra') then
      v_out := v_out || jsonb_build_array(jsonb_build_object('profil', v_p, 'konten', '[]'::jsonb, 'betroffene_person', true));
      continue;
    end if;
    v_abw := public.zwilling_profil_abwesend(v_p, v_tag);
    select z.vertretung into v_v from public.zwilling_vertretung z where z.profil = v_p;
    v_out := v_out || jsonb_build_array(jsonb_build_object(
      'profil', v_p,
      'konten', to_jsonb(public.zwilling_profil_konten(v_p)),
      'abwesend', v_abw,
      'vertretung', case when v_abw and v_v is not null then jsonb_build_object('profil', v_v, 'konten', to_jsonb(public.zwilling_profil_konten(v_v))) end,
      'ohne_vertretung', v_abw and v_v is null));
    v_v := null;
  end loop;
  return jsonb_build_object('id', v_z.id, 'art', v_z.art, 'tag', v_tag, 'empfang', v_out);
end;
$$;
revoke all on function public.zwilling_verteilung(text) from public, anon;
grant execute on function public.zwilling_verteilung(text) to authenticated, service_role;

-- ⑤ l'état que lit la file de chaque poste : les lignes rattachées aux règles et ma Vertretung du jour --------------------
create or replace function public.zwilling_katalog_stand()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
  v_tag date;
begin
  ich := public.zwilling_buero_garde();
  v_tag := (now() at time zone 'Europe/Berlin')::date;
  return jsonb_build_object(
    'zeilen', coalesce((select jsonb_agg(jsonb_build_object('id', k.id, 'v', to_jsonb(k.profile)) order by k.id)
                          from public.zwilling_katalog k
                         where k.id in (select a.katalog_id from public.zwilling_anker a where a.art in ('regel', 'signal'))), '[]'::jsonb),
    'vertreten', public.zwilling_vertreten_von(ich, v_tag),
    'gelesen_am', now());
end;
$$;
revoke all on function public.zwilling_katalog_stand() from public, anon;
grant execute on function public.zwilling_katalog_stand() to authenticated, service_role;

-- ⑥ l'écran de réglage : tout le catalogue, les Vertretungen, le rattachement, les derniers changements ----------------
create or replace function public.zwilling_katalog_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
  v_tag date;
begin
  ich := public.zwilling_buero_garde();
  v_tag := (now() at time zone 'Europe/Berlin')::date;
  return jsonb_build_object(
    'zeilen', coalesce((select jsonb_agg(jsonb_build_object(
                  'id', k.id, 'd', k.domaene, 'm', k.modul, 'b', k.bildschirm, 'e', k.eintrag, 'fr', k.erklaerung,
                  'a', k.ausloeser, 'h', k.heute, 'art', k.art, 'v', to_jsonb(k.profile), 'vorschlag', to_jsonb(k.profile_vorschlag),
                  'herkunft', k.herkunft, 'geaendert_am', k.geaendert_am) order by k.domaene, k.modul, k.id)
                  from public.zwilling_katalog k), '[]'::jsonb),
    'vertretungen', coalesce((select jsonb_agg(jsonb_build_object('profil', b, 'vertretung', z.vertretung,
                  'abwesend', public.zwilling_profil_abwesend(b, v_tag), 'konten', cardinality(public.zwilling_profil_konten(b))) order by o)
                  from unnest(public.zwilling_buero_profile()) with ordinality u(b, o)
                  left join public.zwilling_vertretung z on z.profil = u.b), '[]'::jsonb),
    'anker', coalesce((select jsonb_agg(jsonb_build_object('art', a.art, 'element', a.element, 'id', a.katalog_id, 'sicher', a.sicher)
                  order by a.art, a.element) from public.zwilling_anker a), '[]'::jsonb),
    'verlauf', coalesce((select jsonb_agg(x order by x ->> 'am' desc) from (
                  select jsonb_build_object('art', h.art, 'ziel', h.ziel, 'vorher', h.vorher, 'nachher', h.nachher,
                         'grund', h.grund, 'von_profil', h.von_profil, 'am', h.am) x
                    from public.zwilling_katalog_verlauf h order by h.am desc limit 40) q), '[]'::jsonb),
    'darf_regeln', public.zwilling_darf_regeln(ich),
    'ich', to_jsonb(public.zwilling_konto_profile(ich)),
    'tag', v_tag);
end;
$$;
revoke all on function public.zwilling_katalog_lesen() from public, anon;
grant execute on function public.zwilling_katalog_lesen() to authenticated, service_role;

-- ⑦ régler une ligne : ses profils (plusieurs, « cockpit » = tous les profils du Cockpit) — propriétaire ou Administrator
create or replace function public.zwilling_katalog_setzen(p_id text, p_profile text[], p_grund text default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_alt public.zwilling_katalog%rowtype;
  v_neu text[];
  v_von text;
begin
  ich := public.zwilling_buero_garde();
  if not public.zwilling_darf_regeln(ich) then raise exception 'Nur Geschäftsführung oder Administrator' using errcode = '42501'; end if;
  select * into v_alt from public.zwilling_katalog where id = p_id for update;
  if not found then raise exception 'Unbekannte Katalogzeile' using errcode = '22023'; end if;
  select coalesce(array_agg(distinct x order by x), '{}'::text[]) into v_neu
    from unnest(coalesce(p_profile, '{}'::text[])) x
   where x = any (public.zwilling_buero_profile() || array['mitarbeiter', 'sakra', 'cockpit']::text[]);
  if cardinality(v_neu) = 0 or cardinality(v_neu) <> (select count(distinct y) from unnest(p_profile) y) then
    raise exception 'Mindestens ein bekanntes Profil' using errcode = '22023';
  end if;
  v_von := case when 'chefin' = any (public.zwilling_konto_profile(ich)) then 'inhaberin' else 'administrator' end;
  update public.zwilling_katalog
     set profile = v_neu, herkunft = v_von, geaendert_am = now(), geaendert_von = ich
   where id = p_id;
  insert into public.zwilling_katalog_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
  values ('zeile', p_id, jsonb_build_object('v', to_jsonb(v_alt.profile), 'herkunft', v_alt.herkunft),
          jsonb_build_object('v', to_jsonb(v_neu), 'herkunft', v_von), nullif(btrim(coalesce(p_grund, '')), ''), ich,
          case when v_von = 'inhaberin' then 'chefin' else 'master' end);
  return jsonb_build_object('id', p_id, 'v', to_jsonb(v_neu), 'herkunft', v_von, 'vorher', to_jsonb(v_alt.profile));
end;
$$;
revoke all on function public.zwilling_katalog_setzen(text, text[], text) from public, anon;
grant execute on function public.zwilling_katalog_setzen(text, text[], text) to authenticated, service_role;

-- ⑧ régler la Vertretung d'un profil (null = aucune) — propriétaire ou Administrator
create or replace function public.zwilling_vertretung_setzen(p_profil text, p_vertretung text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_alt text;
  v_neu text := nullif(btrim(coalesce(p_vertretung, '')), '');
begin
  ich := public.zwilling_buero_garde();
  if not public.zwilling_darf_regeln(ich) then raise exception 'Nur Geschäftsführung oder Administrator' using errcode = '42501'; end if;
  if not (p_profil = any (public.zwilling_buero_profile())) or (v_neu is not null and not (v_neu = any (public.zwilling_buero_profile())))
     or v_neu = p_profil then
    raise exception 'Unbekanntes Profil' using errcode = '22023';
  end if;
  select z.vertretung into v_alt from public.zwilling_vertretung z where z.profil = p_profil;
  insert into public.zwilling_vertretung (profil, vertretung, geaendert_am, geaendert_von)
  values (p_profil, v_neu, now(), ich)
  on conflict (profil) do update set vertretung = excluded.vertretung, geaendert_am = excluded.geaendert_am, geaendert_von = excluded.geaendert_von;
  insert into public.zwilling_katalog_verlauf (art, ziel, vorher, nachher, von, von_profil)
  values ('vertretung', p_profil, jsonb_build_object('vertretung', v_alt), jsonb_build_object('vertretung', v_neu), ich,
          case when 'chefin' = any (public.zwilling_konto_profile(ich)) then 'chefin' else 'master' end);
  return jsonb_build_object('profil', p_profil, 'vertretung', v_neu, 'vorher', v_alt);
end;
$$;
revoke all on function public.zwilling_vertretung_setzen(text, text) from public, anon;
grant execute on function public.zwilling_vertretung_setzen(text, text) to authenticated, service_role;

-- ⑨ « Meine Abläufe » : les étapes ouvertes des Abläufe en cours dont la ligne du modèle nomme un de mes profils (ou un
--   profil que je couvre ce jour). Les étapes paie / geld NE SONT PLUS MASQUÉES à leur titulaire : seuls le titre de
--   l'étape, le nom de l'Ablauf et la Frist partent (aucun montant, aucune table de paie lue).
create or replace function public.zwilling_meine_ablaeufe()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
  v_tag date;
  v_meine text[];
  v_vertr jsonb;
  v_ketten jsonb;
  v_todos jsonb;
  v_roh text;
  v_tmap jsonb;
  v_d jsonb;
  v_s jsonb;
  v_t jsonb;
  v_id text;
  v_modell text;
  v_nr int;
  v_kat text[];
  v_treffer text;
  v_out jsonb := '[]'::jsonb;
begin
  ich := public.zwilling_buero_garde();
  v_tag := (now() at time zone 'Europe/Berlin')::date;
  v_vertr := public.zwilling_vertreten_von(ich, v_tag);
  v_meine := public.zwilling_konto_profile(ich)
          || coalesce((select array_agg(e ->> 'profil') from jsonb_array_elements(v_vertr) e), '{}'::text[]);
  begin
    v_ketten := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:ketten'), ''), '[]')::jsonb;
  exception when others then v_ketten := null;
  end;
  if jsonb_typeof(v_ketten) is distinct from 'array' then return jsonb_build_object('gelesen', false, 'schritte', '[]'::jsonb); end if;
  select a.value into v_roh from public.app_state a where a.key = 'state:koordination';
  begin
    v_todos := case when coalesce(v_roh, '') = '' then '[]'::jsonb else (v_roh::jsonb) -> 'todos' end;
  exception when others then v_todos := null;
  end;
  if jsonb_typeof(v_todos) is distinct from 'array' then return jsonb_build_object('gelesen', false, 'schritte', '[]'::jsonb); end if;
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
    select public.zwilling_zeile_profile(k.profile) into v_kat
      from public.zwilling_anker a join public.zwilling_katalog k on k.id = a.katalog_id
     where a.art = 'modell' and a.element = v_modell;
    continue when v_kat is null;
    select x into v_treffer from unnest(v_kat) x where x = any (v_meine) limit 1;
    continue when v_treffer is null;
    for v_s in select s.value from jsonb_array_elements(v_d #> '{kontext,folge,schritte}') s(value) loop
      continue when jsonb_typeof(v_s) is distinct from 'object' or jsonb_typeof(v_s -> 'nr') is distinct from 'number'
        or (v_s ->> 'nr') !~ '^[1-8]$';
      v_nr := (v_s ->> 'nr')::int;
      v_t := v_tmap -> ('kette:' || v_id || ':folge_' || v_nr);
      continue when v_t is null or coalesce(v_t ->> 'status', '') in ('erledigt', 'geprueft', 'storniert', 'verworfen');
      v_out := v_out || jsonb_build_array(jsonb_build_object(
        'kette_id', v_id, 'aufgabe_id', v_t ->> 'id', 'ablauf_id', v_modell,
        'name', coalesce(nullif(v_d #>> '{kontext,folge,modell,name}', ''), (select a.name from public.tagesbericht_ablaeufe a where a.id = v_modell), v_modell),
        'nr', v_nr, 'anzahl', jsonb_array_length(v_d #> '{kontext,folge,schritte}'), 'titel', coalesce(v_s ->> 'titel', ''),
        'funktion', (select f.name from public.tagesbericht_funktionen f where f.id = v_s ->> 'funktion_id'),
        'frist', case when coalesce(v_t ->> 'deadline', '') ~ '^\d{4}-\d{2}-\d{2}' then left(v_t ->> 'deadline', 10) end,
        'via', 'katalog', 'profil', v_treffer,
        'vertretung', exists (select 1 from jsonb_array_elements(v_vertr) e where e ->> 'profil' = v_treffer)));
    end loop;
    v_treffer := null;
  end loop;
  return jsonb_build_object('gelesen', true, 'schritte', v_out, 'vertreten', v_vertr);
end;
$$;
revoke all on function public.zwilling_meine_ablaeufe() from public, anon;
grant execute on function public.zwilling_meine_ablaeufe() to authenticated, service_role;
