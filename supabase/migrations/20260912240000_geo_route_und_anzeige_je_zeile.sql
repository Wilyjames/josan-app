-- ============================================================
--  LES TROIS FAMILLES QUE PERSONNE NE RÉCLAMAIT : geo:, route:, app:ui.
--  Wortlaut n°215 (12.09.2026) — « tu dois faire les migration pour tout les
--  processus, n'oublie aucun couloir ».
--
--  COMMENT ELLES ONT ÉTÉ TROUVÉES. Les quatre-vingt-dix clefs « state: » ont
--  toutes reçu leur table dans les douze migrations du jour. Le recoupement
--  par FAMILLE, lui, a montré que trois d'entre elles n'étaient réclamées par
--  aucune migration : « geo: » (43 lignes du staging), « route: » (22 lignes)
--  et « app:ui » (1 ligne). Soixante-cinq lignes sur cent soixante-seize, donc
--  plus du tiers du magasin, dont personne ne parlait — parce que tous les
--  inventaires de la maison partent des clefs « state: », qui sont pourtant
--  minoritaires.
--
--  CE QUE CES TROIS FAMILLES SONT VRAIMENT.
--   · « geo: » et « route: » forment un CACHE : l'adresse d'un chantier ou
--     d'un domicile, géocodée une fois, et le kilométrage entre deux points.
--     Ce ne sont pas des faits métier, ce sont des calculs qu'on évite de
--     refaire. Ils se reconstruisent seuls, et c'est ce qui rend leur purge
--     sans danger.
--   · « app:ui » porte le STANDARD DE LA MAISON pour l'affichage (la langue,
--     la police et la taille que le seul « master » pose pour tout le monde).
--     Il n'est pas un cache : c'est un réglage, il doit survivre à tout sauf à
--     une sortie d'usine qui remet la maison à neuf.
--
--  POURQUOI LE CACHE MÉRITE SA TABLE, alors qu'il est jetable. Trois raisons,
--  et aucune n'est la performance.
--   ① IL ÉTAIT ORPHELIN DE TOUT. Ni la sauvegarde, ni la sortie d'usine, ni la
--     purge du monde de démonstration, ni l'écran de diagnostic ne le
--     connaissaient. Une famille que rien ne nettoie grossit sans fin et
--     survit à une remise à zéro que son propriétaire croyait totale.
--   ② IL ÉCRIVAIT DANS LE RÉEL PENDANT LA DÉMONSTRATION. Le filtre
--     d'isolement (`inDemoWelt`, src/lib/storage.js) ne nomme que state:,
--     plan:, app:stammdaten, chat:, file:, foto: et backup:. Une adresse
--     géocodée pendant une démonstration atterrissait donc dans le monde réel.
--   ③ LE NOM DE SES LIGNES DISAIT L'ADRESSE (défaut n°443, corrigé le même
--     jour dans src/lib/geo.js). Une table datée permet en plus de purger ce
--     qui est vieux, ce qu'une clef sans date ne permettait pas.
--
--  CE QUE CETTE MIGRATION NE FAIT PAS : elle ne déverse RIEN. Les lignes
--  d'aujourd'hui portent encore l'adresse dans leur nom ; les recopier
--  porterait la fuite dans la table neuve. Le cache repart donc vide, et se
--  remplit au premier calcul, avec des noms qui ne disent plus rien.
-- ============================================================

-- ---------------------------------------------------------------------------
--  1. Le cache de géocodage. La table existe depuis le 18.07 sous une forme
--     de magasin (key, value, updated_at) : on la complète au lieu de la
--     doubler, parce qu'une table a un seul propriétaire.
-- ---------------------------------------------------------------------------
alter table public.geo_cache
  add column if not exists art          text not null default 'geo',
  add column if not exists getroffen_am timestamptz not null default now(),
  add column if not exists quelle       text;

comment on table public.geo_cache is
  'Cache des calculs geographiques : une ligne = UN calcul evite. art = geo (une adresse vers ses coordonnees) ou route (deux points vers un kilometrage). La clef est une EMPREINTE depuis le n°443 : elle ne porte plus l''adresse, qui se lisait auparavant en clair dans le nom de la ligne.';
comment on column public.geo_cache.art is
  'geo = coordonnees d''une adresse ; route = kilometrage entre deux points. Deux calculs de nature differente, une seule table, parce que c''est le meme fait : « ce calcul a deja ete fait ».';
comment on column public.geo_cache.getroffen_am is
  'Quand le calcul a ete fait. Une clef de magasin n''avait pas de date : on ne pouvait donc pas purger ce qui est vieux, seulement tout ou rien.';

create index if not exists geo_cache_art_idx on public.geo_cache (art, getroffen_am);

-- ---------------------------------------------------------------------------
--  2. Le standard d'affichage de la maison.
--     UNE LIGNE = UN RÉGLAGE, et non un objet unique qui porte tout.
--     Ce n'est pas une coquetterie : trois réglages vivent là (la langue, la
--     police, la taille), et deux personnes qui en changent deux differents
--     dans la meme minute s'ecrasaient l'une l'autre, puisque la ligne etait
--     unique. C'est la collision du n°211, en petit.
-- ---------------------------------------------------------------------------
create table if not exists public.anzeige_standard (
  schluessel  text primary key,
  wert        jsonb not null,
  gesetzt_von text,
  gesetzt_am  timestamptz not null default now(),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

comment on table public.anzeige_standard is
  'Le standard d''affichage de la maison (langue, police, taille), pose par le seul master. UNE LIGNE = UN REGLAGE. Ce que chaque personne choisit pour elle ne vit PAS ici : cela reste sur son appareil (josan:anzeige), et son choix l''emporte sur le standard.';
comment on column public.anzeige_standard.gesetzt_von is
  'Qui a pose ce reglage. La clef app:ui ne le disait pas : un standard change sans auteur ne se discute pas.';

alter table public.anzeige_standard enable row level security;
revoke all on public.anzeige_standard from anon, authenticated;
grant select on public.anzeige_standard to authenticated;

-- Tout le monde lit le standard — il decide de ce que chacun voit.
drop policy if exists anzeige_standard_lesen on public.anzeige_standard;
create policy anzeige_standard_lesen on public.anzeige_standard
  for select to authenticated using (true);

-- ---------------------------------------------------------------------------
--  3. La reprise du standard d'affichage, et d'elle seule.
--     Le cache ne se reprend pas : voir l'en-tete.
-- ---------------------------------------------------------------------------
create or replace function public.uebernahme_anzeige_standard()
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare v jsonb; n int := 0; k text; e jsonb;
begin
  select value::jsonb into v from public.app_state where key = 'app:ui';
  -- `als_objekt` (migration 20260912135000) : le magasin n'a aucun schema, et
  -- un champ peut porter une forme inattendue. Sans cette garde, une seule
  -- vieille ligne arreterait la reprise entiere.
  for k, e in select * from jsonb_each(public.als_objekt(public.als_objekt(v)->'standard'))
  loop
    insert into public.anzeige_standard (schluessel, wert, gesetzt_von)
    values (k, e, 'reprise app:ui')
    on conflict (schluessel) do nothing;
    n := n + 1;
  end loop;
  return jsonb_build_object('anzeige_standard', n);
end $$;

revoke execute on function public.uebernahme_anzeige_standard() from public, anon, authenticated;
