-- =============================================================================
-- 20261112420300 · SMART CH4 — LE RELAIS (STAFFELSTAB) VISIBLE DANS LA LAGE DU PROFIL COMPÉTENT
-- (PLAN-SMART-1112 §2 CH4 ; V5 §7.3). Numéro PROVISOIRE, à confirmer par A.mig
-- (plage M2 420000–429999).
-- =============================================================================
-- CONSTAT : « Das darf ich nicht — soll ich die Verwaltung fragen ? » part aujourd'hui comme
-- une notification (src/lib/assistent/staffelstab.js, porte `sende`) ; elle sonne dans la
-- cloche du profil cible et disparaît quand on y répond. La Lage du profil cible ne dit pas
-- « wartet auf dich », et celle du demandeur ne dit pas que la réponse est arrivée.
--
-- INTERRUPTEUR NEUF : app_config.read_from["smart.staffelstab_lage"] = 'ein'.
-- Absent / toute autre valeur (AUS, défaut) : les trois portes refusent (42501), rien n'est
-- rangé ; la notification part et revient comme aujourd'hui, MOT POUR MOT.
-- EIN : chaque relais demandé est AUSSI rangé ici ; la Lage du profil cible le montre
-- (« wartet auf dich ») jusqu'à la réponse, et la Lage du demandeur montre sa clôture.
--
-- ① table public.smart_relais : une ligne par (relais, compte demandeur). RLS active, AUCUN
--    droit direct. Jamais de DELETE : une question répondue reste, avec sa réponse.
-- ② smart_relais_stellen(p_id, p_an_profil, p_frage) : le compte demandeur range sa question
--    (idempotent : la même question rejouée ne fait qu'une ligne). Profil cible = un des
--    quinze profils de bureau, sinon 22023. Le MA peut demander (seize profils).
-- ③ smart_relais_beantworten(p_id, p_antwort) : un compte ACTIF du profil cible répond, une
--    fois (la seconde réponse ne réécrit rien). Autre profil → 42501.
--    VOULU (remarque A.mig 08:27Z) : la réponse ferme TOUTES les lignes de ce relais (where id = rid,
--    sans von_konto). L'id n'est pas un uuid client : il est dérivé de (profil demandeur, profil cible,
--    question) — staffelstab.js relaisId, règle 477 « la même question passée deux fois ne fait qu'une
--    cloche ». Deux comptes du même profil qui posent la même question ne font donc qu'UNE question dans
--    la cloche du profil cible ; une réponse la tranche, et chaque demandeur la lit dans sa Lage.
-- ④ smart_relais_lage() : { wartet: les questions ouvertes adressées à MON profil,
--    meine: MES questions (les 20 dernières), ouvertes ou répondues }.
-- Gardes : interrupteur EIN ; compte connu et actif ; anon : aucun droit.
-- Additive, idempotente. ROLLBACK : retirer la clé (AUS).
-- Fiche : docs/schalter/smart-staffelstab-lage.md
-- =============================================================================

create or replace function public.smart_staffelstab_lage_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'smart.staffelstab_lage' from public.app_config c where c.key = 'read_from'), '') = 'ein'
$$;
revoke all on function public.smart_staffelstab_lage_an() from public, anon;
grant execute on function public.smart_staffelstab_lage_an() to authenticated, service_role;

create table if not exists public.smart_relais (
  id                 text        not null check (char_length(id) between 1 and 200),
  von_konto          uuid        not null references public.profiles (id) on delete cascade,   -- remarque A.mig (08:00Z) : donnée personnelle
  von_profil         text        not null,
  an_profil          text        not null,
  frage              text        not null check (char_length(frage) between 1 and 2000),
  angelegt_am        timestamptz not null default now(),
  antwort            text        check (antwort is null or char_length(antwort) between 1 and 2000),
  beantwortet_am     timestamptz,
  beantwortet_von    uuid        references public.profiles (id) on delete set null,
  primary key (id, von_konto)
);
create index if not exists smart_relais_offen_an on public.smart_relais (an_profil) where beantwortet_am is null;
alter table public.smart_relais enable row level security;
revoke all on table public.smart_relais from public, anon, authenticated;
grant all on table public.smart_relais to service_role;

comment on table public.smart_relais is
  'SMART CH4 (12.11.2026) : les questions relayées par Josan d''un profil à un autre (Staffelstab), pour la Lage du profil cible (« wartet auf dich ») et celle du demandeur (réponse). Lu et écrit seulement par smart_relais_*, derrière read_from[smart.staffelstab_lage].';

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('smart_relais', 'betrieb',
   'SMART CH4 (12.11.2026) : les questions passées par l''assistant à un autre profil, et leur réponse. '
   'Coordination du quotidien, sans effet sur la paie ni sur le plan.',
   null, 1)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

-- Le profil d'un compte actif : le drole du bureau, ou « mitarbeiter ». null = inconnu ou inactif.
create or replace function public.smart_relais_mein_profil()
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  pr text;
begin
  if not public.smart_staffelstab_lage_an() then
    raise exception 'smart.staffelstab_lage ist aus' using errcode = '42501';
  end if;
  select case when p.role = 'mitarbeiter' then 'mitarbeiter' else nullif(btrim(coalesce(p.drole, '')), '') end
    into pr from public.profiles p where p.id = ich and coalesce(p.aktiv, false);
  if ich is null or pr is null then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  return pr;
end
$$;
revoke all on function public.smart_relais_mein_profil() from public, anon, authenticated;

create or replace function public.smart_relais_stellen(p_id text, p_an_profil text, p_frage text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  pr  text := public.smart_relais_mein_profil();
  ich uuid := auth.uid();
  rid text := btrim(coalesce(p_id, ''));
  an  text := btrim(coalesce(p_an_profil, ''));
  fr  text := btrim(coalesce(p_frage, ''));
begin
  if char_length(rid) not between 1 and 200 or char_length(fr) not between 1 and 2000
     or an not in ('master', 'chefin', 'teamleiter', 'einsatzleiter', 'statistiker', 'kraftstoff', 'fuhrpark',
                   'verwaltung', 'lohn', 'material', 'lnb', 'projektmanager', 'unterkunft', 'fahrgemeinschaft', 'qm')
     or an = pr then
    raise exception 'Ungültiger Relais' using errcode = '22023';
  end if;
  insert into public.smart_relais (id, von_konto, von_profil, an_profil, frage)
  values (rid, ich, pr, an, fr)
  on conflict (id, von_konto) do nothing;
  return (select jsonb_build_object('id', r.id, 'an_profil', r.an_profil, 'offen', r.beantwortet_am is null)
            from public.smart_relais r where r.id = rid and r.von_konto = ich);
end
$$;
revoke all on function public.smart_relais_stellen(text, text, text) from public, anon;
grant execute on function public.smart_relais_stellen(text, text, text) to authenticated;

create or replace function public.smart_relais_beantworten(p_id text, p_antwort text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  pr  text := public.smart_relais_mein_profil();
  ich uuid := auth.uid();
  rid text := btrim(coalesce(p_id, ''));
  an  text := btrim(coalesce(p_antwort, ''));
  n   int;
begin
  if char_length(an) not between 1 and 2000 then
    raise exception 'Antwort fehlt' using errcode = '22023';
  end if;
  if not exists (select 1 from public.smart_relais r where r.id = rid) then
    raise exception 'Unbekannter Relais' using errcode = '22023';
  end if;
  if not exists (select 1 from public.smart_relais r where r.id = rid and r.an_profil = pr) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  update public.smart_relais r set antwort = an, beantwortet_am = now(), beantwortet_von = ich
   where r.id = rid and r.an_profil = pr and r.beantwortet_am is null;
  get diagnostics n = row_count;
  return jsonb_build_object('id', rid, 'beantwortet', n);
end
$$;
revoke all on function public.smart_relais_beantworten(text, text) from public, anon;
grant execute on function public.smart_relais_beantworten(text, text) to authenticated;

create or replace function public.smart_relais_lage()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  pr  text := public.smart_relais_mein_profil();
  ich uuid := auth.uid();
begin
  return jsonb_build_object(
    'wartet', coalesce((
      select jsonb_agg(jsonb_build_object('id', r.id, 'von_profil', r.von_profil, 'frage', r.frage, 'angelegt_am', r.angelegt_am)
                       order by r.angelegt_am, r.id)
        from public.smart_relais r where r.an_profil = pr and r.beantwortet_am is null), '[]'::jsonb),
    'meine', coalesce((
      select jsonb_agg(x.o order by x.angelegt_am desc, x.id)
        from (select r.id, r.angelegt_am,
                     jsonb_build_object('id', r.id, 'an_profil', r.an_profil, 'frage', r.frage, 'angelegt_am', r.angelegt_am,
                                        'antwort', r.antwort, 'beantwortet_am', r.beantwortet_am) as o
                from public.smart_relais r where r.von_konto = ich
               order by r.angelegt_am desc, r.id limit 20) x), '[]'::jsonb));
end
$$;
revoke all on function public.smart_relais_lage() from public, anon;
grant execute on function public.smart_relais_lage() to authenticated;
