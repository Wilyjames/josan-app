-- =============================================================================
-- 20261205100930_fuhrpark_fristen_lot3_d10 · AUDIT GLOCKE (M12, lot 3, 05.12.2026) — D10 côté 30/7 : le permis sans maDokumente, l'ancienne fiche.
-- =============================================================================
-- CONSTAT : fuhrpark_fristen_ticken (20261130161200) rend « ohne_verwaltung » pour le permis (paliers 30, 7, abgelaufen) si
--  state:verwaltung manque ou n'a pas de maDokumente ; l'ancienne fiche n'est pas lue. Même défaut que D10 (palier 60, lot 2).
-- CE QUE POSE CETTE MIGRATION : avant le refus « ohne_verwaltung », sous la clé, v_v devient {"maDokumente": []} → _fz_fs_karte lit l'ancienne fiche seule.
--  Corps de base repris À L'OCTET ; seuls s'ajoutent des lignes gardées par read_from["fuhrpark:glocke_lot3_1205"] = "an"
--  (clé NEUVE, AUS à la pose).
-- CLÉ AUS : la fonction d'hier, résultat compris, à l'octet.
-- CE QU'ELLE NE FAIT PAS : aucun DELETE ; aucun droit nouveau ; aucune donnée de paie ; aucun objet de 20261205100700 ni de
--  20261205100800 ; jobs pg_cron intouchés.
-- DROITS : réémis à l'identique. Rejouable.
-- CORPS DE BASE ATTENDU (md5(prosrc)) : fuhrpark_fristen_ticken 852cbf9be657beb880192d6887f18877 (20261130161200).
-- CORPS POSÉ : fuhrpark_fristen_ticken 7c1948c50688edd093c1d88bc3ff014e.
-- INVERSE : supabase/rollback/20261205100930_fuhrpark_fristen_lot3_d10_inverse.sql (refuse 55000 sous la clé AN).
-- Banc : src/__tests__/m12-audit-glocke-1205/lot3-serveur-pglite.test.js
-- =============================================================================

create or replace function public.fuhrpark_fristen_ticken(p_jetzt timestamptz default now(), p_morgens boolean default false)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_roh     text;
  v_vroh    text;
  v_fp      jsonb;
  v_v       jsonb;
  m         record;
  e         uuid;
  v_id      uuid;
  v_n       int;
  v_soll    int := 0;
  v_gesetzt int := 0;
  v_ohne    int := 0;
  v_fs      boolean;
  v_vers    boolean;
  v_leit    boolean;
  v_fs_lauf text := null;
  v_erg     jsonb;
  v_vsoll   int := 0;
  v_vges    int := 0;
  v_lsoll   int := 0;
  v_lges    int := 0;
  v_lzur    int := 0;
begin
  if p_morgens and extract(hour from (p_jetzt at time zone 'Europe/Berlin')) <> 6 then
    return jsonb_build_object('lauf', 'nicht_jetzt');
  end if;
  if to_regclass('public.waechter_uhr') is not null
     and not coalesce((select u.aktiv from public.waechter_uhr u where u.id = 1), false) then
    return jsonb_build_object('lauf', 'aus');
  end if;
  v_fs := coalesce((select c.value ->> 'fuhrpark:fz02_fristen_glocken' = 'an' from public.app_config c where c.key = 'read_from'), false);
  v_vers := coalesce((select c.value ->> 'fuhrpark:versicherung_frist_glocke_1130' = 'an' from public.app_config c where c.key = 'read_from'), false);
  v_leit := coalesce((select c.value ->> 'fuhrpark:an_leitung_erinnerung_1130' = 'an' from public.app_config c where c.key = 'read_from'), false);
  if not v_fs and not v_vers and not v_leit then
    return jsonb_build_object('lauf', 'fz02_aus');
  end if;

  select s.value::text into v_roh from public.app_state s where s.key = 'state:fuhrpark';
  select s.value::text into v_vroh from public.app_state s where s.key = 'state:verwaltung';
  begin
    v_fp := case when v_roh is null or btrim(v_roh) = '' then null else v_roh::jsonb end;
    v_v := case when v_vroh is null or btrim(v_vroh) = '' then null else v_vroh::jsonb end;
  exception when others then
    return jsonb_build_object('lauf', 'unlesbar');
  end;
  -- n°266 : jamais sur une source absente ou d'une autre forme (une liste nue n'a pas de permis)
  if v_fp is null or jsonb_typeof(v_fp) <> 'object' then return jsonb_build_object('lauf', 'ohne_fuhrpark'); end if;
  -- M12 lot 3 · D10-30/7 (20261205100930, clé fuhrpark:glocke_lot3_1205) : sans maDokumente lisible en tableau, l'ancienne
  --  fiche (state:fuhrpark.fuehrerscheine) est lue SEULE, comme fuehrerscheineSicht au navigateur (V absent → doks = []) ;
  --  une lecture illisible reste « unlesbar » plus haut (n°266).
  if v_fs and (v_v is null or jsonb_typeof(v_v) <> 'object' or coalesce(jsonb_typeof(v_v -> 'maDokumente'), '') <> 'array')
     and coalesce((select c.value ->> 'fuhrpark:glocke_lot3_1205' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    v_v := jsonb_build_object('maDokumente', '[]'::jsonb);
  end if;
  if not v_fs then
    v_fs_lauf := 'fz02_aus';
  elsif v_v is null or jsonb_typeof(v_v) <> 'object' or coalesce(jsonb_typeof(v_v -> 'maDokumente'), '') <> 'array' then
    if not v_vers and not v_leit then return jsonb_build_object('lauf', 'ohne_verwaltung'); end if;
    v_fs_lauf := 'ohne_verwaltung';
  end if;

  perform set_config('josan.intern', 'on', true);   -- la garde des colonnes laisse passer le serveur lui-même
  if v_fs_lauf is null then
    for m in select * from public._fz_fs_soll(v_fp, v_v, p_jetzt) loop
      v_soll := v_soll + 1;
      v_n := 0;
      for e in select * from public.glocke_empfaenger(m.o_an) loop
        v_n := v_n + 1;
        v_id := null;
        insert into public.notifications as n
          (empfaenger_id, an, typ, prioritaet, titel, text, ziel, quelle_id, absender_id)
        values (e, m.o_an, 'fz_fuehrerschein', m.o_prio::public.notification_prioritaet, m.o_titel, m.o_text, m.o_ziel, m.o_quelle, null)
        on conflict (empfaenger_id, quelle_id) where quelle_id is not null do nothing
        returning n.id into v_id;
        if v_id is not null then v_gesetzt := v_gesetzt + 1; end if;
      end loop;
      if v_n = 0 then v_ohne := v_ohne + 1; end if;
    end loop;
  end if;

  if v_vers then
    for m in select * from public._fz_vers_soll(v_fp, p_jetzt) loop
      v_vsoll := v_vsoll + 1;
      for e in select * from public.glocke_empfaenger(m.o_an) loop
        v_id := null;
        insert into public.notifications as n
          (empfaenger_id, an, typ, prioritaet, titel, text, ziel, quelle_id, absender_id)
        values (e, m.o_an, 'fz_versicherung', m.o_prio::public.notification_prioritaet, m.o_titel, m.o_text, m.o_ziel, m.o_quelle, null)
        on conflict (empfaenger_id, quelle_id) where quelle_id is not null do nothing
        returning n.id into v_id;
        if v_id is not null then v_vges := v_vges + 1; end if;
      end loop;
    end loop;
  end if;

  if v_leit then
    for m in select * from public._fz_leitung_soll(v_fp, p_jetzt) loop
      v_lsoll := v_lsoll + 1;
      for e in select * from public.glocke_empfaenger(m.o_an) loop
        v_id := null;
        insert into public.notifications as n
          (empfaenger_id, an, typ, prioritaet, titel, text, ziel, quelle_id, absender_id)
        values (e, m.o_an, 'fz_panne', m.o_prio::public.notification_prioritaet, m.o_titel, m.o_text, m.o_ziel, m.o_quelle, null)
        on conflict (empfaenger_id, quelle_id) where quelle_id is not null do nothing
        returning n.id into v_id;
        if v_id is not null then v_lges := v_lges + 1; end if;
      end loop;
    end loop;
    -- la facture décidée (ou effacée) : sa relance se retire, sans DELETE
    update public.notifications n set zurueckgezogen_am = now()
     where n.typ = 'fz_panne' and n.quelle_id like 'fz-panne-leitung-erinnerung:%' and n.zurueckgezogen_am is null
       and not exists (select 1 from jsonb_array_elements(case when jsonb_typeof(v_fp -> 'ereignisse') = 'array' then v_fp -> 'ereignisse' else '[]'::jsonb end) x
                        where jsonb_typeof(x) = 'object' and x ->> 'panneStatus' = 'an_leitung'
                          and split_part(n.quelle_id, ':', 2) = x ->> 'id');
    get diagnostics v_lzur = row_count;
  end if;
  perform set_config('josan.intern', '', true);

  v_erg := jsonb_build_object('lauf', 'gelaufen', 'fs_soll', v_soll, 'fs_gesetzt', v_gesetzt, 'fs_ohne_empfaenger', v_ohne);
  if v_fs_lauf is not null then v_erg := v_erg || jsonb_build_object('fs_lauf', v_fs_lauf); end if;
  if v_vers then v_erg := v_erg || jsonb_build_object('vers_soll', v_vsoll, 'vers_gesetzt', v_vges); end if;
  if v_leit then v_erg := v_erg || jsonb_build_object('leitung_soll', v_lsoll, 'leitung_gesetzt', v_lges, 'leitung_zurueck', v_lzur); end if;
  return v_erg;
end $$;
comment on function public.fuhrpark_fristen_ticken(timestamptz, boolean) is
  'Audit L6 (30.11.2026) : cloches du matin du Fuhrpark — permis (fz02), fin de police (fuhrpark:versicherung_frist_glocke_1130), facture sans décision de la Leitung depuis 3 jours (fuhrpark:an_leitung_erinnerung_1130). Idempotent, jamais une résurrection. Job pg_cron fuhrpark-fristen, 06:09 Berlin.';
revoke execute on function public.fuhrpark_fristen_ticken(timestamptz, boolean) from public, anon, authenticated, service_role;
