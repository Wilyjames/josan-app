-- =============================================================================
-- INVERSE de 20261223300000_josan_dauerauftrag_voll_1223 : les deux fonctions du 12.11. (20261112420400) reviennent, les neuves partent.
-- Une préparation « ueberholt » devient « nein » (elle n'a jamais été exécutée). Rejouable.
-- Les cloches déjà posées restent dans la liste de la personne.
-- =============================================================================
drop function if exists public.josan_dauer_lage();
drop function if exists public.josan_vorbereitung_ausgang(text, timestamptz, boolean, text);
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

drop function if exists public.josan_dauer_glocke_weg(uuid, text, timestamptz);
drop function if exists public.josan_dauer_glocke_id(text, timestamptz);
drop function if exists public.josan_handeln_voll_an();
update public.smart_vorbereitungen set stand = 'nein' where stand = 'ueberholt';
alter table public.smart_vorbereitungen drop constraint if exists smart_vorbereitungen_stand_check;
alter table public.smart_vorbereitungen add constraint smart_vorbereitungen_stand_check check (stand in ('wartet_auf_ja', 'ja', 'nein'));
alter table public.smart_vorbereitungen drop constraint if exists smart_vorbereitungen_ausgang_check;
alter table public.smart_vorbereitungen drop column if exists ausgang, drop column if exists ausgang_text, drop column if exists ausgang_am;
