-- =============================================================================
-- LAUF 4 · B.ks2 · lot komm-serveur-2 (commande A jin9, inventaire b8cddd0ba5
-- B5) — MARKIERTE NACHRICHTEN : marquer un message, lister les siens, retirer
-- la marque. 08.11.2026, plage PROVISOIRE 270000-270999 (A donne le numéro
-- définitif). Rien n'est appliqué. Aucune brique existante (inventaire).
-- =============================================================================
-- QUOI (rejouable) :
--  ① public.team_markierungen : (profil, quelle, nachricht_id), am, entfernt_am.
--    quelle = le fil d'où vient le message, porté par une TABLE :
--      gruppe        team_gruppen_nachrichten  (membre actif du groupe)
--      alle          team_alle_nachrichten     (team_alle_mitglied)
--      dispo_gruppe  dispo_gruppe_nachrichten  (dispo_gruppe_mitglied)
--    Les DM (KV chat:konv) ne sont pas couverts : ils n'ont pas de table.
--    Retirer la marque pose entfernt_am (pas de DELETE) ; marquer à nouveau la
--    rouvre (am = maintenant).
--    RLS : une policy SELECT « profil = auth.uid() » (chacun ne voit que les
--    siennes) ; aucun droit d'écriture de table : on écrit par les RPC seules.
--  ② team_nachricht_markieren(p_quelle, p_id) : compte Team actif (Dispo ou
--    MA, pas de Testkonto) qui PEUT LIRE ce message maintenant ; un message
--    retiré, inconnu ou illisible → la même réponse (22023), rien n'est dit de
--    son existence. 500 marques actives au plus.
--  ③ team_nachricht_entmarkieren(p_quelle, p_id) : la sienne seulement ;
--    idempotent (une marque absente rend markiert:false).
--  ④ team_markierte_lesen() : ses marques actives, les plus récentes d'abord ;
--    le message n'est rendu que s'il est ENCORE lisible et non retiré (sinon
--    nachricht = null, verfuegbar = false : on a quitté le groupe, ou l'auteur
--    a retiré le message).
-- DROITS : aucun droit existant changé ; aucune fonction existante réécrite.
-- Pas de DELETE, pas de trigger.
-- Banc : src/__tests__/komm-serveur-2/markierte-nachrichten-pglite.test.js (KS2_ROT=1 : rouge).
-- ROLLBACK :
--   drop function if exists public.team_markierte_lesen();
--   drop function if exists public.team_nachricht_entmarkieren(text, text);
--   drop function if exists public.team_nachricht_markieren(text, text);
--   drop function if exists public.team_markierung_lesbar(text, text, uuid);
--   delete from public.tabellen_klassen where tabelle = 'team_markierungen';
--   drop table if exists public.team_markierungen;
-- =============================================================================

create table if not exists public.team_markierungen (
  profil       uuid not null references public.profiles (id) on delete cascade,
  quelle       text not null check (quelle in ('gruppe', 'alle', 'dispo_gruppe')),
  nachricht_id text not null check (char_length(nachricht_id) between 1 and 80),
  am           timestamptz not null default now(),
  entfernt_am  timestamptz,
  primary key (profil, quelle, nachricht_id)
);
create index if not exists team_markierungen_aktiv on public.team_markierungen (profil, am desc) where entfernt_am is null;
alter table public.team_markierungen enable row level security;
revoke all on public.team_markierungen from public, anon, authenticated;
grant select on public.team_markierungen to authenticated;
drop policy if exists team_markierungen_eigene on public.team_markierungen;
create policy team_markierungen_eigene on public.team_markierungen for select to authenticated
  using (profil = (select auth.uid()));
comment on table public.team_markierungen is
  'komm-serveur-2 (08.11.2026) : « Markierte Nachrichten » — les messages qu''un compte Team a marqués. '
  'Chacun ne lit que les siennes (RLS) ; écrit par team_nachricht_markieren / _entmarkieren seules ; jamais effacé.';
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('team_markierungen', 'betrieb',
   'komm-serveur-2 (08.11.2026) : les marques personnelles posées sur des messages Team (groupe, Alle, Dispo-Gruppe). Suit son profil.',
   null, 2)
on conflict (tabelle) do nothing;

-- Le message, s'il est lisible par p_profil MAINTENANT et non retiré : { text, wer, ts, ort }.
create or replace function public.team_markierung_lesbar(p_quelle text, p_id text, p_profil uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  r jsonb;
begin
  if p_quelle = 'gruppe' then
    select jsonb_build_object('text', left(n.text, 500), 'ts', n.am,
             'wer', coalesce((select public.team_anzeige_name(p.name, p.email) from public.profiles p where p.id = n.von), 'Kollege'),
             'ort', jsonb_build_object('gruppe', g.id, 'name', g.name))
      into r
      from public.team_gruppen_nachrichten n join public.team_gruppen g on g.id = n.gruppe
     where n.id = p_id and n.zurueckgezogen is null and public.team_gruppe_mitglied(n.gruppe, p_profil);
  elsif p_quelle = 'alle' then
    if not public.team_alle_mitglied(p_profil) then return null; end if;
    select jsonb_build_object('text', left(n.text, 500), 'ts', n.ts,
             'wer', coalesce((select public.team_anzeige_name(p.name, p.email) from public.profiles p where p.id = n.von), 'Kollege'),
             'ort', null)
      into r
      from public.team_alle_nachrichten n where n.id = p_id and n.zurueckgezogen_am is null;
  elsif p_quelle = 'dispo_gruppe' then
    if not public.dispo_gruppe_mitglied(p_profil) then return null; end if;
    select jsonb_build_object('text', left(coalesce(n.inhalt ->> 'text', ''), 500), 'ts', n.ts,
             'wer', coalesce((select public.team_anzeige_name(p.name, p.email) from public.profiles p where p.id = n.von), 'Kollege'),
             'ort', null)
      into r
      from public.dispo_gruppe_nachrichten n where n.id = p_id and n.zurueckgezogen_am is null;
  end if;
  return r;
end $$;
revoke execute on function public.team_markierung_lesbar(text, text, uuid) from public, anon, authenticated;
grant execute on function public.team_markierung_lesbar(text, text, uuid) to service_role;

create or replace function public.team_nachricht_markieren(p_quelle text, p_id text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  v_am timestamptz;
begin
  if ich is null or not public.team_alle_mitglied(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if p_quelle is null or p_quelle not in ('gruppe', 'alle', 'dispo_gruppe') then raise exception 'Quelle unbekannt' using errcode = '22023'; end if;
  if p_id is null or char_length(p_id) not between 1 and 80 or public.team_markierung_lesbar(p_quelle, p_id, ich) is null then
    raise exception 'Nachricht nicht verfügbar' using errcode = '22023';
  end if;
  select m.am into v_am from public.team_markierungen m
   where m.profil = ich and m.quelle = p_quelle and m.nachricht_id = p_id and m.entfernt_am is null;
  if found then return jsonb_build_object('quelle', p_quelle, 'id', p_id, 'markiert', true, 'am', v_am); end if;
  if (select count(*) from public.team_markierungen m where m.profil = ich and m.entfernt_am is null) >= 500 then
    raise exception 'Zu viele Markierungen' using errcode = '22023';
  end if;
  insert into public.team_markierungen (profil, quelle, nachricht_id, am, entfernt_am)
  values (ich, p_quelle, p_id, now(), null)
  on conflict (profil, quelle, nachricht_id) do update set am = now(), entfernt_am = null
  returning am into v_am;
  return jsonb_build_object('quelle', p_quelle, 'id', p_id, 'markiert', true, 'am', v_am);
end $$;
revoke execute on function public.team_nachricht_markieren(text, text) from public, anon;
grant execute on function public.team_nachricht_markieren(text, text) to authenticated, service_role;

create or replace function public.team_nachricht_entmarkieren(p_quelle text, p_id text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
begin
  if ich is null or not public.team_alle_mitglied(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  update public.team_markierungen set entfernt_am = now()
   where profil = ich and quelle = p_quelle and nachricht_id = p_id and entfernt_am is null;
  return jsonb_build_object('quelle', p_quelle, 'id', p_id, 'markiert', false);
end $$;
revoke execute on function public.team_nachricht_entmarkieren(text, text) from public, anon;
grant execute on function public.team_nachricht_entmarkieren(text, text) to authenticated, service_role;

create or replace function public.team_markierte_lesen()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
begin
  if ich is null or not public.team_alle_mitglied(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object('quelle', x.quelle, 'id', x.nachricht_id, 'am', x.am,
             'nachricht', x.n, 'verfuegbar', x.n is not null) order by x.am desc, x.nachricht_id)
      from (select m.quelle, m.nachricht_id, m.am, public.team_markierung_lesbar(m.quelle, m.nachricht_id, ich) n
              from public.team_markierungen m
             where m.profil = ich and m.entfernt_am is null
             order by m.am desc limit 500) x), '[]'::jsonb);
end $$;
revoke execute on function public.team_markierte_lesen() from public, anon;
grant execute on function public.team_markierte_lesen() to authenticated, service_role;
