-- =============================================================================
-- 20261223300000 · JOSAN HANDELN 1 — LES ORDRES PERMANENTS JUSQU'AU BOUT (V5 §7.2 règles 5 et 6 ; ordre du Chef du 23.12.)
-- =============================================================================
-- CONSTAT (20261112420400, clé smart.dauerauftrag_server « ein » en production) : le serveur prépare bien à l'heure dite,
--  mais ① personne n'est prévenu (il faut ouvrir l'onglet Heute) ; ② une échéance oubliée laisse DEUX préparations du même
--  ordre en attente, donc deux oui possibles ; ③ après le oui, rien ne dit si l'ordre a abouti ; ④ l'écran lit en deux appels.
-- CE QUE ÇA POSE, sous read_from["josan:zwilling_eins_1223"] = 'an' (absente ou autre valeur : à l'octet comme hier) :
--  ① une cloche « Josan hat etwas vorbereitet » par préparation, à la personne seule ; elle se retire au oui, au non, ou quand
--     l'échéance suivante la remplace. Une cloche qui échoue n'empêche jamais la préparation.
--  ② la nouvelle échéance remplace l'ancienne encore en attente (stand « ueberholt ») : un seul oui possible par ordre.
--  ③ josan_vorbereitung_ausgang : après le oui, le résultat de l'exécution (une fois).
--  ④ josan_dauer_lage : ordres et préparations en UNE lecture, avec le nombre d'échéances passées sans réponse.
-- Rien ne s'exécute ici : seule la personne dit oui, le geste reste celui de son écran.
-- INVERSE : supabase/rollback/20261223300000_josan_dauerauftrag_voll_1223_inverse.sql. Rejouable. Aucun DELETE.
-- BANC : src/__tests__/josan-handeln-1223/dauer-pglite.test.js
-- =============================================================================

create or replace function public.josan_handeln_voll_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select c.value ->> 'josan:zwilling_eins_1223' from public.app_config c where c.key = 'read_from'), '') = 'an'
$$;
revoke all on function public.josan_handeln_voll_an() from public, anon, authenticated;

alter table public.smart_vorbereitungen
  add column if not exists ausgang      text,
  add column if not exists ausgang_text text,
  add column if not exists ausgang_am   timestamptz;
alter table public.smart_vorbereitungen drop constraint if exists smart_vorbereitungen_stand_check;
alter table public.smart_vorbereitungen add constraint smart_vorbereitungen_stand_check
  check (stand in ('wartet_auf_ja', 'ja', 'nein', 'ueberholt'));
alter table public.smart_vorbereitungen drop constraint if exists smart_vorbereitungen_ausgang_check;
alter table public.smart_vorbereitungen add constraint smart_vorbereitungen_ausgang_check
  check (ausgang is null or ausgang in ('ausgefuehrt', 'gescheitert'));

-- La clé d'une cloche de préparation : la même pour la poser et pour la retirer.
create or replace function public.josan_dauer_glocke_id(p_id text, p_faellig_am timestamptz)
returns text language sql immutable set search_path = '' as $$
  select 'josan-dauer:' || p_id || ':' || floor(extract(epoch from p_faellig_am))::bigint::text
$$;
revoke all on function public.josan_dauer_glocke_id(text, timestamptz) from public, anon, authenticated;

create or replace function public.josan_dauer_glocke_weg(p_profil uuid, p_id text, p_faellig_am timestamptz)
returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.notifications n set zurueckgezogen_am = now()
   where n.empfaenger_id = p_profil and n.quelle_id = public.josan_dauer_glocke_id(p_id, p_faellig_am) and n.zurueckgezogen_am is null;
exception when others then
  raise warning 'josan_dauer_glocke_weg: %', sqlerrm;
end $$;
revoke all on function public.josan_dauer_glocke_weg(uuid, text, timestamptz) from public, anon, authenticated;

create or replace function public.smart_dauerauftraege_vorbereiten(p_jetzt timestamptz default now())
returns integer
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  r record;
  alt record;
  termin timestamptz;
  neu integer := 0;
  n integer;
  voll boolean := public.josan_handeln_voll_an();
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
    if voll and n > 0 then
      -- ② l'échéance d'avant, restée sans réponse, est remplacée : jamais deux oui pour le même ordre.
      for alt in
        update public.smart_vorbereitungen v set stand = 'ueberholt', beantwortet_am = now()
         where v.profil = r.profil and v.dauerauftrag_id = r.id and v.faellig_am < termin and v.stand = 'wartet_auf_ja'
        returning v.faellig_am
      loop
        perform public.josan_dauer_glocke_weg(r.profil, r.id, alt.faellig_am);
      end loop;
      -- ① Josan vient chercher la personne.
      begin
        perform public.notification_upsert(r.profil, 'assistent_vorbereitung', 'info'::public.notification_prioritaet,
          'Josan hat etwas vorbereitet', left(r.satz, 400) || ' — wartet auf dein Ja.',
          jsonb_build_object('view', 'assistent', 'reiter', 'heute'), public.josan_dauer_glocke_id(r.id, termin));
      exception when others then
        raise warning 'josan dauer glocke: %', sqlerrm;
      end;
    end if;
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
  if public.josan_handeln_voll_an() then
    perform public.josan_dauer_glocke_weg(ich, p_dauerauftrag_id, p_faellig_am);
  end if;
  return jsonb_build_object('stand', case when p_ja then 'ja' else 'nein' end);
end
$$;
revoke all on function public.smart_vorbereitung_antworten(text, timestamptz, boolean) from public, anon;
grant execute on function public.smart_vorbereitung_antworten(text, timestamptz, boolean) to authenticated;

-- ③ Le résultat, après le oui. Une fois : le premier compte rendu reste.
create or replace function public.josan_vorbereitung_ausgang(p_dauerauftrag_id text, p_faellig_am timestamptz, p_ok boolean, p_text text default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid := public.smart_dauer_garde();
  n integer;
begin
  if not public.josan_handeln_voll_an() then
    raise exception 'josan:zwilling_eins_1223 ist aus' using errcode = '42501';
  end if;
  if p_ok is null then raise exception 'Ausgang fehlt' using errcode = '22023'; end if;
  update public.smart_vorbereitungen v
     set ausgang = case when p_ok then 'ausgefuehrt' else 'gescheitert' end,
         ausgang_text = nullif(left(btrim(coalesce(p_text, '')), 500), ''), ausgang_am = now()
   where v.profil = ich and v.dauerauftrag_id = p_dauerauftrag_id and v.faellig_am = p_faellig_am
     and v.stand = 'ja' and v.ausgang is null;
  get diagnostics n = row_count;
  return jsonb_build_object('gemerkt', n);
end $$;
revoke all on function public.josan_vorbereitung_ausgang(text, timestamptz, boolean, text) from public, anon;
grant execute on function public.josan_vorbereitung_ausgang(text, timestamptz, boolean, text) to authenticated;

-- ④ Tout l'onglet en une lecture.
create or replace function public.josan_dauer_lage()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid := public.smart_dauer_garde();
begin
  if not public.josan_handeln_voll_an() then
    raise exception 'josan:zwilling_eins_1223 ist aus' using errcode = '42501';
  end if;
  return jsonb_build_object(
    'auftraege', public.smart_dauerauftraege_lesen(),
    'vorbereitungen', coalesce((
      select jsonb_agg(x.j order by x.wartet desc, x.faellig_am desc)
        from (select (v.stand = 'wartet_auf_ja') wartet, v.faellig_am,
                     jsonb_build_object('dauerauftragId', v.dauerauftrag_id, 'faelligAm', v.faellig_am, 'satz', v.satz,
                       'stand', v.stand, 'beantwortetAm', v.beantwortet_am, 'ausgang', v.ausgang, 'ausgangText', v.ausgang_text,
                       'verpasst', case when v.stand = 'wartet_auf_ja' then (
                          select count(*)::int from public.smart_vorbereitungen u
                           where u.profil = ich and u.dauerauftrag_id = v.dauerauftrag_id and u.stand = 'ueberholt' and u.faellig_am < v.faellig_am
                             and u.faellig_am > coalesce((select max(b.faellig_am) from public.smart_vorbereitungen b
                                   where b.profil = ich and b.dauerauftrag_id = v.dauerauftrag_id and b.stand in ('ja', 'nein')), '-infinity'::timestamptz)) else 0 end) j
                from public.smart_vorbereitungen v
               where v.profil = ich and v.stand <> 'ueberholt'
               order by (v.stand = 'wartet_auf_ja') desc, v.faellig_am desc limit 30) x), '[]'::jsonb));
end $$;
revoke all on function public.josan_dauer_lage() from public, anon;
grant execute on function public.josan_dauer_lage() to authenticated;
