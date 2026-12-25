-- =============================================================================
-- 20261224022800 · JUMEAU-1 (25.12.2026) — « UNTERWEGS », « FEIERABEND » UND « PSA VOLLSTÄNDIG » STEHEN IM JOURNAL.
-- ORDRE DU CHEF, 25.12. : « L'animation doit représenter un événement réel qui se passe en temps réel sur l'application. »
-- ÉCRITE SEULEMENT : COORD la pose (et change le numéro s'il est pris).
--   Trouvé : ces trois gestes de l'app du Mitarbeiter s'écrivent (ma_checkin_status, app_state « state:psaq »), mais aucune ligne n'entrait au Verlauf. La ville et la
--   bande « Live » lisent le Verlauf : elles ne pouvaient rien montrer. « Vor Ort » y est déjà (checkin_gebucht) : il n'est pas écrit une deuxième fois.
--   ① ma_checkin_status : à la fin de la transaction, une ligne « unterwegs_gemeldet » / « feierabend_gemeldet », avec l'heure du geste (sans réseau : celle du téléphone).
--   ② state:psaq : une ligne « psa_bestaetigt » par confirmation neuve ; « psa_bestaetigung_zurueckgenommen » quand la personne retire la sienne. Une case qui glisse dans
--      le plan (même heure, même nom) n'est pas un geste ; plus de vingt différences d'un coup (sauvegarde rejouée) non plus.
--   Chaque geste une seule fois (event_idempotenz). Une erreur du journal ne bloque jamais le geste. Aucun droit, aucune heure, aucune paie touchés.
-- CLÉ : zwilling:live_1225 (celle du signal, 022400). AUS : rien ne s'écrit. Rejouable.
-- INVERSE : supabase/rollback/20261224022800_ma_gesten_journal_1225_inverse.sql (les lignes écrites restent)
-- CONTRÔLE (2) : select count(*) from pg_trigger where tgname in ('trg_97_ma_status_journal', 'trg_97_psaq_journal') and not tgisinternal;
-- BANC : src/modules/planspielFassung/host/__tests__/ma-gesten-journal-1225-pglite.test.js
-- =============================================================================
create or replace function public.ma_geste_journal(p_marke text, p_aktion text, p_ref jsonb, p_details jsonb, p_am timestamptz)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_ma text; v_name text; v_rolle text;
  v_id text := 'mageste-' || md5(p_marke);
begin
  if v_uid is null then return; end if;   -- kein Mensch, keine Geste
  select p.mitarbeiter_id, coalesce(m.name, nullif(btrim(p.name), '')), case when p.role::text = 'mitarbeiter' then 'mitarbeiter' else p.drole::text end
    into v_ma, v_name, v_rolle from public.profiles p left join public.mitarbeiter m on m.id = p.mitarbeiter_uuid or (p.mitarbeiter_uuid is null and m.source_key = p.mitarbeiter_id) where p.id = v_uid;
  insert into public.event_idempotenz (idempotenz_key) values ('verlauf:' || v_id) on conflict do nothing;
  if not found then return; end if;
  insert into public.event_log (am, typ, domaene, aktion, akteur, akteur_name, rolle, ref_text, nachher, payload, demo, idempotenz_key, quelle_key)
  values (now(), 'durchfuehrung.' || p_aktion, 'durchfuehrung', p_aktion, v_uid, v_name, v_rolle, p_ref::text, to_char(p_am at time zone 'Europe/Berlin', 'HH24:MI') || ' Uhr',
          jsonb_build_object('id', v_id, 'details', jsonb_strip_nulls(jsonb_build_object('mitarbeiterId', v_ma, 'am', p_am) || p_details)), false, 'verlauf:' || v_id, 'verlauf');
end $$;
revoke all on function public.ma_geste_journal(text, text, jsonb, jsonb, timestamptz) from public, anon, authenticated;

create or replace function public.ma_status_journal()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  z public.ma_checkin_status;
  v_ref jsonb;
begin
  if coalesce((select value ->> 'zwilling:live_1225' from public.app_config where key = 'read_from'), '') <> 'an' then return null; end if;
  begin
    select * into z from public.ma_checkin_status t where t.profile_id = new.profile_id and t.zuweisung_ref = new.zuweisung_ref;   -- der Stand am Ende der Transaktion : mit der Uhrzeit der Geste
    if not found or z.profile_id is distinct from auth.uid() then return null; end if;
    v_ref := jsonb_build_object('zuweisungRef', z.zuweisung_ref, 'baustelle', z.baustelle);
    if z.unterwegs_am is not null and (tg_op = 'INSERT' or old.unterwegs_am is null) then
      perform public.ma_geste_journal('unterwegs|' || z.profile_id || '|' || z.zuweisung_ref, 'unterwegs_gemeldet', v_ref, '{}'::jsonb, z.unterwegs_am);
    end if;
    if z.feierabend_am is not null and (tg_op = 'INSERT' or old.feierabend_am is null) then
      perform public.ma_geste_journal('feierabend|' || z.profile_id || '|' || z.zuweisung_ref, 'feierabend_gemeldet', v_ref, '{}'::jsonb, z.feierabend_am);
    end if;
  exception when others then
    raise warning 'ma_status_journal : %', sqlstate;
  end;
  return null;
end $$;
revoke all on function public.ma_status_journal() from public, anon, authenticated;
drop trigger if exists trg_97_ma_status_journal on public.ma_checkin_status;
create constraint trigger trg_97_ma_status_journal after insert or update on public.ma_checkin_status
  deferrable initially deferred for each row execute function public.ma_status_journal();

create or replace function public.psaq_journal()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  a jsonb; n jsonb; x record; v_eigen text;
begin
  if coalesce((select value ->> 'zwilling:live_1225' from public.app_config where key = 'read_from'), '') <> 'an' then return null; end if;
  begin
    a := coalesce(nullif(case when tg_op = 'UPDATE' then old.value end, '')::jsonb, '{}'::jsonb);
    n := coalesce(nullif(new.value, '')::jsonb, '{}'::jsonb);
    if jsonb_typeof(a) <> 'object' or jsonb_typeof(n) <> 'object' then return null; end if;
    v_eigen := lower(btrim(public.app_state_eigener_name()));   -- derselbe Name, mit dem der Server die eigene Zeile erkennt
    if v_eigen is null then return null; end if;
    for x in
      with roh as (
        select e.key k, e.value v, true neu from jsonb_each(n) e where a -> e.key ->> 'ts' is distinct from e.value ->> 'ts'
        union all select e.key, e.value, false from jsonb_each(a) e where not n ? e.key),
      schritt as (   -- eine Zeile, die im Plan nur verrutscht ist, trägt dieselbe Uhrzeit und denselben Namen : keine Geste
        select r.* from roh r where not exists (select 1 from jsonb_each(case when r.neu then a else n end) g
          where g.value ->> 'ts' = r.v ->> 'ts' and g.value ->> 'name' is not distinct from r.v ->> 'name'))
      select s.*, count(*) over () wieviele from schritt s
    loop
      exit when x.wieviele > 20;
      continue when x.k !~ '^[^_]+_[0-9]+_[0-6]_[0-9]+$' or lower(btrim(x.v ->> 'name')) is distinct from v_eigen;   -- nur die eigene
      perform public.ma_geste_journal((case when x.neu then 'psa|' else 'psaweg|' end) || auth.uid() || '|' || x.k || '|' || coalesce(x.v ->> 'ts', ''),
        case when x.neu then 'psa_bestaetigt' else 'psa_bestaetigung_zurueckgenommen' end,
        jsonb_build_object('zuweisungRef', replace(x.k, '_', ':')), '{}'::jsonb, case when x.neu then least((x.v ->> 'ts')::timestamptz, now()) else now() end);
    end loop;
  exception when others then
    raise warning 'psaq_journal : %', sqlstate;
  end;
  return null;
end $$;
revoke all on function public.psaq_journal() from public, anon, authenticated;
drop trigger if exists trg_97_psaq_journal on public.app_state;
create trigger trg_97_psaq_journal after insert or update on public.app_state
  for each row when (new.key = 'state:psaq') execute function public.psaq_journal();
