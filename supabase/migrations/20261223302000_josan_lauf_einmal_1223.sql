-- =============================================================================
-- 20261223302000 · JOSAN HANDELN 3 — UN ORDRE NE PART QU'UNE FOIS, SUR UN SEUL APPAREIL (V5 §7.2 ; ordre du Chef : « rien ne part deux fois »)
-- =============================================================================
-- CONSTAT : le livre des ordres voyage avec le compte depuis 20261112420100, donc le même brouillon « wartet auf Ja » se voit au
--  bureau ET au téléphone. Rien n'empêchait les deux « Ja » de partir : la fusion des listes ne juge qu'après coup.
-- CE QUE ÇA POSE, sous read_from["josan:zwilling_eins_1223"] = 'an' (sinon 42501, le client ne l'appelle pas) :
--  table josan_lauf (une ligne par compte et par brouillon) ; josan_lauf_nehmen : le premier appel reçoit { genommen: true }, tous les
--  suivants { genommen: false } avec l'heure et le résultat du premier ; josan_lauf_melden : le résultat, une fois.
-- Aucune donnée de la maison dedans : le titre de l'ordre, son heure, son résultat. RLS active, aucun droit direct.
-- INVERSE : supabase/rollback/20261223302000_josan_lauf_einmal_1223_inverse.sql. Rejouable. Aucun DELETE.
-- BANC : src/__tests__/josan-handeln-1223/lauf-pglite.test.js
-- =============================================================================

create table if not exists public.josan_lauf (
  profil       uuid        not null references public.profiles (id) on delete cascade,
  schluessel   text        not null check (char_length(schluessel) between 1 and 160),
  titel        text        check (titel is null or char_length(titel) <= 200),
  genommen_am  timestamptz not null default now(),
  ok           boolean,
  ausgang_text text        check (ausgang_text is null or char_length(ausgang_text) <= 500),
  gemeldet_am  timestamptz,
  primary key (profil, schluessel)
);
alter table public.josan_lauf enable row level security;
revoke all on table public.josan_lauf from public, anon, authenticated;
grant all on table public.josan_lauf to service_role;
comment on table public.josan_lauf is
  'JOSAN HANDELN (23.12.2026) : quel brouillon de l''assistant a déjà reçu son oui, par compte, pour qu''il ne parte jamais deux fois. Lu et écrit seulement par josan_lauf_nehmen / josan_lauf_melden.';

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('josan_lauf', 'betrieb',
   'JOSAN HANDELN (23.12.2026) : la prise d''un ordre de l''assistant par un appareil du compte, et son résultat. Sans effet sur la paie ni sur le plan.',
   null, 1)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

create or replace function public.josan_lauf_garde(p_schluessel text)
returns uuid language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid := auth.uid();
begin
  if not public.josan_handeln_voll_an() then
    raise exception 'josan:zwilling_eins_1223 ist aus' using errcode = '42501';
  end if;
  if ich is null or not exists (select 1 from public.profiles p where p.id = ich and coalesce(p.aktiv, false)) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if char_length(btrim(coalesce(p_schluessel, ''))) not between 1 and 160 then
    raise exception 'Ungültiger Schlüssel' using errcode = '22023';
  end if;
  return ich;
end $$;
revoke all on function public.josan_lauf_garde(text) from public, anon, authenticated;

create or replace function public.josan_lauf_nehmen(p_schluessel text, p_titel text default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid := public.josan_lauf_garde(p_schluessel);
  n   integer;
begin
  insert into public.josan_lauf (profil, schluessel, titel) values (ich, btrim(p_schluessel), nullif(left(btrim(coalesce(p_titel, '')), 200), ''))
  on conflict (profil, schluessel) do nothing;
  get diagnostics n = row_count;
  if n = 1 then return jsonb_build_object('genommen', true); end if;
  return (select jsonb_build_object('genommen', false, 'seit', l.genommen_am, 'ok', l.ok)
            from public.josan_lauf l where l.profil = ich and l.schluessel = btrim(p_schluessel));
end $$;
revoke all on function public.josan_lauf_nehmen(text, text) from public, anon;
grant execute on function public.josan_lauf_nehmen(text, text) to authenticated;

create or replace function public.josan_lauf_melden(p_schluessel text, p_ok boolean, p_text text default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid := public.josan_lauf_garde(p_schluessel);
  n   integer;
begin
  if p_ok is null then raise exception 'Ausgang fehlt' using errcode = '22023'; end if;
  update public.josan_lauf l set ok = p_ok, ausgang_text = nullif(left(btrim(coalesce(p_text, '')), 500), ''), gemeldet_am = now()
   where l.profil = ich and l.schluessel = btrim(p_schluessel) and l.ok is null;
  get diagnostics n = row_count;
  return jsonb_build_object('gemeldet', n);
end $$;
revoke all on function public.josan_lauf_melden(text, boolean, text) from public, anon;
grant execute on function public.josan_lauf_melden(text, boolean, text) to authenticated;
