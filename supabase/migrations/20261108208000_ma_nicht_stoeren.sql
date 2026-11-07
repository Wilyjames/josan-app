-- =============================================================================
-- LAUF 4 · Lot ma-checkin-ns (g) — « NICHT STÖREN AUSSERHALB MEINER SCHICHTEN »
-- (07.11.2026, voie hotfix, ordre direct de Wilfrid ; maquette MA-App v21,
-- feuille « Benachrichtigungen », données fictives).
-- =============================================================================
-- CE QUE LA MAQUETTE DIT : « 🌙 Nicht stören außerhalb meiner Schichten » —
--  « Kommt trotzdem sofort: Notfall, Änderungen an deiner Schicht von heute oder
--  morgen, als „Dringend“ markierte Nachrichten ».
--
-- QUOI :
--  ① public.ma_nicht_stoeren — une ligne par profil (le réglage). RLS : chacun
--    ne LIT que la sienne ; AUCUNE écriture directe (pas de policy d'écriture) :
--    on écrit par la porte nicht_stoeren_setzen, qui n'écrit QUE la ligne de
--    auth.uid() — le Mitarbeiter écrit pour lui-même, jamais pour un autre.
--  ② nicht_stoeren_lesen() → { an, moeglich } ; moeglich = le compte est
--    rattaché à une fiche Mitarbeiter (le réglage ne veut rien dire sans plan).
--  ③ push_nicht_stoeren_lage(uuid[]) — service_role SEUL (push-dispatch) : pour
--    chaque avis pris, le réglage du destinataire, « est-il en service
--    MAINTENANT » (une ligne du plan à son nom — schicht_zeilen, gemeldet
--    ou abgerechnet, la vérité du plan ; zuweisungen non refusée en plus,
--    elle est vide en prod (AUD-BACK-G6-006) — sur une Schicht ni stornée ni
--    Ausfall, de von − 60 min à bis + 60 min, heure de Berlin, bis ≤ von =
--    passage minuit), et le jour de la Schicht que l'avis vise (ziel.weekTag +
--    ziel.tag → plan_wochen.monday + tag). La décision est dans push-dispatch
--    (bloc <nichtstoeren>, banc ma-nicht-stoeren).
--
--  ④ GARDE-FOU (A rxdk, 07.11) : la fonction Edge push-dispatch se déploie À
--    PART de l'app et de la base. Sans elle, le réglage s'écrirait et ne
--    filtrerait rien : une promesse fausse. La version qui filtre signe donc
--    chaque tour (sonde comprise, au moins tous les quarts d'heure quand
--    l'horloge tourne) par push_nicht_stoeren_bereit() → ma_nicht_stoeren_filter.
--    nicht_stoeren_lesen rend `filter_aktiv` (signe de moins d'1 h) ; le client
--    ne montre le réglage que si le filtre est actif, et nicht_stoeren_setzen
--    refuse d'ALLUMER tant qu'il ne l'est pas (éteindre reste toujours permis).
--
-- NON TOUCHÉ : push_faellige_beanspruchen, push_ergebnis_melden (il accepte
--  déjà un `p_ergebnis` libre de 40 signes : « nicht_stoeren »), notifications,
--  aucune policy existante, aucun droit existant. Rien n'est effacé : un avis
--  retenu reste à la cloche.
--
-- ROLLBACK :
--   drop function if exists public.push_nicht_stoeren_bereit();
--   delete from public.tabellen_klassen where tabelle = 'ma_nicht_stoeren_filter';
--   drop table if exists public.ma_nicht_stoeren_filter;
--   drop function if exists public.push_nicht_stoeren_lage(uuid[]);
--   drop function if exists public.nicht_stoeren_lesen();
--   drop function if exists public.nicht_stoeren_setzen(boolean);
--   delete from public.tabellen_klassen where tabelle = 'ma_nicht_stoeren';
--   drop table if exists public.ma_nicht_stoeren;
-- Rejouable : if not exists / create or replace / on conflict.
-- Banc : src/modules/notifications/__tests__/ma-nicht-stoeren-pglite.test.js
-- =============================================================================

create table if not exists public.ma_nicht_stoeren (
  profile_id  uuid primary key references public.profiles (id) on delete cascade,
  an          boolean not null default false,
  updated_at  timestamptz not null default now()
);
alter table public.ma_nicht_stoeren enable row level security;
revoke all on public.ma_nicht_stoeren from public, anon, authenticated;
grant select on public.ma_nicht_stoeren to authenticated;
drop policy if exists ma_nicht_stoeren_eigene_lesen on public.ma_nicht_stoeren;
create policy ma_nicht_stoeren_eigene_lesen on public.ma_nicht_stoeren for select to authenticated
  using (profile_id = (select auth.uid()));
comment on table public.ma_nicht_stoeren is
  'Lot ma-checkin-ns (g), 07.11.2026 : « Nicht stören außerhalb meiner Schichten », une ligne par profil. '
  'Écrite par nicht_stoeren_setzen (auth.uid() seul), lue par son titulaire et par push_nicht_stoeren_lage (service_role).';

insert into public.tabellen_klassen (tabelle, klasse, begruendung)
values ('ma_nicht_stoeren', 'betrieb',
  'Lot ma-checkin-ns (g), 07.11.2026 : le réglage « Nicht stören » d''un compte (un booléen par profil). '
  'Une préférence de la personne : elle se garde et se sauvegarde avec les comptes.')
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung, geaendert_am = now();

-- ④ le signe de vie du filtre (une ligne)
create table if not exists public.ma_nicht_stoeren_filter (
  id          int primary key default 1 check (id = 1),
  gesehen_am  timestamptz
);
alter table public.ma_nicht_stoeren_filter enable row level security;
revoke all on public.ma_nicht_stoeren_filter from public, anon, authenticated;
comment on table public.ma_nicht_stoeren_filter is
  'Lot ma-checkin-ns (g), garde-fou A rxdk : dernier tour de la version de push-dispatch qui FILTRE « Nicht stören ». '
  'Écrit par push_nicht_stoeren_bereit (service_role), lu par nicht_stoeren_lesen/setzen (definer). Aucun accès client.';
insert into public.ma_nicht_stoeren_filter (id, gesehen_am) values (1, null) on conflict (id) do nothing;
insert into public.tabellen_klassen (tabelle, klasse, begruendung)
values ('ma_nicht_stoeren_filter', 'system',
  'Lot ma-checkin-ns (g), 07.11.2026 : l''heure du dernier tour de push-dispatch qui filtre « Nicht stören » (une ligne). '
  'Un pouls technique : il ne se sauvegarde pas, le premier tour suivant le réécrit.')
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung, geaendert_am = now();

create or replace function public.push_nicht_stoeren_bereit()
returns void
language sql
volatile
security definer
set search_path = ''
as $$
  update public.ma_nicht_stoeren_filter set gesehen_am = now() where id = 1
$$;
revoke execute on function public.push_nicht_stoeren_bereit() from public, anon, authenticated;
grant execute on function public.push_nicht_stoeren_bereit() to service_role;

create or replace function public.nicht_stoeren_filter_aktiv()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select f.gesehen_am > now() - interval '1 hour' from public.ma_nicht_stoeren_filter f where f.id = 1), false)
$$;
revoke execute on function public.nicht_stoeren_filter_aktiv() from public, anon, authenticated;

-- ② écrire pour soi seul
create or replace function public.nicht_stoeren_setzen(p_an boolean)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'nicht angemeldet' using errcode = '42501';
  end if;
  if not exists (select 1 from public.profiles p where p.id = v_uid and p.mitarbeiter_uuid is not null) then
    raise exception 'nur für Mitarbeiter' using errcode = '42501';
  end if;
  -- garde-fou : ALLUMER exige que le filtre tourne (éteindre, toujours)
  if coalesce(p_an, false) and not public.nicht_stoeren_filter_aktiv() then
    raise exception 'Filter nicht aktiv' using errcode = '55000';
  end if;
  insert into public.ma_nicht_stoeren as t (profile_id, an, updated_at)
  values (v_uid, coalesce(p_an, false), now())
  on conflict (profile_id) do update set an = excluded.an, updated_at = now();
  return jsonb_build_object('an', coalesce(p_an, false), 'moeglich', true, 'filter_aktiv', public.nicht_stoeren_filter_aktiv());
end $$;
revoke execute on function public.nicht_stoeren_setzen(boolean) from public, anon, authenticated;
grant execute on function public.nicht_stoeren_setzen(boolean) to authenticated;

create or replace function public.nicht_stoeren_lesen()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'an', coalesce((select t.an from public.ma_nicht_stoeren t where t.profile_id = auth.uid()), false),
    'moeglich', exists (select 1 from public.profiles p where p.id = auth.uid() and p.mitarbeiter_uuid is not null),
    'filter_aktiv', public.nicht_stoeren_filter_aktiv())
$$;
revoke execute on function public.nicht_stoeren_lesen() from public, anon, authenticated;
grant execute on function public.nicht_stoeren_lesen() to authenticated;

-- ③ la lage, pour push-dispatch seul
create or replace function public.push_nicht_stoeren_lage(p_ids uuid[])
returns table (id uuid, nicht_stoeren boolean, im_dienst boolean, schicht_datum date)
language sql
stable
security definer
set search_path = ''
as $$
  with n as (
    select n.id, n.empfaenger_id, n.ziel
      from public.notifications n
     where n.id = any (coalesce(p_ids, '{}'::uuid[]))
  ), r as (
    select n.id, n.empfaenger_id, n.ziel, coalesce(t.an, false) as an, p.mitarbeiter_uuid as ma
      from n
      left join public.ma_nicht_stoeren t on t.profile_id = n.empfaenger_id
      left join public.profiles p on p.id = n.empfaenger_id
  )
  select r.id,
         r.an,
         case when not r.an or r.ma is null then null else exists (
           select 1
             from public.schichten s
            where (exists (select 1 from public.schicht_zeilen sz
                            where sz.schicht_id = s.id
                              and r.ma in (sz.gemeldet_mitarbeiter_id, sz.abgerechnet_mitarbeiter_id))
                   or exists (select 1 from public.zuweisungen z
                               where z.schicht_id = s.id and z.mitarbeiter_id = r.ma and z.status <> 'abgelehnt'))
              and s.status not in ('storniert', 'ausfall_bezahlt', 'ausfall_unbezahlt')
              and s.datum between (now() at time zone 'Europe/Berlin')::date - 1
                              and (now() at time zone 'Europe/Berlin')::date + 1
              and now() >= ((s.datum + coalesce(s.von, time '00:00')) at time zone 'Europe/Berlin') - interval '60 minutes'
              and now() <= ((s.datum + coalesce(s.bis, time '23:59')
                             + case when s.von is not null and s.bis is not null and s.bis <= s.von
                                    then interval '1 day' else interval '0' end)
                            at time zone 'Europe/Berlin') + interval '60 minutes')
         end,
         case when not r.an then null else (
           select w.monday + (r.ziel ->> 'tag')::int
             from public.plan_wochen w
            where w.tag = r.ziel ->> 'weekTag'
              and w.monday is not null
              and coalesce(r.ziel ->> 'tag', '') ~ '^[0-6]$'
            limit 1)
         end
    from r
$$;
revoke execute on function public.push_nicht_stoeren_lage(uuid[]) from public, anon, authenticated;
grant execute on function public.push_nicht_stoeren_lage(uuid[]) to service_role;
