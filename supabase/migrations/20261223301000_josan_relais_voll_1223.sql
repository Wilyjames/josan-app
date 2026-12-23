-- =============================================================================
-- 20261223301000 · JOSAN HANDELN 2 — LE RELAIS ENTRE PROFILS JUSQU'AU BOUT (V5 §7.3 : « un seul dossier, vu des deux côtés »)
-- =============================================================================
-- CONSTAT (20261112420300, clé smart.staffelstab_lage « ein » en production) :
--  ① la question part en DEUX écritures du navigateur (cloche, puis smart_relais_stellen) ; si la seconde tombe, la Lage ne sait rien ;
--  ② la même question reposée après une réponse est AVALÉE : « on conflict do nothing » garde l'ancienne réponse, et la cloche
--     identique et retirée ne revient pas (glocke:keine_auferstehung_1064). L'écran dit pourtant « gesendet » ;
--  ③ les faits déjà réunis ne sont pas gardés ; ④ la question d'un Mitarbeiter n'a pas d'expéditeur, personne ne peut y répondre ;
--  ⑤ deux personnes du même profil peuvent envoyer deux réponses ; ⑥ on ne peut répondre que dans la cloche, ni refuser, ni retirer.
-- CE QUE ÇA POSE, sous smart.staffelstab_lage = 'ein' ET josan:zwilling_eins_1223 = 'an' (sinon 42501 et rien n'est écrit) :
--  josan_relais_stellen     : la ligne ET la cloche dans la même transaction ; personne au bout → refus dit, rien n'est rangé ;
--                             reposée après une réponse → un nouveau tour (« runde »), l'ancienne réponse gardée dans « frueher ».
--  josan_relais_beantworten : la première réponse gagne (antwort, erledigt, abgelehnt avec son motif) ; elle part à chaque demandeur,
--                             la cloche de la question se retire chez tous. La seconde réponse n'envoie rien et le dit.
--  josan_relais_zurueckziehen : le demandeur retire sa question ouverte.
--  josan_relais_lage        : les deux côtés, avec les faits, l'écran concerné, qui a répondu et quand.
-- Droits : ceux d'aujourd'hui (smart_relais_meine_profile). La réponse ne donne aucun droit de plus à celui qui demande.
-- INVERSE : supabase/rollback/20261223301000_josan_relais_voll_1223_inverse.sql. Rejouable. Aucun DELETE.
-- BANC : src/__tests__/josan-handeln-1223/relais-pglite.test.js
-- =============================================================================

alter table public.smart_relais
  add column if not exists fakten           jsonb   not null default '[]'::jsonb,
  add column if not exists ansicht          text,
  add column if not exists runde            integer not null default 1,
  add column if not exists frueher          jsonb   not null default '[]'::jsonb,
  add column if not exists ausgang          text,
  add column if not exists zurueckgezogen_am timestamptz;
alter table public.smart_relais drop constraint if exists smart_relais_ausgang_check;
alter table public.smart_relais add constraint smart_relais_ausgang_check
  check (ausgang is null or ausgang in ('antwort', 'erledigt', 'abgelehnt', 'zurueckgezogen'));

create or replace function public.josan_relais_garde()
returns text[] language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.josan_handeln_voll_an() then
    raise exception 'josan:zwilling_eins_1223 ist aus' using errcode = '42501';
  end if;
  return public.smart_relais_meine_profile();
end $$;
revoke all on function public.josan_relais_garde() from public, anon, authenticated;

create or replace function public.josan_relais_stellen(p_id text, p_an_profil text, p_frage text,
  p_fakten jsonb default '[]'::jsonb, p_ansicht text default null, p_von_label text default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  prs text[] := public.josan_relais_garde();
  ich uuid := auth.uid();
  pr  text;
  rid text := btrim(coalesce(p_id, ''));
  an  text := btrim(coalesce(p_an_profil, ''));
  fr  text := btrim(coalesce(p_frage, ''));
  fak jsonb := coalesce(p_fakten, '[]'::jsonb);
  z   public.smart_relais;
  g   jsonb;
begin
  if char_length(rid) not between 1 and 130 or rid not like 'assistent-relais:%' or char_length(fr) not between 1 and 2000
     or jsonb_typeof(fak) <> 'array' or jsonb_array_length(fak) > 30 or octet_length(fak::text) > 8000
     or an not in ('master', 'chefin', 'teamleiter', 'einsatzleiter', 'statistiker', 'kraftstoff', 'fuhrpark',
                   'verwaltung', 'lohn', 'material', 'lnb', 'projektmanager', 'unterkunft', 'fahrgemeinschaft', 'qm')
     or an = any (prs) then
    raise exception 'Ungültiger Relais' using errcode = '22023';
  end if;
  select case when p.role = 'mitarbeiter' then 'mitarbeiter' else btrim(p.drole) end into pr from public.profiles p where p.id = ich;
  insert into public.smart_relais (id, von_konto, von_profil, an_profil, frage, fakten, ansicht)
  values (rid, ich, pr, an, fr, fak, nullif(left(btrim(coalesce(p_ansicht, '')), 60), ''))
  on conflict (id, von_konto) do update set
    -- encore ouverte : la même question ne fait rien de plus. Close : un nouveau tour, et l'ancienne réponse reste lisible.
    frueher = case when smart_relais.beantwortet_am is null then smart_relais.frueher
                   else smart_relais.frueher || jsonb_build_array(jsonb_build_object('antwort', smart_relais.antwort, 'ausgang', smart_relais.ausgang, 'am', smart_relais.beantwortet_am)) end,
    runde = smart_relais.runde + case when smart_relais.beantwortet_am is null then 0 else 1 end,
    angelegt_am = case when smart_relais.beantwortet_am is null then smart_relais.angelegt_am else now() end,
    fakten = excluded.fakten, ansicht = excluded.ansicht,
    antwort = null, beantwortet_am = null, beantwortet_von = null, ausgang = null, zurueckgezogen_am = null
  returning * into z;
  if z.an_profil <> an or z.frage <> fr then
    raise exception 'Ungültiger Relais' using errcode = '22023';
  end if;
  g := public.glocke_senden(jsonb_build_array(jsonb_build_object(
    'id', rid, 'an', 'dispo:' || an, 'typ', 'assistent_relais', 'prioritaet', 'wichtig',
    'titel', 'Frage von Josan, für eine andere Stelle', 'text', fr, 'fakten', fak, 'von', pr, 'antwortAn', pr,
    'antwortKonto', ich, 'vonLabel', nullif(left(btrim(coalesce(p_von_label, '')), 80), ''), 'ansicht', z.ansicht, 'runde', z.runde,
    'ziel', jsonb_build_object('view', 'assistent'))));
  if jsonb_array_length(coalesce(g -> 'ohne_empfaenger', '[]'::jsonb)) > 0 then
    raise exception 'In dieser Stelle hat niemand ein aktives Konto' using errcode = 'P0002';
  end if;
  return jsonb_build_object('id', rid, 'an_profil', an, 'runde', z.runde, 'offen', true);
end $$;
revoke all on function public.josan_relais_stellen(text, text, text, jsonb, text, text) from public, anon;
grant execute on function public.josan_relais_stellen(text, text, text, jsonb, text, text) to authenticated;

-- La cloche de la question se retire chez tous ceux qui l'ont reçue.
create or replace function public.josan_relais_glocke_weg(p_id text)
returns void language sql volatile security definer set search_path = '' as $$
  update public.notifications n set zurueckgezogen_am = now()
   where n.quelle_id = p_id and n.typ = 'assistent_relais' and n.zurueckgezogen_am is null
$$;
revoke all on function public.josan_relais_glocke_weg(text) from public, anon, authenticated;

create or replace function public.josan_relais_beantworten(p_id text, p_antwort text, p_ausgang text default 'antwort')
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  prs text[] := public.josan_relais_garde();
  ich uuid := auth.uid();
  rid text := btrim(coalesce(p_id, ''));
  aus text := coalesce(p_ausgang, '');
  an  text := btrim(coalesce(p_antwort, ''));
  z   public.smart_relais;
  n   integer := 0;
  schon text;
begin
  if aus not in ('antwort', 'erledigt', 'abgelehnt') then
    raise exception 'Unbekannter Ausgang' using errcode = '22023';
  end if;
  if aus = 'erledigt' and an = '' then an := 'Erledigt.'; end if;
  if char_length(an) not between 1 and 2000 then
    raise exception 'Antwort fehlt' using errcode = '22023';
  end if;
  if not exists (select 1 from public.smart_relais r where r.id = rid) then
    raise exception 'Unbekannter Relais' using errcode = '22023';
  end if;
  if not exists (select 1 from public.smart_relais r where r.id = rid and r.an_profil = any (prs)) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  for z in
    update public.smart_relais r set antwort = an, ausgang = aus, beantwortet_am = now(), beantwortet_von = ich
     where r.id = rid and r.an_profil = any (prs) and r.beantwortet_am is null
    returning *
  loop
    n := n + 1;
    perform public.glocke_senden(jsonb_build_array(jsonb_build_object(
      'id', 'assistent-relais-antwort:' || rid, 'an', 'konto:' || z.von_konto, 'typ', 'assistent_relais',
      'titel', 'Antwort auf deine Frage', 'text', an, 'von', z.an_profil, 'ausgang', aus, 'runde', z.runde,
      'ref', jsonb_build_object('relais', rid, 'frage', z.frage), 'ziel', jsonb_build_object('view', 'assistent'))));
  end loop;
  if n = 0 then
    select r.antwort into schon from public.smart_relais r where r.id = rid and r.an_profil = any (prs) order by r.beantwortet_am desc nulls last limit 1;
    return jsonb_build_object('id', rid, 'beantwortet', 0, 'schon', schon);
  end if;
  perform public.josan_relais_glocke_weg(rid);
  return jsonb_build_object('id', rid, 'beantwortet', n);
end $$;
revoke all on function public.josan_relais_beantworten(text, text, text) from public, anon;
grant execute on function public.josan_relais_beantworten(text, text, text) to authenticated;

create or replace function public.josan_relais_zurueckziehen(p_id text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid := auth.uid();
  rid text := btrim(coalesce(p_id, ''));
  n   integer;
begin
  perform public.josan_relais_garde();
  update public.smart_relais r set zurueckgezogen_am = now(), beantwortet_am = now(), beantwortet_von = ich, ausgang = 'zurueckgezogen', antwort = null
   where r.id = rid and r.von_konto = ich and r.beantwortet_am is null;
  get diagnostics n = row_count;
  if n > 0 and not exists (select 1 from public.smart_relais r where r.id = rid and r.beantwortet_am is null) then
    perform public.josan_relais_glocke_weg(rid);
  end if;
  return jsonb_build_object('id', rid, 'zurueckgezogen', n);
end $$;
revoke all on function public.josan_relais_zurueckziehen(text) from public, anon;
grant execute on function public.josan_relais_zurueckziehen(text) to authenticated;

create or replace function public.josan_relais_lage()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  prs text[] := public.josan_relais_garde();
  ich uuid := auth.uid();
begin
  return jsonb_build_object(
    'wartet', coalesce((
      select jsonb_agg(jsonb_build_object('id', w.id, 'von_profil', w.von_profil, 'von_name', w.name, 'frage', w.frage, 'fakten', w.fakten,
                         'ansicht', w.ansicht, 'runde', w.runde, 'angelegt_am', w.angelegt_am) order by w.angelegt_am, w.id)
        from (select distinct on (r.id) r.*, p.name
                from public.smart_relais r left join public.profiles p on p.id = r.von_konto
               where r.an_profil = any (prs) and r.beantwortet_am is null
               order by r.id, r.angelegt_am, r.von_konto) w), '[]'::jsonb),
    'meine', coalesce((
      select jsonb_agg(x.o order by x.angelegt_am desc, x.id)
        from (select r.id, r.angelegt_am,
                     jsonb_build_object('id', r.id, 'an_profil', r.an_profil, 'frage', r.frage, 'fakten', r.fakten, 'ansicht', r.ansicht, 'runde', r.runde,
                       'angelegt_am', r.angelegt_am, 'antwort', r.antwort, 'ausgang', coalesce(r.ausgang, case when r.beantwortet_am is not null then 'antwort' end),
                       'beantwortet_am', r.beantwortet_am, 'beantwortet_name', p.name, 'frueher', r.frueher) as o
                from public.smart_relais r left join public.profiles p on p.id = r.beantwortet_von
               where r.von_konto = ich
               order by r.angelegt_am desc, r.id limit 20) x), '[]'::jsonb));
end $$;
revoke all on function public.josan_relais_lage() from public, anon;
grant execute on function public.josan_relais_lage() to authenticated;
