-- =============================================================================
-- 20261224022700 · JUMEAU-2 (ordre du Chef du 25.12.2026 : « intégrer Team dans le Zwilling ») — UN PROBLÈME DE LA VILLE A SA CONVERSATION.
-- La conversation est une VRAIE Gruppe du Team (team_gruppen) : mêmes portes, mêmes cloches, photo, Lesebestätigung, retrait. Ici seulement le lien « ce problème → ce groupe ».
--   zwilling_gespraech_oeffnen   première personne : le groupe naît, avec les comptes actifs des services que le problème concerne ; les suivantes y entrent. Un service qui n'est pas concerné
--                                (et n'est ni la Leitung ni l'Administration) reste dehors : 42501. Personne n'est ajouté deux fois ; qui l'a quitté y revient en l'ouvrant.
--   zwilling_gespraech_loesung   après le « Ja » de la personne : sa phrase (« … erledigt ») va, sous son nom, dans les conversations qui EXISTENT. Aucune n'est créée pour cela ;
--                                le même appui deux fois : une seule ligne.
-- NE CHANGE aucun droit : le groupe d'un problème naît par cette porte aussi chez qui ne porte pas schreiben.chat_gruppen ; le renommer ou en changer les membres demande ce droit, comme partout.
-- CLÉ : read_from["zwilling:team_1225"] = "an" (absente : 0A000, rien n'est écrit). APRÈS 20261224022600.
-- INVERSE : supabase/rollback/20261224022700_zwilling_gespraech_1225_inverse.sql (les groupes et leurs messages restent) · BANC : src/__tests__/team-t2k/zwilling-team-1225-pglite.test.js
-- =============================================================================
create table if not exists public.zwilling_gespraeche (
  schluessel  text primary key check (char_length(schluessel) between 3 and 300),
  gruppe      uuid not null references public.team_gruppen (id) on delete cascade,
  dienste     text[] not null check (cardinality(dienste) between 1 and 20),
  erstellt_von uuid references public.profiles (id) on delete set null,
  erstellt_am timestamptz not null default now()
);
alter table public.zwilling_gespraeche enable row level security;
revoke all on public.zwilling_gespraeche from public, anon, authenticated;
grant all on public.zwilling_gespraeche to service_role;
insert into public.tabellen_klassen (tabelle, klasse, begruendung, ordnung) values ('zwilling_gespraeche', 'betrieb', 'Problem der Stadt → seine Gruppe im Team (JUMEAU-2, 25.12.2026)', 2) on conflict (tabelle) do nothing;

create or replace function public.zwilling_gespraech_oeffnen(p_schluessel text, p_name text, p_dienste text[])
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich  uuid := auth.uid();
  v_d  text;
  v_n  text := left(regexp_replace(btrim(coalesce(p_name, '')), '\s+', ' ', 'g'), 80);
  v_k  text := btrim(coalesce(p_schluessel, ''));
  v_l  text[];
  z    public.zwilling_gespraeche;
  neu  boolean := false;
begin
  if ich is null or not public.team_dispo_konto(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if not public.zwilling_blockaden_schalter('zwilling:team_1225') then raise exception 'Gespräche zu einem Problem sind ausgeschaltet' using errcode = '0A000'; end if;
  if char_length(v_k) not between 3 and 300 then raise exception 'Problem ohne Kennung' using errcode = '22023'; end if;
  select btrim(coalesce(p.drole, '')) into v_d from public.profiles p where p.id = ich;
  perform pg_advisory_xact_lock(hashtext('zwilling_gespraech'), hashtext(v_k));   -- deux personnes au même instant : un seul groupe
  select * into z from public.zwilling_gespraeche g where g.schluessel = v_k;
  if z.schluessel is null then
    select array_agg(distinct x) into v_l from unnest(coalesce(p_dienste, '{}')) x where x ~ '^[a-z_]{2,40}$';
    if v_l is null then raise exception 'Kein Dienst genannt' using errcode = '22023'; end if;
    if v_n = '' then raise exception 'Name fehlt' using errcode = '22023'; end if;
    if not (v_d = any (v_l) or v_d in ('master', 'chefin')) then raise exception 'Dieses Gespräch führen andere Dienste' using errcode = '42501'; end if;
    insert into public.team_gruppen (name, typ, erstellt_von) values (v_n, 'projekt', ich) returning id into z.gruppe;
    insert into public.team_gruppen_mitglieder (gruppe, profil, verwalter) values (z.gruppe, ich, true);
    insert into public.team_gruppen_mitglieder (gruppe, profil)
      select z.gruppe, p.id from public.profiles p where p.id <> ich and p.drole = any (v_l) and public.team_dispo_konto(p.id) on conflict do nothing;
    insert into public.zwilling_gespraeche (schluessel, gruppe, dienste, erstellt_von) values (v_k, z.gruppe, v_l, ich) returning * into z;
    neu := true;
  else
    if not (v_d = any (z.dienste) or v_d in ('master', 'chefin') or public.team_gruppe_mitglied(z.gruppe, ich)) then raise exception 'Dieses Gespräch führen andere Dienste' using errcode = '42501'; end if;
    insert into public.team_gruppen_mitglieder (gruppe, profil) values (z.gruppe, ich)
      on conflict (gruppe, profil) do update set ausgetreten_am = null, verwalter = false, seit = now() where public.team_gruppen_mitglieder.ausgetreten_am is not null;
  end if;
  return jsonb_build_object('faden', 'g:' || z.gruppe::text, 'neu', neu, 'dienste', to_jsonb(z.dienste));
end $$;
revoke all on function public.zwilling_gespraech_oeffnen(text, text, text[]) from public, anon;
grant execute on function public.zwilling_gespraech_oeffnen(text, text, text[]) to authenticated;

create or replace function public.zwilling_gespraech_loesung(p_schluessel text[], p_text text, p_nr text)
returns integer language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid := auth.uid();
  t   text := left(btrim(coalesce(p_text, '')), 1000);
  n   integer;
begin
  if ich is null or not public.team_dispo_konto(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if not public.zwilling_blockaden_schalter('zwilling:team_1225') then return 0; end if;
  if t = '' or btrim(coalesce(p_nr, '')) = '' then raise exception 'Text oder Nummer fehlt' using errcode = '22023'; end if;
  if cardinality(coalesce(p_schluessel, '{}')) > 200 then raise exception 'Zu viele auf einmal' using errcode = '22023'; end if;
  insert into public.team_gruppen_nachrichten (id, gruppe, von, text)
    select distinct ich::text || '_' || md5(p_nr || '|' || g.gruppe::text), g.gruppe, ich, t from public.zwilling_gespraeche g where g.schluessel = any (coalesce(p_schluessel, '{}'))
  on conflict (id) do nothing;
  get diagnostics n = row_count;
  return n;
end $$;
revoke all on function public.zwilling_gespraech_loesung(text[], text, text) from public, anon;
grant execute on function public.zwilling_gespraech_loesung(text[], text, text) to authenticated;
comment on table public.zwilling_gespraeche is 'JUMEAU-2 (25.12.2026) : problème de la ville → sa Gruppe du Team. Clé zwilling:team_1225.';
