-- =============================================================================
-- 20261112420500 · SMART JA8 — JOSAN APPREND DES REFUS, CÔTÉ SERVEUR
-- (PLAN-SMART-1112 §5.c JA8). Numéro : premier de la réserve SMART (420500–420990),
-- annoncé à A et A.mig (bus 12.11 08:18Z).
-- =============================================================================
-- CONSTAT : les avis « War das hilfreich? Ja / Nein » (src/lib/assistent/rueckmeldung.js,
-- clé josan:assistent:rueckmeldung) vivent dans le navigateur. Rien ne remonte, rien n'apprend :
-- une question dont la réponse a été jugée « nein » trois fois revient en tête des exemples.
--
-- INTERRUPTEUR NEUF : app_config.read_from["josan.lernen"] = 'ein'.
-- Absent / toute autre valeur (AUS, défaut) : les trois portes refusent (42501), rien n'est
-- rangé ; l'assistant garde l'avis sur l'appareil, MOT POUR MOT comme aujourd'hui.
-- EIN : chaque avis est AUSSI rangé sur le compte, par profil et par famille de question ;
-- une famille jugée « nein » sur trois questions distinctes (depuis la dernière remise à zéro)
-- descend en fin des exemples, l'écran dit pourquoi et offre « Rückgängig ».
--
-- ① public.josan_rueckmeldung : une ligne par (compte, profil, question) — le DERNIER avis.
-- ② public.josan_rueckmeldung_zurueck : une ligne par (compte, profil, famille) — l'heure de la
--    dernière remise à zéro ; seuls les avis plus récents comptent. Jamais de DELETE.
-- ③ josan_rueckmeldung_setzen(p_profil, p_familie, p_frage, p_urteil) ;
--    josan_rueckmeldung_lesen(p_profil) → [{ familie, nein, hilfreich }] ;
--    josan_rueckmeldung_zuruecksetzen(p_profil, p_familie).
-- Gardes : interrupteur EIN ; compte actif ; p_profil = le profil du compte (drole, ou
-- « mitarbeiter ») sinon 42501 ; avis inconnu, question vide → 22023. anon : aucun droit.
-- RLS active, AUCUN droit direct sur les deux tables. Additive, idempotente.
-- ROLLBACK : retirer la clé (AUS).
-- Fiche : docs/schalter/josan-lernen.md
-- =============================================================================

create or replace function public.josan_lernen_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'josan.lernen' from public.app_config c where c.key = 'read_from'), '') = 'ein'
$$;
revoke all on function public.josan_lernen_an() from public, anon;
grant execute on function public.josan_lernen_an() to authenticated, service_role;

create table if not exists public.josan_rueckmeldung (
  konto       uuid        not null references public.profiles (id) on delete cascade,
  profil      text        not null check (char_length(profil) between 1 and 40),
  schluessel  text        not null check (char_length(schluessel) between 1 and 500),
  familie     text        check (familie is null or char_length(familie) between 1 and 80),
  urteil      text        not null check (urteil in ('hilfreich', 'nicht_hilfreich')),
  zeit        timestamptz not null default now(),
  primary key (konto, profil, schluessel)
);
alter table public.josan_rueckmeldung enable row level security;
revoke all on table public.josan_rueckmeldung from public, anon, authenticated;
grant all on table public.josan_rueckmeldung to service_role;
comment on table public.josan_rueckmeldung is
  'SMART JA8 (12.11.2026) : le dernier avis « hilfreich / nicht » de chaque compte, par profil et par question, pour que Josan apprenne des refus. Lu et écrit seulement par josan_rueckmeldung_*, derrière read_from[josan.lernen].';

create table if not exists public.josan_rueckmeldung_zurueck (
  konto   uuid        not null references public.profiles (id) on delete cascade,
  profil  text        not null check (char_length(profil) between 1 and 40),
  familie text        not null check (char_length(familie) between 1 and 80),
  am      timestamptz not null default now(),
  primary key (konto, profil, familie)
);
alter table public.josan_rueckmeldung_zurueck enable row level security;
revoke all on table public.josan_rueckmeldung_zurueck from public, anon, authenticated;
grant all on table public.josan_rueckmeldung_zurueck to service_role;
comment on table public.josan_rueckmeldung_zurueck is
  'SMART JA8 (12.11.2026) : « Rückgängig » — l''heure à partir de laquelle les refus d''une famille de questions recomptent, par compte et profil.';

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('josan_rueckmeldung', 'betrieb',
   'SMART JA8 (12.11.2026) : les avis donnés aux réponses de l''assistant, par compte. Réglage personnel, sans effet sur la paie ni sur le plan.',
   null, 1),
  ('josan_rueckmeldung_zurueck', 'betrieb',
   'SMART JA8 (12.11.2026) : la remise à zéro des refus d''une famille de questions, par compte. Réglage personnel.',
   null, 1)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

-- La garde : interrupteur EIN, compte actif, et le profil demandé = celui du compte.
create or replace function public.josan_lernen_garde(p_profil text)
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  pr  text;
begin
  if not public.josan_lernen_an() then
    raise exception 'josan.lernen ist aus' using errcode = '42501';
  end if;
  select case when p.role = 'mitarbeiter' then 'mitarbeiter' else nullif(btrim(coalesce(p.drole, '')), '') end
    into pr from public.profiles p where p.id = ich and coalesce(p.aktiv, false);
  if ich is null or pr is null or pr is distinct from btrim(coalesce(p_profil, '')) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  return ich;
end
$$;
revoke all on function public.josan_lernen_garde(text) from public, anon, authenticated;

create or replace function public.josan_rueckmeldung_lesen(p_profil text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := public.josan_lernen_garde(p_profil);
  pr  text := btrim(p_profil);
begin
  return coalesce((
    select jsonb_agg(jsonb_build_object('familie', x.familie, 'nein', x.nein, 'hilfreich', x.hilfreich) order by x.familie)
      from (select r.familie,
                   count(*) filter (where r.urteil = 'nicht_hilfreich')::int as nein,
                   count(*) filter (where r.urteil = 'hilfreich')::int as hilfreich
              from public.josan_rueckmeldung r
              left join public.josan_rueckmeldung_zurueck z
                     on z.konto = r.konto and z.profil = r.profil and z.familie = r.familie
             where r.konto = ich and r.profil = pr and r.familie is not null
               and (z.am is null or r.zeit > z.am)
             group by r.familie) x), '[]'::jsonb);
end
$$;
revoke all on function public.josan_rueckmeldung_lesen(text) from public, anon;
grant execute on function public.josan_rueckmeldung_lesen(text) to authenticated;

create or replace function public.josan_rueckmeldung_setzen(p_profil text, p_familie text, p_frage text, p_urteil text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.josan_lernen_garde(p_profil);
  pr  text := btrim(p_profil);
  sch text := lower(regexp_replace(btrim(coalesce(p_frage, '')), '\s+', ' ', 'g'));
  fam text := nullif(btrim(coalesce(p_familie, '')), '');
  u   text := btrim(coalesce(p_urteil, ''));
begin
  if char_length(sch) not between 1 and 500 or u not in ('hilfreich', 'nicht_hilfreich')
     or (fam is not null and char_length(fam) > 80) then
    raise exception 'Ungültige Rückmeldung' using errcode = '22023';
  end if;
  insert into public.josan_rueckmeldung (konto, profil, schluessel, familie, urteil, zeit)
  values (ich, pr, sch, fam, u, clock_timestamp())
  on conflict (konto, profil, schluessel) do update
    set familie = excluded.familie, urteil = excluded.urteil, zeit = excluded.zeit;
  return public.josan_rueckmeldung_lesen(pr);
end
$$;
revoke all on function public.josan_rueckmeldung_setzen(text, text, text, text) from public, anon;
grant execute on function public.josan_rueckmeldung_setzen(text, text, text, text) to authenticated;

create or replace function public.josan_rueckmeldung_zuruecksetzen(p_profil text, p_familie text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.josan_lernen_garde(p_profil);
  pr  text := btrim(p_profil);
  fam text := nullif(btrim(coalesce(p_familie, '')), '');
begin
  if fam is null or char_length(fam) > 80 then
    raise exception 'Familie fehlt' using errcode = '22023';
  end if;
  insert into public.josan_rueckmeldung_zurueck (konto, profil, familie, am) values (ich, pr, fam, clock_timestamp())
  on conflict (konto, profil, familie) do update set am = excluded.am;
  return public.josan_rueckmeldung_lesen(pr);
end
$$;
revoke all on function public.josan_rueckmeldung_zuruecksetzen(text, text) from public, anon;
grant execute on function public.josan_rueckmeldung_zuruecksetzen(text, text) to authenticated;
