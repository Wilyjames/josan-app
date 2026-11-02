-- =============================================================================
-- 20260913100000_k3_sicherung_der_tabellen.sql : LA PHOTO ATTEINT LES TABLES
-- =============================================================================
-- « une restauration REND l'etat de la photo, entierement et sans exception »
-- (src/lib/backup.js:12 a 15). La phrase est bonne. Elle etait ecrite pour un
-- monde a un seul etage. On lui donne le second.

create table if not exists public.sicherung_tabellen (
  id           uuid primary key default gen_random_uuid(),
  sicherung_id uuid not null references public.sicherungen(id) on delete cascade,
  tabelle      text not null references public.tabellen_klassen(tabelle),
  anzahl       int  not null,
  zeilen       jsonb not null,
  erstellt_am  timestamptz not null default now(),
  unique (sicherung_id, tabelle)
);
comment on table public.sicherung_tabellen is
  'Une photo par table de saisie. Sans elle, vider les tables serait irreversible.';

alter table public.sicherung_tabellen enable row level security;
-- Aucune policy : ces lignes ne se lisent pas depuis un client, elles se
-- rendent par la fonction ci-dessous. Une photo lisible par tout le monde
-- rouvrirait par la fenetre tout ce que la RLS ferme a la porte.
revoke all on public.sicherung_tabellen from anon, authenticated;

-- ---------------------------------------------------------------------------
-- Ecrire la photo. Une seule transaction : une photo a moitie prise n'est la
-- photo d'aucun jour.
-- ---------------------------------------------------------------------------
create or replace function public.sicherung_tabellen_schreiben(p_sicherung_id uuid)
returns jsonb
language plpgsql security definer set search_path = public, pg_temp
as $$
declare r record; v jsonb; n int; res jsonb := '{}'::jsonb; summe int := 0;
begin
  if not exists (select 1 from public.sicherungen where id = p_sicherung_id) then
    raise exception 'Sicherung % existiert nicht', p_sicherung_id using errcode = '23503';
  end if;
  for r in select tabelle from public.tabellen_klassen
            where klasse in ('betrieb','gemischt') order by ordnung, tabelle loop
    execute format('select coalesce(jsonb_agg(to_jsonb(t)), ''[]''::jsonb) from public.%I t', r.tabelle) into v;
    n := jsonb_array_length(v);
    insert into public.sicherung_tabellen (sicherung_id, tabelle, anzahl, zeilen)
    values (p_sicherung_id, r.tabelle, n, v)
    on conflict (sicherung_id, tabelle) do update set anzahl = excluded.anzahl, zeilen = excluded.zeilen;
    if n > 0 then res := res || jsonb_build_object(r.tabelle, n); summe := summe + n; end if;
  end loop;
  return jsonb_build_object('sicherung_id', p_sicherung_id, 'zeilen', summe, 'tabellen', res);
end $$;

-- ---------------------------------------------------------------------------
-- Rendre la photo. REMPLACEMENT, pas fusion : ce qui est ne apres la photo
-- doit disparaitre des tables comme il disparait deja du magasin
-- (backup.js:1185 pour les semaines, 1236 a 1262 pour les blobs). Une
-- restauration qui fusionne n'est pas un retour en arriere.
-- ---------------------------------------------------------------------------
create or replace function public.wiederherstellung_tabellen(p_sicherung_id uuid)
returns jsonb
language plpgsql security definer set search_path = public, pg_temp
as $$
declare liste text; r record; n int; summe int := 0; res jsonb := '{}'::jsonb; fehlend text[];
begin
  select coalesce(array_agg(c.relname order by c.relname), '{}') into fehlend
    from pg_class c join pg_namespace ns on ns.oid = c.relnamespace
   where ns.nspname = 'public' and c.relkind in ('r','p') and not c.relispartition
     and not exists (select 1 from public.tabellen_klassen k where k.tabelle = c.relname);
  if array_length(fehlend, 1) > 0 then
    raise exception 'Nicht klassierte Tabellen: %', array_to_string(fehlend, ', ') using errcode = '23514';
  end if;
  if not exists (select 1 from public.sicherung_tabellen where sicherung_id = p_sicherung_id) then
    raise exception 'Keine Tabellen-Momentaufnahme zu dieser Sicherung' using errcode = '23503';
  end if;

  select string_agg(format('public.%I', tabelle), ', ' order by tabelle)
    into liste from public.tabellen_klassen where klasse = 'betrieb';
  -- Un seul enonce : les clefs etrangeres INTERNES a l'ensemble sont resolues
  -- par Postgres. Si une table hors de l'ensemble reference une table de
  -- l'ensemble, l'enonce REFUSE : c'est le signal d'une classe fausse, et il
  -- vaut mieux un refus bruyant qu'un vidage a moitie fait.
  execute 'truncate table ' || liste || ' restart identity';

  for r in select s.tabelle, s.zeilen, k.ordnung
             from public.sicherung_tabellen s
             join public.tabellen_klassen k on k.tabelle = s.tabelle
            where s.sicherung_id = p_sicherung_id and k.klasse = 'betrieb'
            order by k.ordnung, s.tabelle loop
    if jsonb_array_length(r.zeilen) = 0 then continue; end if;
    execute format('insert into public.%I select * from jsonb_populate_recordset(null::public.%I, $1)',
                   r.tabelle, r.tabelle) using r.zeilen;
    get diagnostics n = row_count;
    summe := summe + n; res := res || jsonb_build_object(r.tabelle, n);
  end loop;

  -- Les MIXTES ne se vident pas : on leur rend les champs de saisie de la
  -- photo et on laisse le parametrage du jour. urlaub_konto est la seule
  -- aujourd'hui ; toute nouvelle ligne 'gemischt' du catalogue doit etre
  -- nommee ici, et le banc de completude le verifie.
  update public.urlaub_konto u
     set genommen = q.genommen, gebuchte_antraege = q.gebuchte_antraege
    from (select * from jsonb_populate_recordset(null::public.urlaub_konto,
            (select zeilen from public.sicherung_tabellen
              where sicherung_id = p_sicherung_id and tabelle = 'urlaub_konto'))) q
   where q.id = u.id;

  return jsonb_build_object('sicherung_id', p_sicherung_id, 'zeilen', summe, 'tabellen', res);
end $$;

revoke all on function public.sicherung_tabellen_schreiben(uuid) from public, anon, authenticated;
revoke all on function public.wiederherstellung_tabellen(uuid) from public, anon, authenticated;
grant execute on function public.sicherung_tabellen_schreiben(uuid) to service_role;
grant execute on function public.wiederherstellung_tabellen(uuid) to service_role;