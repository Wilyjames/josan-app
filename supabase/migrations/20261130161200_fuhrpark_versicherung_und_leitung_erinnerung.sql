-- =============================================================================
-- AUDIT L6 · VAGUE 2 (30.11.2026) · C34 / C37 — LA POLICE QUI SE TERMINE ET LA FACTURE QUI ATTEND
-- LA LEITUNG SONNENT AUSSI, DANS LE TICK DU MATIN (fuhrpark_fristen_ticken, 20261130160100).
-- =============================================================================
-- CONSTAT (code, base m3/lot-l6 @467730b66a) :
--  · Versicherung : state:fuhrpark.versicherungen porte `bis` (repository.js#versicherungSpeichern),
--    mais AUCUNE cloche ne dit qu'une police se termine — ni navigateur, ni serveur. Un véhicule
--    dont la dernière police finit sans suite roule sans assurance sans que personne le sache.
--  · an_leitung : panneStatusSetzen sonne UNE fois « Reparatur-Rechnung zur Freigabe » chez
--    dispo:chefin (fz-panne-leitung:<ereignisId>) ; sans décision, rien ne relance jamais.
--
-- CE QUE POSE CETTE MIGRATION (chaque bloc sous SON interrupteur, AUS par défaut) :
--  ① public._fz_vers_soll(p_fp, p_jetzt) — la RÈGLE de la police, pure :
--    pour chaque véhicule non « stillgelegt », ses polices (fahrzeugId) ; une police SANS `bis`
--    (ouverte) → rien ; sinon la plus tardive `bis` (forme AAAA-MM-JJ, ou horodatage → jour de Berlin ;
--    toute autre forme : rien plutôt que deviner) ; jours = bis − aujourd'hui (Berlin) :
--    0 → J0, 1..7 → J-7, 8..30 → J-30, ailleurs rien (une police déjà finie n'est plus sonnée ici).
--    id fz-vers:<fahrzeugId>:<bis>:<0|7|30>:dispo:fuhrpark, typ fz_versicherung, vers dispo:fuhrpark,
--    ziel {"view":"fzversicherung"} ; le texte nomme le Kennzeichen et la date, jamais une personne.
--  ② public._fz_leitung_soll(p_fp, p_jetzt) — la RELANCE de la Leitung :
--    pour chaque Ereignis dont panneStatus = « an_leitung », l'ancre = le dernier created_at
--    (non retiré) de la cloche fz-panne-leitung:<ereignisId> ; ancre ≥ 3 jours → une relance
--    fz-panne-leitung-erinnerung:<ereignisId>:<jour de l'ancre>, typ fz_panne, vers dispo:chefin,
--    ziel {"view":"fzereignis"}. Sans cloche d'origine (ère KV) : rien. Une facture renvoyée après un
--    refus a une ancre neuve, donc sa propre relance.
--  ③ public.fuhrpark_fristen_ticken(p_jetzt, p_morgens) — redéfini depuis 20261130160100 (cette
--    fonction n'est pas encore en production) :
--    · le bloc du permis reste EXACTEMENT celui de 160100, sous fuhrpark:fz02_fristen_glocken ;
--    · le bloc ① sous read_from["fuhrpark:versicherung_frist_glocke_1130"] = "an" ;
--    · le bloc ② sous read_from["fuhrpark:an_leitung_erinnerung_1130"] = "an" ; sous la même clé, une
--      relance dont la facture n'est plus « an_leitung » (ou n'existe plus) est RETIRÉE
--      (zurueckgezogen_am), jamais effacée ;
--    · les deux clés AUS : retours et écritures IDENTIQUES à 160100 (banc).
--    · insert … on conflict do nothing : idempotent, jamais une résurrection.
-- CE QU'ELLE NE FAIT PAS : aucun DELETE, aucun droit nouveau, aucun job nouveau (le job
--  « fuhrpark-fristen » de 160100 appelle déjà cette fonction), rien sur la paie.
-- DROITS : SECURITY DEFINER, search_path '' ; exécutables par PERSONNE.
-- Rejouable : create or replace.
-- ROLLBACK : supabase/rollback/20261130161200_fuhrpark_versicherung_und_leitung_erinnerung_inverse.sql
-- Banc : src/__tests__/audit-l6/l6-v2-fuhrpark-tick-pglite.test.js
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create or replace function public._fz_vers_soll(p_fp jsonb, p_jetzt timestamptz default now())
returns table (o_an text, o_quelle text, o_prio text, o_titel text, o_text text, o_ziel jsonb)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  f        jsonb;
  p        jsonb;
  v_heute  date := (p_jetzt at time zone 'Europe/Berlin')::date;
  v_id     text;
  v_roh    text;
  v_d      date;
  v_bis    date;
  v_bisroh text;
  v_offen  boolean;
  v_n      int;
  v_tage   int;
  v_stufe  int;
  v_kz     text;
  v_fz     jsonb := case when jsonb_typeof(p_fp) = 'object' and jsonb_typeof(p_fp -> 'fahrzeuge') = 'array'
                         then p_fp -> 'fahrzeuge' else '[]'::jsonb end;
  v_vs     jsonb := case when jsonb_typeof(p_fp) = 'object' and jsonb_typeof(p_fp -> 'versicherungen') = 'array'
                         then p_fp -> 'versicherungen' else '[]'::jsonb end;
begin
  for f in select x from jsonb_array_elements(v_fz) x where jsonb_typeof(x) = 'object' loop
    continue when jsonb_typeof(f -> 'status') = 'string' and f ->> 'status' = 'stillgelegt';
    v_id := case when jsonb_typeof(f -> 'id') in ('string', 'number') then f ->> 'id' end;
    continue when coalesce(v_id, '') = '';
    v_bis := null; v_bisroh := null; v_offen := false; v_n := 0;
    for p in select x from jsonb_array_elements(v_vs) x
              where jsonb_typeof(x) = 'object' and x ->> 'fahrzeugId' = v_id loop
      v_n := v_n + 1;
      v_roh := case when jsonb_typeof(p -> 'bis') = 'string' then btrim(p ->> 'bis') end;
      if coalesce(v_roh, '') = '' then v_offen := true; exit; end if;   -- une police ouverte : couvert
      v_d := null;
      begin
        if v_roh ~ '^\d{4}-\d{2}-\d{2}$' then
          v_d := v_roh::date;
        elsif v_roh ~ '^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})$' then
          v_d := (v_roh::timestamptz at time zone 'Europe/Berlin')::date;
        end if;
      exception when others then v_d := null;
      end;
      if v_d is null then v_offen := true; exit; end if;   -- une forme inconnue : le doute ne sonne pas
      if v_bis is null or v_d > v_bis then v_bis := v_d; end if;
    end loop;
    continue when v_n = 0 or v_offen or v_bis is null;
    v_tage := v_bis - v_heute;
    v_stufe := case when v_tage = 0 then 0 when v_tage between 1 and 7 then 7 when v_tage between 8 and 30 then 30 end;
    continue when v_stufe is null;
    v_bisroh := to_char(v_bis, 'YYYY-MM-DD');
    v_kz := coalesce(nullif(case when jsonb_typeof(f -> 'kennzeichen') = 'string' then btrim(f ->> 'kennzeichen') end, ''), 'Fahrzeug');
    o_an := 'dispo:fuhrpark';
    o_quelle := left('fz-vers:' || v_id || ':' || v_bisroh || ':' || v_stufe::text || ':' || o_an, 160);
    o_prio := case when v_stufe = 30 then 'wichtig' else 'kritisch' end;
    o_titel := case v_stufe when 0 then 'Versicherung endet HEUTE'
                            when 7 then 'Versicherung endet in weniger als 1 Woche'
                            else 'Versicherung endet in weniger als 1 Monat' end;
    o_text := v_kz || ' — Versicherung bis ' || to_char(v_bis, 'DD.MM.YYYY') || ', keine Anschluss-Police erfasst.';
    o_ziel := '{"view": "fzversicherung"}'::jsonb;
    return next;
  end loop;
end $$;
revoke execute on function public._fz_vers_soll(jsonb, timestamptz) from public, anon, authenticated, service_role;

-- ② ---------------------------------------------------------------------------
create or replace function public._fz_leitung_soll(p_fp jsonb, p_jetzt timestamptz default now())
returns table (o_an text, o_quelle text, o_prio text, o_titel text, o_text text, o_ziel jsonb)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  e        jsonb;
  v_id     text;
  v_anker  timestamptz;
  v_kz     text;
  v_fz     jsonb := case when jsonb_typeof(p_fp) = 'object' and jsonb_typeof(p_fp -> 'fahrzeuge') = 'array'
                         then p_fp -> 'fahrzeuge' else '[]'::jsonb end;
  v_er     jsonb := case when jsonb_typeof(p_fp) = 'object' and jsonb_typeof(p_fp -> 'ereignisse') = 'array'
                         then p_fp -> 'ereignisse' else '[]'::jsonb end;
begin
  for e in select x from jsonb_array_elements(v_er) x
            where jsonb_typeof(x) = 'object' and x ->> 'panneStatus' = 'an_leitung' loop
    v_id := case when jsonb_typeof(e -> 'id') in ('string', 'number') then e ->> 'id' end;
    continue when coalesce(v_id, '') = '';
    select max(n.created_at) into v_anker from public.notifications n
     where n.quelle_id = left('fz-panne-leitung:' || v_id, 160) and n.zurueckgezogen_am is null;
    continue when v_anker is null or p_jetzt - v_anker < interval '3 days';
    select nullif(btrim(f ->> 'kennzeichen'), '') into v_kz
      from jsonb_array_elements(v_fz) f
     where jsonb_typeof(f) = 'object' and f ->> 'id' = e ->> 'fahrzeugId' and jsonb_typeof(f -> 'kennzeichen') = 'string'
     limit 1;
    o_an := 'dispo:chefin';
    o_quelle := left('fz-panne-leitung-erinnerung:' || v_id || ':' || to_char((v_anker at time zone 'Europe/Berlin')::date, 'YYYY-MM-DD'), 160);
    o_prio := 'wichtig';
    o_titel := 'Reparatur-Rechnung wartet auf Freigabe';
    o_text := coalesce(v_kz, 'Fahrzeug') || ' — seit ' || to_char((v_anker at time zone 'Europe/Berlin')::date, 'DD.MM.YYYY')
              || ' bei der Leitung, noch ohne Entscheidung.';
    o_ziel := '{"view": "fzereignis"}'::jsonb;
    return next;
  end loop;
end $$;
revoke execute on function public._fz_leitung_soll(jsonb, timestamptz) from public, anon, authenticated, service_role;

-- ③ ---------------------------------------------------------------------------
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
