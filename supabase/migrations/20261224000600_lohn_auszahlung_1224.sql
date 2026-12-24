-- ============================================================
-- 20261224000600 · Z4 (24.12.2026) — « LOHN BEZAHLT » : LA CONFIRMATION, PAR MOIS ET PAR PERSONNE. PAS POSÉE (COORD2 seul pose).
-- Constat : l'app ne garde nulle part si le salaire d'un mois est parti. L'étape existe dans l'Ablauf « Monatsabschluss Stunden und Lohn »
--   (étape 6, Administrator), sans date ni personne.
-- Pose (rejouable) : ① une table, jamais effacée : une confirmation reprise reste, avec qui et pourquoi ; ② trois portes : lire (Lohn,
--   Geschäftsführung, Administrator : ceux qui ont la feuille du Lohn-Monat et ses personnes), confirmer et reprendre (Administrator seul).
-- Aucun montant n'est recopié ici. Aucun droit existant ne change. Aucun virement ne part : Lexoffice reste à la main.
-- Tant que la clé zwilling:lohn_kette_1223 est éteinte, l'app n'appelle rien.
-- Inverse : supabase/rollback/20261224000600_lohn_auszahlung_1224_inverse.sql. Banc : src/modules/lohn/__tests__/lohn-auszahlung-1224-pglite.test.js.
-- ============================================================
create table if not exists public.lohn_auszahlungen (
  id               uuid primary key default gen_random_uuid(),
  monat            text not null check (public.ist_monat(monat)),
  person           text not null check (char_length(person) between 1 and 200),
  bezahlt_am       date not null,
  bestaetigt_von   uuid not null,
  bestaetigt_name  text not null,
  bestaetigt_ts    timestamptz not null default now(),
  zurueck_von      uuid,
  zurueck_name     text,
  zurueck_ts       timestamptz,
  zurueck_grund    text,
  constraint lohn_auszahlungen_zurueck check (
    (zurueck_ts is null and zurueck_von is null and zurueck_grund is null)
    or (zurueck_ts is not null and zurueck_von is not null and nullif(btrim(zurueck_grund), '') is not null))
);
create unique index if not exists lohn_auszahlungen_gilt on public.lohn_auszahlungen (monat, person) where zurueck_ts is null;
comment on table public.lohn_auszahlungen is '24.12.2026 · « Lohn bezahlt » par mois et par personne, confirmé par l''Administrator. Aucun montant. Une reprise reste écrite.';
comment on column public.lohn_auszahlungen.person is 'La même clé que la Freigabe : la fiche du Mitarbeiter, ou son nom si la ligne de paie n''a pas de fiche.';
alter table public.lohn_auszahlungen enable row level security;
revoke all on table public.lohn_auszahlungen from public, anon, authenticated;
grant select, insert, update, delete on table public.lohn_auszahlungen to service_role;

-- qui agit : un compte actif du bureau avec l'un de ces profils ; rend son id
create or replace function public.lohn_auszahlung_garde(p_profile text[])
returns uuid language plpgsql stable security definer set search_path = '' as $$
declare ich uuid := auth.uid();
begin
  if ich is null or not (public.zwilling_konto_profile(ich) && p_profile) then
    raise exception 'Dafür fehlt das Recht' using errcode = '42501';
  end if;
  return ich;
end;
$$;

-- la dernière écriture de chaque personne, depuis p_ab (vide : 13 mois)
create or replace function public.lohn_auszahlungen_lesen(p_ab text default null)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare v_ab text := coalesce(p_ab, to_char((now() at time zone 'Europe/Berlin') - interval '13 months', 'YYYY-MM'));
begin
  perform public.lohn_auszahlung_garde(array['lohn', 'chefin', 'master']);
  return coalesce((
    select jsonb_agg(jsonb_build_object('monat', z.monat, 'person', z.person, 'bezahlt_am', z.bezahlt_am, 'von', z.bestaetigt_name, 'ts', z.bestaetigt_ts,
                       'zurueck_ts', z.zurueck_ts, 'zurueck_von', z.zurueck_name, 'zurueck_grund', z.zurueck_grund) order by z.monat, z.person)
      from (select distinct on (a.monat, a.person) a.* from public.lohn_auszahlungen a where a.monat >= v_ab
             order by a.monat, a.person, (a.zurueck_ts is null) desc, a.bestaetigt_ts desc) z), '[]'::jsonb);
end;
$$;

-- confirmer pour une ou plusieurs personnes ; déjà confirmée : laissée telle quelle et comptée
create or replace function public.lohn_auszahlung_bestaetigen(p_monat text, p_personen text[], p_bezahlt_am date)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid := public.lohn_auszahlung_garde(array['master']);
  v_heute date := (now() at time zone 'Europe/Berlin')::date;
  v_name text; v_alle int; v_neu int;
begin
  if not coalesce(public.ist_monat(p_monat), false) then raise exception 'Monat fehlt' using errcode = '22023'; end if;
  if p_bezahlt_am is null or p_bezahlt_am < (p_monat || '-01')::date or p_bezahlt_am > v_heute then
    raise exception 'Der Tag der Zahlung liegt nicht zwischen dem Monatsanfang und heute' using errcode = '22023';
  end if;
  select count(distinct btrim(x)) into v_alle from unnest(coalesce(p_personen, '{}'::text[])) x where nullif(btrim(x), '') is not null;
  if v_alle < 1 or v_alle > 1000 then raise exception 'Keine Person gewählt' using errcode = '22023'; end if;
  select coalesce(nullif(btrim(public.team_anzeige_name(p.name, p.email)), ''), 'Administrator') into v_name from public.profiles p where p.id = ich;
  insert into public.lohn_auszahlungen (monat, person, bezahlt_am, bestaetigt_von, bestaetigt_name)
  select p_monat, y.person, p_bezahlt_am, ich, coalesce(v_name, 'Administrator')
    from (select distinct btrim(x) person from unnest(p_personen) x where nullif(btrim(x), '') is not null) y order by 2
  on conflict (monat, person) where zurueck_ts is null do nothing;
  get diagnostics v_neu = row_count;
  return jsonb_build_object('neu', v_neu, 'schon', v_alle - v_neu);
end;
$$;

-- reprendre : la ligne reste, avec qui et pourquoi
create or replace function public.lohn_auszahlung_zuruecknehmen(p_monat text, p_personen text[], p_grund text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid := public.lohn_auszahlung_garde(array['master']);
  g text := btrim(coalesce(p_grund, '')); v_name text; v_n int;
begin
  if char_length(g) < 3 or char_length(g) > 300 then raise exception 'Grund fehlt (3 bis 300 Zeichen)' using errcode = '22023'; end if;
  select coalesce(nullif(btrim(public.team_anzeige_name(p.name, p.email)), ''), 'Administrator') into v_name from public.profiles p where p.id = ich;
  update public.lohn_auszahlungen a set zurueck_von = ich, zurueck_name = coalesce(v_name, 'Administrator'), zurueck_ts = now(), zurueck_grund = g
   where a.monat = p_monat and a.zurueck_ts is null and a.person = any (select btrim(x) from unnest(coalesce(p_personen, '{}'::text[])) x);
  get diagnostics v_n = row_count;
  return jsonb_build_object('zurueck', v_n);
end;
$$;
revoke all on function public.lohn_auszahlung_garde(text[]) from public, anon, authenticated;
revoke all on function public.lohn_auszahlungen_lesen(text) from public, anon;
revoke all on function public.lohn_auszahlung_bestaetigen(text, text[], date) from public, anon;
revoke all on function public.lohn_auszahlung_zuruecknehmen(text, text[], text) from public, anon;
grant execute on function public.lohn_auszahlung_garde(text[]) to service_role;
grant execute on function public.lohn_auszahlungen_lesen(text) to authenticated, service_role;
grant execute on function public.lohn_auszahlung_bestaetigen(text, text[], date) to authenticated, service_role;
grant execute on function public.lohn_auszahlung_zuruecknehmen(text, text[], text) to authenticated, service_role;

-- la classe (sauvegarde, werksreset, wache1)
do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('lohn_auszahlungen', 'betrieb', 'Z4 (24.12) : Bestätigung « Lohn bezahlt » je Monat und Person, ohne Betrag; eine Rücknahme bleibt stehen.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;
