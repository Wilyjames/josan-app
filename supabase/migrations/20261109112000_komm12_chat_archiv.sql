-- ============================================================
--  09.11.2026 · KOMM-12 · lot ③ — ARCHIVER UNE CONVERSATION, POUR MOI SEUL (Team, côté Dispo)
--  (Wilfrid : « on doit pouvoir supprimer ou archiver une conversation »). Numéro réservé par A (20261109112000).
--  ADDITIF SEULEMENT :
--   ① une table neuve team_chat_archiv { profil, zeile, archiviert_am, geaendert_am } : UNE ligne par (personne, conversation).
--      Archiver pose archiviert_am ; désarchiver le remet à null — la ligne reste, jamais de DELETE. Les messages ne sont
--      PAS touchés : la conversation sort de MA liste (rubrique « Archiviert »), les autres ne voient aucun changement.
--   ② team_chat_archiv_setzen(p_zeile, p_archiviert) — la seule porte écrivante ; elle n'écrit que MA ligne (auth.uid()),
--      seulement pour un compte Dispo actif (team_dispo_konto), et seulement pour un identifiant de ligne bien formé.
--   ③ team_chat_archiv_lesen() — mes conversations archivées, en tableau d'identifiants ; pas Dispo → tableau vide.
--  RLS active, AUCUN droit direct sur la table (ni anon, ni authenticated) : on passe par les deux fonctions.
--  Rien d'existant n'est modifié, aucun droit retiré.
-- ============================================================

create table if not exists public.team_chat_archiv (
  profil        uuid        not null references public.profiles (id),
  zeile         text        not null check (char_length(zeile) between 1 and 220),
  archiviert_am timestamptz,
  geaendert_am  timestamptz not null default now(),
  primary key (profil, zeile)
);
alter table public.team_chat_archiv enable row level security;
revoke all on table public.team_chat_archiv from public, anon, authenticated;
grant all on table public.team_chat_archiv to service_role;

comment on table public.team_chat_archiv is
  'KOMM-12 (09.11.2026) : conversations de Team archivées PAR PERSONNE (Dispo). archiviert_am null = dans la liste. Aucune ligne n''est jamais retirée : désarchiver remet archiviert_am à null.';

-- La classe de la table (garde « toute table neuve porte sa classe ») : un réglage personnel du quotidien, comme dispo_dm_stumm.
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('team_chat_archiv', 'betrieb',
   'KOMM-12 (09.11.2026) : les conversations de Team qu''un membre de la Disposition a rangées dans « Archiviert », pour lui seul. '
   'Réglage personnel du quotidien, sans effet sur la paie ni sur le plan ; aucun message n''y est stocké.',
   null, 1)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

-- L'identifiant d'une ligne de la liste Team (src/modules/dispoteam/komm/kommAnsicht.js) : un fil fixe, ou un préfixe et sa clé.
create or replace function public.team_chat_zeile_gueltig(p_zeile text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select p_zeile is not null and char_length(p_zeile) between 1 and 220
     and (p_zeile in ('alle', 'team', 'brett') or p_zeile ~ '^(dm|g|bs|ma):[^\s]{1,200}$');
$$;
revoke all on function public.team_chat_zeile_gueltig(text) from public, anon;
grant execute on function public.team_chat_zeile_gueltig(text) to authenticated, service_role;

-- ② Archiver (true) ou remettre dans la liste (false). Rend { zeile, archiviert }. Rejouer le même geste ne change rien.
create or replace function public.team_chat_archiv_setzen(p_zeile text, p_archiviert boolean)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  z   text := btrim(coalesce(p_zeile, ''));
  an  boolean := coalesce(p_archiviert, false);
begin
  if ich is null or not public.team_dispo_konto(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if not public.team_chat_zeile_gueltig(z) then raise exception 'Unbekannter Chat' using errcode = '22023'; end if;
  insert into public.team_chat_archiv as a (profil, zeile, archiviert_am, geaendert_am)
       values (ich, z, case when an then now() end, now())
  on conflict (profil, zeile) do update
       set archiviert_am = case when an then coalesce(a.archiviert_am, now()) end,
           geaendert_am  = case when (a.archiviert_am is not null) = an then a.geaendert_am else now() end;
  return jsonb_build_object('zeile', z, 'archiviert', an);
end $$;
revoke all on function public.team_chat_archiv_setzen(text, boolean) from public, anon;
grant execute on function public.team_chat_archiv_setzen(text, boolean) to authenticated, service_role;

-- ③ Mes conversations archivées : [ zeile, … ] (ordre : la plus récemment archivée d'abord).
create or replace function public.team_chat_archiv_lesen()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
begin
  if ich is null or not public.team_dispo_konto(ich) then return '[]'::jsonb; end if;
  return coalesce((select jsonb_agg(a.zeile order by a.archiviert_am desc, a.zeile)
                     from public.team_chat_archiv a
                    where a.profil = ich and a.archiviert_am is not null), '[]'::jsonb);
end $$;
revoke all on function public.team_chat_archiv_lesen() from public, anon;
grant execute on function public.team_chat_archiv_lesen() to authenticated, service_role;
