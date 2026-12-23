-- =============================================================================
-- 20261223304000 · JOSAN HANDELN 7 — QUATRE VEILLES DE PLUS (V5 §7.2 ; ordre du Chef du 23.12., demande de COORD4)
-- =============================================================================
-- CE QUE ÇA POSE, sous les mêmes clés que 20261223303000 (absentes ou autre valeur : rien) :
--  « bestaetigung » (une personne ou tous, une semaine : plus aucune réponse n'est attendue), « nachweis » (une pièce ou un
--  Führerschein expire dans N jours), « tuev » (le TÜV d'un véhicule expire dans N jours), « material » (un article passe sous son
--  Mindestbestand). Une demande sonne UNE fois. Ce qui est déjà vrai au moment de la demande est dit tout de suite et ne sonne pas.
--  Les règles sont celles que le serveur a déjà : bestaetigung_offen, _fz_fs_karte, _mat_bestand_soll. Les pièces médicales ne sont
--  jamais regardées, par personne. Aucun montant n'est lu.
--  Le droit de lire la source est relu à CHAQUE passage avec le compte de la personne (app_state_lesbar).
--  Un passage ne relit une source que si elle a changé ou si le jour a changé : à vide, il ne touche que la table des veilles.
-- Rien n'est écrit ailleurs : une cloche, jamais un geste.
-- INVERSE : supabase/rollback/20261223304000_josan_wachen_fakten_1223_inverse.sql. Rejouable. APRÈS 20261223303000.
-- BANC : src/__tests__/josan-handeln-1223/wachen-fakten-pglite.test.js
-- =============================================================================
do $$ begin
  if to_regclass('public.josan_wachen') is null then raise exception '20261223303000 doit être posée avant' using errcode = 'P0001'; end if;
  if to_regprocedure('public.bestaetigung_offen(timestamptz, jsonb, jsonb, jsonb)') is null or to_regprocedure('public._fz_fs_karte(jsonb, jsonb)') is null
     or to_regprocedure('public._mat_bestand_soll(jsonb)') is null then
    raise exception '20261223304000 : une règle du serveur manque (Bestätigung, Führerschein ou Bestand)' using errcode = 'P0001';
  end if;
end $$;

alter table public.josan_wachen add column if not exists suche text;
alter table public.josan_wachen add column if not exists tage integer;
alter table public.josan_wachen add column if not exists geprueft_am timestamptz;
alter table public.josan_wachen drop constraint if exists josan_wachen_art_check;
alter table public.josan_wachen add constraint josan_wachen_art_check check (art in ('zeit', 'ln', 'bestaetigung', 'nachweis', 'tuev', 'material'));

-- La source de chaque sorte : le droit se juge sur elle, et son horodatage dit si elle a bougé.
create or replace function public.josan_wache_quellen(p_art text)
returns text[] language sql immutable set search_path = '' as $$
  select case p_art when 'ln' then array['state:ln'] when 'bestaetigung' then array['state:conf2', 'state:conf', 'state:wa'] when 'nachweis' then array['state:verwaltung', 'state:fuhrpark']
                    when 'tuev' then array['state:fuhrpark'] when 'material' then array['state:material'] else '{}'::text[] end
$$;
revoke all on function public.josan_wache_quellen(text) from public, anon, authenticated;

-- Une source, lue ; absente ou illisible : une exception (« nicht gelesen », jamais « rien »).
create or replace function public.josan_wache_stand(p_key text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare v jsonb;
begin
  select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb into v from public.app_state a where a.key = p_key;
  if v is null then raise exception '% ist nicht gelesen', p_key using errcode = '55000'; end if;
  return v;
end $$;
revoke all on function public.josan_wache_stand(text) from public, anon, authenticated;

create or replace function public.josan_wache_tag(p text)
returns date language plpgsql immutable set search_path = '' as $$
begin
  if p ~ '^\d{4}-\d{2}-\d{2}$' then return p::date; end if;
  if p ~ '^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}' then return (p::timestamptz at time zone 'Europe/Berlin')::date; end if;
  return null;
exception when others then return null; end $$;
revoke all on function public.josan_wache_tag(text) from public, anon, authenticated;

create or replace function public.josan_wache_passt(p_text text, p_suche text)
returns boolean language sql immutable set search_path = '' as $$
  select p_suche is null or position(regexp_replace(lower(p_suche), '[^[:alnum:]]+', '', 'g') in regexp_replace(lower(coalesce(p_text, '')), '[^[:alnum:]]+', '', 'g')) > 0
$$;
revoke all on function public.josan_wache_passt(text, text) from public, anon, authenticated;

-- LES CHOSES REGARDÉES : chacune avec son texte, et si le moment est venu. p_fs : la personne a aussi le droit de lire le Fuhrpark.
create or replace function public.josan_wache_dinge(p_art text, p_suche text, p_tage integer, p_jetzt timestamptz, p_fs boolean default false)
returns table (o_id text, o_text text, o_faellig boolean) language plpgsql stable security definer set search_path = '' as $$
declare v jsonb; v_heute date := (p_jetzt at time zone 'Europe/Berlin')::date; v_tage integer := coalesce(p_tage, 30);
begin
  if p_art = 'tuev' then
    v := public.josan_wache_stand('state:fuhrpark');
    return query
      select 'tuev:' || (f ->> 'id') || ':' || t.bis,
             (f ->> 'kennzeichen') || case when t.bis < v_heute then ': Der TÜV ist seit dem ' || to_char(t.bis, 'DD.MM.YYYY') || ' abgelaufen' else ': Der TÜV läuft am ' || to_char(t.bis, 'DD.MM.YYYY') || ' ab' end,
             t.bis - v_tage <= v_heute
        from jsonb_array_elements(case when jsonb_typeof(v) = 'array' then v when jsonb_typeof(v -> 'fahrzeuge') = 'array' then v -> 'fahrzeuge' else '[]'::jsonb end) f
        cross join lateral (select public.josan_wache_tag(f ->> 'tuevBis') bis) t
       where jsonb_typeof(f) = 'object' and coalesce(f ->> 'status', '') <> 'stillgelegt' and coalesce(f ->> 'deletedAt', '') = '' and coalesce(f ->> 'kennzeichen', '') <> '' and t.bis is not null
         and public.josan_wache_passt((f ->> 'kennzeichen') || ' ' || coalesce(f ->> 'name', ''), p_suche);
  elsif p_art = 'nachweis' then
    v := public.josan_wache_stand('state:verwaltung');
    return query
      with typen as (
        select x ->> 'id' id, max(coalesce(nullif(btrim(x ->> 'name'), ''), 'Nachweis')) name, bool_or(coalesce(x ->> 'kategorie', '') = 'medizinisch') med
          from jsonb_array_elements(case when jsonb_typeof(v -> 'dokumentTypen') = 'array' then v -> 'dokumentTypen' else '[]'::jsonb end) x where jsonb_typeof(x) = 'object' group by 1
      ), scheine as (      -- la pièce qui va le plus loin, par personne et par sorte ; sans date : elle n'expire pas
        select d ->> 'mitarbeiterId' ma, t.name typ, max(case when coalesce(d ->> 'ablaufAm', '') = '' then 'infinity'::date else public.josan_wache_tag(d ->> 'ablaufAm') end) bis
          from jsonb_array_elements(case when jsonb_typeof(v -> 'maDokumente') = 'array' then v -> 'maDokumente' else '[]'::jsonb end) d join typen t on t.id = d ->> 'typId' and not t.med and t.id <> 'typ-fuehrerschein'
         where jsonb_typeof(d) = 'object' and coalesce(d ->> 'deletedAt', '') = '' group by 1, 2
        union all
        select k.ma_id, 'Führerschein', public.josan_wache_tag(k.gueltig_bis)      -- la carte du serveur ; sans droit sur le Fuhrpark, seulement les pièces de la Verwaltung
          from public._fz_fs_karte(case when p_fs then (select public.josan_wache_stand(a.key) from public.app_state a where a.key = 'state:fuhrpark') else '{}'::jsonb end, v) k
      )
      select 'nachweis:' || s.ma || ':' || s.typ || ':' || s.bis, s.typ || ' von ' || m.name || case when s.bis < v_heute then ' ist seit dem ' || to_char(s.bis, 'DD.MM.YYYY') || ' abgelaufen' else ' läuft am ' || to_char(s.bis, 'DD.MM.YYYY') || ' ab' end,
             s.bis - v_tage <= v_heute
        from scheine s join public.mitarbeiter m on m.source_key = s.ma and m.deleted_at is null and m.aktiv
       where s.bis is not null and s.bis <> 'infinity'::date and (public.josan_wache_passt(m.name, p_suche) or public.josan_wache_passt(s.typ, p_suche));
  elsif p_art = 'material' then
    v := public.josan_wache_stand('state:material');
    return query
      select 'material-bestand:' || (a ->> 'id'), coalesce(s.o_text, a ->> 'name'), s.o_quelle is not null
        from jsonb_array_elements(case when jsonb_typeof(v -> 'inventar') = 'array' then v -> 'inventar' else '[]'::jsonb end) a
        left join public._mat_bestand_soll(v) s on s.o_quelle = 'material-bestand:' || (a ->> 'id')
       where jsonb_typeof(a) = 'object' and coalesce(a ->> 'deletedAt', '') = '' and coalesce(a ->> 'mindest', '') <> '' and public.josan_wache_passt(a ->> 'name', p_suche);
  end if;
end $$;
revoke all on function public.josan_wache_dinge(text, text, integer, timestamptz, boolean) from public, anon, authenticated;

-- Les réponses encore attendues : { offen, ab } (ab : début de la première Schicht sans réponse). La règle de la relance du serveur.
create or replace function public.josan_wache_antworten(p_suche text, p_kw integer, p_jetzt timestamptz)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare v_wa jsonb := public.josan_wache_stand('state:wa'); v_c2 jsonb := public.josan_wache_stand('state:conf2'); v_c jsonb; v_ohne jsonb;
begin
  begin v_c := public.josan_wache_stand('state:conf'); exception when others then v_c := '{}'::jsonb; end;
  begin v_ohne := public.josan_wache_stand('state:wa_ohne'); exception when others then v_ohne := '{}'::jsonb; end;
  v_wa := (select coalesce(jsonb_object_agg(k, x), '{}'::jsonb) from jsonb_each(v_wa) e(k, x) where left(k, 5) <> 'ohne:')
       || coalesce((select jsonb_object_agg('ohne:' || k, x) from jsonb_each(case when jsonb_typeof(v_ohne) = 'object' then v_ohne else '{}'::jsonb end) e(k, x) where jsonb_typeof(x) = 'string'), '{}'::jsonb);
  return (select jsonb_build_object('offen', count(*), 'ab', min(o.beginn at time zone 'Europe/Berlin'))
            from public.bestaetigung_offen(p_jetzt, v_wa, v_c2, v_c) o
           where (p_kw is null or extract(week from o.beginn)::int = p_kw) and (p_suche is null or public.namens_schluessel(o.name) = public.namens_schluessel(p_suche)));
end $$;
revoke all on function public.josan_wache_antworten(text, integer, timestamptz) from public, anon, authenticated;

-- LA DEMANDE. Rend `schon` : ce qui est déjà vrai (dit tout de suite). Rien à regarder, ou source muette : refusée, jamais notée pour rien.
create or replace function public.josan_wache_fakt_setzen(p_id text, p_art text, p_satz text, p_suche text default null, p_kw integer default null, p_tage integer default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid := public.josan_wachen_garde(); v_id text := left(btrim(coalesce(p_id, '')), 120); v_satz text := left(btrim(coalesce(p_satz, '')), 500); v_suche text := nullif(left(btrim(coalesce(p_suche, '')), 120), '');
  v_da jsonb := '[]'::jsonb; v_zahl integer; v_texte jsonb; v_antw jsonb; v_ab timestamptz;
begin
  if v_id = '' or v_satz = '' or p_art is null or p_art not in ('bestaetigung', 'nachweis', 'tuev', 'material') or p_tage < 0 or p_tage > 365 then raise exception 'Angaben fehlen' using errcode = '22023'; end if;
  if exists (select 1 from public.josan_wachen w where w.profil = ich and w.id = v_id) then return jsonb_build_object('id', v_id, 'neu', false, 'schon', '[]'::jsonb); end if;
  if (select count(*) from public.josan_wachen w where w.profil = ich and w.stand = 'offen') >= 40 then raise exception 'Höchstens vierzig offene' using errcode = '54000'; end if;
  if not coalesce(public.app_state_lesbar((public.josan_wache_quellen(p_art))[1]), false) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if p_art = 'bestaetigung' then
    v_antw := public.josan_wache_antworten(v_suche, p_kw, now()); v_zahl := (v_antw ->> 'offen')::int; v_ab := (v_antw ->> 'ab')::timestamptz;
  else
    select count(*), coalesce(jsonb_agg(d.o_id) filter (where d.o_faellig), '[]'::jsonb), coalesce(jsonb_agg(d.o_text order by d.o_text) filter (where d.o_faellig), '[]'::jsonb)
      into v_zahl, v_da, v_texte from public.josan_wache_dinge(p_art, v_suche, p_tage, now(), coalesce(public.app_state_lesbar('state:fuhrpark'), false)) d;
  end if;
  if v_zahl = 0 then raise exception 'Dazu steht nichts in den Daten' using errcode = 'P0002'; end if;
  insert into public.josan_wachen (profil, id, art, satz, faellig_am, kw, suche, tage, schon_da, geprueft_am)
  values (ich, v_id, p_art, v_satz, v_ab, case when p_art = 'bestaetigung' then p_kw end, v_suche, case when p_art in ('nachweis', 'tuev') then coalesce(p_tage, 30) end, v_da, now());
  return jsonb_build_object('id', v_id, 'neu', true, 'zahl', v_zahl, 'schon', coalesce((select jsonb_agg(x) from (select x from jsonb_array_elements_text(coalesce(v_texte, '[]'::jsonb)) x limit 5) y), '[]'::jsonb));
end $$;
revoke all on function public.josan_wache_fakt_setzen(text, text, text, text, integer, integer) from public, anon;
grant execute on function public.josan_wache_fakt_setzen(text, text, text, text, integer, integer) to authenticated;

-- LE TOUR DE GARDE, les six sortes. AUS : 0, rien n'est lu ni écrit. Une veille qui échoue n'arrête pas les autres, et reste ouverte.
create or replace function public.josan_wachen_pruefen(p_jetzt timestamptz default now())
returns integer language plpgsql volatile security definer set search_path = '' as $$
declare
  r record; v_ln record; v_claims text := current_setting('request.jwt.claims', true); v_sub text := current_setting('request.jwt.claim.sub', true);
  v_text text; v_ziel jsonb; v_darf boolean; v_fs boolean; v_da jsonb; v_antw jsonb; n integer := 0;
begin
  if not public.josan_handeln_voll_an() or not public.smart_dauerauftrag_server_an() then return 0; end if;
  for r in
    select w.* from public.josan_wachen w join public.profiles p on p.id = w.profil and coalesce(p.aktiv, false)
     where w.stand = 'offen' and (w.art = 'ln' or (w.art = 'zeit' and w.faellig_am <= p_jetzt)
        -- dix minutes de recouvrement : une écriture commencée avant le dernier passage et validée après n'est pas perdue
        or (w.art in ('bestaetigung', 'nachweis', 'tuev', 'material') and (w.geprueft_am is null
            or (w.geprueft_am at time zone 'Europe/Berlin')::date < (p_jetzt at time zone 'Europe/Berlin')::date
            or (w.art = 'bestaetigung' and w.faellig_am <= p_jetzt)
            or exists (select 1 from public.app_state a where a.key = any (public.josan_wache_quellen(w.art)) and a.updated_at > w.geprueft_am - interval '10 minutes'))))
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
        v_darf := coalesce(public.app_state_lesbar((public.josan_wache_quellen(r.art))[1]), false); v_fs := r.art = 'nachweis' and coalesce(public.app_state_lesbar('state:fuhrpark'), false);
        perform set_config('request.jwt.claims', coalesce(v_claims, ''), true);
        perform set_config('request.jwt.claim.sub', coalesce(v_sub, ''), true);
        if not v_darf then null;
        elsif r.art = 'ln' then
          select l.eintrag_id, l.baustelle into v_ln from public.josan_wache_ln(r.baustelle, r.kw) l where not (r.schon_da ? l.eintrag_id) order by l.eintrag_id limit 1;
          if found then
            v_text := 'Der Leistungsnachweis ist da: ' || coalesce(nullif(btrim(v_ln.baustelle), ''), r.baustelle, 'ohne Baustelle') || ' · ' || split_part(v_ln.eintrag_id, '|', 1);
            v_ziel := jsonb_build_object('view', 'ln');
          end if;
        elsif r.art = 'bestaetigung' then
          v_antw := public.josan_wache_antworten(r.suche, r.kw, p_jetzt); v_ziel := jsonb_build_object('view', 'unbest');
          if r.faellig_am <= p_jetzt then
            v_text := 'Eine Schicht hat begonnen, ohne dass die Antwort da ist' || coalesce(': ' || r.suche, '') || coalesce(' · KW ' || r.kw, '');
          elsif (v_antw ->> 'offen')::int = 0 then
            v_text := coalesce(r.suche || ': Es', 'Es') || ' wartet keine Bestätigung mehr' || coalesce(' in der KW ' || r.kw, '');
          else
            update public.josan_wachen w set geprueft_am = p_jetzt, faellig_am = (v_antw ->> 'ab')::timestamptz where w.profil = r.profil and w.id = r.id;
          end if;
        else
          v_ziel := jsonb_build_object('view', case r.art when 'tuev' then 'fzwartung' when 'material' then 'material' else 'dokumente' end);
          select string_agg(x.o_text, ' · ' order by x.o_text) filter (where x.o_faellig and not (r.schon_da ? x.o_id)), coalesce(jsonb_agg(x.o_id) filter (where x.o_faellig), '[]'::jsonb)
            into v_text, v_da from public.josan_wache_dinge(r.art, r.suche, r.tage, p_jetzt, v_fs) x;
          -- ce qui n'est plus dû sort de la liste : s'il revient, il sonnera
          if v_text is null then update public.josan_wachen w set geprueft_am = p_jetzt, schon_da = v_da where w.profil = r.profil and w.id = r.id; end if;
        end if;
      end if;
      if v_text is not null then
        perform public.notification_upsert(r.profil, 'assistent_wache', 'wichtig'::public.notification_prioritaet,
          case when r.art = 'zeit' then 'Josan erinnert dich' else 'Darauf hast du gewartet' end, left(v_text, 400), v_ziel, 'josan-wache:' || r.id);
        update public.josan_wachen w set stand = 'gemeldet', beendet_am = p_jetzt, geprueft_am = p_jetzt, gesehen = left(v_text, 400) where w.profil = r.profil and w.id = r.id;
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
