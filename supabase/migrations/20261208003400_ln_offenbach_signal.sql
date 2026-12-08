-- =============================================================================
-- 20261208003400 · LN OFFENBACH — LA CLOCHE DU RETOUR SIGNÉ ET LE SIGNAL DE SA CONFIRMATION (M3-LN, 08.12.2026 ; clé AUS).
--
-- POURQUOI (audits du 07.12, DIAGNOSTICS-CIRCUITS §B, AUDIT-CIRCUITS §C) : pour les projets en mode « Infrago Büro », le
--   retour signé est lu dans la boîte d'envoi (fonction de bord ln-mail → ln_mail_eingang_ablegen) mais AUCUNE cloche ne
--   sonne à l'arrivée ; et la confirmation (LnVersandSchirm → dokumentAblage.rueckgabe → ln_mail_eingang_erledigen
--   « bestaetigt ») n'émet AUCUN signal : les Abläufe ln_anforderung (#3) et einsatz_zur_rechnung ne l'apprennent pas.
--
-- CE QUE CE FICHIER POSE (rejouable ; AUCUNE table, AUCUNE colonne, 0 DELETE ; ln_mail_eingang_ablegen et
-- ln_mail_eingang_erledigen NE SONT PAS redéfinies : la fonction de bord ln-mail n'est PAS à redéployer) :
--  ① ln_offenbach_signal_an() — la clé read_from["ln:offenbach_signal_1208"] ; seul « an » allume.
--  ② ln_offenbach_signal_glocke(...) — une cloche de service vers dispo:lnb (glocke_empfaenger : lnb + master), le motif de
--     ln_mail_glocke (20261203001200) ; dédupliquée par quelle_id ; josan.intern rendu à sa valeur d'ENTRÉE (leçon 412000).
--  ③ ln_mail_eingang_signal_trg() + deux déclencheurs sur ln_mail_eingang (AFTER, par ligne) :
--     INSERT  → « Rücklauf eingegangen — zuordnen » (typ ln_ruecklauf_eingegangen, quelle « ln-ruecklauf-eingang:<id> »,
--               wichtig) : numéros lus ou nom de la pièce, « Zuordnung vorgeschlagen » / « bitte zuordnen »,
--               « Absender unbekannt » ; jamais une adresse ;
--     UPDATE OF status → « bestaetigt » : le FAIT du jumeau, typ ln_ruecklauf_bestaetigt, objet « ln-ruecklauf-ok:<LN> »
--               (info) ; « bestaetigt » ou « verworfen » : la cloche d'arrivée est retirée (zurueckgezogen_am).
--     Le fait est lu SANS autre pose : tagesbericht_netz_lage (glocken : type + objet) et netz_motor_fakt_da (glocke:).
--     Les LIENS vers ln_anforderung#3 (meldet) et einsatz_zur_rechnung (startet) sont des PROPOSITIONS du code
--     (src/lib/zwilling/drahtLnOffenbach1208.js, R39 / S109, « offen » jusqu'au « Ja » de la Leitung, niveau ≤ 1).
--  ④ LE FILET « LN der KW noch nicht erzeugt » (demande M3 du 08.12 ; la NAISSANCE automatique des LN Büro est un autre lot,
--     m3/ln-audit-fix-1208, non touché ici) : ln_offenbach_ln_fehlt_pruefen(p_heute) — pour chaque projet « Infrago Büro »
--     actif (state:projekte, ln_modus = infrago_buero, non archivé), chaque Kasten de la semaine ÉCOULÉE (lundi = p_heute −
--     isodow + 1 − 7) qui lui appartient (la règle de gehoertZuProjekt : Projekt-Nr. du jour, A-Nr. dans anrs, ou titre du jour
--     dans baustellen, sans casse ni espaces de bord) et dont un jour PLANIFIÉ (tagGeplant : heure, client ou A-Nr., ou marque
--     « geplant » ; statut Ausfall / storniert / abgesagt exclu) n'a AUCUN LN né (state:dokumente : vorlage LNW-* hors
--     LNW-PAPIER, lnProjekt = l'id du projet, zeitraum.von = ce jour, ni archivé ni effacé) → une cloche « LN der KW <n> noch
--     nicht erzeugt » (typ ln_kw_fehlt, wichtig) vers dispo:lnb ET dispo:chefin (la Leitung), qui nomme le projet, la KW et le
--     chantier (et le nombre de jours) ; quelle « ln-kw-fehlt:<projet>:<AAAA-Wnn>:b<bloc> » (une par Kasten et par KW, même
--     relancée) ; une cloche dont le Kasten a depuis tous ses LN est retirée au passage suivant. Exige AUSSI
--     ln:projekt_buero_1203 = "an" (sans elle, aucun projet Büro). Lecture seule de plan_wochen / plan_bloecke / schichten
--     (roh) et de state:projekte / state:dokumente ; aucune ligne de personne, aucun nom.
--     ln_offenbach_ln_fehlt_ticken() : le tic du lundi, job pg_cron « ln-offenbach-ln-fehlt » '30 5 * * 1' (UTC : 06:30 Berlin
--     en hiver, 07:30 en été — toujours AVANT l'envoi ln-mail de 08:00), posé seulement si pg_cron est là. Clé AUS : il rend
--     « aus » sans rien lire.
--  Best-effort : une erreur de la cloche n'empêche JAMAIS le dépôt ni la confirmation (warning, comme 412000).
-- AUS (clé absente) : les déclencheurs rendent tout de suite ; aucune ligne écrite : la base à l'octet.
-- PAIE : aucune table ni fonction de Lohn, Urlaub, Abwesenheit, Zeitbefund ou Stundenzettel. Aucun droit à authenticated.
-- Inverse : supabase/rollback/20261208003400_ln_offenbach_signal_inverse.sql (refuse 55000 sous la clé).
-- Fiche : docs/schalter/ln-offenbach-signal-1208.md. Banc : src/modules/projekte/lnVersand/__tests__/ln-offenbach-signal-1208-pglite.test.js
-- =============================================================================

do $lo1208$
begin
  if to_regclass('public.ln_mail_eingang') is null or to_regprocedure('public.glocke_empfaenger(text)') is null then
    raise exception '20261208003400 : 20261203001200 (ln_mail) doit être posée avant' using errcode = 'P0001';
  end if;
end
$lo1208$;

-- ① la clé ---------------------------------------------------------------------------------
create or replace function public.ln_offenbach_signal_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select c.value ->> 'ln:offenbach_signal_1208' = 'an' from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.ln_offenbach_signal_an() from public, anon, authenticated;
grant execute on function public.ln_offenbach_signal_an() to service_role;

-- ② la cloche de service vers dispo:lnb ---------------------------------------------------------
create or replace function public.ln_offenbach_signal_glocke(p_an text, p_typ text, p_quelle text, p_prioritaet text, p_titel text, p_text text,
  p_daten jsonb default '{}'::jsonb)
returns int
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  e uuid;
  v_n int := 0;
  v_id uuid;
  v_intern text := pg_catalog.current_setting('josan.intern', true);
begin
  if p_an not in ('dispo:lnb', 'dispo:chefin') or p_typ not in ('ln_ruecklauf_eingegangen', 'ln_ruecklauf_bestaetigt', 'ln_kw_fehlt')
     or coalesce(p_quelle, '') !~ '^[A-Za-z0-9_.:-]{1,200}$' then
    raise exception 'form' using errcode = '22023';
  end if;
  perform pg_catalog.set_config('josan.intern', 'on', true);
  for e in select public.glocke_empfaenger(p_an) loop
    v_id := null;
    insert into public.notifications as n (empfaenger_id, an, typ, prioritaet, titel, text, ziel, daten, quelle_id, absender_id)
    values (e, p_an, p_typ, p_prioritaet::public.notification_prioritaet, left(p_titel, 200), left(p_text, 1000),
            case when p_typ = 'ln_kw_fehlt' then pg_catalog.jsonb_build_object('view', 'ln')
                 else pg_catalog.jsonb_build_object('view', 'projekte', 'bereich', 'lnversand') end,
            coalesce(p_daten, '{}'::jsonb), p_quelle, null)
    on conflict (empfaenger_id, quelle_id) where quelle_id is not null do nothing
    returning n.id into v_id;
    if v_id is not null then v_n := v_n + 1; end if;
  end loop;
  perform pg_catalog.set_config('josan.intern', coalesce(v_intern, ''), true);
  return v_n;
end;
$$;
revoke all on function public.ln_offenbach_signal_glocke(text, text, text, text, text, text, jsonb) from public, anon, authenticated, service_role;

-- ③ le déclencheur ----------------------------------------------------------------------------
create or replace function public.ln_mail_eingang_signal_trg()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_intern text := pg_catalog.current_setting('josan.intern', true);
  v_was text;
begin
  if not public.ln_offenbach_signal_an() then
    return null;
  end if;
  begin
    v_was := coalesce(nullif(pg_catalog.array_to_string(new.nummern, ', '), ''), new.anhang_name);
    if tg_op = 'INSERT' then
      perform public.ln_offenbach_signal_glocke('dispo:lnb', 'ln_ruecklauf_eingegangen', 'ln-ruecklauf-eingang:' || new.id, 'wichtig',
        'Rücklauf eingegangen — zuordnen',
        pg_catalog.array_to_string(array_remove(array[
          v_was,
          case when new.dok_id is not null then 'Zuordnung vorgeschlagen' else 'bitte zuordnen' end,
          case when new.absender_unbekannt then 'Absender unbekannt' end], null), ' · '),
        pg_catalog.jsonb_build_object('eingang_id', new.id));
    elsif tg_op = 'UPDATE' and new.status is distinct from old.status and new.status in ('bestaetigt', 'verworfen') then
      perform pg_catalog.set_config('josan.intern', 'on', true);
      update public.notifications n set zurueckgezogen_am = pg_catalog.now()
       where n.zurueckgezogen_am is null and n.quelle_id = 'ln-ruecklauf-eingang:' || new.id;
      perform pg_catalog.set_config('josan.intern', coalesce(v_intern, ''), true);
      if new.status = 'bestaetigt' and coalesce(new.dok_id, '') ~ '^[A-Za-z0-9_.:-]{1,120}$' then
        perform public.ln_offenbach_signal_glocke('dispo:lnb', 'ln_ruecklauf_bestaetigt', 'ln-ruecklauf-ok:' || new.dok_id, 'info',
          'Rücklauf bestätigt — LN zur Abrechnung',
          v_was || ' · unterschrieben zurück, im LN abgelegt',
          pg_catalog.jsonb_build_object('eingang_id', new.id, 'dok_id', new.dok_id));
      end if;
    end if;
  exception when others then
    -- best-effort : le dépôt et la confirmation passent, la cloche se tait ; josan.intern revient à sa valeur d'ENTRÉE
    perform pg_catalog.set_config('josan.intern', coalesce(v_intern, ''), true);
    raise warning '[ln] signal Rücklauf : %', sqlerrm;
  end;
  return null;
end;
$$;
revoke all on function public.ln_mail_eingang_signal_trg() from public, anon, authenticated, service_role;

drop trigger if exists trg_ln_mail_eingang_signal_ins on public.ln_mail_eingang;
create trigger trg_ln_mail_eingang_signal_ins after insert on public.ln_mail_eingang
  for each row execute function public.ln_mail_eingang_signal_trg();
drop trigger if exists trg_ln_mail_eingang_signal_upd on public.ln_mail_eingang;
create trigger trg_ln_mail_eingang_signal_upd after update of status on public.ln_mail_eingang
  for each row execute function public.ln_mail_eingang_signal_trg();

comment on function public.ln_mail_eingang_signal_trg() is
  'LN Offenbach (08.12): Glocke an dispo:lnb beim Eingang eines Rücklaufs; Signal ln_ruecklauf_bestaetigt bei der Bestätigung. Schalter read_from ln:offenbach_signal_1208 fehlt = AUS.';

-- ④ le filet « LN der KW noch nicht erzeugt » ---------------------------------------------------------------------------------
do $lo1208b$
begin
  if to_regprocedure('public.netz_plan_js_wahr(jsonb)') is null or to_regclass('public.plan_wochen') is null
     or to_regclass('public.plan_bloecke') is null or to_regclass('public.schichten') is null then
    raise exception '20261208003400 : 20261204202100 (netz_plan_js_wahr) et les tables du plan doivent être posées avant' using errcode = 'P0001';
  end if;
end
$lo1208b$;

create or replace function public.ln_offenbach_ln_fehlt_pruefen(p_heute date default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_heute date := coalesce(p_heute, (pg_catalog.now() at time zone 'Europe/Berlin')::date);
  v_montag date;
  v_kw text;
  v_proj jsonb;
  v_docs jsonb;
  v_intern text := pg_catalog.current_setting('josan.intern', true);
  r record;
  v_quellen text[] := '{}';
  v_n int := 0;
  v_weg int := 0;
begin
  if not public.ln_offenbach_signal_an()
     or coalesce((select c.value ->> 'ln:projekt_buero_1203' from public.app_config c where c.key = 'read_from'), '') <> 'an' then
    return jsonb_build_object('aus', true);
  end if;
  v_montag := v_heute - (extract(isodow from v_heute)::int - 1) - 7;
  v_kw := to_char(v_montag, 'IYYY') || '-W' || to_char(v_montag, 'IW');
  begin
    v_proj := (select a.value::jsonb from public.app_state a where a.key = 'state:projekte');
  exception when others then v_proj := null;
  end;
  begin
    v_docs := (select a.value::jsonb from public.app_state a where a.key = 'state:dokumente');
  exception when others then v_docs := null;
  end;
  if jsonb_typeof(v_proj) is distinct from 'array' then v_proj := '[]'::jsonb; end if;
  if jsonb_typeof(v_docs) is distinct from 'array' then v_docs := '[]'::jsonb; end if;

  for r in
    with proj as (
      select p ->> 'id' pid, coalesce(nullif(btrim(p ->> 'titel'), ''), p ->> 'id') ptitel,
             lower(btrim(coalesce(p ->> 'pnr', ''))) pnr,
             coalesce((select array_agg(lower(btrim(x))) from jsonb_array_elements_text(case when jsonb_typeof(p -> 'anrs') = 'array' then p -> 'anrs' else '[]'::jsonb end) x where btrim(x) <> ''), '{}') anrs,
             coalesce((select array_agg(lower(btrim(x))) from jsonb_array_elements_text(case when jsonb_typeof(p -> 'baustellen') = 'array' then p -> 'baustellen' else '[]'::jsonb end) x where btrim(x) <> ''), '{}') namen
        from jsonb_array_elements(v_proj) p
       where jsonb_typeof(p) = 'object' and coalesce(p ->> 'ln_modus', '') = 'infrago_buero'
         and not public.netz_plan_js_wahr(p -> 'archiviert') and coalesce(p ->> 'id', '') ~ '^[A-Za-z0-9_.-]{1,80}$'
    ), tage as (
      select b.block_index bi, s.wochentag d, s.roh a,
             coalesce(case when jsonb_typeof(b.kasten -> 't') = 'array' then
               coalesce(nullif(btrim(b.kasten -> 't' ->> s.wochentag), ''),
                        (select btrim(x) from jsonb_array_elements_text(b.kasten -> 't') with ordinality t(x, o) where btrim(x) <> '' order by o limit 1)) end, '—') baustelle
        from public.plan_wochen w
        join public.plan_bloecke b on b.woche_id = w.id
        join public.schichten s on s.block_id = b.id
       where w.monday = v_montag and w.deleted_at is null and s.wochentag between 0 and 6 and jsonb_typeof(s.roh) = 'array'
    ), geplant as (
      select t.* from tage t
       where (public.netz_plan_js_wahr(t.a -> 0) or public.netz_plan_js_wahr(t.a -> 1) or public.netz_plan_js_wahr(t.a -> 2)
              or (jsonb_typeof(t.a -> 15) = 'object' and coalesce(t.a -> 15 -> 'geplant' in ('true'::jsonb, '1'::jsonb, '"1"'::jsonb, '"x"'::jsonb, '"X"'::jsonb), false)))
         and coalesce(t.a ->> 6, '') !~* '(ausfall|storn|abgesagt)'
    ), fehlt as (
      select p.pid, p.ptitel, g.bi, min(g.baustelle) baustelle, count(distinct g.d)::int tage
        from geplant g
        join proj p on (p.pnr <> '' and lower(btrim(coalesce(g.a ->> 10, ''))) = p.pnr)
                    or lower(btrim(coalesce(g.a ->> 2, ''))) = any (p.anrs)
                    or lower(btrim(g.baustelle)) = any (p.namen)
       where not exists (
         select 1 from jsonb_array_elements(v_docs) e
          where jsonb_typeof(e) = 'object' and coalesce(e ->> 'vorlage', '') like 'LNW-%' and e ->> 'vorlage' <> 'LNW-PAPIER'
            and e ->> 'lnProjekt' = p.pid and left(coalesce(e #>> '{zeitraum,von}', ''), 10) = to_char(v_montag + g.d, 'YYYY-MM-DD')
            and coalesce(e ->> 'zustand', '') <> 'archiviert' and not public.netz_plan_js_wahr(e -> 'deletedAt'))
       group by p.pid, p.ptitel, g.bi
    )
    select f.*, 'ln-kw-fehlt:' || f.pid || ':' || v_kw || ':b' || f.bi quelle from fehlt f order by f.pid, f.bi
  loop
    v_quellen := v_quellen || r.quelle;
    v_n := v_n + public.ln_offenbach_signal_glocke('dispo:lnb', 'ln_kw_fehlt', r.quelle, 'wichtig',
      'LN der KW ' || to_char(v_montag, 'IW') || ' noch nicht erzeugt',
      left(r.ptitel, 120) || ' · KW ' || to_char(v_montag, 'IW') || '/' || to_char(v_montag, 'IYYY') || ' · ' || left(r.baustelle, 120)
        || ' · ' || r.tage || case when r.tage = 1 then ' Tag' else ' Tage' end || ' ohne LN',
      jsonb_build_object('projekt', r.pid, 'kw', v_kw, 'block', r.bi, 'tage', r.tage));
    v_n := v_n + public.ln_offenbach_signal_glocke('dispo:chefin', 'ln_kw_fehlt', r.quelle, 'wichtig',
      'LN der KW ' || to_char(v_montag, 'IW') || ' noch nicht erzeugt',
      left(r.ptitel, 120) || ' · KW ' || to_char(v_montag, 'IW') || '/' || to_char(v_montag, 'IYYY') || ' · ' || left(r.baustelle, 120)
        || ' · ' || r.tage || case when r.tage = 1 then ' Tag' else ' Tage' end || ' ohne LN',
      jsonb_build_object('projekt', r.pid, 'kw', v_kw, 'block', r.bi, 'tage', r.tage));
  end loop;
  -- le Kasten a depuis ses LN : la cloche de cette KW est retirée (jamais effacée)
  perform pg_catalog.set_config('josan.intern', 'on', true);
  update public.notifications n set zurueckgezogen_am = pg_catalog.now()
   where n.zurueckgezogen_am is null and n.typ = 'ln_kw_fehlt' and n.quelle_id like 'ln-kw-fehlt:%:' || v_kw || ':b%'
     and not (n.quelle_id = any (v_quellen));
  get diagnostics v_weg = row_count;
  perform pg_catalog.set_config('josan.intern', coalesce(v_intern, ''), true);
  return jsonb_build_object('kw', v_kw, 'kaesten', coalesce(array_length(v_quellen, 1), 0), 'glocken', v_n, 'zurueckgezogen', v_weg);
end;
$$;
revoke all on function public.ln_offenbach_ln_fehlt_pruefen(date) from public, anon, authenticated;
grant execute on function public.ln_offenbach_ln_fehlt_pruefen(date) to service_role;

create or replace function public.ln_offenbach_ln_fehlt_ticken()
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  if not public.ln_offenbach_signal_an() then return 'aus'; end if;
  perform public.ln_offenbach_ln_fehlt_pruefen(null);
  return 'geprueft';
exception when others then
  raise warning '[ln] LN der KW : %', sqlerrm;
  return 'fehler';
end;
$$;
revoke all on function public.ln_offenbach_ln_fehlt_ticken() from public, anon, authenticated, service_role;

do $cron$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then
    execute $q$select cron.schedule('ln-offenbach-ln-fehlt', '30 5 * * 1', 'select public.ln_offenbach_ln_fehlt_ticken()')$q$;
  end if;
end
$cron$;
