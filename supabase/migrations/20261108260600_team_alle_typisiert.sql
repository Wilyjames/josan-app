-- =============================================================================
-- LAUF 4 · B.k7-s · Team DISPO, part serveur — lot y6dp (A), point c :
-- le fil « Alle Mitarbeiter » TYPE ses messages — Erinnerung (Frist, erledigt)
-- et Dringend — au lieu d'un simple text (08.11.2026 ; manque n° 3 de
-- KOMM-DESIGN-4 ; plage 20261108260500-260999 donnée par A).
-- =============================================================================
-- QUOI (rejouable) :
--  ① team_alle_nachrichten + art ('nachricht' | 'erinnerung', défaut
--     'nachricht'), dringend (défaut false), frist (date, seulement pour une
--     Erinnerung, et alors obligatoire). Les lignes anciennes restent des
--     Nachrichten non urgentes (défauts) : aucune réécriture de donnée.
--  ② team_alle_erledigt (nachricht_id, profil, erledigt_am) : « Als erledigt
--     markieren » est PERSONNEL (chacun coche SA carte), comme team_alle_gelesen.
--     RLS sans policy, revoke public/anon/authenticated. On ne décoche pas (pas
--     de DELETE) ; la coche ne vaut que pour une Erinnerung non retirée.
--  ③ team_alle_senden(p_id text, p_inhalt jsonb) — SURCHARGE : { text, art,
--     dringend, frist }. Mêmes gardes que (p_id, p_text) : membre (team_alle_
--     mitglied), texte 1-2000, idempotent par id, une id d'autrui → 42501.
--     art inconnue, frist absente/illisible pour une Erinnerung, frist sur une
--     Nachricht → 22023 ; dringend = seulement le booléen true. L'ancienne
--     (p_id, p_text) reste, inchangée (une Nachricht).
--  ④ team_alle_erledigt_setzen(p_id) : MA coche ; rend true si neu.
--  ⑤ team_alle_lesen : version 202200 + art / frist / erledigt (MA coche) pour
--     une Erinnerung, dringend: true quand il l'est. Une Nachricht garde
--     EXACTEMENT ses clés d'avant. Retirée : frist null comme le texte.
--     Toujours personne ne voit qui a coché.
--
-- DÉCIDÉ (pas demandé) :
--  · droits inchangés : tout membre du fil peut envoyer une Erinnerung ou un
--    Dringend (D6 « tout le monde peut y écrire ») ; aucun push (décision 202200).
--  · « erledigt » personnel et définitif, parce que la carte de la palette est
--    une consigne à chacun (« Stundenzettel bis Freitag ») et que décocher
--    serait un DELETE.
-- DROITS : aucun objet existant ouvert ; deux objets neufs (table + RPC) fermés
--  comme leurs voisins (anon jamais).
-- ROLLBACK :
--   drop function if exists public.team_alle_erledigt_setzen(text), public.team_alle_senden(text, jsonb);
--   rejouer team_alle_lesen de 20261108202200 ;
--   drop table if exists public.team_alle_erledigt ;
--   alter table public.team_alle_nachrichten drop constraint if exists team_alle_nachrichten_art_check,
--     drop constraint if exists team_alle_nachrichten_frist_check, drop column if exists frist,
--     drop column if exists dringend, drop column if exists art;
-- Banc : src/__tests__/team-dispo-server-k7/alle-typisiert-pglite.test.js.
-- =============================================================================

alter table public.team_alle_nachrichten add column if not exists art text not null default 'nachricht';
alter table public.team_alle_nachrichten add column if not exists dringend boolean not null default false;
alter table public.team_alle_nachrichten add column if not exists frist date null;
do $do$ begin
  if not exists (select 1 from pg_constraint where conname = 'team_alle_nachrichten_art_check') then
    alter table public.team_alle_nachrichten add constraint team_alle_nachrichten_art_check check (art in ('nachricht', 'erinnerung'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'team_alle_nachrichten_frist_check') then
    alter table public.team_alle_nachrichten add constraint team_alle_nachrichten_frist_check
      check ((art = 'erinnerung') = (frist is not null));
  end if;
end $do$;

create table if not exists public.team_alle_erledigt (
  nachricht_id text not null references public.team_alle_nachrichten (id),
  profil       uuid not null references public.profiles (id),
  erledigt_am  timestamptz not null default now(),
  primary key (nachricht_id, profil)
);
alter table public.team_alle_erledigt enable row level security;
revoke all on public.team_alle_erledigt from public, anon, authenticated;
-- wache1 : la classe dans la migration QUI CRÉE la table (comme team_alle_gelesen en 221000 : betrieb, ordnung 2).
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('team_alle_erledigt', 'betrieb',
   'y6dp c (08.11.2026) : « Als erledigt markieren » d une Erinnerung du fil Alle, une ligne par personne. '
   'Saisie du quotidien, comme team_alle_gelesen : part avec la sortie d usine.',
   null, 2)
on conflict (tabelle) do nothing;

create or replace function public.team_alle_senden(p_id text, p_inhalt jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich     uuid := auth.uid();
  v_neu   boolean;
  v_text  text;
  v_art   text;
  v_frist date;
begin
  if ich is null or not public.team_alle_mitglied(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if p_inhalt is null or jsonb_typeof(p_inhalt) <> 'object' then raise exception 'Inhalt fehlt' using errcode = '22023'; end if;
  v_text := case when jsonb_typeof(p_inhalt -> 'text') = 'string' then btrim(p_inhalt ->> 'text') end;
  if v_text is null or char_length(v_text) not between 1 and 2000 then
    raise exception 'Text fehlt oder zu lang' using errcode = '22023';
  end if;
  v_art := coalesce(nullif(p_inhalt ->> 'art', ''), 'nachricht');
  if v_art not in ('nachricht', 'erinnerung') then raise exception 'Art unbekannt' using errcode = '22023'; end if;
  if v_art = 'erinnerung' then
    begin v_frist := nullif(btrim(coalesce(p_inhalt ->> 'frist', '')), '')::date;
    exception when others then v_frist := null; end;
    if v_frist is null then raise exception 'Frist der Erinnerung fehlt' using errcode = '22023'; end if;
  elsif coalesce(p_inhalt ->> 'frist', '') <> '' then
    raise exception 'Frist nur bei einer Erinnerung' using errcode = '22023';
  end if;
  insert into public.team_alle_nachrichten (id, von, text, art, dringend, frist)
  values (p_id, ich, v_text, v_art, coalesce(p_inhalt -> 'dringend' = 'true'::jsonb, false), v_frist)
  on conflict (id) do nothing
  returning true into v_neu;
  if coalesce(v_neu, false) then return jsonb_build_object('id', p_id, 'neu', true); end if;
  if exists (select 1 from public.team_alle_nachrichten n where n.id = p_id and n.von = ich) then
    return jsonb_build_object('id', p_id, 'neu', false);
  end if;
  raise exception 'Keine Berechtigung' using errcode = '42501';
end $$;
revoke all on function public.team_alle_senden(text, jsonb) from public, anon;
grant execute on function public.team_alle_senden(text, jsonb) to authenticated, service_role;

create or replace function public.team_alle_erledigt_setzen(p_id text)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare ich uuid := auth.uid(); v_zahl integer;
begin
  if ich is null or not public.team_alle_mitglied(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if not exists (select 1 from public.team_alle_nachrichten n
                  where n.id = p_id and n.art = 'erinnerung' and n.zurueckgezogen_am is null) then
    raise exception 'Keine Erinnerung' using errcode = '22023';
  end if;
  insert into public.team_alle_erledigt (nachricht_id, profil) values (p_id, ich)
  on conflict (nachricht_id, profil) do nothing;
  get diagnostics v_zahl = row_count;
  return v_zahl > 0;
end $$;
revoke all on function public.team_alle_erledigt_setzen(text) from public, anon;
grant execute on function public.team_alle_erledigt_setzen(text) to authenticated, service_role;

-- team_alle_lesen — version 20261108202200 + TYPE (art, frist, erledigt, dringend).
create or replace function public.team_alle_lesen(p_seit timestamptz default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare ich uuid := auth.uid();
begin
  if ich is null or not public.team_alle_mitglied(ich) then return null; end if;
  return jsonb_build_object(
    'nachrichten', coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', n.id, 'ts', n.ts,
               'wer', public.dispo_anzeige_vorname(p.name, p.email),
               'seite', case when p.role::text = 'disposition' then 'dispo' else 'baustelle' end,
               'mein', n.von = ich,
               'text', case when n.zurueckgezogen_am is null then n.text end,
               'zurueckgezogen', n.zurueckgezogen_am is not null,
               'gelesen', n.von = ich or exists (select 1 from public.team_alle_gelesen g where g.nachricht_id = n.id and g.profil = ich))
             -- 260600 : une Nachricht garde ses clés ; l'Erinnerung et le Dringend en ajoutent.
             || case when n.art = 'erinnerung' then jsonb_build_object(
                  'art', n.art,
                  'frist', case when n.zurueckgezogen_am is null then to_char(n.frist, 'YYYY-MM-DD') end,
                  'erledigt', exists (select 1 from public.team_alle_erledigt e where e.nachricht_id = n.id and e.profil = ich))
                else '{}'::jsonb end
             || case when n.dringend then jsonb_build_object('dringend', true) else '{}'::jsonb end
             order by n.ts)
        from public.team_alle_nachrichten n join public.profiles p on p.id = n.von
       where p_seit is null or n.ts > p_seit), '[]'::jsonb),
    'zaehler', jsonb_build_object(
      'dispo',     (select count(*) from public.profiles p where p.role::text = 'disposition' and public.team_alle_mitglied(p.id)),
      'baustelle', (select count(*) from public.profiles p where p.role::text = 'mitarbeiter' and public.team_alle_mitglied(p.id))));
end $$;
revoke all on function public.team_alle_lesen(timestamptz) from public, anon;
grant execute on function public.team_alle_lesen(timestamptz) to authenticated, service_role;

comment on table public.team_alle_erledigt is
  '08.11.2026 · y6dp c : « Als erledigt markieren » d''une Erinnerung du fil Alle — personnel, définitif. Seulement par team_alle_erledigt_setzen.';
