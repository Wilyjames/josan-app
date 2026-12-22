-- =============================================================================
-- C2-PS-KONZEPT-ENTSCHEIDUNG-2 · mission 2 (compte 2, 22.12.2026) — TROIS DONNÉES DU CONCEPT QUI N'EXISTAIENT NULLE PART.
-- Relevé : docs/plan-1217/compte2/NICHT-GELESEN-1221.md (C2-NICHT-GELESEN), lignes 46, 75 et 85 à 92.
--
--  ① « Art des Auftrags » — concept V2 ch. 2, question 1 : « Distinguer une commande ferme, une enveloppe contractuelle, un
--    besoin demandé et une hypothèse commerciale. » → fest | rahmen | angefragt | hypothese (les quatre valeurs de
--    src/modules/v2/modell/auftrag.js AUFTRAGSARTEN). Vide (null) = « nicht hinterlegt » : jamais de valeur par défaut.
--  ② « Vertragspriorität » — concept V2 5.1 (Engagement : « priorité ») et 7.6 (« sa priorité contractuelle ») : entier ≥ 1,
--    1 = la plus haute (la forme lue par v2/modell/auftrag.js et audit54.js). Vide = « nicht hinterlegt ».
--    ① et ② appartiennent au CONTRAT CLIENT = le projet (Maßnahme) : une ligne par projet, clé = l'identifiant du projet
--    dans state:projekte (`id`, le même que projekte.kv_id). Pas de clé étrangère : les projets vivent dans app_state
--    (state:projekte) ; la copie relationnelle `projekte` n'est plus tenue à jour (20261104060000). Un projet supprimé
--    laisse une ligne sans effet (la lecture ② ne la voit plus, elle part de state:projekte).
--  ③ « Stand » d'un Los L0 à L7 — concept V2 17.1 (« Livrable concret » / « Validation avant d'élargir ») et 17.4 (« la
--    direction arbitre l'ouverture au lot suivant ») : offen | in_arbeit | geliefert | geprueft (= la validation du tableau
--    17.1 est faite). Aucune ligne = « nicht hinterlegt ». Écrit et lu par la direction seulement (chefin ou master,
--    Vertretung comprise, la règle de v2_lektion_entscheider).
--
-- Clé SERVEUR planspiel:konzept_auftrag_daten_1222 (app_config.read_from), livrée AUS : AUS → aucune lecture (0 ligne),
-- aucune écriture (RLS 42501), la fonction de lecture rend un tableau vide. AN → les droits ci-dessous.
-- Droits (modèle des tables voisines projekt_* de 20260912220000 : authorize('projekte.select'|'projekte.write')) :
--   projekt_auftrag : lire = projekte.select ; écrire = projekte.write. v2_los_stand : lire et écrire = direction.
-- Qui et quand : posés par la base (déclencheur), jamais par le client. Aucune personne, aucun nom, aucun montant, aucune
-- donnée de paie. Aucune donnée posée par la migration (une valeur vide reste « nicht hinterlegt »).
-- INVERSE : supabase/rollback/20261222126000_konzept_auftrag_daten_1222_inverse.sql
-- =============================================================================

create or replace function public.konzept_auftrag_daten_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select c.value ->> 'planspiel:konzept_auftrag_daten_1222' from public.app_config c where c.key = 'read_from'), '') = 'an';
$$;
revoke all on function public.konzept_auftrag_daten_an() from public, anon;
grant execute on function public.konzept_auftrag_daten_an() to authenticated, service_role;

-- la direction (chefin ou master, Vertretung comprise) : même règle que public.v2_lektion_entscheider (20261219680000)
create or replace function public.konzept_los_entscheider()
returns boolean language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce(public.rolle_aus_drole('', 'chefin')::text = any (coalesce(public.rollen_von(auth.uid()), '{}'))
               or public.rolle_aus_drole('', 'master')::text = any (coalesce(public.rollen_von(auth.uid()), '{}')), false);
$$;
revoke all on function public.konzept_los_entscheider() from public, anon;
grant execute on function public.konzept_los_entscheider() to authenticated, service_role;

-- ① + ② ------------------------------------------------------------------------------------------------------------
create table if not exists public.projekt_auftrag (
  projekt_kv_id      text        primary key check (length(btrim(projekt_kv_id)) between 1 and 200),
  auftragsart        text        check (auftragsart is null or auftragsart in ('fest', 'rahmen', 'angefragt', 'hypothese')),
  vertragsprioritaet integer     check (vertragsprioritaet is null or vertragsprioritaet between 1 and 99),
  geaendert_von      uuid,
  geaendert_am       timestamptz not null default pg_catalog.now()
);
comment on table public.projekt_auftrag is
  'Konzept V2 ch. 2 Q1 + 5.1/7.6 : Art des Auftrags (fest, rahmen, angefragt, hypothese) und Vertragspriorität (1 = höchste) je Projekt (state:projekte id). Leer = nicht hinterlegt.';

-- ③ ----------------------------------------------------------------------------------------------------------------
create table if not exists public.v2_los_stand (
  los           text        primary key check (los in ('L0', 'L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7')),
  stand         text        not null check (stand in ('offen', 'in_arbeit', 'geliefert', 'geprueft')),
  nachweis      text        check (nachweis is null or length(btrim(nachweis)) between 1 and 300),
  geaendert_von uuid,
  geaendert_am  timestamptz not null default pg_catalog.now()
);
comment on table public.v2_los_stand is
  'Konzept V2 17.1 + 17.4 : Stand je Los L0–L7 (offen, in_arbeit, geliefert, geprueft), von der Geschäftsführung gesetzt. Keine Zeile = nicht hinterlegt.';

-- qui et quand : par la base, à chaque écriture
create or replace function public.konzept_auftrag_daten_stempel()
returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
begin
  new.geaendert_von := auth.uid();
  new.geaendert_am := pg_catalog.now();
  return new;
end;
$$;
revoke all on function public.konzept_auftrag_daten_stempel() from public, anon, authenticated;
drop trigger if exists trg_projekt_auftrag_stempel on public.projekt_auftrag;
create trigger trg_projekt_auftrag_stempel before insert or update on public.projekt_auftrag
  for each row execute function public.konzept_auftrag_daten_stempel();
drop trigger if exists trg_v2_los_stand_stempel on public.v2_los_stand;
create trigger trg_v2_los_stand_stempel before insert or update on public.v2_los_stand
  for each row execute function public.konzept_auftrag_daten_stempel();

alter table public.projekt_auftrag enable row level security;
alter table public.v2_los_stand enable row level security;
revoke all on table public.projekt_auftrag from public, anon, authenticated;
revoke all on table public.v2_los_stand from public, anon, authenticated;
grant select, insert, update, delete on table public.projekt_auftrag to authenticated;
grant select, insert, update, delete on table public.v2_los_stand to authenticated;
grant all on table public.projekt_auftrag to service_role;
grant all on table public.v2_los_stand to service_role;

drop policy if exists projekt_auftrag_select on public.projekt_auftrag;
create policy projekt_auftrag_select on public.projekt_auftrag for select to authenticated
  using (public.konzept_auftrag_daten_an() and (select public.authorize('projekte.select')));
drop policy if exists projekt_auftrag_schreiben on public.projekt_auftrag;
create policy projekt_auftrag_schreiben on public.projekt_auftrag for all to authenticated
  using (public.konzept_auftrag_daten_an() and (select public.authorize('projekte.write')))
  with check (public.konzept_auftrag_daten_an() and (select public.authorize('projekte.write')));

drop policy if exists v2_los_stand_lesen on public.v2_los_stand;
create policy v2_los_stand_lesen on public.v2_los_stand for select to authenticated
  using (public.konzept_auftrag_daten_an() and public.konzept_los_entscheider());
drop policy if exists v2_los_stand_setzen on public.v2_los_stand;
create policy v2_los_stand_setzen on public.v2_los_stand for all to authenticated
  using (public.konzept_auftrag_daten_an() and public.konzept_los_entscheider())
  with check (public.konzept_auftrag_daten_an() and public.konzept_los_entscheider());

-- ①② LUS PAR PROJET, avec ce qui le rattache à un Einsatz : la Lage et le Planspiel voient des Einsätze, pas des projets. Le
-- rattachement est celui de l'écran Projekte (projekte/einsatzProjekt.js : Projekt-Nr d'un Los, puis Projekt-Nr du projet,
-- A-Nummer, enfin nom de la Baustelle) ; il se fait à l'écran, ici on rend les numéros et les noms de chaque projet non
-- archivé de state:projekte (la vérité : 20261203000700). Clé AUS → tableau vide ; sans projekte.select → refus 42501
-- (l'écran dit « nicht gelesen », jamais « keine Projekte »). Aucune écriture, aucun titre, aucun client, aucun montant.
create or replace function public.konzept_auftrag_texte(p jsonb)
returns text[] language sql immutable set search_path = '' as $$
  select coalesce(array_agg(btrim(x #>> '{}') order by o), '{}'::text[])
    from jsonb_array_elements(case when jsonb_typeof(p) = 'array' then p else '[]'::jsonb end) with ordinality t(x, o)
   where jsonb_typeof(x) in ('string', 'number') and btrim(x #>> '{}') <> '';
$$;
revoke all on function public.konzept_auftrag_texte(jsonb) from public, anon, authenticated;

create or replace function public.konzept_auftrag_je_projekt()
returns table (projekt_kv_id text, pnr text, los_nrn text[], anrs text[], baustellen text[], auftragsart text, vertragsprioritaet integer)
language plpgsql stable security definer set search_path = public, pg_temp as $$
declare v jsonb;
begin
  if not public.konzept_auftrag_daten_an() then return; end if;
  if not coalesce(public.authorize('projekte.select'), false) then
    raise exception 'Projekte nicht lesbar für dieses Profil' using errcode = '42501';
  end if;
  select s.value::jsonb into v from public.app_state s where s.key = 'state:projekte';
  if v is null or jsonb_typeof(v) <> 'array' then return; end if;
  return query
    select btrim(p ->> 'id'), nullif(btrim(coalesce(p ->> 'pnr', '')), ''),
           public.konzept_auftrag_texte((select jsonb_agg(l -> 'projektNr') from jsonb_array_elements(case when jsonb_typeof(p -> 'lose') = 'array' then p -> 'lose' else '[]'::jsonb end) l where jsonb_typeof(l) = 'object')),
           public.konzept_auftrag_texte(p -> 'anrs'), public.konzept_auftrag_texte(p -> 'baustellen'),
           a.auftragsart, a.vertragsprioritaet
      from jsonb_array_elements(v) with ordinality t(p, o)
      left join public.projekt_auftrag a on a.projekt_kv_id = btrim(p ->> 'id')
     where jsonb_typeof(p) = 'object' and btrim(coalesce(p ->> 'id', '')) <> ''
       and coalesce(p ->> 'archiviert', '') in ('', 'false')
     order by o;
end;
$$;
revoke all on function public.konzept_auftrag_je_projekt() from public, anon;
grant execute on function public.konzept_auftrag_je_projekt() to authenticated, service_role;

-- la classe de chaque table, dans la migration qui la crée (garde ① wache1-jede-tabelle-sagt-ihre-klasse)
do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('projekt_auftrag', 'betrieb', 'C2 22.12 : Art des Auftrags und Vertragspriorität je Projekt — Saisie wie projekte (state:projekte), vidée avec eux.', null, 0),
      ('v2_los_stand', 'system', 'C2 22.12 : Stand der V2-Lose L0–L7 (Konzept 17.1/17.4) — Stand des Ausbaus der App, keine Betriebsdaten, keine Personendaten.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;
