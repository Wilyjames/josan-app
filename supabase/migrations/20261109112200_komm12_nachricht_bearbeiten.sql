-- ============================================================
--  10.11.2026 · KOMM-12 · lot ⑥ — MODIFIER UN MESSAGE (Wilfrid : « Dispo : modifier un message » — les fonctions de la
--  messagerie, côté Dispo). Numéro réservé par A (20261109112200). ADDITIF SEULEMENT :
--   ① une colonne neuve bearbeitet_am (nullable) sur dispo_gruppe_nachrichten (Ganzes Team), team_alle_nachrichten (Alle)
--      et team_gruppen_nachrichten (groupes Team) — aucune ligne touchée ;
--   ② une table neuve team_nachricht_versionen : CHAQUE texte remplacé y est gardé (quelle, nachricht, von, text_vorher,
--      geaendert_am) — rien n'est jamais perdu ni effacé ; RLS active, aucun droit direct ;
--   ③ team_nachricht_bearbeiten(p_quelle, p_id, p_text) — la seule porte écrivante, pour quatre fils :
--      'dispo_gruppe' (Ganzes Team), 'alle', 'gruppe' (groupe Team), 'dm' (message direct de la Dispo, liste state:dispomsgs) ;
--      · l'AUTEUR seul, encore membre du fil ; inconnu / pas à moi / pas membre → 42501 (même réponse, pas de sonde) ;
--      · 15 minutes après l'envoi au plus (comme la messagerie) ; au-delà, message retiré, ou autre chose qu'un texte
--        (sondage, audio, Aufgabe, Frage, Erinnerung…), ou Unterweisung déjà confirmée → 22023 ;
--      · texte resserré aux bords, 1 à 2000 signes (Alle) ou 4000 (les autres) → sinon 22023 ;
--      · le même texte → rien n'est écrit (neu: false) ;
--      · l'ancien texte part dans team_nachricht_versionen, le nouveau prend sa place, bearbeitet_am = now().
--   ④ team_bearbeitet_lesen(p_quelle, p_gruppe) — { <id> : bearbeitet_am } des messages modifiés de MON fil (lecture seule) ;
--      pour 'dm', la marque voyage dans le message lui-même (bearbeitetAm), rien à lire ici.
--  Aucune fonction d'avant réécrite, aucun droit retiré, aucune donnée effacée. authenticated et service_role, jamais anon.
-- ============================================================

alter table public.dispo_gruppe_nachrichten add column if not exists bearbeitet_am timestamptz;
alter table public.team_alle_nachrichten    add column if not exists bearbeitet_am timestamptz;
alter table public.team_gruppen_nachrichten add column if not exists bearbeitet_am timestamptz;

create table if not exists public.team_nachricht_versionen (
  id           bigint generated always as identity primary key,
  quelle       text        not null check (quelle in ('dispo_gruppe', 'alle', 'gruppe', 'dm')),
  nachricht    text        not null check (char_length(nachricht) between 1 and 120),
  von          uuid        not null references public.profiles (id),
  text_vorher  text        not null,
  geaendert_am timestamptz not null default now()
);
create index if not exists team_nachricht_versionen_nachricht on public.team_nachricht_versionen (quelle, nachricht, geaendert_am);
alter table public.team_nachricht_versionen enable row level security;
revoke all on table public.team_nachricht_versionen from public, anon, authenticated;
grant all on table public.team_nachricht_versionen to service_role;

comment on table public.team_nachricht_versionen is
  'KOMM-12 (10.11.2026) : les textes remplacés quand l''auteur modifie un message de Team (team_nachricht_bearbeiten). Aucune ligne n''est jamais retirée.';

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('team_nachricht_versionen', 'betrieb',
   'KOMM-12 (10.11.2026) : l''historique des messages de Team modifiés par leur auteur (texte d''avant, heure). '
   'Communication du quotidien, sans effet sur la paie ni sur le plan.',
   null, 1)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

-- La fenêtre : envoyé il y a 15 minutes au plus (et pas « dans le futur » : une heure d'envoi forgée ne prolonge rien).
create or replace function public.team_bearbeiten_frist(p_ts timestamptz)
returns boolean
language sql
stable
set search_path = ''
as $$
  select p_ts is not null and p_ts >= now() - interval '15 minutes' and p_ts <= now() + interval '1 minute';
$$;
revoke all on function public.team_bearbeiten_frist(timestamptz) from public, anon;
grant execute on function public.team_bearbeiten_frist(timestamptz) to authenticated, service_role;

create or replace function public.team_nachricht_bearbeiten(p_quelle text, p_id text, p_text text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  q     text := btrim(coalesce(p_quelle, ''));
  mid   text := btrim(coalesce(p_id, ''));
  t     text := btrim(coalesce(p_text, ''));
  ich   uuid;
  vorher text;
  ts    timestamptz;
  von   uuid;
  weg   boolean;
  art   text;
  grp   uuid;
  dm    record;
  v_l   jsonb;
  v_neu jsonb := '[]'::jsonb;
  m     jsonb;
  da    boolean := false;
  jetzt timestamptz := now();
begin
  if q not in ('dispo_gruppe', 'alle', 'gruppe', 'dm') then raise exception 'Unbekannter Chat' using errcode = '22023'; end if;

  if q = 'dispo_gruppe' then
    ich := auth.uid();
    if ich is null or not public.dispo_gruppe_mitglied(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
    select n.von, n.ts, n.zurueckgezogen_am is not null, coalesce(nullif(n.inhalt ->> 'art', ''), 'nachricht'), n.inhalt ->> 'text'
      into von, ts, weg, art, vorher
      from public.dispo_gruppe_nachrichten n where n.id = mid for update;
  elsif q = 'alle' then
    ich := auth.uid();
    if ich is null or not public.team_alle_mitglied(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
    select n.von, n.ts, n.zurueckgezogen_am is not null, 'nachricht', n.text
      into von, ts, weg, art, vorher
      from public.team_alle_nachrichten n where n.id = mid for update;
  elsif q = 'gruppe' then
    ich := public.team_gruppe_ich();
    select n.von, n.am, n.zurueckgezogen is not null, case when n.bestaetigung and exists
             (select 1 from public.team_gruppen_bestaetigungen b where b.nachricht = n.id) then 'bestaetigt' else 'nachricht' end, n.text, n.gruppe
      into von, ts, weg, art, vorher, grp
      from public.team_gruppen_nachrichten n where n.id = mid for update;
    if grp is null or not public.team_gruppe_mitglied(grp, ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  else
    select * into dm from public._dispo_nachricht_ich();
    ich := dm.o_id;
    v_l := public._dispo_nachrichten_lesen();   -- verrouillée pour la transaction
    select x into m from jsonb_array_elements(v_l) x where x ->> 'id' = mid limit 1;
    if m is not null and public._dispo_nachricht_beteiligt(m, dm.o_id, dm.o_email, 'von') then
      von := ich;
      weg := coalesce((m ->> 'zurueckgezogen')::boolean, false);
      art := coalesce(nullif(m ->> 'art', ''), 'nachricht');
      vorher := m ->> 'text';
      begin ts := (m ->> 'ts')::timestamptz; exception when others then ts := null; end;
    end if;
  end if;

  if von is null or von is distinct from ich then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if weg then raise exception 'Nachricht zurückgezogen' using errcode = '22023'; end if;
  if art = 'bestaetigt' then raise exception 'Schon bestätigt — nicht mehr änderbar' using errcode = '22023'; end if;
  if art not in ('nachricht', 'empfehlung', 'verweis') or coalesce(btrim(vorher), '') = '' then
    raise exception 'Nur ein Text ist änderbar' using errcode = '22023';
  end if;
  if not public.team_bearbeiten_frist(ts) then raise exception 'Bearbeiten nicht mehr möglich' using errcode = '22023'; end if;
  if t = '' or char_length(t) > (case when q = 'alle' then 2000 else 4000 end) then raise exception 'Text leer oder zu lang' using errcode = '22023'; end if;
  if t = vorher then return jsonb_build_object('quelle', q, 'id', mid, 'neu', false); end if;

  insert into public.team_nachricht_versionen (quelle, nachricht, von, text_vorher, geaendert_am) values (q, mid, ich, vorher, jetzt);

  if q = 'dispo_gruppe' then
    update public.dispo_gruppe_nachrichten n set inhalt = jsonb_set(n.inhalt, '{text}', to_jsonb(t)), bearbeitet_am = jetzt where n.id = mid;
  elsif q = 'alle' then
    update public.team_alle_nachrichten n set text = t, bearbeitet_am = jetzt where n.id = mid;
  elsif q = 'gruppe' then
    update public.team_gruppen_nachrichten n set text = t, bearbeitet_am = jetzt where n.id = mid;
  else
    for m in select x from jsonb_array_elements(v_l) x loop
      if not da and m ->> 'id' = mid then
        m := m || jsonb_build_object('text', t, 'bearbeitetAm', to_char(jetzt at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'));
        da := true;
      end if;
      v_neu := v_neu || jsonb_build_array(m);
    end loop;
    perform public._dispo_nachrichten_schreiben(v_neu);
  end if;
  return jsonb_build_object('quelle', q, 'id', mid, 'neu', true, 'bearbeitet_am', jetzt);
end $$;
revoke all on function public.team_nachricht_bearbeiten(text, text, text) from public, anon;
grant execute on function public.team_nachricht_bearbeiten(text, text, text) to authenticated, service_role;

-- ④ Les messages modifiés de MON fil : { id : bearbeitet_am }. Pas membre → 42501.
create or replace function public.team_bearbeitet_lesen(p_quelle text, p_gruppe uuid default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  q   text := btrim(coalesce(p_quelle, ''));
  ich uuid;
begin
  if q = 'dispo_gruppe' then
    ich := auth.uid();
    if ich is null or not public.dispo_gruppe_mitglied(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
    return coalesce((select jsonb_object_agg(n.id, n.bearbeitet_am) from public.dispo_gruppe_nachrichten n
                      where n.bearbeitet_am is not null and n.zurueckgezogen_am is null), '{}'::jsonb);
  elsif q = 'alle' then
    ich := auth.uid();
    if ich is null or not public.team_alle_mitglied(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
    return coalesce((select jsonb_object_agg(n.id, n.bearbeitet_am) from public.team_alle_nachrichten n
                      where n.bearbeitet_am is not null and n.zurueckgezogen_am is null), '{}'::jsonb);
  elsif q = 'gruppe' then
    ich := public.team_gruppe_ich();
    if not public.team_gruppe_mitglied(p_gruppe, ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
    return coalesce((select jsonb_object_agg(n.id, n.bearbeitet_am) from public.team_gruppen_nachrichten n
                      where n.gruppe = p_gruppe and n.bearbeitet_am is not null and n.zurueckgezogen is null), '{}'::jsonb);
  end if;
  raise exception 'Unbekannter Chat' using errcode = '22023';
end $$;
revoke all on function public.team_bearbeitet_lesen(text, uuid) from public, anon;
grant execute on function public.team_bearbeitet_lesen(text, uuid) to authenticated, service_role;
