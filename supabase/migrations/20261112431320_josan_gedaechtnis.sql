-- ============================================================
--  12.11.2026 · SUITE JOSAN ASSISTANT G8 — LA MÉMOIRE ET LES VEILLES DE JOSAN SUR LE COMPTE.
--  (docs/PLAN-m2-josan-g8-1112.md, décisions de M2 du 12.11 14:50Z.)
--
--  CE QUI MANQUAIT. L'historique (`josan:assistent:verlauf`), les favoris
--  (`josan:assistent:favoriten`) et les veilles (`josan:assistent:veilles`)
--  vivaient sur l'appareil seulement : changer de poste ou de téléphone,
--  c'était les perdre.
--
--  CE QUE FAIT CETTE MIGRATION (additive, rejouable) :
--   · une table `josan_gedaechtnis`, une ligne par compte et par liste,
--     illisible en direct (RLS, aucun droit pour public, anon, authenticated) ;
--   · deux portes `security definer` : `josan_gedaechtnis_lesen` et
--     `josan_gedaechtnis_schreiben`, pour `authenticated` seulement ;
--   · une garde : l'interrupteur `read_from["josan.gedaechtnis"] = "ein"`, un
--     profil actif, et TOUJOURS la ligne de `auth.uid()` — aucun lecteur
--     d'un autre compte, aucun lecteur « admin » ;
--   · `stand` optimiste : une écriture d'après une copie périmée est refusée
--     (40001), le client relit et fusionne (même règle que CH3, 20261112420100).
--
--  DONNÉES MINIMALES (décision de M2) : l'historique garde la QUESTION (texte,
--  langue, type, instant), jamais les phrases de la réponse ; toute clé
--  `saetze` est refusée. 90 jours au plus ; « Verlauf leeren » pose
--  `geleert_am`, et tout ce qui est plus ancien tombe. AUCUN DELETE : la ligne
--  ne disparaît qu'avec le profil (cascade).
--
--  RIEN D'AUTRE NE CHANGE : la table de CH3 (`smart_konto_ablage`) n'est pas
--  touchée ; aucun droit n'est retiré ; aucune migration posée n'est réécrite.
-- ============================================================

-- L'interrupteur, lu côté serveur : AUS → les deux portes refusent.
create or replace function public.josan_gedaechtnis_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'josan.gedaechtnis' from public.app_config c where c.key = 'read_from'), '') = 'ein'
$$;
revoke all on function public.josan_gedaechtnis_an() from public, anon;
grant execute on function public.josan_gedaechtnis_an() to authenticated, service_role;

create table if not exists public.josan_gedaechtnis (
  konto        uuid        not null references public.profiles (id) on delete cascade,
  art          text        not null check (art in ('verlauf', 'favoriten', 'wachen')),
  wert         jsonb       not null default '[]'::jsonb check (jsonb_typeof(wert) = 'array'),
  stand        integer     not null default 0,
  geleert_am   timestamptz,
  geaendert_am timestamptz not null default now(),
  primary key (konto, art)
);
alter table public.josan_gedaechtnis enable row level security;
revoke all on table public.josan_gedaechtnis from public, anon, authenticated;
grant all on table public.josan_gedaechtnis to service_role;
comment on table public.josan_gedaechtnis is
  'Suite JOSAN ASSISTANT G8 (12.11.2026) : l''historique (questions seules), les favoris et les veilles de l''assistant, PAR COMPTE. Lu et écrit seulement par josan_gedaechtnis_lesen / josan_gedaechtnis_schreiben, la ligne du compte connecté ; interrupteur read_from["josan.gedaechtnis"].';

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('josan_gedaechtnis', 'betrieb',
   'Suite JOSAN ASSISTANT G8 (12.11.2026) : l''historique des questions, les favoris et les veilles de l''assistant, rangés sur le compte au lieu de l''appareil. '
   'Réglage personnel, sans effet sur la paie ni sur le plan.',
   null, 1)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

-- La garde : interrupteur, profil actif, liste connue. Rend le compte.
create or replace function public.josan_gedaechtnis_garde(p_art text)
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
begin
  if not public.josan_gedaechtnis_an() then
    raise exception 'josan.gedaechtnis ist aus' using errcode = '42501';
  end if;
  if ich is null or not exists (select 1 from public.profiles p where p.id = ich and coalesce(p.aktiv, false)) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if coalesce(p_art, '') not in ('verlauf', 'favoriten', 'wachen') then
    raise exception 'Unbekannte Liste' using errcode = '22023';
  end if;
  return ich;
end
$$;
revoke all on function public.josan_gedaechtnis_garde(text) from public, anon, authenticated;

-- Ce qui reste visible d'une liste : pour l'historique, ni plus vieux que
-- 90 jours, ni d'avant `geleert_am`.
create or replace function public.josan_gedaechtnis_sichtbar(p_art text, p_wert jsonb, p_geleert timestamptz)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select case when p_art <> 'verlauf' then coalesce(p_wert, '[]'::jsonb)
    else coalesce((
      select jsonb_agg(e order by o)
        from jsonb_array_elements(coalesce(p_wert, '[]'::jsonb)) with ordinality as x(e, o)
       where (e ->> 'zeit') ~ '^\d{4}-\d{2}-\d{2}T'
         and (e ->> 'zeit')::timestamptz > now() - interval '90 days'
         and (p_geleert is null or (e ->> 'zeit')::timestamptz > p_geleert)
    ), '[]'::jsonb)
  end
$$;
revoke all on function public.josan_gedaechtnis_sichtbar(text, jsonb, timestamptz) from public, anon, authenticated;

create or replace function public.josan_gedaechtnis_lesen(p_art text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := public.josan_gedaechtnis_garde(p_art);
begin
  return coalesce(
    (select jsonb_build_object('wert', public.josan_gedaechtnis_sichtbar(p_art, g.wert, g.geleert_am), 'stand', g.stand)
       from public.josan_gedaechtnis g where g.konto = ich and g.art = p_art),
    jsonb_build_object('wert', '[]'::jsonb, 'stand', 0));
end
$$;
revoke all on function public.josan_gedaechtnis_lesen(text) from public, anon;
grant execute on function public.josan_gedaechtnis_lesen(text) to authenticated;

-- L'écriture : la liste ENTIÈRE, d'après le `stand` lu. `p_leeren` : la
-- personne a vidé son historique (pose `geleert_am`, rien n'est effacé).
create or replace function public.josan_gedaechtnis_schreiben(p_art text, p_wert jsonb, p_stand integer, p_leeren boolean default false)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.josan_gedaechtnis_garde(p_art);
  plafond integer := case p_art when 'verlauf' then 50 when 'favoriten' then 20 else 40 end;
  jetzt integer;
  geleert timestamptz;
begin
  if p_wert is null or jsonb_typeof(p_wert) <> 'array' or jsonb_array_length(p_wert) > plafond
     or octet_length(p_wert::text) > 65536 then
    raise exception 'Ungültige Liste' using errcode = '22023';
  end if;
  if p_art = 'verlauf' and exists (
       select 1 from jsonb_array_elements(p_wert) e
        where jsonb_typeof(e) <> 'object'
           or e ? 'saetze'
           or jsonb_typeof(e -> 'text') is distinct from 'string'
           or char_length(e ->> 'text') not between 1 and 500
           or coalesce(e ->> 'zeit', '') !~ '^\d{4}-\d{2}-\d{2}T') then
    raise exception 'Ungültiger Verlauf' using errcode = '22023';
  end if;
  if p_art = 'favoriten' and exists (
       select 1 from jsonb_array_elements(p_wert) e
        where jsonb_typeof(e) <> 'string' or char_length(e #>> '{}') not between 1 and 500) then
    raise exception 'Ungültige Favoriten' using errcode = '22023';
  end if;
  if p_art = 'wachen' and exists (
       select 1 from jsonb_array_elements(p_wert) e
        where jsonb_typeof(e) <> 'object'
           or coalesce(e ->> 'id', '') = '' or coalesce(e ->> 'art', '') = ''
           or coalesce(e ->> 'stand', '') not in ('offen', 'eingetreten', 'zurueckgezogen')) then
    raise exception 'Ungültige Wachen' using errcode = '22023';
  end if;
  insert into public.josan_gedaechtnis (konto, art) values (ich, p_art) on conflict (konto, art) do nothing;
  select g.stand, g.geleert_am into jetzt, geleert from public.josan_gedaechtnis g where g.konto = ich and g.art = p_art for update;
  if p_stand is distinct from jetzt then
    raise exception 'Stand veraltet' using errcode = '40001';
  end if;
  if p_art = 'verlauf' and coalesce(p_leeren, false) then geleert := now(); end if;
  update public.josan_gedaechtnis g
     set wert = public.josan_gedaechtnis_sichtbar(p_art, p_wert, geleert), stand = jetzt + 1,
         geleert_am = geleert, geaendert_am = now()
   where g.konto = ich and g.art = p_art;
  return jsonb_build_object('stand', jetzt + 1);
end
$$;
revoke all on function public.josan_gedaechtnis_schreiben(text, jsonb, integer, boolean) from public, anon;
grant execute on function public.josan_gedaechtnis_schreiben(text, jsonb, integer, boolean) to authenticated;
