-- =============================================================================
-- 20261130101000 · M3 LOT L1 vague 2 (30.11.2026) — C02 : « OFFEN OHNE ERSATZ » POUR UN REFUS SANS REMPLAÇANT,
-- ET L'ESCALADE À LA TEAMLEITUNG À J-1. Posé par le SERVEUR (job horaire), jamais par un navigateur.
-- =============================================================================
-- CONSTAT (lot L1, 30.11) : un refus du Mitarbeiter (state:conf2, st = « abgelehnt ») sonne UNE fois chez
--  l'Einsatzplanung (zuweisung_status) ; si personne n'est mis à sa place, rien ne le rappelle — la case reste
--  « abgelehnt » sur le board jusqu'à la Schicht. Décision de la propriétaire (vague 2) : une issue « offen ohne
--  Ersatz » et une escalade au Teamleiter la veille.
--
-- LA RÈGLE (« ohne Ersatz ») : une case de la semaine (tables du plan, comme bestaetigung_offen 20261128230000)
--  dont l'occupant ACTUEL a REFUSÉ cette case (son entrée conf2 — lue comme bestaetigung_offen, A22 compris —
--  porte schichten[b<bi>:t<d>:p<pi>].st = « abgelehnt »), Schicht non annulée (ni Storniert ni Ausfallschicht),
--  pas encore commencée. Dès qu'un autre nom occupe la case, son entrée conf2 ne porte pas ce refus : la case
--  sort d'elle-même (c'est « le remplaçant est trouvé »). Un refus corrigé (ablehnungKorrigieren, offen/bestätigt)
--  sort aussi.
--
-- CE QUE POSE CETTE MIGRATION (rejouable ; aucune fonction existante modifiée ; aucune donnée écrite hors des cloches) :
--  ① public.l1_abgelehnt_ohne_ersatz(p_jetzt timestamptz, p_conf2 jsonb) — la LISTE, pure (lecture des tables
--     du plan + de l'entrée conf2 passée) ;
--  ② public.l1_abgelehnt_ohne_ersatz_ticken(p_jetzt timestamptz) — le TICK :
--     · inerte sans read_from["bestaetigung:abgelehnt_ohne_ersatz_1130"] = "an" (AUS : ni pose, ni retrait) ;
--     · inerte si waechter_uhr.aktiv = false (le schalter des cloches serveur, comme L2) ;
--     · state:conf2 illisible → rien n'est balayé (une source absente ressemble à « tout est réglé ») ;
--     · POSE de 07:00 à 20:59 (Berlin), par e6_glocke_setzen (idempotent, une cloche par profil destinataire) :
--         l'issue   → dispo:einsatzleiter, typ schicht_abgelehnt_ohne_ersatz, wichtig,
--                     id abgelehnt-ohne-ersatz:<tag>:b<bi>:t<d>:p<pi>:<maId | n:nom normalisé> ;
--         J-1       → dispo:teamleiter, typ schicht_ohne_ersatz_eskalation, kritisch, quand le jour de Berlin
--                     de la Schicht est demain (ou aujourd'hui, pas encore commencée),
--                     id abgelehnt-ohne-ersatz-eskalation:<même suffixe> ;
--         ziel { view: "plan", weekTag, block, tag } (la case dans le Wochenplan) ;
--     · RETRAIT (zurueckgezogen_am, jamais de DELETE, à toute heure) des cloches de ces deux typ et préfixes
--       qui ne sont plus dues (remplaçant posé, refus corrigé, Schicht annulée ou commencée).
--  ③ pg_cron « l1-abgelehnt-ohne-ersatz » '17 * * * *' (horaire).
-- CE QU'ELLE NE FAIT PAS : ni Plansperre, ni envoi de plan, ni B6, ni waechter_uhr_ticken / notify_auto_taeglich
--  (redéfinis par le lot L7) ; rien de la paie ; aucune clé read_from posée (la clé reste ABSENTE = AUS).
-- DROITS : SECURITY DEFINER, search_path public, pg_temp ; exécutables par PERSONNE (revoke public, anon,
--  authenticated) ; seul le job les appelle.
-- ALLUMAGE (après la pose) :
--   update public.app_config set value = coalesce(value, '{}'::jsonb)
--     || '{"bestaetigung:abgelehnt_ohne_ersatz_1130":"an"}'::jsonb where key = 'read_from';
-- ROLLBACK : supabase/rollback/20261130101000_l1_abgelehnt_ohne_ersatz_inverse.sql
-- Banc : src/__tests__/l1-plan-1130/v2-abgelehnt-ohne-ersatz-pglite.test.js
-- =============================================================================

-- ① LA LISTE ------------------------------------------------------------------
create or replace function public.l1_abgelehnt_ohne_ersatz(p_jetzt timestamptz, p_conf2 jsonb)
returns table (tag text, bi int, d int, pi int, name text, ma_id text, beginn timestamp)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with zellen as (   -- les cases du plan : même lecture que bestaetigung_offen (20261128230000)
    select pw.tag, pb.block_index bi, s.wochentag d, z.zeilen_index pi,
           (coalesce(pw.monday, (public.kv_ts(pw.kopf ->> 'monday') at time zone 'Europe/Berlin')::date) + s.wochentag)
             + coalesce(make_time(least((m.t)[1]::int, 23), least((m.t)[2]::int, 59), 0), time '00:00') as beginn,
           nullif(btrim(coalesce(z.roh ->> 2, '')), '') ab, nullif(btrim(coalesce(z.roh ->> 1, '')), '') gm,
           nullif(btrim(coalesce(z.roh ->> 5, '')), '') ma_ab, nullif(btrim(coalesce(z.roh ->> 4, '')), '') ma_gm
      from public.plan_wochen pw
      join public.plan_bloecke pb on pb.woche_id = pw.id
      join public.schichten s on s.block_id = pb.id
      join public.schicht_zeilen z on z.schicht_id = s.id
      left join lateral (select regexp_match(coalesce(s.roh ->> 0, ''), '^\s*(\d{1,2})[:.](\d{2})') t) m on true
     where pw.deleted_at is null and coalesce(s.belegt, true)
       and jsonb_typeof(s.roh) = 'array' and jsonb_typeof(z.roh) = 'array'
       and (btrim(coalesce(s.roh ->> 0, '')) <> '' or btrim(coalesce(s.roh ->> 1, '')) <> '' or btrim(coalesce(s.roh ->> 2, '')) <> '')
       and btrim(coalesce(s.roh ->> 6, '')) <> 'Storniert'
       and btrim(coalesce(s.roh ->> 6, '')) !~* '^Ausfallschicht'
  ), eff as (
    select zl.tag, zl.bi, zl.d, zl.pi, zl.beginn, coalesce(zl.ab, zl.gm) as name,
           case when zl.ab is not null then zl.ma_ab else zl.ma_gm end as ma_zelle,
           zl.tag || '_' || public.namens_schluessel(coalesce(zl.ab, zl.gm)) as wk
      from zellen zl where coalesce(zl.ab, zl.gm) is not null and zl.beginn is not null
  ), a22 as (
    select coalesce((select c.value ->> 'ma:homonym_kein_namensrueckfall' from public.app_config c where c.key = 'read_from'), '') = 'an' as an
  ), lese as (   -- l'entrée conf2 LUE : la règle de bestaetigung_offen (A22 : maId d'abord, fusion avec le nom)
    select p.*,
           case when a.an then coalesce(public.a22_wochen_eintrag_fusion(p_conf2, p.tag, p.name, p.lese_id), p_conf2 -> p.wk)
                else p_conf2 -> p.wk end as e2
      from (select e.*,
                   case when x.an then coalesce(e.ma_zelle,
                     (select min(m.source_key) from public.mitarbeiter m
                       where m.deleted_at is null and m.aktiv and coalesce(m.source_key, '') <> ''
                         and public.namens_schluessel(m.name) = public.namens_schluessel(e.name)
                      having count(*) = 1)) end as lese_id
              from eff e, a22 x) p, a22 a
  )
  select l.tag, l.bi, l.d, l.pi, l.name,
         coalesce(l.ma_zelle, l.lese_id,
           (select m.source_key from public.mitarbeiter m
             where m.deleted_at is null and coalesce(m.source_key, '') <> ''
               and public.namens_schluessel(m.name) = public.namens_schluessel(l.name)
             order by m.aktiv desc, m.source_key limit 1)) as ma_id,
         l.beginn
    from lese l
   where l.beginn > (p_jetzt at time zone 'Europe/Berlin')
     and l.e2 #>> array['schichten', 'b' || l.bi || ':t' || l.d || ':p' || l.pi, 'st'] = 'abgelehnt'
$$;
revoke all on function public.l1_abgelehnt_ohne_ersatz(timestamptz, jsonb) from public, anon, authenticated;
comment on function public.l1_abgelehnt_ohne_ersatz(timestamptz, jsonb) is
  'M3 L1 vague 2 (30.11.2026) : les cases à venir dont l''occupant actuel a refusé la Schicht (conf2 abgelehnt) — personne n''est encore à sa place. Lecture des tables du plan comme bestaetigung_offen.';

-- ② LE TICK -------------------------------------------------------------------
create or replace function public.l1_abgelehnt_ohne_ersatz_ticken(p_jetzt timestamptz default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  v_jetzt  timestamptz := coalesce(p_jetzt, now());
  v_heute  date := (coalesce(p_jetzt, now()) at time zone 'Europe/Berlin')::date;
  v_stunde int := extract(hour from (coalesce(p_jetzt, now()) at time zone 'Europe/Berlin'))::int;
  v_setzen boolean;
  v_text   text;
  v_conf2  jsonb;
  x        record;
  r        jsonb;
  v_wer    text;
  v_suffix text;
  v_datum  text;
  v_soll   text[] := '{}';
  v_offen  int := 0;
  v_esk    int := 0;
  v_geschr int := 0;
  v_weg    int := 0;
begin
  if not coalesce((select c.value ->> 'bestaetigung:abgelehnt_ohne_ersatz_1130' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    return jsonb_build_object('lauf', 'aus');
  end if;
  if to_regclass('public.waechter_uhr') is not null
     and not coalesce((select u.aktiv from public.waechter_uhr u where u.id = 1), false) then
    return jsonb_build_object('lauf', 'waechter_uhr_aus');
  end if;
  begin
    select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g') into strict v_text from public.app_state a where a.key = 'state:conf2';
    v_conf2 := v_text::jsonb;
    if jsonb_typeof(v_conf2) <> 'object' then raise exception 'state:conf2 ist kein Objekt'; end if;
  exception when others then
    return jsonb_build_object('lauf', 'quelle_unlesbar');
  end;
  v_setzen := v_stunde between 7 and 20;
  for x in select * from public.l1_abgelehnt_ohne_ersatz(v_jetzt, v_conf2) loop
    v_wer := coalesce(nullif(btrim(x.ma_id), ''), 'n:' || public.namens_schluessel(x.name));
    v_suffix := x.tag || ':b' || x.bi || ':t' || x.d || ':p' || x.pi || ':' || v_wer;
    v_datum := to_char(x.beginn, 'DD.MM.YYYY');
    v_offen := v_offen + 1;
    v_soll := v_soll || ('abgelehnt-ohne-ersatz:' || v_suffix);
    if v_setzen then
      r := public.e6_glocke_setzen('dispo:einsatzleiter', 'abgelehnt-ohne-ersatz:' || v_suffix,
             'schicht_abgelehnt_ohne_ersatz', 'wichtig',
             'Abgelehnt, noch ohne Ersatz: ' || coalesce(x.name, '?'),
             coalesce(x.name, '?') || ' hat die Schicht am ' || v_datum || ' abgelehnt. Es ist noch kein Ersatz eingeplant.',
             jsonb_build_object('view', 'plan', 'weekTag', x.tag, 'block', x.bi, 'tag', x.d),
             jsonb_build_object('weekTag', x.tag, 'maId', x.ma_id));
      v_geschr := v_geschr + coalesce((r ->> 'geschrieben')::int, 0);
    end if;
    if x.beginn::date - v_heute <= 1 then   -- J-1 (et le jour même, Schicht pas encore commencée)
      v_esk := v_esk + 1;
      v_soll := v_soll || ('abgelehnt-ohne-ersatz-eskalation:' || v_suffix);
      if v_setzen then
        r := public.e6_glocke_setzen('dispo:teamleiter', 'abgelehnt-ohne-ersatz-eskalation:' || v_suffix,
               'schicht_ohne_ersatz_eskalation', 'kritisch',
               'Ohne Ersatz am ' || v_datum || ': ' || coalesce(x.name, '?'),
               coalesce(x.name, '?') || ' hat die Schicht am ' || v_datum || ' abgelehnt, und bis heute ist kein Ersatz eingeplant. Bitte mit der Einsatzplanung klären.',
               jsonb_build_object('view', 'plan', 'weekTag', x.tag, 'block', x.bi, 'tag', x.d),
               jsonb_build_object('weekTag', x.tag, 'maId', x.ma_id));
        v_geschr := v_geschr + coalesce((r ->> 'geschrieben')::int, 0);
      end if;
    end if;
  end loop;
  perform set_config('josan.intern', 'on', true);
  update public.notifications n set zurueckgezogen_am = now()
   where n.zurueckgezogen_am is null
     and n.typ in ('schicht_abgelehnt_ohne_ersatz', 'schicht_ohne_ersatz_eskalation')
     and (n.quelle_id like 'abgelehnt-ohne-ersatz:%' or n.quelle_id like 'abgelehnt-ohne-ersatz-eskalation:%')
     and not (n.quelle_id = any (v_soll));
  get diagnostics v_weg = row_count;
  perform set_config('josan.intern', '', true);
  return jsonb_build_object('lauf', 'gelaufen', 'setzen', v_setzen, 'offen', v_offen, 'eskalation', v_esk,
    'geschrieben', v_geschr, 'zurueckgezogen', v_weg);
end $$;
revoke all on function public.l1_abgelehnt_ohne_ersatz_ticken(timestamptz) from public, anon, authenticated;
comment on function public.l1_abgelehnt_ohne_ersatz_ticken(timestamptz) is
  'M3 L1 vague 2 (30.11.2026) : issue « offen ohne Ersatz » (dispo:einsatzleiter) et escalade J-1 (dispo:teamleiter) pour un refus sans remplaçant. Sous read_from["bestaetigung:abgelehnt_ohne_ersatz_1130"] = "an" (AUS par défaut), inerte si waechter_uhr.aktiv = false. Job pg_cron l1-abgelehnt-ohne-ersatz.';

-- ③ LE TAKT -------------------------------------------------------------------
do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then
    perform cron.schedule('l1-abgelehnt-ohne-ersatz', '17 * * * *',
      $job$ select public.l1_abgelehnt_ohne_ersatz_ticken(now()) $job$);
  else
    raise notice 'pg_cron absent — job "l1-abgelehnt-ohne-ersatz" à planifier au staging/prod.';
  end if;
end $$;
