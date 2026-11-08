-- =============================================================================
-- LAUF 4 · B.ks2 · lot komm-serveur-2 (commande A jin9, inventaire b8cddd0ba5
-- B4) — POSTFACH › AKTIONEN : ce que le BUREAU (Dispo) fait pour UNE personne
-- MA depuis son Postfach. 08.11.2026, plage PROVISOIRE 270000-270999 (A donne
-- le numéro définitif). Rien n'est appliqué.
-- =============================================================================
-- BRIQUES RÉUTILISÉES (inventaire envoyé à B avant écriture) :
--  · le check-in Team-App = public.ma_checkin_status (20261108208100). Il
--    INFORME ; il ne compte aucune heure (la paie lit state:anwesen / state:ist
--    → zeitbefund). Cette migration NE LE RÉÉCRIT JAMAIS : « un check-in
--    corrigé ne se réécrit pas, il se raconte » (R18/A6, 20260912210000).
--    public.checkin_korrekturen (même idée) est liée par FK à public.checkins
--    (legacy) et ne peut pas porter une ligne de ma_checkin_status : table
--    sœur ① ci-dessous, mêmes colonnes de sens (alt / neu / grund / akteur).
--  · l'absence = state:antraege (KV), que le planificateur lit
--    (einsatzsteuerung/planSenden.js#abwesenheitsLeser). Forme et statut de
--    abwesenheit/ausDurchfuehrung.js : « eingereicht », AUCUNE suite de paie
--    tant que la Verwaltung n'a pas tranché. Écriture serveur sur le modèle de
--    20261029110100 (r33) : version optimiste, sinon PT409.
--  · « Dokument anfordern » = un type de plus de team_anforderung
--    (20261108203000), sur le précédent du type « erinnerung » (260100). La
--    MA répond par la RPC EXISTANTE team_anforderung_antworten (beleg = la
--    référence de la pièce déposée).
--  · « Schulung » : la liste Verwaltung vit dans state:verwaltung.schulungen
--    (KV imbriqué, droits Verwaltung, avec Kosten) et public.schulungen est
--    morte (D5 : tabelle null). Rien n'y est écrit : une table Team neuve ③,
--    l'inscription du bureau, que la MA lit pour elle.
--
-- CE QUE CETTE MIGRATION POSE (rejouable) :
--  ① public.team_checkin_korrekturen : UNE ligne = UNE correction d'UN champ
--    (unterwegs | vor_ort | feierabend) d'UN check-in : alt, neu, grund, akteur
--    (qui), am (quand, serveur). Ajout seul : aucune policy, aucun droit de
--    table pour authenticated ; aucune RPC n'en efface ni n'en change une.
--    Une correction se corrige par une autre (la dernière fait foi).
--  ② RPC :
--    · team_checkin_protokoll(p_profil, p_seit) — Dispo : le Protokoll d'un
--      MA ; MA : le sien (p_profil null ou soi). Valeur effective = la
--      dernière correction, sinon l'original ; original et historique rendus ;
--      minuten recalculées depuis le début planifié quand vor_ort est corrigé.
--    · team_checkin_korrigieren(p_id, p_profil, p_ref, p_feld, p_neu, p_grund)
--      — Dispo seul. Idempotent par p_id. Refuse : pas de check-in, champ
--      inconnu, heure absente / future / hors fenêtre du plan, ordre cassé
--      (unterwegs ≤ vor_ort ≤ feierabend ; feierabend exige un vor_ort),
--      motif < 3 caractères, aucune différence.
--    · team_abwesenheit_erfassen(p_id, p_profil, p_typ, p_von, p_bis, p_notiz)
--      — Dispo AVEC le droit existant de poser une absence au bureau (r32 :
--      domaine abwesenheit ou zeitbefund ; la garde trg_17 juge de même).
--      krank | abwesend, « eingereicht », quelle buero (la seule source qu'une
--      entrée neuve du bureau peut porter), kanal team_postfach ;
--      refuse un chevauchement avec une absence non close du même MA (rendu
--      konflikt, rien n'est écrit) ; idempotent par p_id.
--    · team_anforderung_* : le type dokument_anfordern (details.dokument,
--      1-120 caractères, obligatoire) ; fluss NULL (aucun saut client, comme
--      erinnerung). Les trois fonctions sont recopiées À L'IDENTIQUE de
--      203000 / 260100 avec une ligne de plus ; droits reposés à l'identique.
--    · team_schulung_erfassen / team_schulung_archivieren / team_schulungen_lesen.
--  GARDE : public.team_dispo_konto(auth.uid()) (role disposition, actif, pas
--  de Testkonto). Côté Team il n'existe pas de helper GF : GF n'est pas ouvert
--  ici. L'absence ne crée AUCUN droit : elle demande celui de r32 (un drole
--  sans domaine abwesenheit / zeitbefund est refusé, 42501). DROIT NEUF pour
--  la Dispo : l'inscription de Schulung (4) — signalé à C.aud-droits.
--  Pas de DELETE (archivage pour ③), pas de trigger, aucune policy existante
--  changée, ma_checkin_status / state:anwesen / state:ist non touchés.
-- Banc : src/__tests__/komm-serveur-2/postfach-aktionen-pglite.test.js (KS2_ROT=1 : rouge).
-- ROLLBACK (seulement si aucune ligne n'a été posée) :
--   drop function if exists public.team_schulungen_lesen(uuid);
--   drop function if exists public.team_schulung_archivieren(text);
--   drop function if exists public.team_schulung_erfassen(text, uuid, text, date, text);
--   drop function if exists public.team_abwesenheit_erfassen(text, uuid, text, date, date, text);
--   drop function if exists public.team_checkin_korrigieren(text, uuid, text, text, timestamptz, text);
--   drop function if exists public.team_checkin_protokoll(uuid, date);
--   drop function if exists public.team_checkin_zeile(uuid, text);
--   drop function if exists public.team_postfach_ma(uuid);
--   rejouer team_anforderung_titel / _fluss / _details_rein et le CHECK de 260100 ;
--   delete from public.tabellen_klassen where tabelle in ('team_checkin_korrekturen', 'team_schulungen');
--   drop table if exists public.team_schulungen; drop table if exists public.team_checkin_korrekturen;
-- =============================================================================

-- ------------------------------------------------------------
--  ① LES CORRECTIONS DE CHECK-IN (ajout seul)
-- ------------------------------------------------------------
create table if not exists public.team_checkin_korrekturen (
  id            text primary key check (id ~ '^[A-Za-z0-9_.:-]{6,80}$'),
  profile_id    uuid not null references public.profiles (id) on delete cascade,
  zuweisung_ref text not null check (length(zuweisung_ref) between 5 and 200),
  feld          text not null check (feld in ('unterwegs', 'vor_ort', 'feierabend')),
  alt           timestamptz,
  neu           timestamptz not null,
  grund         text not null check (char_length(btrim(grund)) between 3 and 500),
  akteur        uuid references public.profiles (id) on delete set null,
  am            timestamptz not null default now()
);
create index if not exists team_checkin_korrekturen_zeile on public.team_checkin_korrekturen (profile_id, zuweisung_ref, am);
alter table public.team_checkin_korrekturen enable row level security;
revoke all on public.team_checkin_korrekturen from public, anon, authenticated;
comment on table public.team_checkin_korrekturen is
  'komm-serveur-2 (08.11.2026) : une correction du bureau sur un champ de ma_checkin_status (qui, quand, avant, après, motif). '
  'Ajout seul ; ma_checkin_status n''est jamais réécrit ; ne nourrit pas la paie (state:anwesen / state:ist non touchés).';
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('team_checkin_korrekturen', 'betrieb',
   'komm-serveur-2 (08.11.2026) : la trace des corrections de check-in posées par la Dispo depuis le Postfach. Suit son check-in.',
   null, 2)
on conflict (tabelle) do nothing;

-- ------------------------------------------------------------
--  ③ LES SCHULUNGEN INSCRITES PAR LE BUREAU (archivage, jamais d'effacement)
-- ------------------------------------------------------------
create table if not exists public.team_schulungen (
  id             text primary key check (id ~ '^[A-Za-z0-9_.:-]{6,80}$'),
  profil         uuid not null references public.profiles (id) on delete cascade,
  thema          text not null check (char_length(btrim(thema)) between 1 and 200),
  datum          date,
  notiz          text check (notiz is null or char_length(notiz) <= 1000),
  von            uuid references public.profiles (id) on delete set null,
  am             timestamptz not null default now(),
  archiviert_am  timestamptz,
  archiviert_von uuid references public.profiles (id) on delete set null
);
create index if not exists team_schulungen_profil on public.team_schulungen (profil, am);
alter table public.team_schulungen enable row level security;
revoke all on public.team_schulungen from public, anon, authenticated;
comment on table public.team_schulungen is
  'komm-serveur-2 (08.11.2026) : « ＋ Schulung » du Postfach — une formation inscrite par la Dispo pour un MA. '
  'Pas de Kosten (elles restent à la Verwaltung, state:verwaltung.schulungen) ; archivée, jamais effacée.';
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('team_schulungen', 'betrieb',
   'komm-serveur-2 (08.11.2026) : les Schulungen qu''un compte Dispo inscrit pour un Mitarbeiter depuis le Postfach. Suit son profil.',
   null, 2)
on conflict (tabelle) do nothing;

-- ------------------------------------------------------------
--  La cible : un profil Mitarbeiter qui n'est pas un Testkonto. aktiv n'est
--  PAS exigé : un départ récent garde ses heures à corriger.
-- ------------------------------------------------------------
create or replace function public.team_postfach_ma(p_profil uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select p_profil is not null and exists (select 1 from public.profiles p
    where p.id = p_profil and p.role = 'mitarbeiter' and not public.ist_testkonto(p.email));
$$;
revoke execute on function public.team_postfach_ma(uuid) from public, anon, authenticated;
grant execute on function public.team_postfach_ma(uuid) to service_role;

-- ------------------------------------------------------------
--  Une ligne de Protokoll : original + corrections, valeur effective.
-- ------------------------------------------------------------
create or replace function public.team_checkin_zeile(p_profil uuid, p_ref text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  t public.ma_checkin_status;
  u timestamptz; v timestamptz; f timestamptz;
  ku boolean; kv boolean; kf boolean;
begin
  select * into t from public.ma_checkin_status s where s.profile_id = p_profil and s.zuweisung_ref = p_ref;
  if not found then return null; end if;
  select k.neu, true into u, ku from public.team_checkin_korrekturen k
   where k.profile_id = p_profil and k.zuweisung_ref = p_ref and k.feld = 'unterwegs' order by k.am desc, k.id desc limit 1;
  select k.neu, true into v, kv from public.team_checkin_korrekturen k
   where k.profile_id = p_profil and k.zuweisung_ref = p_ref and k.feld = 'vor_ort' order by k.am desc, k.id desc limit 1;
  select k.neu, true into f, kf from public.team_checkin_korrekturen k
   where k.profile_id = p_profil and k.zuweisung_ref = p_ref and k.feld = 'feierabend' order by k.am desc, k.id desc limit 1;
  return jsonb_build_object(
    'ref', t.zuweisung_ref, 'baustelle', t.baustelle, 'startAm', t.start_am,
    'unterwegsAm', case when coalesce(ku, false) then u else t.unterwegs_am end,
    'vorOrtAm', case when coalesce(kv, false) then v else t.vor_ort_am end,
    'feierabendAm', case when coalesce(kf, false) then f else t.feierabend_am end,
    'minuten', case when coalesce(kv, false) and t.start_am is not null
                    then round(extract(epoch from (v - t.start_am)) / 60)::int else t.minuten end,
    'korrigiert', coalesce(ku, false) or coalesce(kv, false) or coalesce(kf, false),
    'original', jsonb_build_object('unterwegsAm', t.unterwegs_am, 'vorOrtAm', t.vor_ort_am,
                                   'feierabendAm', t.feierabend_am, 'minuten', t.minuten),
    'korrekturen', coalesce((
      select jsonb_agg(jsonb_build_object('id', k.id, 'feld', k.feld, 'alt', k.alt, 'neu', k.neu, 'grund', k.grund,
               'wer', (select public.dispo_anzeige_vorname(p.name, p.email) from public.profiles p where p.id = k.akteur),
               'am', k.am) order by k.am, k.id)
        from public.team_checkin_korrekturen k where k.profile_id = p_profil and k.zuweisung_ref = p_ref), '[]'::jsonb));
end $$;
revoke execute on function public.team_checkin_zeile(uuid, text) from public, anon, authenticated;
grant execute on function public.team_checkin_zeile(uuid, text) to service_role;

create or replace function public.team_checkin_protokoll(p_profil uuid default null, p_seit date default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  wer uuid;
begin
  if public.team_dispo_konto(ich) then
    if not public.team_postfach_ma(p_profil) then raise exception 'Kein Mitarbeiter' using errcode = '22023'; end if;
    wer := p_profil;
  elsif public.team_ma_konto(ich) and (p_profil is null or p_profil = ich) then
    wer := ich;
  else
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  return coalesce((
    select jsonb_agg(public.team_checkin_zeile(wer, s.zuweisung_ref) order by coalesce(s.start_am, s.updated_at) desc)
      from (select * from public.ma_checkin_status x
             where x.profile_id = wer
               and coalesce(x.start_am, x.updated_at)
                   >= coalesce(p_seit, (now() at time zone 'Europe/Berlin')::date - 31)::timestamp at time zone 'Europe/Berlin'
             order by coalesce(x.start_am, x.updated_at) desc limit 200) s), '[]'::jsonb);
end $$;
revoke execute on function public.team_checkin_protokoll(uuid, date) from public, anon;
grant execute on function public.team_checkin_protokoll(uuid, date) to authenticated, service_role;

create or replace function public.team_checkin_korrigieren(p_id text, p_profil uuid, p_ref text, p_feld text, p_neu timestamptz, p_grund text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  t   public.ma_checkin_status;
  alt public.team_checkin_korrekturen;
  z   jsonb;
  w_alt timestamptz;
  u timestamptz; v timestamptz; f timestamptz;
  g   text := btrim(coalesce(p_grund, ''));
begin
  if not public.team_dispo_konto(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if p_id is null or p_id !~ '^[A-Za-z0-9_.:-]{6,80}$' then raise exception 'Id ungültig' using errcode = '22023'; end if;
  select * into alt from public.team_checkin_korrekturen k where k.id = p_id;
  if found then
    if alt.akteur is distinct from ich then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
    return jsonb_build_object('id', p_id, 'neu', false, 'zeile', public.team_checkin_zeile(alt.profile_id, alt.zuweisung_ref));
  end if;
  if not public.team_postfach_ma(p_profil) then raise exception 'Kein Mitarbeiter' using errcode = '22023'; end if;
  if p_feld is null or p_feld not in ('unterwegs', 'vor_ort', 'feierabend') then raise exception 'Feld unbekannt' using errcode = '22023'; end if;
  if char_length(g) not between 3 and 500 then raise exception 'Grund ist Pflicht' using errcode = '22023'; end if;
  if p_neu is null then raise exception 'Uhrzeit fehlt' using errcode = '22023'; end if;
  if p_neu > now() + interval '5 minutes' then raise exception 'Uhrzeit liegt in der Zukunft' using errcode = '22023'; end if;
  -- la ligne, verrouillée : deux corrections simultanées lisent le même « alt » l'une après l'autre
  select * into t from public.ma_checkin_status s where s.profile_id = p_profil and s.zuweisung_ref = p_ref for update;
  if not found then raise exception 'Kein Check-in' using errcode = '22023'; end if;
  if t.start_am is not null and (p_neu < t.start_am - interval '12 hours' or p_neu > t.start_am + interval '24 hours') then
    raise exception 'Uhrzeit passt nicht zur Schicht' using errcode = '22023';
  end if;
  z := public.team_checkin_zeile(p_profil, p_ref);
  u := (z ->> 'unterwegsAm')::timestamptz; v := (z ->> 'vorOrtAm')::timestamptz; f := (z ->> 'feierabendAm')::timestamptz;
  w_alt := case p_feld when 'unterwegs' then u when 'vor_ort' then v else f end;
  if w_alt is not distinct from p_neu then raise exception 'Keine Änderung' using errcode = '22023'; end if;
  case p_feld when 'unterwegs' then u := p_neu; when 'vor_ort' then v := p_neu; else f := p_neu; end case;
  if f is not null and v is null then raise exception 'Feierabend ohne vor Ort' using errcode = '22023'; end if;
  if (u is not null and v is not null and u > v) or (v is not null and f is not null and v > f) then
    raise exception 'Reihenfolge stimmt nicht' using errcode = '22023';
  end if;
  insert into public.team_checkin_korrekturen (id, profile_id, zuweisung_ref, feld, alt, neu, grund, akteur)
  values (p_id, p_profil, p_ref, p_feld, w_alt, p_neu, g, ich);
  return jsonb_build_object('id', p_id, 'neu', true, 'zeile', public.team_checkin_zeile(p_profil, p_ref));
end $$;
revoke execute on function public.team_checkin_korrigieren(text, uuid, text, text, timestamptz, text) from public, anon;
grant execute on function public.team_checkin_korrigieren(text, uuid, text, text, timestamptz, text) to authenticated, service_role;

-- ------------------------------------------------------------
--  ABWESENHEIT ERFASSEN — une ligne « eingereicht » dans state:antraege.
-- ------------------------------------------------------------
create or replace function public.team_abwesenheit_erfassen(p_id text, p_profil uuid, p_typ text, p_von date, p_bis date default null, p_notiz text default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich   uuid := auth.uid();
  v_ma  text;
  v_name text;
  v_bis date := coalesce(p_bis, p_von);
  v_da  boolean;
  v_wert public.app_state.value%type;
  v_ver  public.app_state.version%type;
  v_liste jsonb := '[]'::jsonb;
  v_konflikt text;
  v_neu jsonb;
  v_notiz text := left(btrim(coalesce(p_notiz, '')), 500);
begin
  if not public.team_dispo_konto(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if p_id is null or p_id !~ '^[A-Za-z0-9_.:-]{6,80}$' then raise exception 'Id ungültig' using errcode = '22023'; end if;
  if not public.team_postfach_ma(p_profil) then raise exception 'Kein Mitarbeiter' using errcode = '22023'; end if;
  -- le droit EXISTANT de poser une absence au bureau (r32, state:antraege « neu », quelle buero : domaine
  -- abwesenheit ou zeitbefund ; config.write = ganz) : la même aide que la garde trg_17, demandée d'abord.
  if not (coalesce(public.app_state_feld_halt('state:antraege'), '{}') && array['abwesenheit', 'zeitbefund', 'ganz']) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if p_typ is null or p_typ not in ('krank', 'abwesend') then raise exception 'Typ unbekannt' using errcode = '22023'; end if;
  if p_von is null then raise exception 'Datum fehlt' using errcode = '22023'; end if;
  if v_bis < p_von then raise exception 'Bis vor Von' using errcode = '22023'; end if;
  if v_bis - p_von > 366 then raise exception 'Zeitraum zu lang' using errcode = '22023'; end if;
  if p_von < (now() at time zone 'Europe/Berlin')::date - 31 then raise exception 'Datum zu weit zurück' using errcode = '22023'; end if;
  select btrim(coalesce(p.mitarbeiter_id, '')), btrim(coalesce(p.name, '')) into v_ma, v_name from public.profiles p where p.id = p_profil;
  if v_ma = '' or v_name = '' then raise exception 'Kein Stammsatz' using errcode = '22023'; end if;

  select a.value, a.version into v_wert, v_ver from public.app_state a where a.key = 'state:antraege' for update;
  v_da := found;
  if v_da and v_wert is not null and btrim(v_wert) <> '' then
    begin
      v_liste := v_wert::jsonb;
    exception when others then
      raise exception 'state:antraege ist nicht lesbar, es wird nichts geschrieben' using errcode = '22P02';
    end;
    if jsonb_typeof(v_liste) <> 'array' then
      raise exception 'state:antraege ist keine Liste, es wird nichts geschrieben' using errcode = '22P02';
    end if;
  end if;
  -- rejeu : même id → rien de neuf
  if exists (select 1 from jsonb_array_elements(v_liste) e where jsonb_typeof(e) = 'object' and e ->> 'id' = p_id) then
    return jsonb_build_object('id', p_id, 'neu', false);
  end if;
  -- chevauchement avec une absence non close du même MA (par maId ; par le nom quand la ligne n'a pas de maId)
  select e ->> 'id' into v_konflikt
    from jsonb_array_elements(v_liste) e
   where jsonb_typeof(e) = 'object'
     and e ->> 'typ' in ('urlaub', 'krank', 'abwesend')
     and coalesce(e ->> 'status', '') not in ('abgelehnt', 'storniert', 'zurueckgezogen', 'entfallen')
     and (e -> 'deletedAt' is null or e -> 'deletedAt' in ('null'::jsonb, 'false'::jsonb, '""'::jsonb, '0'::jsonb))
     and (coalesce(e ->> 'maId', '') = v_ma
          or (coalesce(e ->> 'maId', '') = '' and public.namens_schluessel(e ->> 'name') = public.namens_schluessel(v_name)))
     and left(coalesce(e ->> 'von', ''), 10) <= to_char(v_bis, 'YYYY-MM-DD')
     and left(coalesce(nullif(e ->> 'bis', ''), e ->> 'von', ''), 10) >= to_char(p_von, 'YYYY-MM-DD')
   limit 1;
  if v_konflikt is not null then
    return jsonb_build_object('id', p_id, 'neu', false, 'konflikt', v_konflikt);
  end if;
  v_neu := jsonb_build_object('id', p_id, 'typ', p_typ, 'name', v_name, 'maId', v_ma,
    'von', to_char(p_von, 'YYYY-MM-DD'), 'bis', to_char(v_bis, 'YYYY-MM-DD'), 'status', 'eingereicht',
    'quelle', 'buero', 'kanal', 'team_postfach', 'erstellt', to_char(now() at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
    'erfasstVon', ich::text,
    'detail', 'Team-Postfach: vom Büro erfasst — zu klären' || case when v_notiz <> '' then ' · ' || v_notiz else '' end);
  if not v_da then
    insert into public.app_state (key, value, version, updated_at) values ('state:antraege', jsonb_build_array(v_neu)::text, 1, now())
    on conflict (key) do nothing;
    if not found then raise exception 'state:antraege wurde inzwischen geändert, bitte neu laden' using errcode = 'PT409'; end if;
  else
    update public.app_state set value = (v_liste || jsonb_build_array(v_neu))::text,
           version = coalesce(v_ver, 0) + 1, updated_at = now()
     where key = 'state:antraege' and version is not distinct from v_ver;
    if not found then raise exception 'state:antraege wurde inzwischen geändert, bitte neu laden' using errcode = 'PT409'; end if;
  end if;
  return jsonb_build_object('id', p_id, 'neu', true, 'status', 'eingereicht');
end $$;
revoke execute on function public.team_abwesenheit_erfassen(text, uuid, text, date, date, text) from public, anon;
grant execute on function public.team_abwesenheit_erfassen(text, uuid, text, date, date, text) to authenticated, service_role;

-- ------------------------------------------------------------
--  DOKUMENT ANFORDERN — le type dokument_anfordern de team_anforderung.
-- ------------------------------------------------------------
alter table public.team_anforderung drop constraint if exists team_anforderung_typ_check;
alter table public.team_anforderung add constraint team_anforderung_typ_check
  check (typ in ('schicht_bestaetigen', 'ln_anfordern', 'tankbeleg_anfordern',
                 'verfuegbarkeit_abfragen', 'aushang_lesebestaetigung', 'checkliste', 'wochenplan_senden',
                 'erinnerung', 'dokument_anfordern'));

create or replace function public.team_anforderung_titel(p_typ text)
returns text
language sql
immutable
set search_path = ''
as $$
  select case p_typ
    when 'schicht_bestaetigen'      then 'Schicht bestätigen'
    when 'ln_anfordern'             then 'Leistungsnachweis senden'
    when 'tankbeleg_anfordern'      then 'Tankbeleg senden'
    when 'verfuegbarkeit_abfragen'  then 'Verfügbarkeit angeben'
    when 'aushang_lesebestaetigung' then 'Aushang lesen & bestätigen'
    when 'checkliste'               then 'Baustellen-Checkliste'
    when 'wochenplan_senden'        then 'Wochenplan ansehen'
    when 'erinnerung'               then 'Erinnerung'
    when 'dokument_anfordern'       then 'Dokument senden'
  end;
$$;
revoke execute on function public.team_anforderung_titel(text) from public, anon;
grant execute on function public.team_anforderung_titel(text) to authenticated, service_role;

create or replace function public.team_anforderung_fluss(p_typ text)
returns text
language sql
immutable
set search_path = ''
as $$
  select case p_typ
    when 'schicht_bestaetigen'      then 'bestaetigung'
    when 'wochenplan_senden'        then 'bestaetigung'
    when 'ln_anfordern'             then 'ln'
    when 'tankbeleg_anfordern'      then 'kraftstoff'
    when 'verfuegbarkeit_abfragen'  then 'verfuegbarkeit'
    when 'aushang_lesebestaetigung' then 'anschlaege'
    when 'checkliste'               then 'checkliste'
  end;   -- 'erinnerung', 'dokument_anfordern' : aucun flux (NULL), voulu
$$;
revoke execute on function public.team_anforderung_fluss(text) from public, anon;
grant execute on function public.team_anforderung_fluss(text) to authenticated, service_role;

create or replace function public.team_anforderung_details_rein(p_typ text, p_details jsonb)
returns jsonb
language plpgsql
immutable
set search_path = ''
as $$
declare
  d jsonb := coalesce(p_details, '{}'::jsonb);
  aus jsonb := '{}'::jsonb;
  b jsonb;
  punkte jsonb;
begin
  if jsonb_typeof(d) <> 'object' then raise exception 'Details ungültig' using errcode = '22023'; end if;
  if jsonb_typeof(d -> 'text') = 'string' and btrim(d ->> 'text') <> '' then
    aus := aus || jsonb_build_object('text', left(btrim(d ->> 'text'), 2000));
  end if;
  if jsonb_typeof(d -> 'bezug') = 'object' then
    select coalesce(jsonb_object_agg(e.k, to_jsonb(left(e.v #>> '{}', 120))), '{}'::jsonb) into b
      from jsonb_each(d -> 'bezug') as e(k, v)
     where e.k in ('baustelle', 'schicht', 'datum', 'kw', 'konv', 'aushang_id', 'anfrage_id')
       and jsonb_typeof(e.v) in ('string', 'number');
    if b <> '{}'::jsonb then aus := aus || jsonb_build_object('bezug', b); end if;
  end if;
  if p_typ = 'checkliste' then
    if jsonb_typeof(d -> 'punkte') <> 'array' then raise exception 'Checkliste ohne Punkte' using errcode = '22023'; end if;
    select coalesce(jsonb_agg(to_jsonb(left(btrim(x #>> '{}'), 200)) order by o), '[]'::jsonb) into punkte
      from jsonb_array_elements(d -> 'punkte') with ordinality as t(x, o)
     where jsonb_typeof(x) = 'string' and btrim(x #>> '{}') <> '';
    if jsonb_array_length(punkte) not between 1 and 30 then raise exception 'Checkliste : 1 bis 30 Punkte' using errcode = '22023'; end if;
    aus := aus || jsonb_build_object('punkte', punkte);
  end if;
  -- 270100 : quel document (« AU », « Führerschein »…) — obligatoire, 120 caractères au plus.
  if p_typ = 'dokument_anfordern' then
    if jsonb_typeof(d -> 'dokument') is distinct from 'string' or char_length(btrim(d ->> 'dokument')) not between 1 and 120 then
      raise exception 'Dokument fehlt' using errcode = '22023';
    end if;
    aus := aus || jsonb_build_object('dokument', btrim(d ->> 'dokument'));
  end if;
  return aus;
end $$;
revoke execute on function public.team_anforderung_details_rein(text, jsonb) from public, anon, authenticated;

-- ------------------------------------------------------------
--  SCHULUNG
-- ------------------------------------------------------------
create or replace function public.team_schulung_erfassen(p_id text, p_profil uuid, p_thema text, p_datum date default null, p_notiz text default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  alt public.team_schulungen;
  th  text := btrim(coalesce(p_thema, ''));
  nz  text := nullif(btrim(coalesce(p_notiz, '')), '');
begin
  if not public.team_dispo_konto(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if p_id is null or p_id !~ '^[A-Za-z0-9_.:-]{6,80}$' then raise exception 'Id ungültig' using errcode = '22023'; end if;
  select * into alt from public.team_schulungen s where s.id = p_id;
  if found then
    if alt.von is distinct from ich then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
    return jsonb_build_object('id', p_id, 'neu', false);
  end if;
  if not public.team_postfach_ma(p_profil) then raise exception 'Kein Mitarbeiter' using errcode = '22023'; end if;
  if char_length(th) not between 1 and 200 then raise exception 'Thema fehlt oder ist zu lang' using errcode = '22023'; end if;
  if char_length(coalesce(nz, '')) > 1000 then raise exception 'Notiz zu lang' using errcode = '22023'; end if;
  if p_datum is not null and (p_datum < current_date - 3650 or p_datum > current_date + 730) then
    raise exception 'Datum ungültig' using errcode = '22023';
  end if;
  insert into public.team_schulungen (id, profil, thema, datum, notiz, von) values (p_id, p_profil, th, p_datum, nz, ich);
  return jsonb_build_object('id', p_id, 'neu', true);
end $$;
revoke execute on function public.team_schulung_erfassen(text, uuid, text, date, text) from public, anon;
grant execute on function public.team_schulung_erfassen(text, uuid, text, date, text) to authenticated, service_role;

create or replace function public.team_schulung_archivieren(p_id text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  v   timestamptz;
begin
  if not public.team_dispo_konto(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  update public.team_schulungen set archiviert_am = now(), archiviert_von = ich
   where id = p_id and archiviert_am is null
  returning archiviert_am into v;
  if v is null then
    select archiviert_am into v from public.team_schulungen where id = p_id;
    if not found then raise exception 'Unbekannt' using errcode = '22023'; end if;
  end if;
  return jsonb_build_object('id', p_id, 'archiviert_am', v);
end $$;
revoke execute on function public.team_schulung_archivieren(text) from public, anon;
grant execute on function public.team_schulung_archivieren(text) to authenticated, service_role;

create or replace function public.team_schulungen_lesen(p_profil uuid default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  dispo boolean := public.team_dispo_konto(ich);
  wer uuid;
begin
  if dispo then
    if not public.team_postfach_ma(p_profil) then raise exception 'Kein Mitarbeiter' using errcode = '22023'; end if;
    wer := p_profil;
  elsif public.team_ma_konto(ich) and (p_profil is null or p_profil = ich) then
    wer := ich;
  else
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object('id', s.id, 'thema', s.thema, 'datum', s.datum, 'notiz', s.notiz, 'am', s.am,
             'von_name', (select public.dispo_anzeige_vorname(p.name, p.email) from public.profiles p where p.id = s.von),
             'archiviert_am', s.archiviert_am)
           order by coalesce(s.datum, s.am::date) desc, s.am desc)
      from public.team_schulungen s
     where s.profil = wer and (dispo or s.archiviert_am is null)), '[]'::jsonb);
end $$;
revoke execute on function public.team_schulungen_lesen(uuid) from public, anon;
grant execute on function public.team_schulungen_lesen(uuid) to authenticated, service_role;
