-- =============================================================================
-- LAUF 4 · B.k7-s · Team DISPO, part serveur — lot y6dp, manque A xq1a :
-- « Als erledigt markieren » pour une Erinnerung du groupe Dispo « Ganzes Team »
-- (08.11.2026 ; numéro PROVISOIRE 20261108260970, A donne le définitif ;
-- décision B : groupe Dispo, pas les groupes Team qui n'ont pas d'Erinnerung).
-- =============================================================================
-- QUOI (rejouable) :
--  ① table dispo_gruppe_erledigt (nachricht_id, profil, erledigt_am) : la coche
--     PERSONNELLE, comme team_alle_erledigt (260600) ; RLS sans policy, tout
--     révoqué ; classe betrieb (ordnung 2, suit sa Nachricht, comme
--     dispo_gruppe_vermerke). On ne décoche pas : aucun DELETE.
--  ② dispo_gruppe_erledigt_setzen(p_id text) → boolean (true si neu) :
--     · porte dispo_gruppe_mitglied (actif, rôle disposition, jamais un
--       Testkonto) sinon 42501 — un compte sorti (aktiv = false) n'y passe plus ;
--     · seulement une Erinnerung VIVANTE (inhalt.art = 'erinnerung',
--       zurueckgezogen_am null) sinon 22023 ;
--     · qui coche : tout membre, pour LUI (même règle que team_alle_erledigt_setzen :
--       la carte est une consigne au groupe, l'auteur compris).
--  ③ dispo_gruppe_lesen — version 260400 + `erledigt` (le MIEN) sur chaque
--     Erinnerung vivante ; jamais la coche d'un autre.
-- DROITS : dispo_gruppe_lesen inchangée en droits ; objets neufs fermés, jamais
--  pour anon. Aucun DELETE, aucun trigger.
-- ROLLBACK : rejouer dispo_gruppe_lesen de 20261108260400 ;
--   drop function if exists public.dispo_gruppe_erledigt_setzen(text) ;
--   drop table if exists public.dispo_gruppe_erledigt ; et sa ligne de tabellen_klassen.
-- Banc : src/__tests__/team-dispo-server-k7/gruppe-erledigt-pglite.test.js.
-- =============================================================================

create table if not exists public.dispo_gruppe_erledigt (
  nachricht_id text not null references public.dispo_gruppe_nachrichten (id),
  profil       uuid not null references public.profiles (id),
  erledigt_am  timestamptz not null default now(),
  primary key (nachricht_id, profil)
);
alter table public.dispo_gruppe_erledigt enable row level security;
revoke all on public.dispo_gruppe_erledigt from public, anon, authenticated;
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('dispo_gruppe_erledigt', 'betrieb',
   'y6dp xq1a (08.11.2026) : « Als erledigt markieren » d une Erinnerung du groupe Dispo, une ligne par personne. Suit sa Nachricht.',
   null, 2)
on conflict (tabelle) do nothing;

create or replace function public.dispo_gruppe_erledigt_setzen(p_id text)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare ich uuid := auth.uid(); v_zahl integer;
begin
  if ich is null or not public.dispo_gruppe_mitglied(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if not exists (select 1 from public.dispo_gruppe_nachrichten n
                  where n.id = p_id and n.zurueckgezogen_am is null and n.inhalt ->> 'art' = 'erinnerung') then
    raise exception 'Keine Erinnerung' using errcode = '22023';
  end if;
  insert into public.dispo_gruppe_erledigt (nachricht_id, profil) values (p_id, ich)
  on conflict (nachricht_id, profil) do nothing;
  get diagnostics v_zahl = row_count;
  return v_zahl > 0;
end $$;
revoke all on function public.dispo_gruppe_erledigt_setzen(text) from public, anon;
grant execute on function public.dispo_gruppe_erledigt_setzen(text) to authenticated, service_role;

-- dispo_gruppe_lesen — version 20261108260400 + ERLEDIGT (le mien).
create or replace function public.dispo_gruppe_lesen(p_seit timestamptz default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare ich uuid := auth.uid();
begin
  if ich is null or not public.dispo_gruppe_mitglied(ich) then return null; end if;
  return jsonb_build_object(
    'nachrichten', coalesce((select jsonb_agg(jsonb_build_object('id', n.id, 'von', n.von, 'ts', n.ts,
        'inhalt', case when n.zurueckgezogen_am is null then n.inhalt end,   -- 260400 : rien d'un message retiré
        'zurueckgezogen_am', n.zurueckgezogen_am)
        -- 260970 (y6dp, A xq1a) : MA coche « erledigt » sur une Erinnerung vivante — jamais celle d'un autre.
        || case when n.zurueckgezogen_am is null and n.inhalt ->> 'art' = 'erinnerung'
                then jsonb_build_object('erledigt', exists (select 1 from public.dispo_gruppe_erledigt e
                                                             where e.nachricht_id = n.id and e.profil = ich))
                else '{}'::jsonb end
        order by n.ts)
      from public.dispo_gruppe_nachrichten n where p_seit is null or n.ts > p_seit), '[]'::jsonb),
    'vermerke', coalesce((select jsonb_agg(jsonb_build_object('n', v.nachricht_id, 'p', v.profil, 'z', v.zugestellt_am, 'g', v.gelesen_am))
      from public.dispo_gruppe_vermerke v join public.dispo_gruppe_nachrichten n on n.id = v.nachricht_id
      where p_seit is null or n.ts > p_seit or v.gelesen_am > p_seit or v.zugestellt_am > p_seit), '[]'::jsonb),
    'reaktionen', coalesce((select jsonb_agg(jsonb_build_object('n', r.nachricht_id, 'p', r.profil, 'e', r.emoji))
      from public.dispo_gruppe_reaktionen r), '[]'::jsonb),
    'mitglieder', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'email', lower(btrim(p.email)), 'name', p.name, 'drole', p.drole))
      from public.profiles p where public.dispo_gruppe_mitglied(p.id)), '[]'::jsonb),
    'stumm', coalesce((select s.stumm from public.dispo_gruppe_stumm s where s.profil = ich), false));
end $$;
revoke execute on function public.dispo_gruppe_lesen(timestamptz) from public, anon;
grant execute on function public.dispo_gruppe_lesen(timestamptz) to authenticated, service_role;
