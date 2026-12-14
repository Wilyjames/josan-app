-- =============================================================================
-- 20261213660000 · N3 · PROGNOSE GEGEN IST — LA PRÉVISION DU ZWILLING EST GARDÉE, SEMAINE PAR SEMAINE
-- (Z1, lot N3 « reste Q2 », point 4, 13.12.2026 ; clé n3:q2_reste_1213, AUS par défaut).
-- Concept 5.4 et 6.K5 (Diagnose : prévisions contre réel). Jusqu'ici, le Vorausblick calculait ses prévisions à la volée
-- et ne les gardait nulle part : impossible, une semaine plus tard, de dire ce qui avait été prévu.
--
-- ADDITIF SEULEMENT : une table neuve, quatre fonctions neuves, une policy de lecture. Aucune table existante modifiée,
-- aucune fonction existante remplacée. Rien n'est jamais effacé (aucun chemin DELETE, aucun UPDATE).
--   · n3_prognose_ist : la photographie de la prévision d'UNE semaine (année ISO, KW), d'un genre ('abdeckung' = besoin /
--     capacité / déficit de la Bedarfsprognose ; 'abwesenheit' = absences sûres / possibles), prise un jour donné (jour de
--     Berlin, posé par le serveur — jamais par le client). Une ligne par (année, KW, genre, jour) : la deuxième écriture du
--     même jour ne change rien (idempotent).
--   · n3_prognose_ist_merken(p_art, p_zeilen) : la SEULE porte d'écriture (SECURITY DEFINER) — clé « an » sinon 55000 ;
--     compte du bureau actif par son profil PRINCIPAL (drole) sinon 42501 ; seulement des semaines À VENIR (lundi après
--     aujourd'hui, au plus 6 semaines devant) ; valeurs bornées.
--   · n3_prognose_ist_lesen(p_wochen) : les photographies des semaines passées (au plus 12), mêmes gardes.
--   · lecture directe (RLS) : la même règle que les lectures du Zwilling — un compte du bureau actif, par son profil
--     principal (corps de zwilling_hp_hauptprofil, 20261213610000) ; le Mitarbeiter ne lit rien.
-- CLASSE : betrieb (la prévision naît de l'exploitation, comme zwilling_kette_woche ; une sortie d'usine la vide).
-- Aucune donnée de santé : une absence est une absence (le motif n'est jamais stocké). Aucune donnée de paie.
-- Aucune garde qui lève à la pose. ROLLBACK : supabase/rollback/20261213660000_n3_prognose_ist_inverse.sql
-- BANC : src/__tests__/n3-q2-1213/4-prognose-ist-pglite.test.js
-- =============================================================================

create table if not exists public.n3_prognose_ist (
  iso_jahr     int  not null check (iso_jahr between 2020 and 2100),
  kw           int  not null check (kw between 1 and 53),
  art          text not null check (art in ('abdeckung', 'abwesenheit')),
  genommen_am  date not null,
  montag       date not null check (extract(isodow from montag) = 1),
  werte        jsonb not null check (jsonb_typeof(werte) = 'object' and length(werte::text) <= 4000),
  genommen_von uuid,
  genommen_um  timestamptz not null default now(),
  primary key (iso_jahr, kw, art, genommen_am)
);
comment on table public.n3_prognose_ist is
  'N3 (13.12.2026) : la prévision du Vorausblick pour une KW, photographiée un jour donné (Prognose gegen Ist). Nur über RPC schreiben. Nie löschen.';
alter table public.n3_prognose_ist enable row level security;
revoke all on table public.n3_prognose_ist from public, anon, authenticated;
grant select on table public.n3_prognose_ist to authenticated;

-- la classe de la table, dans la migration qui la crée (garde wache1-jede-tabelle-sagt-ihre-klasse)
do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('n3_prognose_ist', 'betrieb', 'N3 (13.12) : Prognose des Vorausblicks je KW und Tag, aus dem Betrieb (wie zwilling_kette_woche).', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;

-- ① la clé et le droit ------------------------------------------------------------------------------------------------
create or replace function public.n3_prognose_ist_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'n3:q2_reste_1213' from public.app_config where key = 'read_from'), '') = 'an';
$$;

-- un compte du bureau actif, par son profil PRINCIPAL (jamais l'union drole + droles)
create or replace function public.n3_prognose_ist_darf()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p
                  where p.id = auth.uid() and p.role = 'disposition' and coalesce(p.aktiv, true)
                    and p.drole = any (array['master', 'chefin', 'teamleiter', 'einsatzleiter', 'statistiker', 'kraftstoff', 'fuhrpark',
                                             'verwaltung', 'lohn', 'material', 'lnb', 'projektmanager', 'unterkunft', 'fahrgemeinschaft', 'qm']::text[]));
$$;
revoke all on function public.n3_prognose_ist_an() from public, anon, authenticated;
grant execute on function public.n3_prognose_ist_an() to service_role;
revoke all on function public.n3_prognose_ist_darf() from public, anon;
grant execute on function public.n3_prognose_ist_darf() to authenticated, service_role;

-- la lecture directe : la même règle (policy posée une fois ; rejouable sans DROP)
do $po$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'n3_prognose_ist' and policyname = 'n3_prognose_ist_lesen') then
    create policy n3_prognose_ist_lesen on public.n3_prognose_ist for select to authenticated using (public.n3_prognose_ist_darf());
  end if;
end
$po$;

-- ② l'écriture : une photographie par (année, KW, genre, jour) ---------------------------------------------------------
create or replace function public.n3_prognose_ist_merken(p_art text, p_zeilen jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid := auth.uid();
  v_heute date := (now() at time zone 'Europe/Berlin')::date;
  z jsonb;
  v_jahr int; v_kw int; v_montag date;
  v_neu int := 0; v_n int;
begin
  if not public.n3_prognose_ist_an() then raise exception 'Ausgeschaltet' using errcode = '55000'; end if;
  if ich is null or not public.n3_prognose_ist_darf() then raise exception 'Nur für das Büro' using errcode = '42501'; end if;
  if p_art is null or p_art not in ('abdeckung', 'abwesenheit') or jsonb_typeof(p_zeilen) is distinct from 'array'
     or jsonb_array_length(p_zeilen) > 8 then
    raise exception 'Ungültige Angabe' using errcode = '22023';
  end if;
  for z in select * from jsonb_array_elements(p_zeilen) loop
    if jsonb_typeof(z) is distinct from 'object' or jsonb_typeof(z -> 'iso_jahr') is distinct from 'number' or jsonb_typeof(z -> 'kw') is distinct from 'number'
       or jsonb_typeof(z -> 'werte') is distinct from 'object' or length((z -> 'werte')::text) > 4000 then
      raise exception 'Ungültige Angabe' using errcode = '22023';
    end if;
    v_jahr := (z ->> 'iso_jahr')::numeric::int; v_kw := (z ->> 'kw')::numeric::int;
    if v_jahr not between 2020 and 2100 or v_kw not between 1 and 53 then raise exception 'Ungültige Woche' using errcode = '22023'; end if;
    v_montag := to_date(format('%s-%s-1', v_jahr, v_kw), 'IYYY-IW-ID');
    if extract(isoyear from v_montag)::int <> v_jahr or extract(week from v_montag)::int <> v_kw
       or v_montag <= v_heute or v_montag > v_heute + 42 then
      raise exception 'Ungültige Woche' using errcode = '22023';
    end if;
  end loop;
  for z in select * from jsonb_array_elements(p_zeilen) loop
    v_jahr := (z ->> 'iso_jahr')::numeric::int; v_kw := (z ->> 'kw')::numeric::int;
    insert into public.n3_prognose_ist (iso_jahr, kw, art, genommen_am, montag, werte, genommen_von)
    values (v_jahr, v_kw, p_art, v_heute, to_date(format('%s-%s-1', v_jahr, v_kw), 'IYYY-IW-ID'), z -> 'werte', ich)
    on conflict (iso_jahr, kw, art, genommen_am) do nothing;
    get diagnostics v_n = row_count;
    v_neu := v_neu + v_n;
  end loop;
  return jsonb_build_object('tag', v_heute, 'neu', v_neu);
end;
$$;
revoke all on function public.n3_prognose_ist_merken(text, jsonb) from public, anon;
grant execute on function public.n3_prognose_ist_merken(text, jsonb) to authenticated, service_role;

-- ③ la lecture : les photographies des semaines passées (et de la semaine en cours) -------------------------------------
create or replace function public.n3_prognose_ist_lesen(p_wochen int default 6)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_heute date := (now() at time zone 'Europe/Berlin')::date;
  v_mo date;
  v_w int := least(greatest(coalesce(p_wochen, 6), 1), 12);
begin
  if not public.n3_prognose_ist_an() then raise exception 'Ausgeschaltet' using errcode = '55000'; end if;
  if auth.uid() is null or not public.n3_prognose_ist_darf() then raise exception 'Nur für das Büro' using errcode = '42501'; end if;
  v_mo := v_heute - (extract(isodow from v_heute)::int - 1);
  return jsonb_build_object('heute', v_heute, 'zeilen', coalesce((
    select jsonb_agg(jsonb_build_object('iso_jahr', p.iso_jahr, 'kw', p.kw, 'art', p.art, 'genommen_am', p.genommen_am,
                                        'montag', p.montag, 'werte', p.werte) order by p.montag, p.art, p.genommen_am)
      from public.n3_prognose_ist p
     where p.montag >= v_mo - 7 * v_w and p.montag <= v_mo), '[]'::jsonb));
end;
$$;
revoke all on function public.n3_prognose_ist_lesen(int) from public, anon;
grant execute on function public.n3_prognose_ist_lesen(int) to authenticated, service_role;
