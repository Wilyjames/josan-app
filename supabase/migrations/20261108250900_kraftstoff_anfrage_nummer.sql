-- =============================================================================
-- LAUF 4 · B.k5 · lot ma-heute-srv — 250900 : LE NUMÉRO LISIBLE KA-<n> D'UNE
-- KRAFTSTOFF-ANFRAGE, ATTRIBUÉ PAR LE SERVEUR, SANS TOUCHER LA VALEUR.
-- 08.11.2026 · décision B (hnep), numéro définitif de A (20261108250900).
-- =============================================================================
-- MESURÉ : aucun numéro existant à servir (anfragen[].id = uid() du client ;
--   kraftstoff_anfragen.id uuid, sans séquence ni colonne nummer).
-- POURQUOI À CÔTÉ DE LA VALEUR : le banc umzug-u5/fuelreq-schreib-zeile (d)(h)
--   exige que l'écriture d'aujourd'hui garde la valeur ZEICHENGLEICH. Une
--   première forme (trigger BEFORE qui posait nummer dans la valeur) le cassait :
--   retirée (ld87). Ici la valeur n'est JAMAIS réécrite.
-- CE QUE CETTE MIGRATION POSE :
--  ① public.kraftstoff_anfrage_nummern (quelle, anfrage_id, nummer, angelegt) :
--    clé (quelle, anfrage_id) ; nummer unique par quelle ; RLS SANS policy ;
--    revoke all (public, anon, authenticated, service_role) ; classe betrieb.
--    Deux séquences fermées : state:fuelreq et demo:state:fuelreq (le monde démo
--    ne consomme pas les numéros de l'exploitation).
--  ② trg_95k_kraftstoff_anfrage_nummer : AFTER INSERT OR UPDATE OF value, seulement
--    state:fuelreq et demo:state:fuelreq. Pour chaque anfragen[].id NEUF (absent de
--    l'ancienne valeur, et pas encore numéroté) : un numéro (nextval), insert-only,
--    on conflict do nothing, dans l'ordre du tableau. Aucun DELETE : une demande retirée garde son numéro.
--    AUCUN RATTRAPAGE : une demande déjà présente dans l'ancienne valeur n'est
--    jamais numérotée après coup (ancienne valeur illisible : rien n'est posé).
--  ③ public.kraftstoff_anfrage_nummern_lesen(p_ids text[]) → setof (anfrage_id
--    text, nummer text « KA-<n> »), STABLE, SECURITY DEFINER, sur state:fuelreq :
--    · sans session, compte inactif ou Testkonto (ist_testkonto) : rien ;
--    · Mitarbeiter : seulement SES demandes — maId de la demande = son
--      mitarbeiter_id, le même champ que la schreibregel (« id:maId ») ;
--    · autre profil : tout, s'il lit state:fuelreq (app_state_lesbar, le droit
--      existant de la Dispo et du Kraftstoff) ; sinon rien.
--    Exécutable par authenticated seulement.
--  ④ la sonde dokumente_wache_probe n'est pas concernée (trigger AFTER), réalignée
--    quand même par prudence comme 250600/250700.
-- Pas d'injection dans app_state_eigen_lesen (B.perf, 251000).
-- AUCUNE donnée réécrite, aucun DELETE, aucune policy.
--
-- Banc : src/__tests__/ma-heute-srv/kraftstoff-anfrage-nummer-pglite.test.js
--
-- ROLLBACK (rejouable ; perd les numéros attribués) :
--   drop trigger if exists trg_95k_kraftstoff_anfrage_nummer on public.app_state;
--   drop function if exists public.kraftstoff_anfrage_nummer_vergeben();
--   drop function if exists public.kraftstoff_anfrage_nummern_lesen(text[]);
--   drop table if exists public.kraftstoff_anfrage_nummern;
--   drop sequence if exists public.kraftstoff_anfrage_nummer;
--   drop sequence if exists public.kraftstoff_anfrage_nummer_demo;
--   delete from public.tabellen_klassen where tabelle = 'kraftstoff_anfrage_nummern';
-- =============================================================================

create sequence if not exists public.kraftstoff_anfrage_nummer as bigint start 1;
create sequence if not exists public.kraftstoff_anfrage_nummer_demo as bigint start 1;
revoke all on sequence public.kraftstoff_anfrage_nummer from public, anon, authenticated, service_role;
revoke all on sequence public.kraftstoff_anfrage_nummer_demo from public, anon, authenticated, service_role;

create table if not exists public.kraftstoff_anfrage_nummern (
  quelle     text not null check (quelle in ('state:fuelreq', 'demo:state:fuelreq')),
  anfrage_id text not null check (anfrage_id <> ''),
  nummer     bigint not null,
  angelegt   timestamptz not null default now(),
  primary key (quelle, anfrage_id),
  unique (quelle, nummer)
);
comment on table public.kraftstoff_anfrage_nummern is
  'B.k5 · 250900 : le numéro lisible KA-<nummer> de chaque Kraftstoff-Anfrage, attribué par le serveur à la création (trigger AFTER sur state:fuelreq). Insert-only ; lu par kraftstoff_anfrage_nummern_lesen().';
alter table public.kraftstoff_anfrage_nummern enable row level security;
revoke all on public.kraftstoff_anfrage_nummern from public, anon, authenticated, service_role;
insert into public.tabellen_klassen (tabelle, klasse, begruendung) values
  ('kraftstoff_anfrage_nummern', 'betrieb', 'B.k5 · 250900 : le numéro lisible KA-<n> des Kraftstoff-Anfragen, attribué par le serveur à la création (pas une copie du KV).')
on conflict (tabelle) do nothing;

create or replace function public.kraftstoff_anfrage_nummer_vergeben()
returns trigger
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_neu jsonb;
  v_alt jsonb;
  v_id  text;
begin
  begin v_neu := new.value::jsonb; exception when others then return null; end;
  if jsonb_typeof(v_neu -> 'anfragen') is distinct from 'array' then return null; end if;
  if tg_op = 'UPDATE' then
    begin v_alt := old.value::jsonb; exception when others then return null; end;   -- ancienne valeur illisible : aucun rattrapage
  end if;
  -- décision B (f8i8) : dans l'ORDRE DU TABLEAU (première occurrence de chaque id)
  for v_id in
    select x.id from (
      select b.e ->> 'id' id, min(b.i) i
        from jsonb_array_elements(v_neu -> 'anfragen') with ordinality b(e, i)
       where jsonb_typeof(b.e) = 'object' and coalesce(b.e ->> 'id', '') <> ''
         and not exists (select 1 from jsonb_array_elements(case when jsonb_typeof(v_alt -> 'anfragen') = 'array' then v_alt -> 'anfragen' else '[]'::jsonb end) a(e)
                          where jsonb_typeof(a.e) = 'object' and a.e ->> 'id' = b.e ->> 'id')
         and not exists (select 1 from public.kraftstoff_anfrage_nummern k where k.quelle = new.key and k.anfrage_id = b.e ->> 'id')
       group by b.e ->> 'id') x
     order by x.i
  loop
    insert into public.kraftstoff_anfrage_nummern (quelle, anfrage_id, nummer)
    values (new.key, v_id, case when new.key like 'demo:%' then nextval('public.kraftstoff_anfrage_nummer_demo')
                                else nextval('public.kraftstoff_anfrage_nummer') end)
    on conflict (quelle, anfrage_id) do nothing;
  end loop;
  return null;
end $function$;
revoke all on function public.kraftstoff_anfrage_nummer_vergeben() from public, anon, authenticated, service_role;
comment on function public.kraftstoff_anfrage_nummer_vergeben() is
  'B.k5 · 250900 : AFTER sur state:fuelreq — numérote (nextval) chaque anfragen[].id neuf ; ne touche jamais la valeur ; insert-only.';

drop trigger if exists trg_95k_kraftstoff_anfrage_nummer on public.app_state;
create trigger trg_95k_kraftstoff_anfrage_nummer
  after insert or update of value on public.app_state
  for each row when (new.key in ('state:fuelreq', 'demo:state:fuelreq'))
  execute function public.kraftstoff_anfrage_nummer_vergeben();

create or replace function public.kraftstoff_anfrage_nummern_lesen(p_ids text[])
returns table (anfrage_id text, nummer text)
language plpgsql
stable
security definer
set search_path to ''
as $function$
declare
  v_uid  uuid := auth.uid();
  v_p    record;
  v_w    jsonb;
begin
  if v_uid is null or p_ids is null then return; end if;
  select pr.role, pr.mitarbeiter_id, pr.email, pr.aktiv into v_p from public.profiles pr where pr.id = v_uid;
  if not found or v_p.aktiv is not true or public.ist_testkonto(v_p.email) then return; end if;
  if coalesce(v_p.role, '') = 'mitarbeiter' then
    if coalesce(btrim(v_p.mitarbeiter_id), '') = '' then return; end if;
    begin v_w := (select s.value from public.app_state s where s.key = 'state:fuelreq')::jsonb; exception when others then return; end;
    if jsonb_typeof(v_w -> 'anfragen') is distinct from 'array' then return; end if;
    return query
      select k.anfrage_id, 'KA-' || k.nummer
        from public.kraftstoff_anfrage_nummern k
       where k.quelle = 'state:fuelreq' and k.anfrage_id = any (p_ids)
         and exists (select 1 from jsonb_array_elements(v_w -> 'anfragen') a(e)
                      where jsonb_typeof(a.e) = 'object' and a.e ->> 'id' = k.anfrage_id
                        and a.e ->> 'maId' = v_p.mitarbeiter_id)
       order by k.nummer;
    return;
  end if;
  if not public.app_state_lesbar('state:fuelreq') then return; end if;
  return query
    select k.anfrage_id, 'KA-' || k.nummer
      from public.kraftstoff_anfrage_nummern k
     where k.quelle = 'state:fuelreq' and k.anfrage_id = any (p_ids)
     order by k.nummer;
end $function$;
revoke all on function public.kraftstoff_anfrage_nummern_lesen(text[]) from public, anon, service_role;
grant execute on function public.kraftstoff_anfrage_nummern_lesen(text[]) to authenticated;
comment on function public.kraftstoff_anfrage_nummern_lesen(text[]) is
  'B.k5 · 250900 : rend {anfrage_id, nummer « KA-<n> »} des demandes de state:fuelreq demandées — le MA les siennes (maId), un profil qui lit state:fuelreq toutes ; Testkonto, inactif, sans session : rien.';

do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$probe$;
