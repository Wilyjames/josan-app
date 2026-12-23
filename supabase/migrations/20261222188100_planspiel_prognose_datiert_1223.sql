-- =============================================================================
-- 20261222188100 · C4-PROGNOSE (23.12.2026, compte 4, ligne 44 du contrat direct ; contrôle 4 de la revue du Chef)
--   LES PRÉVISIONS DATÉES : gardées avec leurs hypothèses, comparées à 7, 30 et 90 jours aux résultats réels.
-- Clé NEUVE read_from["planspiel:prognose_datiert_1223"] = "an" (AUS par défaut). Fiche : docs/schalter/planspiel-prognose-datiert-1223.md.
-- ÉCRITE SEULEMENT : COORD2 la pose en staging, puis en prod.
--
-- CONSTAT. Le Planspiel calcule sa prévision au moment où on la regarde et rejoue le passé après coup : rien ne prouve ce qui
--   était annoncé un jour donné. zwilling_prognose_woche garde bien une prévision, mais d'une seule semaine, pour trois Bahnhöfe et
--   sans ses hypothèses.
-- LA RÈGLE, la même que celle de l'écran (plan1222/optimum/prognose.js) : le milieu des 8 dernières semaines lues, au moins 3,
--   fois le nombre de semaines de la portée. Portées : 1, 4 et 13 semaines entières (7, rund 30, rund 90 jours), à partir du
--   lundi SUIVANT : une prévision ne porte jamais sur une semaine déjà commencée.
-- ① public.planspiel_prognose_datiert : une ligne par semaine de prise, Bahnhof et portée. Ce qui était supposé est dans la ligne
--   (`annahmen` : la règle, chaque semaine de base avec sa valeur du jour, les semaines manquantes). JAMAIS modifiée, JAMAIS
--   effacée : un déclencheur refuse, même au serveur.
-- ② planspiel_prognose_festhalten() : le serveur prend la photographie (une par semaine). Personne d'autre ne peut l'appeler, et
--   elle n'accepte aucune date : une prévision ne peut pas être antidatée.
-- ③ planspiel_prognose_datiert_lesen() : les prévisions, et à côté le RÉSULTAT RÉEL lu dans zwilling_kette_woche au moment de la
--   lecture. Il manque une seule semaine : ist = null (« nicht gemessen »), avec le nombre de semaines mesurées ; jamais un 0.
-- ④ RLS : lecture pour le bureau actif (le même droit que la chaîne de l'heure) ; aucune écriture pour personne.
-- ⑤ pg_cron « planspiel-prognose-datiert » du mardi au dimanche, 05:17 UTC (la semaine passée est mesurée le lundi). Clé AUS :
--   rien n'est lu ni écrit.
-- Ni nom, ni montant, ni paie : des heures par Bahnhof de la chaîne.
-- INVERSE : supabase/rollback/20261222188100_planspiel_prognose_datiert_1223_inverse.sql (la table et ses lignes restent). REJOUABLE.
-- BANC : src/modules/zwillingRegler/q2rest/__tests__/prognose-datiert-1223-pglite.test.js
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create table if not exists public.planspiel_prognose_datiert (
  id             bigint generated always as identity primary key,
  woche          date not null check (extract(isodow from woche) = 1),              -- lundi de la semaine où la prévision a été prise
  genommen_am    date not null,
  genommen_um    timestamptz not null default now(),
  glied          int  not null check (glied between 1 and 7),
  horizont_tage  int  not null check (horizont_tage in (7, 30, 90)),
  wochen         int  not null check (wochen = case horizont_tage when 7 then 1 when 30 then 4 else 13 end),
  von            date not null check (von = woche + 7),
  bis            date not null check (bis = von + 7 * wochen - 1),
  stunden        numeric check (stunden >= 0),                                       -- null = noch keine Prognose möglich (Grund in annahmen)
  spanne_von     numeric check (spanne_von >= 0),
  spanne_bis     numeric check (spanne_bis >= spanne_von),
  einfach        numeric check (einfach >= 0),                                       -- zum Vergleich: „wie die letzte gelesene Woche“
  annahmen       jsonb not null check (jsonb_typeof(annahmen) = 'object' and length(annahmen::text) <= 4000),
  regel_version  text not null check (length(regel_version) between 1 and 60),
  check (genommen_am between woche and woche + 6),
  unique (woche, glied, horizont_tage)
);
comment on table public.planspiel_prognose_datiert is
  'C4 (23.12.2026) : les prévisions datées de la chaîne de l''heure (7, 30, 90 jours) avec leurs hypothèses. Écrites une fois par le serveur, jamais modifiées, jamais effacées.';

-- la classe, dans la migration qui crée la table : « system » comme audit_kette (jamais effacée). « betrieb » ferait échouer la sortie
-- d'usine, qui efface les tables de saisie : le déclencheur ci-dessous le refuse.
do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('planspiel_prognose_datiert', 'system', 'C4 (23.12.2026) : datierte Prognosen der Stundenkette mit ihren Annahmen, nur anhängen. Ein Nachweis : nie geändert, nie gelöscht.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;

create or replace function public.planspiel_prognose_datiert_fest()
returns trigger language plpgsql set search_path = '' as $$
begin
  raise exception 'Eine festgehaltene Prognose wird nie geändert und nie gelöscht' using errcode = '55000';
end;
$$;
revoke all on function public.planspiel_prognose_datiert_fest() from public, anon, authenticated;
drop trigger if exists planspiel_prognose_datiert_fest on public.planspiel_prognose_datiert;
create trigger planspiel_prognose_datiert_fest before update or delete or truncate on public.planspiel_prognose_datiert
  for each statement execute function public.planspiel_prognose_datiert_fest();

create or replace function public.planspiel_prognose_datiert_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'planspiel:prognose_datiert_1223' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.planspiel_prognose_datiert_an() from public, anon, authenticated;

-- le droit de lire : un compte actif du bureau (la même règle que zwilling_kette_woche_lesen)
create or replace function public.planspiel_prognose_datiert_darf()
returns boolean language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null and cardinality(public.zwilling_konto_profile(auth.uid())) > 0;
$$;
revoke all on function public.planspiel_prognose_datiert_darf() from public, anon;
grant execute on function public.planspiel_prognose_datiert_darf() to authenticated, service_role;

-- ④ ---------------------------------------------------------------------------
alter table public.planspiel_prognose_datiert enable row level security;
revoke all on table public.planspiel_prognose_datiert from public, anon, authenticated, service_role;
grant select on table public.planspiel_prognose_datiert to authenticated, service_role;
drop policy if exists planspiel_prognose_datiert_lesen on public.planspiel_prognose_datiert;
create policy planspiel_prognose_datiert_lesen on public.planspiel_prognose_datiert
  for select to authenticated using ((select public.planspiel_prognose_datiert_darf()));

-- ② ---------------------------------------------------------------------------
create or replace function public.planspiel_prognose_festhalten()
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_heute date := (now() at time zone 'Europe/Berlin')::date;
  v_mo date := v_heute - (extract(isodow from v_heute)::int - 1);
  v_neu int;
begin
  if not public.planspiel_prognose_datiert_an() then return jsonb_build_object('an', false, 'neu', 0); end if;
  with basis as (      -- les 8 dernières semaines CLOSES et lues de chaque Bahnhof
    select x.* from (
      select w.glied, w.montag, w.stunden, row_number() over (partition by w.glied order by w.montag desc) r
        from public.zwilling_kette_woche w where w.montag < v_mo and w.stunden is not null) x where x.r <= 8
  ), kern as (
    select g.glied, count(b.montag)::int n, percentile_cont(0.5) within group (order by b.stunden::float8)::numeric mitte, min(b.stunden) klein, max(b.stunden) gross,
           max(b.stunden) filter (where b.r = 1) letzte, min(b.montag) erste,
           coalesce(jsonb_agg(jsonb_build_array(b.montag, b.stunden) order by b.montag) filter (where b.montag is not null), '[]'::jsonb) liste
      from generate_series(1, 7) g(glied) left join basis b on b.glied = g.glied group by g.glied
  )
  insert into public.planspiel_prognose_datiert (woche, genommen_am, glied, horizont_tage, wochen, von, bis, stunden, spanne_von, spanne_bis, einfach, annahmen, regel_version)
  select v_mo, v_heute, k.glied, h.tage, h.w, v_mo + 7, v_mo + 7 + 7 * h.w - 1,
         case when k.n >= 3 then round(k.mitte * h.w, 1) end, case when k.n >= 3 then round(k.klein * h.w, 1) end,
         case when k.n >= 3 then round(k.gross * h.w, 1) end, case when k.n >= 1 then round(k.letzte * h.w, 1) end,
         jsonb_build_object('basis', k.liste, 'gelesen', k.n, 'mindestens', 3, 'fenster', 8,
           'fehlend', coalesce((select jsonb_agg(d::date order by d) from generate_series(k.erste::timestamp, (v_mo - 7)::timestamp, interval '7 days') d
                                 where not exists (select 1 from public.zwilling_kette_woche w where w.glied = k.glied and w.montag = d::date and w.stunden is not null)), '[]'::jsonb)),
         'mitte8/1'
    from kern k cross join (values (7, 1), (30, 4), (90, 13)) h(tage, w)
  on conflict (woche, glied, horizont_tage) do nothing;
  get diagnostics v_neu = row_count;
  return jsonb_build_object('an', true, 'woche', v_mo, 'neu', v_neu);
end;
$$;
comment on function public.planspiel_prognose_festhalten() is
  'C4 (23.12.2026) : prend la prévision de la semaine (7 Bahnhöfe × 7, 30, 90 jours), une fois. Aucune date acceptée. Clé AUS : rien. Seul le job l''appelle.';
revoke all on function public.planspiel_prognose_festhalten() from public, anon, authenticated, service_role;

-- ③ ---------------------------------------------------------------------------
create or replace function public.planspiel_prognose_datiert_lesen(p_wochen int default 26)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_mo date := public.zwilling_montag_heute();
  v_w int := least(greatest(coalesce(p_wochen, 26), 1), 104);
begin
  if not public.planspiel_prognose_datiert_darf() then raise exception 'Nur für das Büro' using errcode = '42501'; end if;
  if not public.planspiel_prognose_datiert_an() then raise exception 'Ausgeschaltet' using errcode = '55000'; end if;
  return jsonb_build_object('heute', (now() at time zone 'Europe/Berlin')::date, 'montag_heute', v_mo, 'zeilen', coalesce((
    select jsonb_agg(jsonb_build_object('woche', p.woche, 'genommen_am', p.genommen_am, 'genommen_um', p.genommen_um, 'glied', p.glied, 'horizont', p.horizont_tage,
             'wochen', p.wochen, 'von', p.von, 'bis', p.bis, 'stunden', p.stunden, 'spanne_von', p.spanne_von, 'spanne_bis', p.spanne_bis, 'einfach', p.einfach,
             'annahmen', p.annahmen, 'regel', p.regel_version,
             'faellig', p.bis < v_mo, 'gemessen', i.n, 'ist', case when p.bis < v_mo and i.n = p.wochen then i.summe end,
             'ist_am', case when p.bis < v_mo and i.n = p.wochen then i.am end, 'berichtigt', i.korr) order by p.woche desc, p.horizont_tage, p.glied)
      from public.planspiel_prognose_datiert p
      cross join lateral (select count(w.stunden)::int n, sum(w.stunden) summe, max(w.geschrieben_am) am,
                                 (select count(*)::int from public.zwilling_kette_woche_verlauf v where v.glied = p.glied and v.montag between p.von and p.bis) korr
                            from public.zwilling_kette_woche w where w.glied = p.glied and w.montag between p.von and p.bis and w.montag < v_mo) i
     where p.woche >= v_mo - 7 * v_w), '[]'::jsonb));
end;
$$;
comment on function public.planspiel_prognose_datiert_lesen(int) is
  'C4 (23.12.2026) : les prévisions datées, leurs hypothèses, et le résultat réel de la chaîne mesurée (null tant qu''une semaine manque). Bureau. Lecture seule.';
revoke all on function public.planspiel_prognose_datiert_lesen(int) from public, anon, authenticated;
grant execute on function public.planspiel_prognose_datiert_lesen(int) to authenticated, service_role;

-- ⑤ ---------------------------------------------------------------------------
do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then
    perform cron.schedule('planspiel-prognose-datiert', '17 5 * * 0,2-6', $job$ select public.planspiel_prognose_festhalten() $job$);
  else
    raise notice 'pg_cron absent — job "planspiel-prognose-datiert" à planifier au staging/prod.';
  end if;
end $$;
