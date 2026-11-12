-- =============================================================================
-- T37 (12.11.2026) — LA PORTE ArbZG À L'ÉCRITURE DU PLAN, CÔTÉ SERVEUR.
--
-- Le même contrôle que le client (src/lib/arbzgSchreiben.js) : à l'écriture
-- d'une Schicht (schichten : datum/von/bis/status changés ; zuweisungen :
-- personne posée ou changée), la journée de la personne ne dépasse pas
-- 10 h (600 min) et chaque repos dont ce jour est un BORD fait au moins
-- 11 h (660 min). Sinon : refus (exception, la transaction ne passe pas).
--
-- L'EXCEPTION est celle de la Geschäftsführung (drole « chefin ») : une ligne
-- de public.arbzg_ausnahmen, posée par arbzg_ausnahme_setzen (motif écrit,
-- base légale nommée, auteur = la session) AVANT le geste. La table EST la
-- trace : aucun UPDATE, aucun DELETE, aucune fonction qui en retire.
--
-- INTERRUPTEUR app_config.read_from ->> 'planung:arbzg_streng' = 'an',
-- STANDARD AUS : absent ou autre valeur → les déclencheurs rendent sans rien
-- lire. Rien n'est écrit dans app_config ici.
--
-- Rejouable : create ... if not exists, create or replace, drop trigger if exists.
-- ROLLBACK : retirer la clé (AUS) suffit ; sinon drop des deux déclencheurs.
-- =============================================================================

create table if not exists public.arbzg_ausnahmen (
  id               uuid primary key default gen_random_uuid(),
  mitarbeiter_id   uuid not null references public.mitarbeiter (id),
  datum            date not null,
  grund            text not null check (btrim(grund) <> ''),
  rechtsgrundlage  text not null check (btrim(rechtsgrundlage) <> ''),
  von              uuid,
  von_drole        text not null,
  angelegt_am      timestamptz not null default now()
);
create index if not exists arbzg_ausnahmen_ma_tag_idx on public.arbzg_ausnahmen (mitarbeiter_id, datum);
alter table public.arbzg_ausnahmen enable row level security;
revoke all on table public.arbzg_ausnahmen from public, anon, authenticated;
grant select on table public.arbzg_ausnahmen to authenticated;
drop policy if exists arbzg_ausnahmen_lesen on public.arbzg_ausnahmen;
create policy arbzg_ausnahmen_lesen on public.arbzg_ausnahmen for select to authenticated
  using (public.app_state_drole() is not null);

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('arbzg_ausnahmen', 'betrieb',
        'T37 (12.11.2026) : Spur der ArbZG-Ausnahmen der Geschäftsführung ; nur arbzg_ausnahme_setzen schreibt, nichts wird gelöscht.',
        null)
on conflict (tabelle) do nothing;

create or replace function public.arbzg_streng_an()
returns boolean
language sql stable security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'planung:arbzg_streng' = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$$;

-- Les règles refusées pour (personne, jour) : 'tag_plafond', 'ruhe'. Vide = frei.
create or replace function public.arbzg_tag_befund(p_ma uuid, p_datum date)
returns text[]
language sql stable security definer
set search_path = public, pg_temp
as $$
  with s as (
    select distinct sc.id, sc.datum,
           (sc.datum + sc.von) as beginn,
           (sc.datum + sc.bis + case when sc.bis <= sc.von then interval '1 day' else interval '0' end) as ende
      from public.zuweisungen z
      join public.schichten sc on sc.id = z.schicht_id
     where z.mitarbeiter_id = p_ma
       and sc.von is not null and sc.bis is not null
       and sc.status in ('geplant', 'bestaetigt', 'abgeschlossen')
       and sc.datum between p_datum - 2 and p_datum + 2
  ), f as (
    select s.*, lag(s.ende) over (order by s.beginn, s.id) as vorher_ende,
                lag(s.datum) over (order by s.beginn, s.id) as vorher_datum
      from s
  )
  select array_remove(array[
    case when (select coalesce(sum(extract(epoch from (ende - beginn)) / 60), 0) from s where datum = p_datum) > 600
         then 'tag_plafond' end,
    case when exists (select 1 from f
                       where f.vorher_ende is not null
                         and (f.datum = p_datum or f.vorher_datum = p_datum)
                         and extract(epoch from (f.beginn - f.vorher_ende)) / 60 < 660)
         then 'ruhe' end
  ], null);
$$;

create or replace function public.arbzg_tag_pruefen(p_ma uuid, p_datum date)
returns void
language plpgsql stable security definer
set search_path = public, pg_temp
as $$
declare r text[];
begin
  if p_ma is null or p_datum is null then return; end if;
  r := public.arbzg_tag_befund(p_ma, p_datum);
  if coalesce(array_length(r, 1), 0) = 0 then return; end if;
  if exists (select 1 from public.arbzg_ausnahmen a where a.mitarbeiter_id = p_ma and a.datum = p_datum) then return; end if;
  raise exception 'ArbZG: Speichern verweigert (%, %)', p_datum, array_to_string(r, ', ')
    using errcode = 'P0001', hint = 'arbzg_streng';
end $$;

create or replace function public.arbzg_zuweisung_tor()
returns trigger
language plpgsql security definer
set search_path = public, pg_temp
as $$
begin
  if not public.arbzg_streng_an() then return null; end if;
  perform public.arbzg_tag_pruefen(new.mitarbeiter_id, (select sc.datum from public.schichten sc where sc.id = new.schicht_id));
  return null;
end $$;

create or replace function public.arbzg_schicht_tor()
returns trigger
language plpgsql security definer
set search_path = public, pg_temp
as $$
declare z record;
begin
  if not public.arbzg_streng_an() then return null; end if;
  for z in select distinct mitarbeiter_id from public.zuweisungen where schicht_id = new.id loop
    perform public.arbzg_tag_pruefen(z.mitarbeiter_id, new.datum);
  end loop;
  return null;
end $$;

-- DIFFÉRÉS : la semaine s'écrit en plusieurs lignes d'une transaction ; le
-- jugement porte sur l'état final, pas sur une ligne à mi-chemin.
drop trigger if exists arbzg_zuweisung_tor on public.zuweisungen;
create constraint trigger arbzg_zuweisung_tor
  after insert or update of schicht_id, mitarbeiter_id on public.zuweisungen
  deferrable initially deferred
  for each row execute function public.arbzg_zuweisung_tor();

drop trigger if exists arbzg_schicht_tor on public.schichten;
create constraint trigger arbzg_schicht_tor
  after update of datum, von, bis, status on public.schichten
  deferrable initially deferred
  for each row
  when (old.datum is distinct from new.datum or old.von is distinct from new.von
        or old.bis is distinct from new.bis or old.status is distinct from new.status)
  execute function public.arbzg_schicht_tor();

-- L'exception GF : la seule porte d'écriture de la trace.
create or replace function public.arbzg_ausnahme_setzen(p_mitarbeiter uuid, p_datum date, p_grund text, p_rechtsgrundlage text)
returns uuid
language plpgsql security definer
set search_path = public, pg_temp
as $$
declare d text := public.app_state_drole(); i uuid;
begin
  if d is distinct from 'chefin' then
    raise exception 'Eine ArbZG-Ausnahme kann nur die Geschäftsführung setzen.' using errcode = '42501';
  end if;
  if btrim(coalesce(p_grund, '')) = '' then
    raise exception 'Eine Ausnahme braucht ihre schriftliche Begründung.' using errcode = '22023';
  end if;
  if btrim(coalesce(p_rechtsgrundlage, '')) = '' then
    raise exception 'Eine Ausnahme braucht die Angabe ihrer Rechtsgrundlage.' using errcode = '22023';
  end if;
  insert into public.arbzg_ausnahmen (mitarbeiter_id, datum, grund, rechtsgrundlage, von, von_drole)
  values (p_mitarbeiter, p_datum, btrim(p_grund), btrim(p_rechtsgrundlage), auth.uid(), d)
  returning id into i;
  return i;
end $$;

revoke all on function public.arbzg_streng_an() from public, anon;
revoke all on function public.arbzg_tag_befund(uuid, date) from public, anon, authenticated;
revoke all on function public.arbzg_tag_pruefen(uuid, date) from public, anon, authenticated;
revoke all on function public.arbzg_zuweisung_tor() from public, anon, authenticated;
revoke all on function public.arbzg_schicht_tor() from public, anon, authenticated;
revoke all on function public.arbzg_ausnahme_setzen(uuid, date, text, text) from public, anon;
grant execute on function public.arbzg_streng_an() to authenticated;
grant execute on function public.arbzg_ausnahme_setzen(uuid, date, text, text) to authenticated;
