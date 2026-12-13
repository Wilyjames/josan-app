-- =============================================================================
-- 20261213090000 · ZWILLING — ÉTAPE 7 : REGLER, SIMULATEUR COMMUN, AUTONOMIE (Z1, 13.12.2026 ; clé zwilling:regler_1213).
-- Fiche : docs/schalter/zwilling-regler-1213.md. Repose sur 20261213030000 (catalogue, Vertretung, aides de profil).
--
-- ADDITIF SEULEMENT : six tables neuves (RLS armée, aucun accès direct), des fonctions neuves. Aucune table existante
-- n'est modifiée ; rien n'est jamais effacé (une Frist retirée passe aktiv = false, un scénario écarté garde sa trace).
-- AUCUNE table de paie n'est lue. Rien ne s'exécute seul : l'échelle d'autonomie est STOCKÉE et lue par
-- zwilling_autonomie_darf (service_role) ; aucun exécuteur n'est branché à cette étape.
--   · Fristen : cinq sortes, trois portées (firma < projekt < profil : la plus précise l'emporte), origine, journal ;
--   · Regler : un objectif (« Schritte des Ablaufs X fristgerecht ») — Ist mesuré sur 4 semaines, Soll avec son origine,
--     valeur atteignable (médiane des 4 meilleures semaines sur 12), chaque paramètre (Frist d'étape) et son effet REJOUÉ
--     sur les 4 dernières semaines ;
--   · simulateur commun : scénarios « frist » (plusieurs Fristen ensemble, rejouées) et « vertretung » (Ersatz-Simulation
--     sur tout le catalogue) ; mode « training » qui ne peut jamais rien appliquer ; « annehmen » applique EXACTEMENT ce
--     qui a été simulé, avec trace ;
--   · autonomie : un niveau 1–5 par ligne du catalogue, réglé par la Geschäftsführung seule ; départ 1 (Meldung,
--     Entscheidung) ou 2 (Aktion) ; monter au-dessus de 2 exige un historique mesuré ; plafonds : paie (module lohn) 1,
--     faits protégés (paie, absence) 2, Geld 3 ; le niveau 5 n'existe pas encore (refus).
-- AUS (clé absente ou ≠ « an ») : toutes les portes répondent 55000 — l'app d'hier.
-- =============================================================================

-- ① les tables -----------------------------------------------------------------------------------------------------------
create table if not exists public.zwilling_frist (
  id            uuid primary key default gen_random_uuid(),
  art           text not null check (art in ('objektiv', 'schritt', 'relance', 'vorwarnung', 'veraltet')),
  element       text not null check (length(element) between 1 and 120),
  portee        text not null check (portee in ('firma', 'projekt', 'profil')),
  portee_ref    text not null default '',
  wert          numeric not null check (wert > 0 and wert <= 3650),
  einheit       text not null check (einheit in ('werktage', 'tage', 'stunden')),
  herkunft      text not null default 'leitung' check (herkunft in ('leitung', 'vertrag', 'abgeleitet')),
  aktiv         boolean not null default true,
  geaendert_am  timestamptz not null default now(),
  geaendert_von uuid,
  unique (art, element, portee, portee_ref),
  check ((portee = 'firma') = (portee_ref = ''))
);
comment on table public.zwilling_frist is 'Z1 (13.12.2026) : chaque Frist réglable (5 sortes, 3 portées), origine. Nur über RPC. Nie löschen (aktiv = false).';
alter table public.zwilling_frist enable row level security;
revoke all on table public.zwilling_frist from public, anon, authenticated;

create table if not exists public.zwilling_regler_soll (
  objektiv      text primary key check (length(objektiv) between 1 and 120),
  wert          numeric not null check (wert >= 0 and wert <= 100),
  aktiv         boolean not null default true,
  geaendert_am  timestamptz not null default now(),
  geaendert_von uuid
);
comment on table public.zwilling_regler_soll is 'Z1 (13.12.2026) : le Soll d''un objectif entré par la Leitung (rang 1, prime toujours). Nur über RPC.';
alter table public.zwilling_regler_soll enable row level security;
revoke all on table public.zwilling_regler_soll from public, anon, authenticated;

create table if not exists public.zwilling_autonomie (
  katalog_id    text primary key references public.zwilling_katalog (id),
  stufe         int not null check (stufe between 1 and 5),
  geaendert_am  timestamptz not null default now(),
  geaendert_von uuid
);
comment on table public.zwilling_autonomie is 'Z1 (13.12.2026) : le niveau d''autonomie d''une ligne du catalogue (réglé par la Geschäftsführung). Nur über RPC.';
alter table public.zwilling_autonomie enable row level security;
revoke all on table public.zwilling_autonomie from public, anon, authenticated;

create table if not exists public.zwilling_autonomie_messung (
  id         bigint generated always as identity primary key,
  katalog_id text not null references public.zwilling_katalog (id),
  ergebnis   text not null check (ergebnis in ('ausgefuehrt', 'korrigiert', 'fehler')),
  am         timestamptz not null default now()
);
comment on table public.zwilling_autonomie_messung is 'Z1 (13.12.2026) : l''historique mesuré d''une action (exécutée, corrigée par un humain, en erreur). Nie löschen.';
alter table public.zwilling_autonomie_messung enable row level security;
revoke all on table public.zwilling_autonomie_messung from public, anon, authenticated;

create table if not exists public.zwilling_szenario (
  id             uuid primary key default gen_random_uuid(),
  titel          text not null check (length(titel) between 1 and 120),
  art            text not null check (art in ('frist', 'vertretung')),
  modus          text not null check (modus in ('entwurf', 'training')),
  eingaben       jsonb not null,
  ergebnis       jsonb not null,
  erstellt_von   uuid,
  erstellt_am    timestamptz not null default now(),
  angenommen_am  timestamptz,
  angenommen_von uuid,
  verworfen_am   timestamptz
);
comment on table public.zwilling_szenario is 'Z1 (13.12.2026) : un scénario sur la copie commune (Fristen, Vertretung) ; training = jamais appliqué. Nie löschen.';
alter table public.zwilling_szenario enable row level security;
revoke all on table public.zwilling_szenario from public, anon, authenticated;

create table if not exists public.zwilling_regler_verlauf (
  id         bigint generated always as identity primary key,
  art        text not null check (art in ('frist', 'soll', 'autonomie', 'szenario')),
  ziel       text not null,
  vorher     jsonb,
  nachher    jsonb,
  grund      text,
  von        uuid,
  von_profil text,
  am         timestamptz not null default now()
);
comment on table public.zwilling_regler_verlauf is 'Z1 (13.12.2026) : chaque réglage du Regler (Frist, Soll, autonomie, scénario appliqué). Nie löschen.';
alter table public.zwilling_regler_verlauf enable row level security;
revoke all on table public.zwilling_regler_verlauf from public, anon, authenticated;

-- ② l'interrupteur, les gardes, les petites briques ----------------------------------------------------------------------
create or replace function public.zwilling_regler_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'zwilling:regler_1213' from public.app_config where key = 'read_from'), '') = 'an';
$$;

create or replace function public.zwilling_regler_garde()
returns uuid language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid := auth.uid();
begin
  if ich is null or cardinality(public.zwilling_konto_profile(ich)) = 0 then
    raise exception 'Nur für das Büro' using errcode = '42501';
  end if;
  if not public.zwilling_regler_an() then
    raise exception 'Der Regler ist ausgeschaltet' using errcode = '55000';
  end if;
  return ich;
end;
$$;

-- la Leitung qui règle Fristen, Soll et scénarios : Geschäftsführung ou Administrator (aide de l'étape 1)
create or replace function public.zwilling_regler_leitung(p_uid uuid)
returns text language sql stable security definer set search_path = '' as $$
  select case when 'chefin' = any (public.zwilling_konto_profile(p_uid)) then 'chefin'
              when 'master' = any (public.zwilling_konto_profile(p_uid)) then 'master' end;
$$;

-- jours ouvrés (lundi–vendredi, jour de Berlin) écoulés de p_von à p_bis : (date de von, date de bis]
create or replace function public.zwilling_werktage(p_von timestamptz, p_bis timestamptz)
returns int language sql immutable security definer set search_path = '' as $$
  select coalesce((select count(*)::int from generate_series((p_von at time zone 'Europe/Berlin')::date + 1, (p_bis at time zone 'Europe/Berlin')::date, interval '1 day') d
                    where extract(isodow from d) < 6), 0);
$$;

-- la Frist qui vaut : la portée la plus précise, puis l'origine déduite (modèle d'Ablauf : frist_werktage de l'étape)
create or replace function public.zwilling_frist_wert(p_art text, p_element text, p_projekt text default null, p_profil text default null)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  f public.zwilling_frist%rowtype;
  v_modell text;
  v_nr int;
  v_w numeric;
begin
  select * into f from public.zwilling_frist z
   where z.art = p_art and z.element = p_element and z.aktiv
     and ((z.portee = 'profil' and z.portee_ref = coalesce(p_profil, '')) or (z.portee = 'projekt' and z.portee_ref = coalesce(p_projekt, '')) or z.portee = 'firma')
   order by case z.portee when 'profil' then 1 when 'projekt' then 2 else 3 end limit 1;
  if found then
    return jsonb_build_object('wert', f.wert, 'einheit', f.einheit, 'herkunft', f.herkunft, 'portee', f.portee, 'portee_ref', f.portee_ref, 'geaendert_am', f.geaendert_am);
  end if;
  if p_art = 'schritt' and p_element ~ '^[a-z0-9_]{2,40}#[1-8]$' and to_regclass('public.tagesbericht_ablaeufe') is not null then
    v_modell := split_part(p_element, '#', 1); v_nr := split_part(p_element, '#', 2)::int;
    execute 'select (s ->> ''frist_werktage'')::numeric from public.tagesbericht_ablaeufe a, jsonb_array_elements(a.schritte) s
              where a.id = $1 and (s ->> ''nr'')::int = $2 limit 1' into v_w using v_modell, v_nr;
    if v_w is not null and v_w > 0 then
      return jsonb_build_object('wert', v_w, 'einheit', 'werktage', 'herkunft', 'abgeleitet', 'portee', 'modell', 'portee_ref', '');
    end if;
  end if;
  return null;
end;
$$;

-- les tâches d'étapes d'un modèle (state:koordination), posées depuis p_tage jours : nr, créée, faite (ou null), statut
create or replace function public.zwilling_schritt_aufgaben(p_modell text, p_tage int)
returns table (nr int, erstellt timestamptz, erledigt timestamptz, storniert boolean)
language plpgsql stable security definer set search_path = '' as $$
declare
  v_roh text;
  v_todos jsonb;
begin
  select a.value into v_roh from public.app_state a where a.key = 'state:koordination';
  begin
    v_todos := case when coalesce(v_roh, '') = '' then '[]'::jsonb else (v_roh::jsonb) -> 'todos' end;
  exception when others then v_todos := null;
  end;
  if jsonb_typeof(v_todos) is distinct from 'array' then return; end if;
  return query
    select (substring(t ->> 'id' from ':folge_([1-8])$'))::int,
           (t ->> 'createdAt')::timestamptz,
           case when t ->> 'status' in ('erledigt', 'geprueft') and coalesce(t ->> 'erledigtAm', '') ~ '^\d{4}-' then (t ->> 'erledigtAm')::timestamptz end,
           coalesce(t ->> 'status', '') in ('storniert', 'verworfen')
      from jsonb_array_elements(v_todos) t
     where jsonb_typeof(t) = 'object'
       and coalesce(t ->> 'id', '') like ('kette:funktion\_folge:' || p_modell || ':%')
       and coalesce(t ->> 'id', '') ~ ':folge_[1-8]$'
       and coalesce(t ->> 'createdAt', '') ~ '^\d{4}-\d{2}-\d{2}'
       and (t ->> 'createdAt')::timestamptz >= now() - make_interval(days => p_tage);
end;
$$;

-- REJEU : avec ces Fristen d'étape ({"1": 2, "3": 5} en jours ouvrés ; absentes = celles qui valent), combien d'étapes des
-- p_tage derniers jours auraient été en retard. Une étape stornée ne compte pas ; une étape ouverte compte en retard
-- seulement si sa Frist est déjà dépassée aujourd'hui.
create or replace function public.zwilling_ablauf_rejeu(p_modell text, p_fristen jsonb default '{}'::jsonb, p_tage int default 28)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_out jsonb := '[]'::jsonb;
  r record;
  v_f numeric;
  v_n int := 0;
  v_s int := 0;
begin
  for r in
    select a.nr, count(*)::int n,
           array_agg(public.zwilling_werktage(a.erstellt, coalesce(a.erledigt, now()))) dauer,
           array_agg(a.erledigt is not null) fertig
      from public.zwilling_schritt_aufgaben(p_modell, p_tage) a
     where not a.storniert and a.nr is not null
     group by a.nr order by a.nr
  loop
    v_f := coalesce((p_fristen ->> r.nr::text)::numeric, (public.zwilling_frist_wert('schritt', p_modell || '#' || r.nr) ->> 'wert')::numeric);
    if v_f is null then continue; end if;
    v_out := v_out || jsonb_build_array(jsonb_build_object('nr', r.nr, 'frist', v_f, 'anzahl', r.n,
      'spaet', (select count(*) from unnest(r.dauer) d where d > v_f)));
    v_n := v_n + r.n;
    v_s := v_s + (select count(*) from unnest(r.dauer) d where d > v_f);
  end loop;
  return jsonb_build_object('schritte', v_out, 'anzahl', v_n, 'spaet', v_s,
    'quote', case when v_n > 0 then round(100.0 * (v_n - v_s) / v_n, 1) end, 'tage', p_tage);
end;
$$;

-- le plafond d'autonomie d'une ligne : paie 1, faits protégés 2, Geld 3, sinon 4 (le 5 n'existe pas encore)
create or replace function public.zwilling_autonomie_grenze(p_id text)
returns int language sql stable security definer set search_path = '' as $$
  select case
    when k.modul = 'lohn' then 1
    when exists (select 1 from public.zwilling_anker a where a.katalog_id = k.id and a.art = 'regel'
                  and a.element in ('lohn_ist_abweichung', 'monat_nicht_abschliessbar', 'lohn_abrechnung_ungesehen', 'abwesenheit_offen')) then 2
    when k.domaene = 'geld' then 3
    else 4 end
    from public.zwilling_katalog k where k.id = p_id;
$$;

create or replace function public.zwilling_autonomie_stufe(p_id text)
returns int language sql stable security definer set search_path = '' as $$
  select least(coalesce((select a.stufe from public.zwilling_autonomie a where a.katalog_id = p_id),
                        (select case when k.art = 'aktion' then 2 else 1 end from public.zwilling_katalog k where k.id = p_id)),
               public.zwilling_autonomie_grenze(p_id));
$$;

-- l'historique mesuré (28 jours) et ce qu'il permet : 3 = ≥ 10 exécutions, ≤ 10 % corrigées ou en erreur ;
-- 4 = ≥ 30 exécutions, ≤ 5 % corrigées, aucune erreur
create or replace function public.zwilling_autonomie_verlauf(p_id text)
returns jsonb language sql stable security definer set search_path = '' as $$
  with m as (
    select count(*) filter (where ergebnis = 'ausgefuehrt')::int a, count(*) filter (where ergebnis = 'korrigiert')::int k,
           count(*) filter (where ergebnis = 'fehler')::int f
      from public.zwilling_autonomie_messung where katalog_id = p_id and am >= now() - interval '28 days')
  select jsonb_build_object('ausgefuehrt', a, 'korrigiert', k, 'fehler', f,
    'erlaubt', case when a >= 30 and (k + f) * 20 <= (a + k + f) and f = 0 then 4
                    when a >= 10 and (k + f) * 10 <= (a + k + f) then 3 else 2 end)
    from m;
$$;

do $rv$
declare f text;
begin
  foreach f in array array['zwilling_regler_an()', 'zwilling_regler_garde()', 'zwilling_regler_leitung(uuid)', 'zwilling_werktage(timestamptz, timestamptz)',
    'zwilling_frist_wert(text, text, text, text)', 'zwilling_schritt_aufgaben(text, int)', 'zwilling_ablauf_rejeu(text, jsonb, int)',
    'zwilling_autonomie_grenze(text)', 'zwilling_autonomie_stufe(text)', 'zwilling_autonomie_verlauf(text)'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
    execute format('grant execute on function public.%s to service_role', f);
  end loop;
end;
$rv$;

-- ③ LE REGLER D'UN OBJECTIF : « Schritte des Ablaufs <modell> fristgerecht » --------------------------------------------
create or replace function public.zwilling_regler_ziel(p_modell text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_objektiv text := 'ablauf_fristgerecht:' || p_modell;
  v_ist jsonb;
  v_wochen jsonb;
  v_erreichbar numeric;
  v_soll jsonb;
  v_param jsonb := '[]'::jsonb;
  s record;
  v_f jsonb;
  v_w numeric;
  v_kand numeric;
  v_eff jsonb;
begin
  perform public.zwilling_regler_garde();
  if p_modell !~ '^[a-z0-9_]{2,40}$' then raise exception 'Unbekanntes Ziel' using errcode = '22023'; end if;
  v_ist := public.zwilling_ablauf_rejeu(p_modell, '{}'::jsonb, 28);
  -- douze semaines : la part des étapes tenues dans leur Frist, semaine par semaine (au moins 3 étapes pour compter)
  select coalesce(jsonb_agg(jsonb_build_object('woche', w, 'anzahl', n, 'quote', q) order by w), '[]'::jsonb) into v_wochen from (
    select date_trunc('week', a.erstellt at time zone 'Europe/Berlin')::date w, count(*)::int n,
           round(100.0 * count(*) filter (where public.zwilling_werktage(a.erstellt, coalesce(a.erledigt, now()))
             <= coalesce((public.zwilling_frist_wert('schritt', p_modell || '#' || a.nr) ->> 'wert')::numeric, 1e9)) / count(*), 1) q
      from public.zwilling_schritt_aufgaben(p_modell, 84) a where not a.storniert group by 1) x;
  select percentile_cont(0.5) within group (order by q) into v_erreichbar from (
    select (e ->> 'quote')::numeric q from jsonb_array_elements(v_wochen) e where (e ->> 'anzahl')::int >= 3
     order by (e ->> 'quote')::numeric desc limit 4) b
   where (select count(*) from jsonb_array_elements(v_wochen) e where (e ->> 'anzahl')::int >= 3) >= 4;
  select case when z.objektiv is not null then jsonb_build_object('wert', z.wert, 'herkunft', 'leitung', 'geaendert_am', z.geaendert_am)
              when v_erreichbar is not null then jsonb_build_object('wert', v_erreichbar, 'herkunft', 'verlauf')
              else jsonb_build_object('wert', 90, 'herkunft', 'ausgangswert') end
    into v_soll from (select 1) d left join public.zwilling_regler_soll z on z.objektiv = v_objektiv and z.aktiv;
  -- les paramètres : la Frist de chaque étape du modèle, et l'effet rejoué de trois autres valeurs
  for s in select distinct a.nr from public.zwilling_schritt_aufgaben(p_modell, 84) a where a.nr is not null
           union select (e ->> 'nr')::int from public.tagesbericht_ablaeufe t, jsonb_array_elements(t.schritte) e where t.id = p_modell
           order by 1 loop
    v_f := public.zwilling_frist_wert('schritt', p_modell || '#' || s.nr);
    continue when v_f is null;
    v_w := (v_f ->> 'wert')::numeric;
    v_eff := '[]'::jsonb;
    foreach v_kand in array array[greatest(1, v_w - 1), v_w + 1, v_w + 2] loop
      continue when v_kand = v_w;
      v_eff := v_eff || jsonb_build_array(jsonb_build_object('wert', v_kand,
        'rejeu', public.zwilling_ablauf_rejeu(p_modell, jsonb_build_object(s.nr::text, v_kand), 28)));
    end loop;
    v_param := v_param || jsonb_build_array(jsonb_build_object('art', 'schritt', 'element', p_modell || '#' || s.nr, 'nr', s.nr,
      'titel', (select e ->> 'titel' from public.tagesbericht_ablaeufe t, jsonb_array_elements(t.schritte) e where t.id = p_modell and (e ->> 'nr')::int = s.nr limit 1),
      'frist', v_f, 'varianten', v_eff));
  end loop;
  return jsonb_build_object('objektiv', v_objektiv, 'modell', p_modell,
    'name', coalesce((select a.name from public.tagesbericht_ablaeufe a where a.id = p_modell), p_modell),
    'ist', v_ist, 'wochen', v_wochen, 'erreichbar', v_erreichbar, 'soll', v_soll, 'parameter', v_param,
    'gemessen_am', now());
end;
$$;
revoke all on function public.zwilling_regler_ziel(text) from public, anon;
grant execute on function public.zwilling_regler_ziel(text) to authenticated, service_role;

-- ④ LA PAGE : objectifs (modèles d'Ablauf), matrice des 15 profils, Fristen réglées, scénarios, journal --------------------
create or replace function public.zwilling_regler_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
  v_tag date := (now() at time zone 'Europe/Berlin')::date;
begin
  ich := public.zwilling_regler_garde();
  return jsonb_build_object(
    'ziele', coalesce((select jsonb_agg(jsonb_build_object('modell', a.id, 'name', a.name, 'ist', public.zwilling_ablauf_rejeu(a.id, '{}'::jsonb, 28),
                  'soll', (select z.wert from public.zwilling_regler_soll z where z.objektiv = 'ablauf_fristgerecht:' || a.id and z.aktiv)) order by a.name)
                  from public.tagesbericht_ablaeufe a where a.archiviert_am is null), '[]'::jsonb),
    'matrix', coalesce((select jsonb_agg(jsonb_build_object('profil', b, 'konten', cardinality(public.zwilling_profil_konten(b)),
                  'abwesend', public.zwilling_profil_abwesend(b, v_tag), 'vertretung', (select v.vertretung from public.zwilling_vertretung v where v.profil = b),
                  'fristen', (select count(*) from public.zwilling_frist f where f.aktiv and f.portee = 'profil' and f.portee_ref = b),
                  'zeilen', (select count(*) from public.zwilling_katalog k where b = any (public.zwilling_zeile_profile(k.profile))),
                  'stufen', (select jsonb_object_agg(st, n) from (select public.zwilling_autonomie_stufe(k.id) st, count(*) n from public.zwilling_katalog k
                              where b = any (public.zwilling_zeile_profile(k.profile)) group by 1) x)) order by o)
                  from unnest(public.zwilling_buero_profile()) with ordinality u(b, o)), '[]'::jsonb),
    'fristen', coalesce((select jsonb_agg(jsonb_build_object('id', f.id, 'art', f.art, 'element', f.element, 'portee', f.portee, 'portee_ref', f.portee_ref,
                  'wert', f.wert, 'einheit', f.einheit, 'herkunft', f.herkunft, 'aktiv', f.aktiv, 'geaendert_am', f.geaendert_am) order by f.art, f.element, f.portee)
                  from public.zwilling_frist f where f.aktiv), '[]'::jsonb),
    'szenarien', coalesce((select jsonb_agg(jsonb_build_object('id', s.id, 'titel', s.titel, 'art', s.art, 'modus', s.modus, 'eingaben', s.eingaben,
                  'ergebnis', s.ergebnis, 'erstellt_am', s.erstellt_am, 'angenommen_am', s.angenommen_am, 'verworfen_am', s.verworfen_am,
                  'meins', s.erstellt_von = ich) order by s.erstellt_am desc)
                  from (select * from public.zwilling_szenario s where s.modus = 'entwurf' or s.erstellt_von = ich order by s.erstellt_am desc limit 30) s), '[]'::jsonb),
    'verlauf', coalesce((select jsonb_agg(x order by x ->> 'am' desc) from (
                  select jsonb_build_object('art', h.art, 'ziel', h.ziel, 'vorher', h.vorher, 'nachher', h.nachher, 'grund', h.grund,
                         'von_profil', h.von_profil, 'am', h.am) x from public.zwilling_regler_verlauf h order by h.am desc limit 40) q), '[]'::jsonb),
    'darf_regeln', public.zwilling_regler_leitung(ich) is not null,
    'darf_autonomie', coalesce(public.zwilling_regler_leitung(ich) = 'chefin', false),
    'tag', v_tag);
end;
$$;
revoke all on function public.zwilling_regler_lesen() from public, anon;
grant execute on function public.zwilling_regler_lesen() to authenticated, service_role;

-- ⑤ régler une Frist (null = retirer, aktiv = false) — Leitung
create or replace function public.zwilling_frist_setzen(p_art text, p_element text, p_portee text, p_portee_ref text, p_wert numeric, p_einheit text, p_grund text default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_wer text;
  v_ref text := coalesce(btrim(p_portee_ref), '');
  v_alt public.zwilling_frist%rowtype;
begin
  ich := public.zwilling_regler_garde();
  v_wer := public.zwilling_regler_leitung(ich);
  if v_wer is null then raise exception 'Nur Geschäftsführung oder Administrator' using errcode = '42501'; end if;
  if p_art not in ('objektiv', 'schritt', 'relance', 'vorwarnung', 'veraltet') or p_portee not in ('firma', 'projekt', 'profil')
     or coalesce(btrim(p_element), '') = '' or length(p_element) > 120
     or (p_portee = 'firma' and v_ref <> '') or (p_portee <> 'firma' and v_ref = '')
     or (p_portee = 'profil' and not (v_ref = any (public.zwilling_buero_profile())))
     or (p_wert is not null and (p_wert <= 0 or p_wert > 3650 or p_einheit not in ('werktage', 'tage', 'stunden')))
     or (p_art = 'schritt' and p_element !~ '^[a-z0-9_]{2,40}#[1-8]$') then
    raise exception 'Ungültige Frist' using errcode = '22023';
  end if;
  select * into v_alt from public.zwilling_frist f where f.art = p_art and f.element = p_element and f.portee = p_portee and f.portee_ref = v_ref for update;
  if p_wert is null then
    update public.zwilling_frist set aktiv = false, geaendert_am = now(), geaendert_von = ich
     where art = p_art and element = p_element and portee = p_portee and portee_ref = v_ref;
  else
    insert into public.zwilling_frist (art, element, portee, portee_ref, wert, einheit, herkunft, aktiv, geaendert_am, geaendert_von)
    values (p_art, p_element, p_portee, v_ref, p_wert, p_einheit, 'leitung', true, now(), ich)
    on conflict (art, element, portee, portee_ref) do update set wert = excluded.wert, einheit = excluded.einheit, herkunft = 'leitung',
      aktiv = true, geaendert_am = excluded.geaendert_am, geaendert_von = excluded.geaendert_von;
  end if;
  insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
  values ('frist', p_art || ':' || p_element || '@' || p_portee || coalesce(nullif(':' || v_ref, ':'), ''),
          case when v_alt.id is not null and v_alt.aktiv then jsonb_build_object('wert', v_alt.wert, 'einheit', v_alt.einheit) end,
          case when p_wert is not null then jsonb_build_object('wert', p_wert, 'einheit', p_einheit) end,
          nullif(btrim(coalesce(p_grund, '')), ''), ich, v_wer);
  return public.zwilling_frist_wert(p_art, p_element, case when p_portee = 'projekt' then v_ref end, case when p_portee = 'profil' then v_ref end);
end;
$$;
revoke all on function public.zwilling_frist_setzen(text, text, text, text, numeric, text, text) from public, anon;
grant execute on function public.zwilling_frist_setzen(text, text, text, text, numeric, text, text) to authenticated, service_role;

-- ⑥ confirmer ou remplacer un Soll (null = revenir au Soll déduit) — Leitung
create or replace function public.zwilling_regler_soll_setzen(p_objektiv text, p_wert numeric, p_grund text default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_wer text;
  v_alt numeric;
begin
  ich := public.zwilling_regler_garde();
  v_wer := public.zwilling_regler_leitung(ich);
  if v_wer is null then raise exception 'Nur Geschäftsführung oder Administrator' using errcode = '42501'; end if;
  if coalesce(p_objektiv, '') !~ '^ablauf_fristgerecht:[a-z0-9_]{2,40}$' or (p_wert is not null and (p_wert < 0 or p_wert > 100)) then
    raise exception 'Ungültiges Soll' using errcode = '22023';
  end if;
  select z.wert into v_alt from public.zwilling_regler_soll z where z.objektiv = p_objektiv and z.aktiv;
  if p_wert is null then
    update public.zwilling_regler_soll set aktiv = false, geaendert_am = now(), geaendert_von = ich where objektiv = p_objektiv;
  else
    insert into public.zwilling_regler_soll (objektiv, wert, aktiv, geaendert_am, geaendert_von) values (p_objektiv, p_wert, true, now(), ich)
    on conflict (objektiv) do update set wert = excluded.wert, aktiv = true, geaendert_am = excluded.geaendert_am, geaendert_von = excluded.geaendert_von;
  end if;
  insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
  values ('soll', p_objektiv, case when v_alt is not null then jsonb_build_object('wert', v_alt) end,
          case when p_wert is not null then jsonb_build_object('wert', p_wert) end, nullif(btrim(coalesce(p_grund, '')), ''), ich, v_wer);
  return jsonb_build_object('objektiv', p_objektiv, 'wert', p_wert, 'vorher', v_alt);
end;
$$;
revoke all on function public.zwilling_regler_soll_setzen(text, numeric, text) from public, anon;
grant execute on function public.zwilling_regler_soll_setzen(text, numeric, text) to authenticated, service_role;

-- ⑦ L'AUTONOMIE : lire (toutes les lignes, niveau, plafond, historique) et régler (Geschäftsführung seule) --------------
create or replace function public.zwilling_autonomie_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
begin
  ich := public.zwilling_regler_garde();
  return jsonb_build_object(
    'zeilen', coalesce((select jsonb_agg(jsonb_build_object('id', k.id, 'd', k.domaene, 'm', k.modul, 'b', k.bildschirm, 'e', k.eintrag, 'art', k.art,
                  'v', to_jsonb(k.profile), 'stufe', public.zwilling_autonomie_stufe(k.id), 'grenze', public.zwilling_autonomie_grenze(k.id),
                  'gesetzt', exists (select 1 from public.zwilling_autonomie a where a.katalog_id = k.id),
                  'verlauf', public.zwilling_autonomie_verlauf(k.id)) order by k.domaene, k.modul, k.id)
                  from public.zwilling_katalog k), '[]'::jsonb),
    'darf_autonomie', coalesce(public.zwilling_regler_leitung(ich) = 'chefin', false));
end;
$$;
revoke all on function public.zwilling_autonomie_lesen() from public, anon;
grant execute on function public.zwilling_autonomie_lesen() to authenticated, service_role;

create or replace function public.zwilling_autonomie_setzen(p_id text, p_stufe int, p_grund text default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_alt int;
  v_grenze int;
  v_erlaubt int;
begin
  ich := public.zwilling_regler_garde();
  if public.zwilling_regler_leitung(ich) is distinct from 'chefin' then
    raise exception 'Nur die Geschäftsführung stellt die Selbstständigkeit ein' using errcode = '42501';
  end if;
  if not exists (select 1 from public.zwilling_katalog where id = p_id) or p_stufe is null or p_stufe < 1 or p_stufe > 5 then
    raise exception 'Ungültige Stufe' using errcode = '22023';
  end if;
  if p_stufe = 5 then raise exception 'Stufe 5 gibt es noch nicht' using errcode = '0A000'; end if;
  v_alt := public.zwilling_autonomie_stufe(p_id);
  v_grenze := public.zwilling_autonomie_grenze(p_id);
  if p_stufe > v_grenze then raise exception 'Über der Grenze dieser Zeile' using errcode = '23514'; end if;
  v_erlaubt := (public.zwilling_autonomie_verlauf(p_id) ->> 'erlaubt')::int;
  if p_stufe > 2 and p_stufe > v_alt and p_stufe > v_erlaubt then
    raise exception 'Noch zu wenig gemessener Verlauf' using errcode = '23P01';
  end if;
  insert into public.zwilling_autonomie (katalog_id, stufe, geaendert_am, geaendert_von) values (p_id, p_stufe, now(), ich)
  on conflict (katalog_id) do update set stufe = excluded.stufe, geaendert_am = excluded.geaendert_am, geaendert_von = excluded.geaendert_von;
  insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
  values ('autonomie', p_id, jsonb_build_object('stufe', v_alt), jsonb_build_object('stufe', p_stufe), nullif(btrim(coalesce(p_grund, '')), ''), ich, 'chefin');
  return jsonb_build_object('id', p_id, 'stufe', p_stufe, 'vorher', v_alt, 'grenze', v_grenze);
end;
$$;
revoke all on function public.zwilling_autonomie_setzen(text, int, text) from public, anon;
grant execute on function public.zwilling_autonomie_setzen(text, int, text) to authenticated, service_role;

-- pour les exécuteurs à venir (service_role seulement) : « cette ligne peut-elle agir à ce niveau ? » ; clé AUS : jamais
create or replace function public.zwilling_autonomie_darf(p_id text, p_noetig int)
returns boolean language sql stable security definer set search_path = '' as $$
  select public.zwilling_regler_an() and p_noetig between 1 and 4 and coalesce(public.zwilling_autonomie_stufe(p_id), 0) >= p_noetig;
$$;
create or replace function public.zwilling_autonomie_messen(p_id text, p_ergebnis text)
returns void language sql volatile security definer set search_path = '' as $$
  insert into public.zwilling_autonomie_messung (katalog_id, ergebnis) values (p_id, p_ergebnis);
$$;
revoke all on function public.zwilling_autonomie_darf(text, int) from public, anon, authenticated;
revoke all on function public.zwilling_autonomie_messen(text, text) from public, anon, authenticated;
grant execute on function public.zwilling_autonomie_darf(text, int) to service_role;
grant execute on function public.zwilling_autonomie_messen(text, text) to service_role;

-- ⑧ LE SIMULATEUR COMMUN ------------------------------------------------------------------------------------------------
-- « frist »      : {"fristen": [{"modell": m, "nr": n, "wert": w}, …]} → par modèle, le rejeu d'aujourd'hui et le rejeu simulé
-- « vertretung » : {"abwesend": [profil…], "vertretung": {profil: vertreter|null}} → sur tout le catalogue : lignes reçues par
--                  profil, et lignes sans destinataire (tous les profils de la ligne absents et sans Vertretung) — avant/après
create or replace function public.zwilling_szenario_rechnen(p_art text, p_eingaben jsonb)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_modelle text[];
  v_out jsonb := '[]'::jsonb;
  m text;
  v_f jsonb;
  v_abw text[];
  v_vt jsonb;
  v_basis jsonb;
begin
  if p_art = 'frist' then
    if jsonb_typeof(p_eingaben -> 'fristen') is distinct from 'array' or jsonb_array_length(p_eingaben -> 'fristen') = 0
       or jsonb_array_length(p_eingaben -> 'fristen') > 20
       or exists (select 1 from jsonb_array_elements(p_eingaben -> 'fristen') e
                   where coalesce(e ->> 'modell', '') !~ '^[a-z0-9_]{2,40}$' or coalesce(e ->> 'nr', '') !~ '^[1-8]$'
                      or coalesce(e ->> 'wert', '') !~ '^\d+(\.\d+)?$' or (e ->> 'wert')::numeric <= 0 or (e ->> 'wert')::numeric > 365) then
      raise exception 'Ungültiges Szenario' using errcode = '22023';
    end if;
    select array_agg(distinct e ->> 'modell') into v_modelle from jsonb_array_elements(p_eingaben -> 'fristen') e;
    foreach m in array v_modelle loop
      select coalesce(jsonb_object_agg(e ->> 'nr', (e ->> 'wert')::numeric), '{}'::jsonb) into v_f
        from jsonb_array_elements(p_eingaben -> 'fristen') e where e ->> 'modell' = m;
      v_out := v_out || jsonb_build_array(jsonb_build_object('modell', m,
        'name', coalesce((select a.name from public.tagesbericht_ablaeufe a where a.id = m), m),
        'heute', public.zwilling_ablauf_rejeu(m, '{}'::jsonb, 28), 'simuliert', public.zwilling_ablauf_rejeu(m, v_f, 28)));
    end loop;
    return jsonb_build_object('art', 'frist', 'modelle', v_out, 'tage', 28);
  elsif p_art = 'vertretung' then
    if jsonb_typeof(p_eingaben -> 'abwesend') is distinct from 'array'
       or exists (select 1 from jsonb_array_elements_text(p_eingaben -> 'abwesend') x where not (x = any (public.zwilling_buero_profile())))
       or (p_eingaben ? 'vertretung' and jsonb_typeof(p_eingaben -> 'vertretung') <> 'object')
       or exists (select 1 from jsonb_each_text(coalesce(p_eingaben -> 'vertretung', '{}'::jsonb)) x
                   where not (x.key = any (public.zwilling_buero_profile())) or (x.value is not null and (not (x.value = any (public.zwilling_buero_profile())) or x.value = x.key))) then
      raise exception 'Ungültiges Szenario' using errcode = '22023';
    end if;
    select coalesce(array_agg(x), '{}'::text[]) into v_abw from jsonb_array_elements_text(p_eingaben -> 'abwesend') x;
    -- la Vertretung d'aujourd'hui, puis celle du scénario par-dessus
    select coalesce(jsonb_object_agg(v.profil, v.vertretung), '{}'::jsonb) into v_basis from public.zwilling_vertretung v where v.vertretung is not null;
    v_vt := v_basis || coalesce(p_eingaben -> 'vertretung', '{}'::jsonb);
    return jsonb_build_object('art', 'vertretung', 'abwesend', to_jsonb(v_abw),
      'heute', public.zwilling_vertretung_last(v_abw, v_basis), 'simuliert', public.zwilling_vertretung_last(v_abw, v_vt));
  end if;
  raise exception 'Unbekannte Szenario-Art' using errcode = '22023';
end;
$$;

-- la charge : chaque ligne du catalogue va aux profils présents de sa liste ; un profil absent passe à sa Vertretung
-- (présente) ; une ligne dont aucun destinataire n'est joignable est « ohne Empfänger »
create or replace function public.zwilling_vertretung_last(p_abwesend text[], p_vertretung jsonb)
returns jsonb language sql stable security definer set search_path = '' as $$
  with z as (
    select k.id, array(select x from unnest(public.zwilling_zeile_profile(k.profile)) x where x = any (public.zwilling_buero_profile())) p
      from public.zwilling_katalog k),
  e as (
    select z.id, coalesce(array_agg(distinct case when not (q = any (p_abwesend)) then q
                                                  when (p_vertretung ->> q) is not null and not ((p_vertretung ->> q) = any (p_abwesend)) then p_vertretung ->> q end)
                          filter (where not (q = any (p_abwesend)) or ((p_vertretung ->> q) is not null and not ((p_vertretung ->> q) = any (p_abwesend)))), '{}'::text[]) emp,
           cardinality(z.p) > 0 hat
      from z left join lateral unnest(z.p) q on true group by z.id, z.p)
  select jsonb_build_object(
    'je_profil', coalesce((select jsonb_object_agg(b, (select count(*) from e where b = any (e.emp))) from unnest(public.zwilling_buero_profile()) b), '{}'::jsonb),
    'ohne_empfaenger', (select count(*) from e where e.hat and cardinality(e.emp) = 0));
$$;

do $rv2$
begin
  revoke all on function public.zwilling_szenario_rechnen(text, jsonb) from public, anon, authenticated;
  revoke all on function public.zwilling_vertretung_last(text[], jsonb) from public, anon, authenticated;
  grant execute on function public.zwilling_szenario_rechnen(text, jsonb) to service_role;
  grant execute on function public.zwilling_vertretung_last(text[], jsonb) to service_role;
end;
$rv2$;

-- enregistrer un scénario : « training » pour tout le bureau (il ne pourra jamais rien appliquer) ; « entwurf » : Leitung
create or replace function public.zwilling_szenario_speichern(p_titel text, p_art text, p_modus text, p_eingaben jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_erg jsonb;
  v_id uuid;
begin
  ich := public.zwilling_regler_garde();
  if p_modus not in ('entwurf', 'training') or coalesce(btrim(p_titel), '') = '' or length(p_titel) > 120 then
    raise exception 'Ungültiges Szenario' using errcode = '22023';
  end if;
  if p_modus = 'entwurf' and public.zwilling_regler_leitung(ich) is null then
    raise exception 'Nur Geschäftsführung oder Administrator' using errcode = '42501';
  end if;
  v_erg := public.zwilling_szenario_rechnen(p_art, p_eingaben);
  insert into public.zwilling_szenario (titel, art, modus, eingaben, ergebnis, erstellt_von)
  values (btrim(p_titel), p_art, p_modus, p_eingaben, v_erg, ich) returning id into v_id;
  return jsonb_build_object('id', v_id, 'ergebnis', v_erg);
end;
$$;
revoke all on function public.zwilling_szenario_speichern(text, text, text, jsonb) from public, anon;
grant execute on function public.zwilling_szenario_speichern(text, text, text, jsonb) to authenticated, service_role;

-- calculer sans enregistrer (tout le bureau)
create or replace function public.zwilling_szenario_vorschau(p_art text, p_eingaben jsonb)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.zwilling_regler_garde();
  return public.zwilling_szenario_rechnen(p_art, p_eingaben);
end;
$$;
revoke all on function public.zwilling_szenario_vorschau(text, jsonb) from public, anon;
grant execute on function public.zwilling_szenario_vorschau(text, jsonb) to authenticated, service_role;

-- appliquer EXACTEMENT ce qui a été simulé — Leitung ; un scénario d'entraînement ne s'applique jamais
create or replace function public.zwilling_szenario_annehmen(p_id uuid)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_wer text;
  s public.zwilling_szenario%rowtype;
  e jsonb;
  x record;
  v_alt text;
begin
  ich := public.zwilling_regler_garde();
  v_wer := public.zwilling_regler_leitung(ich);
  if v_wer is null then raise exception 'Nur Geschäftsführung oder Administrator' using errcode = '42501'; end if;
  select * into s from public.zwilling_szenario where id = p_id for update;
  if not found then raise exception 'Unbekanntes Szenario' using errcode = '22023'; end if;
  if s.modus = 'training' then raise exception 'Eine Übung ändert nichts' using errcode = '0A000'; end if;
  if s.angenommen_am is not null or s.verworfen_am is not null then raise exception 'Szenario bereits abgeschlossen' using errcode = '22023'; end if;
  if s.art = 'frist' then
    for e in select value from jsonb_array_elements(s.eingaben -> 'fristen') loop
      perform public.zwilling_frist_setzen('schritt', (e ->> 'modell') || '#' || (e ->> 'nr'), 'firma', '', (e ->> 'wert')::numeric, 'werktage',
                                           'Szenario: ' || s.titel);
    end loop;
  else
    for x in select key, value from jsonb_each_text(coalesce(s.eingaben -> 'vertretung', '{}'::jsonb)) loop
      select v.vertretung into v_alt from public.zwilling_vertretung v where v.profil = x.key;
      insert into public.zwilling_vertretung (profil, vertretung, geaendert_am, geaendert_von) values (x.key, x.value, now(), ich)
      on conflict (profil) do update set vertretung = excluded.vertretung, geaendert_am = excluded.geaendert_am, geaendert_von = excluded.geaendert_von;
      insert into public.zwilling_katalog_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
      values ('vertretung', x.key, jsonb_build_object('vertretung', v_alt), jsonb_build_object('vertretung', x.value), 'Szenario: ' || s.titel, ich, v_wer);
      v_alt := null;
    end loop;
  end if;
  update public.zwilling_szenario set angenommen_am = now(), angenommen_von = ich where id = p_id;
  insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, von, von_profil)
  values ('szenario', s.id::text, null, jsonb_build_object('titel', s.titel, 'art', s.art, 'eingaben', s.eingaben), ich, v_wer);
  return jsonb_build_object('id', p_id, 'angenommen', true);
end;
$$;
revoke all on function public.zwilling_szenario_annehmen(uuid) from public, anon;
grant execute on function public.zwilling_szenario_annehmen(uuid) to authenticated, service_role;

create or replace function public.zwilling_szenario_verwerfen(p_id uuid)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  s public.zwilling_szenario%rowtype;
begin
  ich := public.zwilling_regler_garde();
  select * into s from public.zwilling_szenario where id = p_id for update;
  if not found then raise exception 'Unbekanntes Szenario' using errcode = '22023'; end if;
  if s.erstellt_von is distinct from ich and public.zwilling_regler_leitung(ich) is null then
    raise exception 'Nur wer es angelegt hat, oder die Leitung' using errcode = '42501';
  end if;
  update public.zwilling_szenario set verworfen_am = coalesce(verworfen_am, now()) where id = p_id and angenommen_am is null;
  return jsonb_build_object('id', p_id, 'verworfen', true);
end;
$$;
revoke all on function public.zwilling_szenario_verwerfen(uuid) from public, anon;
grant execute on function public.zwilling_szenario_verwerfen(uuid) to authenticated, service_role;
