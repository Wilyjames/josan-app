-- =============================================================================
-- LAUF 4 · Lot ma-checkin-ns (c) — LE CHECK-IN À STATUT DU MITARBEITER
-- (07.11.2026, voie hotfix, ordre direct de Wilfrid ; maquette MA-App v21,
-- carte du jour, groupe « Dein Status » : 🚗 unterwegs · 🟢 vor Ort · 🏁 feierabend).
-- =============================================================================
-- UNE CLEF NEUVE : public.ma_checkin_status. PAS state:anwesen (la
--  Präsenz-Kontrolle de l'Einsatzleitung, qui alimente zeitbefund, donc la
--  paie) et PAS les check-ins existants réécrits (SONSTIGE_KEY : le « vor
--  Ort » du client continue d'y passer par checkinBuchen et ses gardes —
--  n°245, AUD-D07-G2-009, trace checkin_gebucht, proposition de note). Ce
--  statut INFORME ; il ne compte aucune heure.
--
-- QUOI :
--  ① une ligne par (profil, Schicht) : unterwegs_am, vor_ort_am,
--    feierabend_am (horodatés par le SERVEUR, jamais antidatés ; le premier
--    geste de chaque statut est gardé : rejouer ne déplace rien), minuten =
--    écart du « vor Ort » au début planifié (la classe pünktlich / knapp /
--    verspätet se lit au client, avec puenktlichkeit.toleranzMinuten de la
--    notation : un seul chiffre, une seule source).
--  ② ma_status_melden(ref, status, start, baustelle) : le Mitarbeiter écrit
--    POUR LUI SEUL — le profil est auth.uid(), et la référence de Schicht
--    (« <semaine>:<bloc>:<jour>:<maId> ») doit se terminer par SON maId.
--    « feierabend » exige un « vor Ort » de la même Schicht.
--  ③ ma_status_lesen(p_seit) : l'Einsatzleitung (schreiben.plan : master,
--    chefin, einsatzleiter) lit les statuts depuis une date ; le Mitarbeiter
--    lit les siens (RLS, select seul).
--
-- NON TOUCHÉ : app_state (aucune clef KV), zeitbefund, state:anwesen,
--  checkinBuchen, aucune policy ni aucun droit existant.
--
-- ROLLBACK :
--   drop function if exists public.ma_status_lesen(date);
--   drop function if exists public.ma_status_melden(text, text, timestamptz, text);
--   delete from public.tabellen_klassen where tabelle = 'ma_checkin_status';
--   drop table if exists public.ma_checkin_status;
-- Rejouable : if not exists / create or replace / on conflict.
-- Banc : src/modules/antraege/__tests__/ma-checkin-status-pglite.test.js
-- =============================================================================

create table if not exists public.ma_checkin_status (
  profile_id     uuid not null references public.profiles (id) on delete cascade,
  zuweisung_ref  text not null check (length(zuweisung_ref) between 5 and 200),
  mitarbeiter_id text,
  baustelle      text check (baustelle is null or length(baustelle) <= 200),
  start_am       timestamptz,
  unterwegs_am   timestamptz,
  vor_ort_am     timestamptz,
  feierabend_am  timestamptz,
  minuten        int,
  updated_at     timestamptz not null default now(),
  primary key (profile_id, zuweisung_ref)
);
create index if not exists ma_checkin_status_zeit_idx on public.ma_checkin_status (updated_at);
alter table public.ma_checkin_status enable row level security;
revoke all on public.ma_checkin_status from public, anon, authenticated;
grant select on public.ma_checkin_status to authenticated;
drop policy if exists ma_checkin_status_eigene_lesen on public.ma_checkin_status;
create policy ma_checkin_status_eigene_lesen on public.ma_checkin_status for select to authenticated
  using (profile_id = (select auth.uid()));
comment on table public.ma_checkin_status is
  'Lot ma-checkin-ns (c), 07.11.2026 : statut du Mitarbeiter pour une Schicht (unterwegs / vor Ort / feierabend). '
  'INFORME l''Einsatzleitung, ne compte aucune heure (pas state:anwesen, pas zeitbefund). Écrit par ma_status_melden (auth.uid() seul).';

insert into public.tabellen_klassen (tabelle, klasse, begruendung)
values ('ma_checkin_status', 'betrieb',
  'Lot ma-checkin-ns (c), 07.11.2026 : le statut annoncé par le Mitarbeiter sur sa Schicht (unterwegs, vor Ort, feierabend), '
  'horodaté par le serveur. Une donnée du Betrieb, lue par l''Einsatzleitung ; elle ne nourrit pas la paie.')
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung, geaendert_am = now();

create or replace function public.ma_status_melden(
  p_ref       text,
  p_status    text,
  p_start     timestamptz default null,
  p_baustelle text default null
) returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid  uuid := auth.uid();
  v_ma   text;
  v_maid uuid;
  v_ref  text := btrim(coalesce(p_ref, ''));
  v_row  public.ma_checkin_status;
begin
  if v_uid is null then
    raise exception 'nicht angemeldet' using errcode = '42501';
  end if;
  select p.mitarbeiter_id, p.mitarbeiter_uuid into v_ma, v_maid from public.profiles p where p.id = v_uid;
  if v_maid is null then
    raise exception 'nur für Mitarbeiter' using errcode = '42501';
  end if;
  if p_status is null or p_status not in ('unterwegs', 'vor_ort', 'feierabend') then
    raise exception 'Status unbekannt' using errcode = '22023';
  end if;
  if v_ref !~ '^[^:]+:[0-9]+:[0-6]:[^:]+$' or length(v_ref) > 200 then
    raise exception 'Schicht unbekannt' using errcode = '22023';
  end if;
  -- la Schicht est la SIENNE : la référence porte son maId (le client la bâtit ainsi)
  if v_ma is null or split_part(v_ref, ':', 4) <> v_ma then
    raise exception 'nur für die eigene Schicht' using errcode = '42501';
  end if;
  if p_status = 'feierabend' and not exists (
       select 1 from public.ma_checkin_status t
        where t.profile_id = v_uid and t.zuweisung_ref = v_ref and t.vor_ort_am is not null) then
    raise exception 'erst vor Ort melden' using errcode = '22023';
  end if;
  insert into public.ma_checkin_status as t (
    profile_id, zuweisung_ref, mitarbeiter_id, baustelle, start_am,
    unterwegs_am, vor_ort_am, feierabend_am, minuten, updated_at)
  values (
    v_uid, v_ref, v_ma, nullif(left(btrim(coalesce(p_baustelle, '')), 200), ''), p_start,
    case when p_status = 'unterwegs' then now() end,
    case when p_status = 'vor_ort' then now() end,
    null,
    case when p_status = 'vor_ort' and p_start is not null
         then round(extract(epoch from (now() - p_start)) / 60)::int end,
    now())
  on conflict (profile_id, zuweisung_ref) do update set
    unterwegs_am  = coalesce(t.unterwegs_am, excluded.unterwegs_am),
    vor_ort_am    = coalesce(t.vor_ort_am, excluded.vor_ort_am),
    feierabend_am = coalesce(t.feierabend_am, case when p_status = 'feierabend' then now() end),
    minuten       = coalesce(t.minuten, excluded.minuten),
    start_am      = coalesce(t.start_am, excluded.start_am),
    baustelle     = coalesce(t.baustelle, excluded.baustelle),
    updated_at    = now()
  returning * into v_row;
  return jsonb_build_object(
    'ref', v_row.zuweisung_ref, 'status', p_status,
    'unterwegsAm', v_row.unterwegs_am, 'vorOrtAm', v_row.vor_ort_am, 'feierabendAm', v_row.feierabend_am,
    'minuten', v_row.minuten);
end $$;
revoke execute on function public.ma_status_melden(text, text, timestamptz, text) from public, anon, authenticated;
grant execute on function public.ma_status_melden(text, text, timestamptz, text) to authenticated;

create or replace function public.ma_status_lesen(p_seit date default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or not public.hat_recht('schreiben.plan') then
    raise exception 'keine Berechtigung' using errcode = '42501';
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
             'ref', t.zuweisung_ref, 'mitarbeiterId', t.mitarbeiter_id, 'baustelle', t.baustelle,
             'startAm', t.start_am, 'unterwegsAm', t.unterwegs_am, 'vorOrtAm', t.vor_ort_am,
             'feierabendAm', t.feierabend_am, 'minuten', t.minuten, 'am', t.updated_at)
           order by t.updated_at desc)
      from public.ma_checkin_status t
     where t.updated_at >= coalesce(p_seit, (now() at time zone 'Europe/Berlin')::date - 1)::timestamp at time zone 'Europe/Berlin'
  ), '[]'::jsonb);
end $$;
revoke execute on function public.ma_status_lesen(date) from public, anon, authenticated;
grant execute on function public.ma_status_lesen(date) to authenticated;
