-- =============================================================================
-- LAUF 4 · B.k5 · lot ma-heute-srv — LA RÉPONSE « ICH KOMME? » DE LA FAHRGEMEINSCHAFT
-- (08.11.2026 ; ordre de Wilfrid via B, wgw8/zpp2, puis m0yh : plage de B
-- 20261108250000-250999, renumérotable si A le demande ; maquette
-- ma-mitarbeiter-app.html v22, Heute, héros « Fahrgemeinschaft · Ich komme? »).
-- =============================================================================
-- QUOI : le Mitarbeiter répond, pour SA prochaine Schicht, s'il vient par la
--  Fahrgemeinschaft : « ja » ou « nein » (un « nein » exige un grund). La
--  Disposition (schreiben.plan, comme ma_status_lesen) lit les réponses.
--  Seul point « manque serveur » de Heute : la PSA (state:psaq, E7), le
--  « vor Ort seit » (ma_checkin_status, 208100) et l'anneau erledigt (composé à
--  l'écran) sont déjà couverts (vérifié, message à B 08.11).
--
-- OÙ : une table neuve, public.ma_fg_antwort. PAS les clefs KV de la
--  Fahrgemeinschaft (state:fahrgemeinschaften : empfangen/absagen, projetées
--  pour le MA en r35 180600/180700) : aucune n'est réécrite ni lue ici.
--
-- GARDE (calquée sur ma_status_melden, 208100, relecture km7h) :
--  · le profil est auth.uid() ; un compte sans mitarbeiter_uuid → 42501 ;
--  · la référence « <semaine>:<bloc>:<jour>:<maId> » se termine par SON maId
--    (sinon 42501) et désigne une Schicht du PLAN à son nom (schicht_zeilen),
--    ni stornée ni Ausfall (sinon 22023) ;
--  · CHOIX PRUDENT (noté au RENDU) : on ne répond qu'AVANT le début planifié de
--    la Schicht (« Ich komme? » regarde la prochaine) ; après → 22023 ;
--  · kommt = false exige un grund : 3 à 300 signes, sans caractère de
--    contrôle, sans emoji de maladie ou de soin (même garde que le Status 24 h,
--    240200 / 220150, Art. 9 DSGVO) ; kommt = true efface le grund ;
--  · répondre de nouveau remplace la réponse (geaendert_am, anzahl) : aucune
--    ligne n'est jamais supprimée (pas de DELETE).
-- LECTURE :
--  · ma_fg_antwort_meine(p_seit) : le Mitarbeiter, ses réponses seulement ;
--  · fg_antworten_lesen(p_seit) : schreiben.plan seulement (master, chefin,
--    einsatzleiter) ; ni e-mail ni nom de profil, le maId et la Baustelle du plan.
-- DROITS : table RLS SANS policy, tout révoqué (public, anon, authenticated) ;
--  RPC SECURITY DEFINER, search_path '', authenticated seulement (jamais anon).
--  Aucun droit neuf ; aucune cloche, aucun rappel.
-- Rejouable : if not exists / create or replace / on conflict.
-- ROLLBACK :
--   drop function if exists public.fg_antworten_lesen(date);
--   drop function if exists public.ma_fg_antwort_meine(date);
--   drop function if exists public.ma_fg_antworten(text, boolean, text);
--   delete from public.tabellen_klassen where tabelle = 'ma_fg_antwort';
--   drop table if exists public.ma_fg_antwort;
-- Banc : src/__tests__/ma-heute-srv/fg-antwort-pglite.test.js
-- =============================================================================

create table if not exists public.ma_fg_antwort (
  profile_id     uuid not null references public.profiles (id) on delete cascade,
  zuweisung_ref  text not null check (length(zuweisung_ref) between 5 and 200),
  mitarbeiter_id text not null,
  baustelle      text check (baustelle is null or length(baustelle) <= 200),
  start_am       timestamptz,
  kommt          boolean not null,
  grund          text check (grund is null or char_length(grund) between 3 and 300),
  anzahl         int not null default 1 check (anzahl >= 1),
  erstmals_am    timestamptz not null default now(),
  geaendert_am   timestamptz not null default now(),
  primary key (profile_id, zuweisung_ref),
  check (kommt or grund is not null),
  check (not kommt or grund is null)
);
create index if not exists ma_fg_antwort_geaendert on public.ma_fg_antwort (geaendert_am);
alter table public.ma_fg_antwort enable row level security;
revoke all on public.ma_fg_antwort from public, anon, authenticated;
comment on table public.ma_fg_antwort is
  'B.k5 (08.11.2026, ma-heute-srv) : la réponse « Ich komme? » d''un Mitarbeiter à la Fahrgemeinschaft de sa prochaine Schicht. '
  'RLS sans policy : seules ma_fg_antworten / ma_fg_antwort_meine / fg_antworten_lesen (security definer) y touchent.';

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('ma_fg_antwort', 'betrieb',
   'B.k5 (08.11.2026, ma-heute-srv) : la réponse du Mitarbeiter à la Fahrgemeinschaft de sa prochaine Schicht (vient / ne vient pas, et pourquoi). '
   'Donnée du Betrieb, lue par la Disposition ; elle ne nourrit ni la paie ni le plan.',
   null, 1)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

-- ------------------------------------------------------------
-- RÉPONDRE (le Mitarbeiter, pour sa Schicht seule).
-- ------------------------------------------------------------
create or replace function public.ma_fg_antworten(p_ref text, p_kommt boolean, p_grund text default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid   uuid := auth.uid();
  v_ma    text;
  v_maid  uuid;
  v_ref   text := btrim(coalesce(p_ref, ''));
  v_grund text := nullif(btrim(regexp_replace(coalesce(p_grund, ''), '[[:space:]]+', ' ', 'g')), '');
  v_start timestamptz;
  v_bs    text;
  v_st    text;
  v_row   public.ma_fg_antwort;
begin
  if v_uid is null then
    raise exception 'nicht angemeldet' using errcode = '42501';
  end if;
  select p.mitarbeiter_id, p.mitarbeiter_uuid into v_ma, v_maid
    from public.profiles p where p.id = v_uid and coalesce(p.aktiv, false);
  if v_maid is null then
    raise exception 'nur für Mitarbeiter' using errcode = '42501';
  end if;
  if p_kommt is null then
    raise exception 'Antwort fehlt' using errcode = '22023';
  end if;
  if v_ref !~ '^[^:]+:[0-9]{1,4}:[0-6]:[^:]+$' or length(v_ref) > 200 then
    raise exception 'Schicht unbekannt' using errcode = '22023';
  end if;
  -- la Schicht est la SIENNE : la référence porte son maId
  if v_ma is null or split_part(v_ref, ':', 4) <> v_ma then
    raise exception 'nur für die eigene Schicht' using errcode = '42501';
  end if;
  -- … et elle EXISTE au plan, à son nom (même jointure que ma_status_melden)
  select case when s.von is null then null
              else (s.datum + s.von) at time zone 'Europe/Berlin' end,
         b.name, s.status::text
    into v_start, v_bs, v_st
    from public.plan_wochen w
    join public.schichten s on s.woche_id = w.id
                           and s.block_index = split_part(v_ref, ':', 2)::int
                           and s.wochentag = split_part(v_ref, ':', 3)::int
    left join public.baustellen b on b.id = s.baustelle_id
   where w.tag = split_part(v_ref, ':', 1)
     and exists (select 1 from public.schicht_zeilen sz
                  where sz.schicht_id = s.id
                    and (v_maid in (sz.gemeldet_mitarbeiter_id, sz.abgerechnet_mitarbeiter_id)
                         or v_ma in (sz.gemeldet_kv_id, sz.abgerechnet_kv_id)))
   limit 1;
  if not found then
    raise exception 'Schicht nicht im Plan' using errcode = '22023';
  end if;
  if v_st in ('storniert', 'ausfall_bezahlt', 'ausfall_unbezahlt') then
    raise exception 'Schicht findet nicht statt' using errcode = '22023';
  end if;
  -- choix prudent : « Ich komme? » regarde la prochaine Schicht ; après son début, plus de réponse
  if v_start is not null and v_start <= now() then
    raise exception 'Schicht hat schon begonnen' using errcode = '22023';
  end if;
  if p_kommt then
    v_grund := null;
  else
    if v_grund is null or char_length(v_grund) < 3 or char_length(v_grund) > 300 or v_grund ~ '[[:cntrl:]]' then
      raise exception 'Grund fehlt oder ungültig (3 bis 300 Zeichen)' using errcode = '22023';
    end if;
    -- Donnée de santé (Art. 9 DSGVO ; même garde que 240200 / 220150)
    if v_grund ~ '(🤒|🤕|😷|🤧|🤮|🤢|🏥|💊|🩺|🩹|🩼|🦠|💉)' then
      raise exception 'Grund: keine Gesundheitsangaben' using errcode = '22023';
    end if;
  end if;
  insert into public.ma_fg_antwort as a (
    profile_id, zuweisung_ref, mitarbeiter_id, baustelle, start_am, kommt, grund, anzahl, erstmals_am, geaendert_am)
  values (v_uid, v_ref, v_ma, left(v_bs, 200), v_start, p_kommt, v_grund, 1, now(), now())
  on conflict (profile_id, zuweisung_ref) do update set
    kommt        = excluded.kommt,
    grund        = excluded.grund,
    baustelle    = excluded.baustelle,
    start_am     = excluded.start_am,
    anzahl       = a.anzahl + case when (a.kommt, a.grund) is distinct from (excluded.kommt, excluded.grund) then 1 else 0 end,
    geaendert_am = case when (a.kommt, a.grund) is distinct from (excluded.kommt, excluded.grund) then now() else a.geaendert_am end
  returning * into v_row;
  return jsonb_build_object('ref', v_row.zuweisung_ref, 'kommt', v_row.kommt, 'grund', v_row.grund,
    'baustelle', v_row.baustelle, 'startAm', v_row.start_am, 'am', v_row.geaendert_am);
end $$;
revoke execute on function public.ma_fg_antworten(text, boolean, text) from public, anon, authenticated;
grant execute on function public.ma_fg_antworten(text, boolean, text) to authenticated;

-- ------------------------------------------------------------
-- LIRE ses réponses (le Mitarbeiter).
-- ------------------------------------------------------------
create or replace function public.ma_fg_antwort_meine(p_seit date default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null or not exists (select 1 from public.profiles p
                                    where p.id = v_uid and p.mitarbeiter_uuid is not null and coalesce(p.aktiv, false)) then
    raise exception 'nur für Mitarbeiter' using errcode = '42501';
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object('ref', a.zuweisung_ref, 'kommt', a.kommt, 'grund', a.grund,
                                        'baustelle', a.baustelle, 'startAm', a.start_am, 'am', a.geaendert_am)
                     order by a.geaendert_am desc)
      from public.ma_fg_antwort a
     where a.profile_id = v_uid
       and a.geaendert_am >= coalesce(p_seit, (now() at time zone 'Europe/Berlin')::date - 7)::timestamp at time zone 'Europe/Berlin'
  ), '[]'::jsonb);
end $$;
revoke execute on function public.ma_fg_antwort_meine(date) from public, anon, authenticated;
grant execute on function public.ma_fg_antwort_meine(date) to authenticated;

-- ------------------------------------------------------------
-- LIRE les réponses (la Disposition : schreiben.plan, comme ma_status_lesen).
-- ------------------------------------------------------------
create or replace function public.fg_antworten_lesen(p_seit date default null)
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
    select jsonb_agg(jsonb_build_object('ref', a.zuweisung_ref, 'mitarbeiterId', a.mitarbeiter_id,
                                        'baustelle', a.baustelle, 'startAm', a.start_am,
                                        'kommt', a.kommt, 'grund', a.grund, 'am', a.geaendert_am)
                     order by a.start_am nulls last, a.geaendert_am desc)
      from public.ma_fg_antwort a
     where a.geaendert_am >= coalesce(p_seit, (now() at time zone 'Europe/Berlin')::date - 1)::timestamp at time zone 'Europe/Berlin'
  ), '[]'::jsonb);
end $$;
revoke execute on function public.fg_antworten_lesen(date) from public, anon, authenticated;
grant execute on function public.fg_antworten_lesen(date) to authenticated;
