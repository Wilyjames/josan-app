-- =============================================================================
-- 20261223303000 · JOSAN HANDELN 5 — « ERINNERE MICH … » ET « SAG MIR, WENN … » : LE SERVEUR VEILLE (V5 §7.2 ; ordre du Chef du 23.12.)
-- =============================================================================
-- CONSTAT : une veille se notait sur l'appareil, et rien ne la relisait ; aucune cloche ne partait.
-- CE QUE ÇA POSE, sous read_from["josan:zwilling_eins_1223"] = 'an' ET smart.dauerauftrag_server (absente ou autre valeur : rien) :
--  ① josan_wachen : ce que CETTE personne a demandé à Josan de surveiller. Deux sortes : « zeit » (un moment) et « ln » (un
--     Leistungsnachweis arrive, d'une Baustelle ou de n'importe laquelle, d'une semaine ou non).
--  ② josan_wachen_pruefen : toutes les 5 minutes (pg_cron, là où il existe) ; ce qui est arrivé sonne UNE fois chez la personne seule.
--     Le droit de lire les LN est relu à CHAQUE passage, avec le compte de la personne (app_state_lesbar, la règle d'aujourd'hui) :
--     droit retiré entre-temps, rien n'est dit. Les LN déjà là au moment de la demande ne comptent pas.
--  ③ josan_dauer_lage rend aussi les veilles : l'onglet garde UNE lecture.
-- Rien n'est écrit ailleurs : une cloche, jamais un geste.
-- INVERSE : supabase/rollback/20261223303000_josan_wachen_1223_inverse.sql. Rejouable. APRÈS 20261223300000.
-- BANC : src/__tests__/josan-handeln-1223/wachen-pglite.test.js
-- =============================================================================
do $$ begin
  if to_regprocedure('public.josan_dauer_lage()') is null then raise exception '20261223300000 doit être posée avant' using errcode = 'P0001'; end if;
end $$;

create table if not exists public.josan_wachen (
  profil      uuid not null references public.profiles (id) on delete cascade,
  id          text not null check (length(id) between 1 and 120),
  art         text not null check (art in ('zeit', 'ln')),
  satz        text not null check (length(satz) between 1 and 500),
  faellig_am  timestamptz,
  baustelle   text,
  kw          integer check (kw between 1 and 53),
  schon_da    jsonb not null default '[]'::jsonb,
  stand       text not null default 'offen' check (stand in ('offen', 'gemeldet', 'zurueckgezogen')),
  gesehen     text,
  erstellt_am timestamptz not null default now(),
  beendet_am  timestamptz,
  primary key (profil, id),
  check (art <> 'zeit' or faellig_am is not null)
);
create index if not exists josan_wachen_offen_idx on public.josan_wachen (art, faellig_am) where stand = 'offen';
alter table public.josan_wachen enable row level security;
revoke all on public.josan_wachen from public, anon, authenticated;
comment on table public.josan_wachen is 'Josan (20261223303000) : ce qu''une personne a demandé à Josan de surveiller. Lue et écrite par ses fonctions seulement.';
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('josan_wachen', 'betrieb',
   'JOSAN HANDELN (23.12.2026) : ce qu''une personne a demandé à Josan de surveiller, rangé sur son compte. Sans effet sur la paie ni sur le plan.',
   null, 1)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

create or replace function public.josan_wachen_garde()
returns uuid language plpgsql stable security definer set search_path = '' as $$
declare ich uuid := public.smart_dauer_garde();
begin
  if not public.josan_handeln_voll_an() then raise exception 'josan:zwilling_eins_1223 ist aus' using errcode = '42501'; end if;
  return ich;
end $$;
revoke all on function public.josan_wachen_garde() from public, anon, authenticated;

-- Les LN arrivés (déposés ou acceptés) qui répondent à la demande.
create or replace function public.josan_wache_ln(p_baustelle text, p_kw integer)
returns table (eintrag_id text, baustelle text) language sql stable security definer set search_path = '' as $$
  select n.eintrag_id, n.baustelle from public.ln_kv_nachweise n
   where n.quelle = 'state:ln' and n.st in ('hochgeladen', 'digital', 'whatsapp', 'excel', 'geprueft')
     and (p_baustelle is null or lower(btrim(n.baustelle)) = lower(btrim(p_baustelle)))
     and (p_kw is null or split_part(n.eintrag_id, '|', 1) ~ ('^KW0?' || p_kw || '($|[^0-9])'))
$$;
revoke all on function public.josan_wache_ln(text, integer) from public, anon, authenticated;

create or replace function public.josan_wache_setzen(p_id text, p_art text, p_satz text, p_faellig_am timestamptz default null, p_baustelle text default null, p_kw integer default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid := public.josan_wachen_garde();
  v_id text := left(btrim(coalesce(p_id, '')), 120); v_satz text := left(btrim(coalesce(p_satz, '')), 500);
  v_ort text := nullif(btrim(coalesce(p_baustelle, '')), ''); v_da jsonb := '[]'::jsonb;
begin
  if v_id = '' or v_satz = '' or p_art is null or p_art not in ('zeit', 'ln') then raise exception 'Angaben fehlen' using errcode = '22023'; end if;
  if p_art = 'zeit' and (p_faellig_am is null or p_faellig_am <= now() or p_faellig_am > now() + interval '2 years') then
    raise exception 'Der Zeitpunkt liegt nicht in der Zukunft' using errcode = '22023';
  end if;
  if exists (select 1 from public.josan_wachen w where w.profil = ich and w.id = v_id) then return jsonb_build_object('id', v_id, 'neu', false); end if;
  if (select count(*) from public.josan_wachen w where w.profil = ich and w.stand = 'offen') >= 40 then
    raise exception 'Höchstens vierzig offene' using errcode = '54000';
  end if;
  if p_art = 'ln' then
    if not coalesce(public.app_state_lesbar('state:ln'), false) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
    -- Sans miroir vivant, la veille ne verrait jamais rien : on le dit au lieu de la noter.
    if not coalesce(public.kv_spiegel_an('ln'), false) then raise exception 'Der Server beobachtet die LN gerade nicht' using errcode = '55000'; end if;
    select coalesce(jsonb_agg(l.eintrag_id), '[]'::jsonb) into v_da from public.josan_wache_ln(v_ort, p_kw) l;
  end if;
  insert into public.josan_wachen (profil, id, art, satz, faellig_am, baustelle, kw, schon_da)
  values (ich, v_id, p_art, v_satz, case when p_art = 'zeit' then p_faellig_am end, case when p_art = 'ln' then v_ort end, case when p_art = 'ln' then p_kw end, v_da);
  return jsonb_build_object('id', v_id, 'neu', true, 'schon', jsonb_array_length(v_da));
end $$;
revoke all on function public.josan_wache_setzen(text, text, text, timestamptz, text, integer) from public, anon;
grant execute on function public.josan_wache_setzen(text, text, text, timestamptz, text, integer) to authenticated;

create or replace function public.josan_wache_weg(p_id text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare ich uuid := public.josan_wachen_garde(); n integer;
begin
  update public.josan_wachen w set stand = 'zurueckgezogen', beendet_am = now() where w.profil = ich and w.id = btrim(coalesce(p_id, '')) and w.stand = 'offen';
  get diagnostics n = row_count;
  return jsonb_build_object('zurueckgezogen', n);
end $$;
revoke all on function public.josan_wache_weg(text) from public, anon;
grant execute on function public.josan_wache_weg(text) to authenticated;

-- LE TOUR DE GARDE. AUS : 0, rien n'est lu ni écrit. Une veille qui échoue n'arrête pas les autres, et reste ouverte.
create or replace function public.josan_wachen_pruefen(p_jetzt timestamptz default now())
returns integer language plpgsql volatile security definer set search_path = '' as $$
declare
  r record; v_ln record; v_claims text := current_setting('request.jwt.claims', true); v_sub text := current_setting('request.jwt.claim.sub', true);
  v_text text; v_ziel jsonb; v_darf boolean; n integer := 0;
begin
  if not public.josan_handeln_voll_an() or not public.smart_dauerauftrag_server_an() then return 0; end if;
  for r in
    select w.* from public.josan_wachen w join public.profiles p on p.id = w.profil and coalesce(p.aktiv, false)
     where w.stand = 'offen' and (w.art = 'ln' or w.faellig_am <= p_jetzt)
     order by w.erstellt_am for update of w skip locked
  loop
    begin
      v_text := null;
      if r.art = 'zeit' then
        v_text := r.satz; v_ziel := jsonb_build_object('view', 'assistent', 'reiter', 'heute');
      else
        -- le droit de CETTE personne, maintenant
        perform set_config('request.jwt.claims', jsonb_build_object('sub', r.profil, 'role', 'authenticated')::text, true);
        perform set_config('request.jwt.claim.sub', r.profil::text, true);
        v_darf := coalesce(public.app_state_lesbar('state:ln'), false);
        perform set_config('request.jwt.claims', coalesce(v_claims, ''), true);
        perform set_config('request.jwt.claim.sub', coalesce(v_sub, ''), true);
        if v_darf then
          select l.eintrag_id, l.baustelle into v_ln from public.josan_wache_ln(r.baustelle, r.kw) l where not (r.schon_da ? l.eintrag_id) order by l.eintrag_id limit 1;
          if found then
            v_text := 'Der Leistungsnachweis ist da: ' || coalesce(nullif(btrim(v_ln.baustelle), ''), r.baustelle, 'ohne Baustelle') || ' · ' || split_part(v_ln.eintrag_id, '|', 1);
            v_ziel := jsonb_build_object('view', 'ln');
          end if;
        end if;
      end if;
      if v_text is not null then
        perform public.notification_upsert(r.profil, 'assistent_wache', 'wichtig'::public.notification_prioritaet,
          case when r.art = 'zeit' then 'Josan erinnert dich' else 'Darauf hast du gewartet' end, left(v_text, 400), v_ziel, 'josan-wache:' || r.id);
        update public.josan_wachen w set stand = 'gemeldet', beendet_am = p_jetzt, gesehen = left(v_text, 400) where w.profil = r.profil and w.id = r.id;
        n := n + 1;
      end if;
    exception when others then
      perform set_config('request.jwt.claims', coalesce(v_claims, ''), true);
      perform set_config('request.jwt.claim.sub', coalesce(v_sub, ''), true);
      raise warning 'josan_wachen_pruefen %: %', r.id, sqlerrm;
    end;
  end loop;
  return n;
end $$;
revoke all on function public.josan_wachen_pruefen(timestamptz) from public, anon, authenticated;
grant execute on function public.josan_wachen_pruefen(timestamptz) to service_role;

-- ③ L'onglet en une lecture, avec les veilles ouvertes.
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
    'wachen', coalesce((
      select jsonb_agg(jsonb_build_object('id', w.id, 'art', w.art, 'satz', w.satz, 'faelligAm', w.faellig_am, 'baustelle', w.baustelle, 'kw', w.kw, 'seit', w.erstellt_am)
               order by w.faellig_am nulls last, w.erstellt_am)
        from public.josan_wachen w where w.profil = ich and w.stand = 'offen'), '[]'::jsonb),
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

do $$ begin
  if to_regnamespace('cron') is not null then
    perform cron.schedule('josan-wachen', '*/5 * * * *', 'select public.josan_wachen_pruefen()');
  else
    raise notice 'JOSAN HANDELN 5 : pg_cron absent — josan-wachen non planifié';
  end if;
end $$;
