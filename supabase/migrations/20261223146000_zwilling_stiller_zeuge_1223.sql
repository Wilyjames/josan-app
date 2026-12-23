-- =============================================================================
-- 20261223146000 · C2-BAUSTELLE-GANZ (23.12.2026, compte 2) — UN TÉMOIN MUET NE RETIENT PLUS UN CAS RÉGLÉ.
-- ÉCRITE SEULEMENT : COORD2 la pose.
--
-- CONSTAT (app montée) : un fait du Kompass reste ouvert tant qu'UN compte l'a signalé et ne l'a pas retiré. La GF ouvre l'app le matin,
--   la ferme à midi ; à 16 h la Verwaltung renouvelle et contrôle le SiPo-Schein : son navigateur retire le cas, mais il reste ouvert au
--   nom de la GF. « Nachweis läuft vor einer geplanten Schicht ab » restait donc en tête de la Lage, sans rien à y faire.
-- CORRECTIF : quand un témoin RETIRE un fait qu'il voyait lui-même, les autres témoins muets depuis plus de 45 minutes ne comptent plus
--   pour ce fait-là. Un navigateur ouvert se redit toutes les 30 minutes (PULS_MS, zustand.js) : 45 minutes sans un mot = fermé.
--   Un témoin qui vient de fermer l'app n'est pas encore muet : le retrait est retenu (zwilling_rueckzug) et rejugé aux passages suivants
--   de n'importe quel compte ; il ferme le fait si personne ne l'a redit depuis et que tous ses témoins sont muets.
--   S'il revient et voit encore le cas, il le rouvre à son premier passage, comme aujourd'hui.
-- CE QUI NE CHANGE PAS : zwilling_fakten_melden (aucune ligne touchée), les faits que personne n'a retirés, les témoins actifs, les faits
--   des autres sources (netz, assistent, ereignis), les droits. Rien n'est effacé.
-- COÛT : une ligne par compte, écrite au plus une fois par minute ; le rejugement ne lit que les retraits en attente, au même rythme.
-- ROLLBACK : supabase/rollback/20261223146000_zwilling_stiller_zeuge_1223_inverse.sql
-- BANC : src/__tests__/c2-parcours-1222/c2-stiller-zeuge-1223-pglite.test.js
-- =============================================================================
create table if not exists public.zwilling_zeuge (
  profil_id uuid primary key,
  zuletzt   timestamptz not null default now()
);
comment on table public.zwilling_zeuge is 'C2 (23.12.2026) : wann ein Konto zuletzt Fakten des Kompass gemeldet hat. Nur über Trigger.';
alter table public.zwilling_zeuge enable row level security;
revoke all on table public.zwilling_zeuge from public, anon, authenticated;

-- Les témoins d'avant la pose comptent comme vus maintenant : rien ne se ferme d'un coup.
insert into public.zwilling_zeuge (profil_id, zuletzt)
select distinct m, now() from public.zwilling_fakten z cross join lateral unnest(z.melder) m where z.offen and m is not null
on conflict (profil_id) do nothing;

create table if not exists public.zwilling_rueckzug (
  fakt_id text primary key,   -- wie zwilling_fakten.id ; ohne Fremdschlüssel : die Leerung der Übungswelt braucht keine Reihenfolge
  am      timestamptz not null default now()
);
comment on table public.zwilling_rueckzug is 'C2 (23.12.2026) : ein Zeuge sieht den Fakt nicht mehr, andere stehen noch dafür. Nur über Trigger.';
alter table public.zwilling_rueckzug enable row level security;
revoke all on table public.zwilling_rueckzug from public, anon, authenticated;

-- la classe des deux tables, dans la migration qui les crée (garde ① wache1-jede-tabelle-sagt-ihre-klasse)
do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('zwilling_zeuge', 'betrieb', 'C2 (23.12.) : letzter Durchgang je Konto, wie zwilling_melde_puls; bildet sich beim ersten Durchlauf neu.', null, 0),
      ('zwilling_rueckzug', 'betrieb', 'C2 (23.12.) : ein Zeuge sieht den Fakt nicht mehr; folgt zwilling_fakten.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;

create or replace function public.zwilling_zeuge_merken()
returns trigger language plpgsql security definer set search_path = '' as $$
declare ich uuid := auth.uid(); n int;
begin
  if ich is null then return null; end if;
  insert into public.zwilling_zeuge as z (profil_id, zuletzt) values (ich, now())
  on conflict (profil_id) do update set zuletzt = excluded.zuletzt where z.zuletzt < now() - interval '1 minute';
  get diagnostics n = row_count;
  if n = 0 then return null; end if;   -- höchstens einmal pro Minute und Konto (auch : kein zweites Mal durch das eigene Update unten)
  -- « skip locked » : wer gerade selbst meldet, wird nicht aufgehalten (kein gegenseitiges Warten) ; der nächste Durchgang holt es nach.
  update public.zwilling_fakten z
     set melder = '{}', offen = false, geschlossen_am = now(), ende = case when public.v2_ueberwachung_an() then 'nicht_mehr_gemeldet' else z.ende end
   where z.id in (
     select f.id from public.zwilling_rueckzug r join public.zwilling_fakten f on f.id = r.fakt_id
      where f.offen and f.letzte_am <= r.am
        and not exists (select 1 from public.zwilling_zeuge w where w.profil_id = any (f.melder) and w.zuletzt >= now() - interval '45 minutes')
      order by f.id for no key update of f skip locked);
  return null;
end $$;
revoke all on function public.zwilling_zeuge_merken() from public, anon, authenticated;

create or replace function public.zwilling_stiller_zeuge()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  new.melder := array(
    select m from unnest(new.melder) with ordinality u(m, nr)
     where exists (select 1 from public.zwilling_zeuge z where z.profil_id = u.m and z.zuletzt >= now() - interval '45 minutes')
     order by nr);
  if cardinality(new.melder) > 0 then
    insert into public.zwilling_rueckzug as r (fakt_id, am) values (new.id, now()) on conflict (fakt_id) do update set am = excluded.am;
  end if;
  return new;
end $$;
revoke all on function public.zwilling_stiller_zeuge() from public, anon, authenticated;

drop trigger if exists zwilling_zeuge_merken_trg on public.zwilling_fakten;
create trigger zwilling_zeuge_merken_trg after insert or update on public.zwilling_fakten
  for each statement execute function public.zwilling_zeuge_merken();

-- Seulement un retrait d'un fait du Kompass encore ouvert, avec d'autres témoins.
drop trigger if exists zwilling_stiller_zeuge_trg on public.zwilling_fakten;
create trigger zwilling_stiller_zeuge_trg before update of melder on public.zwilling_fakten
  for each row when (new.quelle = 'kompass' and new.offen and cardinality(new.melder) > 0 and cardinality(new.melder) < cardinality(old.melder))
  execute function public.zwilling_stiller_zeuge();
