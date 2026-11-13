-- =============================================================================
-- 20261112420400 · SMART CH12 — LES ORDRES PERMANENTS PRÉPARÉS PAR LE SERVEUR
-- (PLAN-SMART-1112 §2 CH12 ; V5 §7.2 règle 6, §15 réponse 3 « oui, avec un oui à
-- chaque fois »). Numéro attribué par A (travail/NUMEROS.md, 08:45Z), repris par
-- M2.smart-f4 sur ordre de M2 (08:00Z).
-- =============================================================================
-- CONSTAT : « Jeden Freitag um 15 Uhr: bereite die LN der Woche vor » vit sur l'APPAREIL
-- (josan:assistent:dauerauftraege, src/lib/assistent/dauerauftraege.js:30). Rien ne prépare à
-- l'heure dite : l'ordre n'est vu « fällig » que si quelqu'un ouvre l'écran, sur CET appareil.
--
-- INTERRUPTEUR NEUF : app_config.read_from["smart.dauerauftrag_server"] = 'ein'.
-- Absent / toute autre valeur (AUS, défaut) : les portes du compte refusent (42501), la
-- préparation planifiée ne fait RIEN (rend 0, n'écrit rien) ; le client garde l'appareil.
-- EIN :
-- ① public.smart_dauerauftraege { profil, id, satz, rhythmus, stand, letzte_vorbereitung } —
--    les ordres permanents du COMPTE (20 qui courent au plus, comme DAUER_MAX).
-- ② public.smart_vorbereitungen { profil, dauerauftrag_id, faellig_am, satz, stand } —
--    une PRÉPARATION par échéance, stand 'wartet_auf_ja' ; seul le compte la passe à 'ja'
--    ou 'nein'. La préparation N'EXÉCUTE RIEN : aucune autre table n'est écrite, ni à
--    l'échéance ni au oui (le geste reste celui du client, après le oui).
-- ③ smart_dauerauftraege_vorbereiten(p_jetzt) — planifiée (pg_cron, toutes les 15 min, là
--    où pg_cron existe) : pour chaque ordre « aktiv », la DERNIÈRE échéance passée (heure de
--    Berlin) qui n'a pas encore sa préparation en reçoit une. Rejouable (clé primaire) :
--    deux passages, une préparation. Une échéance manquée ne se rattrape pas en rafale :
--    seule la plus récente se prépare.
-- Gardes : anon → aucun droit ; compte sans profil ou inactif → 42501 ; ③ réservée à
--    service_role (jamais authenticated).
-- Additive : aucune table existante, aucun droit existant, aucune donnée touchés. Jamais
-- DELETE (les clés étrangères suivent un profil supprimé : ON DELETE CASCADE, donnée
-- personnelle — remarque A.mig du 12.11 08:00Z). Idempotente.
-- ROLLBACK : retirer la clé (AUS) — la planification tourne à vide, le client retombe sur
--    l'appareil. (Coordination seule : select cron.unschedule('smart-dauerauftraege').)
-- Fiche : docs/schalter/smart-dauerauftrag-server.md
-- BANC : src/__tests__/smart-srv/dauerauftrag-pglite.test.js
-- =============================================================================

create or replace function public.smart_dauerauftrag_server_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'smart.dauerauftrag_server' from public.app_config c where c.key = 'read_from'), '') = 'ein'
$$;
revoke all on function public.smart_dauerauftrag_server_an() from public, anon;
grant execute on function public.smart_dauerauftrag_server_an() to authenticated, service_role;

-- Le rythme, comme rhythmusLesen (dauerauftraege.js) : { taeglich: true, uhrzeit } ou
-- { wochentag: 0..6 (0 = lundi), uhrzeit 'HH:MM' }. Rien d'autre n'est un rythme.
create or replace function public.smart_dauer_rhythmus_ok(p_r jsonb)
returns boolean
language sql
immutable
set search_path = public, pg_temp
as $$
  -- coalesce : jamais NULL. Un NULL passerait une contrainte CHECK et un « if not … » (mesuré au banc).
  select coalesce(p_r is not null and jsonb_typeof(p_r) = 'object'
     and coalesce(p_r ->> 'uhrzeit', '') ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'
     and (
       coalesce((p_r -> 'taeglich') = 'true'::jsonb, false)
       or (coalesce(p_r ->> 'wochentag', '') ~ '^[0-6]$' and (p_r -> 'taeglich') is distinct from 'true'::jsonb)
     ), false)
$$;

-- La DERNIÈRE échéance au plus tard à p_jetzt, à l'heure de Berlin (là où la personne lit
-- « vendredi quinze heures »). null si le rythme n'est pas lisible.
create or replace function public.smart_dauer_letzter_termin(p_r jsonb, p_jetzt timestamptz)
returns timestamptz
language plpgsql
stable
set search_path = public, pg_temp
as $$
declare
  lokal timestamp;
  uhr time;
  kandidat timestamp;
  diff integer;
begin
  if not public.smart_dauer_rhythmus_ok(p_r) or p_jetzt is null then return null; end if;
  lokal := p_jetzt at time zone 'Europe/Berlin';
  uhr := (p_r ->> 'uhrzeit')::time;
  if (p_r -> 'taeglich') = 'true'::jsonb then
    kandidat := lokal::date + uhr;
    if kandidat > lokal then kandidat := kandidat - interval '1 day'; end if;
  else
    diff := ((extract(isodow from lokal)::int - 1) - (p_r ->> 'wochentag')::int + 7) % 7;
    kandidat := (lokal::date - diff) + uhr;
    if kandidat > lokal then kandidat := kandidat - interval '7 days'; end if;
  end if;
  return kandidat at time zone 'Europe/Berlin';
end
$$;

-- Les deux aides ne sont appelées que par les portes définisseur de ce fichier et par la contrainte
-- CHECK de smart_dauerauftraege (écrite en direct par service_role seul). Personne d'autre ne les
-- exécute : anon EXPLICITE (BLOQUE A.chef-uniques …orzc, NON A.mig …eahn : en prod, les privilèges
-- par défaut de Supabase rendent execute à anon même après un revoke from public).
revoke all on function public.smart_dauer_rhythmus_ok(jsonb) from public, anon, authenticated;
revoke all on function public.smart_dauer_letzter_termin(jsonb, timestamptz) from public, anon, authenticated;
grant execute on function public.smart_dauer_rhythmus_ok(jsonb) to service_role;
grant execute on function public.smart_dauer_letzter_termin(jsonb, timestamptz) to service_role;

-- ON DELETE CASCADE (remarque A.mig) : un ordre permanent est un réglage PERSONNEL du compte,
-- sans valeur de preuve (ni paie, ni plan, ni LN : il n'écrit rien, il prépare et attend un oui).
-- Un profil n'est jamais effacé par l'app (désactivation = aktiv false, qui garde tout et que la
-- garde refuse) ; s'il l'est par l'administration, ses ordres et préparations n'ont plus de
-- propriétaire ni de lecteur possible : les garder ferait des orphelins illisibles. Même raison
-- pour smart_vorbereitungen → smart_dauerauftraege. Aucun nom de rôle ici : la porte est le
-- compte actif lui-même (chacun ses ordres, les seize profils), il n'existe pas de droit
-- « assistent » dans le Rechte-Editor à consulter.
create table if not exists public.smart_dauerauftraege (
  profil              uuid        not null references public.profiles (id) on delete cascade,
  id                  text        not null check (char_length(id) between 1 and 120),
  satz                text        not null check (char_length(btrim(satz)) between 1 and 500),
  rhythmus            jsonb       not null check (public.smart_dauer_rhythmus_ok(rhythmus)),
  stand               text        not null default 'aktiv' check (stand in ('aktiv', 'pausiert', 'beendet')),
  letzte_vorbereitung timestamptz,
  erstellt_am         timestamptz not null default now(),
  geaendert_am        timestamptz not null default now(),
  primary key (profil, id)
);
alter table public.smart_dauerauftraege enable row level security;
revoke all on table public.smart_dauerauftraege from public, anon, authenticated;
grant all on table public.smart_dauerauftraege to service_role;

create table if not exists public.smart_vorbereitungen (
  profil          uuid        not null,
  dauerauftrag_id text        not null,
  faellig_am      timestamptz not null,
  satz            text        not null,
  stand           text        not null default 'wartet_auf_ja' check (stand in ('wartet_auf_ja', 'ja', 'nein')),
  erstellt_am     timestamptz not null default now(),
  beantwortet_am  timestamptz,
  primary key (profil, dauerauftrag_id, faellig_am),
  foreign key (profil, dauerauftrag_id) references public.smart_dauerauftraege (profil, id) on delete cascade
);
alter table public.smart_vorbereitungen enable row level security;
revoke all on table public.smart_vorbereitungen from public, anon, authenticated;
grant all on table public.smart_vorbereitungen to service_role;

comment on table public.smart_dauerauftraege is
  'SMART CH12 (12.11.2026) : les ordres permanents de l''assistant, PAR COMPTE. Lus et écrits seulement par smart_dauerauftraege_lesen / smart_dauerauftrag_setzen, derrière read_from[smart.dauerauftrag_server].';
comment on table public.smart_vorbereitungen is
  'SMART CH12 (12.11.2026) : une préparation par échéance d''un ordre permanent, « wartet_auf_ja » jusqu''au oui ou au non du compte. N''exécute rien.';

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('smart_dauerauftraege', 'betrieb',
   'SMART CH12 (12.11.2026) : les ordres permanents donnés à l''assistant, rangés sur le compte. Réglage personnel, sans effet sur la paie ni sur le plan.',
   null, 1),
  ('smart_vorbereitungen', 'betrieb',
   'SMART CH12 (12.11.2026) : les préparations à l''échéance des ordres permanents, en attente du oui du compte. N''écrivent rien ailleurs.',
   null, 1)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

-- La garde du compte : interrupteur EIN, compte connu et actif.
create or replace function public.smart_dauer_garde()
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
begin
  if not public.smart_dauerauftrag_server_an() then
    raise exception 'smart.dauerauftrag_server ist aus' using errcode = '42501';
  end if;
  if ich is null or not exists (select 1 from public.profiles p where p.id = ich and coalesce(p.aktiv, false)) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  return ich;
end
$$;
revoke all on function public.smart_dauer_garde() from public, anon, authenticated;

-- MES ordres permanents, les plus récents d'abord.
create or replace function public.smart_dauerauftraege_lesen()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := public.smart_dauer_garde();
begin
  return coalesce((
    select jsonb_agg(jsonb_build_object('id', d.id, 'satz', d.satz, 'rhythmus', d.rhythmus, 'stand', d.stand,
             'letzteVorbereitung', d.letzte_vorbereitung, 'zeit', d.erstellt_am, 'geaendert', d.geaendert_am)
             order by d.erstellt_am desc, d.id)
      from public.smart_dauerauftraege d where d.profil = ich), '[]'::jsonb);
end
$$;
revoke all on function public.smart_dauerauftraege_lesen() from public, anon;
grant execute on function public.smart_dauerauftraege_lesen() to authenticated;

-- Poser ou changer UN de mes ordres permanents (jamais celui d'un autre compte).
create or replace function public.smart_dauerauftrag_setzen(p_id text, p_satz text, p_rhythmus jsonb, p_stand text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.smart_dauer_garde();
  laufend integer;
begin
  if coalesce(btrim(p_id), '') = '' or char_length(p_id) > 120
     or coalesce(btrim(p_satz), '') = '' or char_length(p_satz) > 500
     or not public.smart_dauer_rhythmus_ok(p_rhythmus)
     or coalesce(p_stand, '') not in ('aktiv', 'pausiert', 'beendet') then
    raise exception 'Ungültiger Dauerauftrag' using errcode = '22023';
  end if;
  if p_stand <> 'beendet' and not exists (select 1 from public.smart_dauerauftraege d where d.profil = ich and d.id = p_id and d.stand <> 'beendet') then
    select count(*) into laufend from public.smart_dauerauftraege d where d.profil = ich and d.stand <> 'beendet';
    if laufend >= 20 then
      raise exception 'Zu viele laufende Daueraufträge' using errcode = '22023';
    end if;
  end if;
  insert into public.smart_dauerauftraege as d (profil, id, satz, rhythmus, stand)
  values (ich, p_id, btrim(p_satz), p_rhythmus, p_stand)
  on conflict (profil, id) do update
     set satz = excluded.satz, rhythmus = excluded.rhythmus, stand = excluded.stand, geaendert_am = now();
  return jsonb_build_object('id', p_id, 'stand', p_stand);
end
$$;
revoke all on function public.smart_dauerauftrag_setzen(text, text, jsonb, text) from public, anon;
grant execute on function public.smart_dauerauftrag_setzen(text, text, jsonb, text) to authenticated;

-- LA PRÉPARATION À L'HEURE DITE — service_role seulement (pg_cron). AUS : rend 0, n'écrit rien.
create or replace function public.smart_dauerauftraege_vorbereiten(p_jetzt timestamptz default now())
returns integer
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  r record;
  termin timestamptz;
  neu integer := 0;
  n integer;
begin
  if not public.smart_dauerauftrag_server_an() then return 0; end if;
  for r in
    select d.profil, d.id, d.satz, d.rhythmus, d.letzte_vorbereitung, d.erstellt_am
      from public.smart_dauerauftraege d
      join public.profiles p on p.id = d.profil and coalesce(p.aktiv, false)
     where d.stand = 'aktiv'
     for update of d
  loop
    termin := public.smart_dauer_letzter_termin(r.rhythmus, p_jetzt);
    -- Une échéance d'AVANT la pose de l'ordre ne compte pas ; une échéance déjà préparée non plus.
    if termin is null or termin <= r.erstellt_am or (r.letzte_vorbereitung is not null and termin <= r.letzte_vorbereitung) then
      continue;
    end if;
    insert into public.smart_vorbereitungen (profil, dauerauftrag_id, faellig_am, satz)
    values (r.profil, r.id, termin, r.satz)
    on conflict (profil, dauerauftrag_id, faellig_am) do nothing;
    get diagnostics n = row_count;
    neu := neu + n;
    update public.smart_dauerauftraege d set letzte_vorbereitung = termin
     where d.profil = r.profil and d.id = r.id;
  end loop;
  return neu;
end
$$;
revoke all on function public.smart_dauerauftraege_vorbereiten(timestamptz) from public, anon, authenticated;
grant execute on function public.smart_dauerauftraege_vorbereiten(timestamptz) to service_role;

-- MES préparations : celles qui attendent d'abord, puis les plus récentes (30 au plus).
create or replace function public.smart_vorbereitungen_lesen()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := public.smart_dauer_garde();
begin
  return coalesce((
    select jsonb_agg(x.j order by x.wartet desc, x.faellig_am desc)
      from (select (v.stand = 'wartet_auf_ja') wartet, v.faellig_am,
                   jsonb_build_object('dauerauftragId', v.dauerauftrag_id, 'faelligAm', v.faellig_am, 'satz', v.satz,
                     'stand', v.stand, 'beantwortetAm', v.beantwortet_am) j
              from public.smart_vorbereitungen v where v.profil = ich
             order by (v.stand = 'wartet_auf_ja') desc, v.faellig_am desc limit 30) x), '[]'::jsonb);
end
$$;
revoke all on function public.smart_vorbereitungen_lesen() from public, anon;
grant execute on function public.smart_vorbereitungen_lesen() to authenticated;

-- Le OUI (ou le NON) du compte à UNE de ses préparations — une seule fois. Rien d'autre n'est écrit.
create or replace function public.smart_vorbereitung_antworten(p_dauerauftrag_id text, p_faellig_am timestamptz, p_ja boolean)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.smart_dauer_garde();
  n integer;
begin
  if p_ja is null then raise exception 'Ja oder Nein' using errcode = '22023'; end if;
  update public.smart_vorbereitungen v
     set stand = case when p_ja then 'ja' else 'nein' end, beantwortet_am = now()
   where v.profil = ich and v.dauerauftrag_id = p_dauerauftrag_id and v.faellig_am = p_faellig_am
     and v.stand = 'wartet_auf_ja';
  get diagnostics n = row_count;
  if n = 0 then
    raise exception 'Keine wartende Vorbereitung' using errcode = 'P0002';
  end if;
  return jsonb_build_object('stand', case when p_ja then 'ja' else 'nein' end);
end
$$;
revoke all on function public.smart_vorbereitung_antworten(text, timestamptz, boolean) from public, anon;
grant execute on function public.smart_vorbereitung_antworten(text, timestamptz, boolean) to authenticated;

-- Le Takt : seulement là où pg_cron existe (un monde sans pg_cron pose le reste sans erreur).
do $$
begin
  if to_regnamespace('cron') is not null then
    perform cron.schedule('smart-dauerauftraege', '*/15 * * * *', 'select public.smart_dauerauftraege_vorbereiten()');
  else
    raise notice 'SMART CH12 : pg_cron absent — smart-dauerauftraege non planifié';
  end if;
end $$;
