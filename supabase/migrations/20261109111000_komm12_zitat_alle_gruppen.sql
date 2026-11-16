-- ============================================================
--  09.11.2026 · KOMM-12 · lot ② — RÉPONDRE À UN MESSAGE PRÉCIS dans « Alle Mitarbeiter » et dans les groupes Team
--  (Wilfrid : « dans Team, pour les Mitarbeiter et pour la Dispo, on doit pouvoir répondre à un message en particulier »).
--  Numéro réservé par A (20261109111000). ADDITIF SEULEMENT :
--   ① add column if not exists zitat jsonb (nullable) sur team_alle_nachrichten et team_gruppen_nachrichten — aucune ligne touchée ;
--   ② DEUX NOUVELLES fonctions d'envoi, qui passent par les fonctions d'avant (inchangées, jamais réécrites) puis posent la citation :
--      team_alle_zitat_senden(p_id, p_inhalt, p_zitat) → team_alle_senden(p_id, p_inhalt)
--      team_gruppe_zitat_senden(p_gruppe, p_id, p_text, p_zitat, p_bestaetigung) → team_gruppe_senden(…)
--      Le client ne donne QUE l'id du message cité : la citation { id, name, text ≤ 140 } est bâtie ICI, depuis le message cité
--      du MÊME fil (vivant), avec le nom affiché de la maison — jamais un texte ou un nom fourni par le client.
--   ③ DEUX NOUVELLES lectures, à côté des lectures d'avant (inchangées) : { <id du message> : citation } pour mes fils ;
--      une citation dont le message cité a été retiré perd son texte (zurueckgezogen: true).
--  Aucun droit neuf sur une table, aucune table neuve, aucune donnée effacée. Les fonctions vont à authenticated (et service_role),
--  jamais à anon, comme leurs voisines.
-- ============================================================

alter table public.team_alle_nachrichten   add column if not exists zitat jsonb;
alter table public.team_gruppen_nachrichten add column if not exists zitat jsonb;

comment on column public.team_alle_nachrichten.zitat is
  'KOMM-12 (09.11.2026) : la réponse à un message précis du fil Alle — { id, name, text ≤ 140 }, bâtie par team_alle_zitat_senden.';
comment on column public.team_gruppen_nachrichten.zitat is
  'KOMM-12 (09.11.2026) : la réponse à un message précis du groupe — { id, name, text ≤ 140 }, bâtie par team_gruppe_zitat_senden.';

-- Le texte d'une citation : espaces resserrés, 140 signes au plus (139 + « … »), comme src/modules/chat/msgZitat.js.
create or replace function public.team_zitat_text(p_text text)
returns text
language sql
immutable
set search_path = ''
as $$
  select case when char_length(t) > 140 then left(t, 139) || '…' else t end
    from (select btrim(regexp_replace(coalesce(p_text, ''), '\s+', ' ', 'g')) as t) x;
$$;
revoke all on function public.team_zitat_text(text) from public, anon;
grant execute on function public.team_zitat_text(text) to authenticated, service_role;

-- ② Alle : envoyer en citant. p_zitat null = exactement team_alle_senden.
create or replace function public.team_alle_zitat_senden(p_id text, p_inhalt jsonb, p_zitat text default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  z   jsonb;
  r   jsonb;
begin
  if ich is null or not public.team_alle_mitglied(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if nullif(btrim(coalesce(p_zitat, '')), '') is not null then
    select jsonb_build_object('id', c.id, 'name', public.dispo_anzeige_vorname(p.name, p.email), 'text', public.team_zitat_text(c.text))
      into z
      from public.team_alle_nachrichten c join public.profiles p on p.id = c.von
     where c.id = btrim(p_zitat) and c.zurueckgezogen_am is null and c.id <> p_id;
    if z is null or coalesce(z ->> 'text', '') = '' then raise exception 'Zitierte Nachricht unbekannt' using errcode = '22023'; end if;
  end if;
  r := public.team_alle_senden(p_id, p_inhalt);
  if z is not null and coalesce((r ->> 'neu')::boolean, false) then
    update public.team_alle_nachrichten n set zitat = z where n.id = p_id and n.von = ich and n.zitat is null;
  end if;
  return r;
end $$;
revoke all on function public.team_alle_zitat_senden(text, jsonb, text) from public, anon;
grant execute on function public.team_alle_zitat_senden(text, jsonb, text) to authenticated, service_role;

-- ③ Alle : les citations de mon fil { id : citation }. Pas membre → null (comme team_alle_lesen).
create or replace function public.team_alle_zitate(p_seit timestamptz default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
begin
  if ich is null or not public.team_alle_mitglied(ich) then return null; end if;
  return coalesce((
    select jsonb_object_agg(n.id, case when c.id is null or c.zurueckgezogen_am is not null
                                       then (n.zitat - 'text') || jsonb_build_object('zurueckgezogen', true)
                                       else n.zitat end)
      from public.team_alle_nachrichten n
      left join public.team_alle_nachrichten c on c.id = n.zitat ->> 'id'
     where n.zitat is not null and n.zurueckgezogen_am is null and (p_seit is null or n.ts > p_seit)), '{}'::jsonb);
end $$;
revoke all on function public.team_alle_zitate(timestamptz) from public, anon;
grant execute on function public.team_alle_zitate(timestamptz) to authenticated, service_role;

-- ② Groupes : envoyer en citant. p_zitat null = exactement team_gruppe_senden.
create or replace function public.team_gruppe_zitat_senden(p_gruppe uuid, p_id text, p_text text, p_zitat text default null, p_bestaetigung boolean default false)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.team_gruppe_ich();
  z   jsonb;
  vor boolean;
begin
  if not public.team_gruppe_mitglied(p_gruppe, ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if nullif(btrim(coalesce(p_zitat, '')), '') is not null then
    select jsonb_build_object('id', c.id, 'name', coalesce((select public.team_anzeige_name(p.name, p.email) from public.profiles p where p.id = c.von), 'Kollege'),
                              'text', public.team_zitat_text(c.text))
      into z
      from public.team_gruppen_nachrichten c
     where c.id = btrim(p_zitat) and c.gruppe = p_gruppe and c.zurueckgezogen is null and c.id <> p_id;
    if z is null or coalesce(z ->> 'text', '') = '' then raise exception 'Zitierte Nachricht unbekannt' using errcode = '22023'; end if;
  end if;
  vor := exists (select 1 from public.team_gruppen_nachrichten n where n.id = p_id);
  perform public.team_gruppe_senden(p_gruppe, p_id, p_text, coalesce(p_bestaetigung, false));
  if z is not null and not vor then
    update public.team_gruppen_nachrichten n set zitat = z where n.id = p_id and n.von = ich and n.gruppe = p_gruppe and n.zitat is null;
  end if;
end $$;
revoke all on function public.team_gruppe_zitat_senden(uuid, text, text, text, boolean) from public, anon;
grant execute on function public.team_gruppe_zitat_senden(uuid, text, text, text, boolean) to authenticated, service_role;

-- ③ Groupes : les citations du groupe { id : citation }. Pas membre → refus (comme team_gruppe_lesen).
create or replace function public.team_gruppe_zitate(p_gruppe uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := public.team_gruppe_ich();
begin
  if not public.team_gruppe_mitglied(p_gruppe, ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  return coalesce((
    select jsonb_object_agg(n.id, case when c.id is null or c.zurueckgezogen is not null
                                       then (n.zitat - 'text') || jsonb_build_object('zurueckgezogen', true)
                                       else n.zitat end)
      from public.team_gruppen_nachrichten n
      left join public.team_gruppen_nachrichten c on c.id = n.zitat ->> 'id' and c.gruppe = n.gruppe
     where n.gruppe = p_gruppe and n.zitat is not null and n.zurueckgezogen is null), '{}'::jsonb);
end $$;
revoke all on function public.team_gruppe_zitate(uuid) from public, anon;
grant execute on function public.team_gruppe_zitate(uuid) to authenticated, service_role;
