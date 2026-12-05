-- =============================================================================
-- 20261205100100 · AUDIT GLOCKE (M12, 05.12.2026) — D1, décision M3 08:47Z : les cloches ADAC et Mietmaterial ont une SORTIE.
-- =============================================================================
-- CONSTAT : fuhrpark_adac_ticken (20261204200120) et material_miete_ende_ticken (20261204200130) posent fz-adac:* et
--  mat-miete:* mais ne retirent RIEN : un ADAC renouvelé, une location rendue gardent « ABGELAUFEN » / « überfällig »
--  (wichtig) pour toujours, et chaque palier (30 → 7 → 0 → abgelaufen ; 3 → 0 → überfällig) ajoute une cloche sans
--  retirer la précédente. Le navigateur n'a jamais eu ces cloches : personne d'autre ne les range.
-- CE QUE POSE CETTE MIGRATION : les deux ticks redéfinis À L'IDENTIQUE, plus la sortie : au même passage (06:xx Berlin),
--  une cloche non retirée de la famille dont l'id n'est plus émis par la règle est RETIRÉE (zurueckgezogen_am = now()).
--  Le palier qui remplace le précédent retire donc l'ancien ; le fait disparu retire sa cloche. Réponse : « zurueckgezogen ».
--  n°266 : aucun balayage si la liste lue est vide (parc sans véhicule, aucune location) ; illisible / absente : retour
--  avant toute écriture, comme avant.
-- D9 (lien direct vers « Mietmaterial ») : NON posé — MaterialView (legacy/App.jsx) ne lit aucun onglet du ziel (seul
--  ?mat=<id> ouvre « Verfolgung ») ; le brancher toucherait App.jsx. Le ziel reste {"view":"material"} (documenté).
-- CE QU'ELLE NE FAIT PAS : aucun DELETE ; aucun droit nouveau ; _fz_adac_soll, _mat_miete_soll, les jobs et le fait du
--  Netz intouchés. Clé AUS : {lauf:"aus"} avant toute lecture, comme avant.
-- DROITS : SECURITY DEFINER, search_path '' ; exécutables par PERSONNE.
-- Rejouable : create or replace.
-- INVERSE : supabase/rollback/20261205100100_fuhrpark_adac_miete_sortie_inverse.sql
-- Banc : src/__tests__/m12-audit-glocke-1205/adac-miete-sortie-pglite.test.js
-- =============================================================================

create or replace function public.fuhrpark_adac_ticken(p_jetzt timestamptz default now(), p_morgens boolean default false)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_t0      timestamptz := clock_timestamp();
  v_roh     text;
  v_s       jsonb;
  v_an      text;
  v_tr      uuid;
  v_quelle  text;
  m         record;
  e         uuid;
  v_id      uuid;
  v_n       int;
  v_soll    int := 0;
  v_schon   int := 0;
  v_gesetzt int := 0;
  v_ohne    int := 0;
  v_kappe   int := 0;
  v_max     constant int := 500;
  v_sollq   text[] := '{}';
  v_weg     int := 0;
begin
  if not coalesce((select c.value ->> 'fuhrpark:adac_frist_1204' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    return jsonb_build_object('lauf', 'aus');
  end if;
  if p_morgens and extract(hour from (p_jetzt at time zone 'Europe/Berlin')) <> 6 then
    return jsonb_build_object('lauf', 'nicht_jetzt');
  end if;
  if to_regclass('public.waechter_uhr') is null
     or not coalesce((select u.aktiv from public.waechter_uhr u where u.id = 1), false) then
    return jsonb_build_object('lauf', 'uhr_aus');
  end if;
  select s.value::text into v_roh from public.app_state s where s.key = 'state:fuhrpark';
  if v_roh is null or btrim(v_roh) = '' then return jsonb_build_object('lauf', 'ohne_fuhrpark'); end if;
  begin
    v_s := v_roh::jsonb;
  exception when others then
    return jsonb_build_object('lauf', 'nicht_gelesen');
  end;
  if jsonb_typeof(v_s) not in ('object', 'array') then return jsonb_build_object('lauf', 'nicht_gelesen'); end if;

  -- le porteur du jour de lager_fuhrpark (sans porteur : dispo:fuhrpark)
  begin
    if to_regprocedure('public.netz_motor_traeger(text, date)') is not null then
      v_tr := nullif(public.netz_motor_traeger('lager_fuhrpark', (p_jetzt at time zone 'Europe/Berlin')::date) ->> 'traeger', '')::uuid;
    end if;
  exception when others then v_tr := null;
  end;
  v_an := case when v_tr is null then 'dispo:fuhrpark' else 'konto:' || v_tr::text end;

  perform set_config('josan.intern', 'on', true);
  for m in select * from public._fz_adac_soll(v_s, p_jetzt) loop
    v_soll := v_soll + 1;
    v_quelle := m.o_fakt || ':traeger';
    v_sollq := v_sollq || v_quelle;
    if exists (select 1 from public.notifications n where n.quelle_id = v_quelle and n.zurueckgezogen_am is null) then
      v_schon := v_schon + 1; continue;   -- un fait = une sonnerie : il a déjà sonné (porteur d'hier compris)
    end if;
    v_n := 0;
    for e in select * from public.glocke_empfaenger(v_an) loop
      v_n := v_n + 1;
      if v_gesetzt >= v_max then v_kappe := v_kappe + 1; continue; end if;
      v_id := null;
      insert into public.notifications as n
        (empfaenger_id, an, typ, prioritaet, titel, text, ziel, quelle_id, absender_id)
      values (e, v_an, 'fz_adac', m.o_prio::public.notification_prioritaet, m.o_titel, m.o_text, m.o_ziel, v_quelle, null)
      on conflict (empfaenger_id, quelle_id) where quelle_id is not null do nothing
      returning n.id into v_id;
      if v_id is not null then v_gesetzt := v_gesetzt + 1; end if;
    end loop;
    if v_n = 0 then v_ohne := v_ohne + 1; end if;
  end loop;
  -- D1 (audit M12 05.12, décision M3) : la SORTIE (§11.1) — un fait qui a disparu (ADAC verlängert, Fahrzeug stillgelegt, adac aus) ou un palier remplacé
  -- par le suivant : sa cloche est RETIRÉE (zurueckgezogen_am), jamais effacée. n°266 : jamais de balayage sur une liste vide.
  if jsonb_array_length(case when jsonb_typeof(v_s) = 'array' then v_s when jsonb_typeof(v_s -> 'fahrzeuge') = 'array' then v_s -> 'fahrzeuge' else '[]'::jsonb end) > 0 then
    update public.notifications n
       set zurueckgezogen_am = now()
     where n.typ = 'fz_adac' and n.quelle_id like 'fz-adac:%' and n.zurueckgezogen_am is null
       and not (n.quelle_id = any (v_sollq));
    get diagnostics v_weg = row_count;
  end if;
  perform set_config('josan.intern', '', true);
  return jsonb_build_object('lauf', 'gelaufen', 'an', case when v_tr is null then 'dispo:fuhrpark' else 'traeger' end,
    'soll', v_soll, 'schon', v_schon, 'gesetzt', v_gesetzt, 'ohne_empfaenger', v_ohne, 'gekappt', v_kappe, 'zurueckgezogen', v_weg,
    'dauer_ms', round(extract(epoch from clock_timestamp() - v_t0) * 1000, 1));
end $$;
comment on function public.fuhrpark_adac_ticken(timestamptz, boolean) is
  'M10 lot T5a (04.12.2026) : la fin du Schutz ADAC (30 / 7 / 0 / abgelaufen) sonne au porteur du jour de lager_fuhrpark (sinon dispo:fuhrpark) sous fuhrpark:adac_frist_1204. AUS = rien lu, rien écrit. Un fait = une sonnerie, plafond 500, dauer_ms. Job pg_cron fuhrpark-adac, 06:39 Berlin.';
revoke execute on function public.fuhrpark_adac_ticken(timestamptz, boolean) from public, anon, authenticated, service_role;

create or replace function public.material_miete_ende_ticken(p_jetzt timestamptz default now(), p_morgens boolean default false)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_t0      timestamptz := clock_timestamp();
  v_roh     text;
  v_m       jsonb;
  v_an      text;
  v_tr      uuid;
  v_quelle  text;
  m         record;
  e         uuid;
  v_id      uuid;
  v_n       int;
  v_soll    int := 0;
  v_schon   int := 0;
  v_gesetzt int := 0;
  v_ohne    int := 0;
  v_kappe   int := 0;
  v_max     constant int := 500;
  v_sollq   text[] := '{}';
  v_weg     int := 0;
begin
  if not coalesce((select c.value ->> 'material:miete_ende_server_1204' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    return jsonb_build_object('lauf', 'aus');
  end if;
  if p_morgens and extract(hour from (p_jetzt at time zone 'Europe/Berlin')) <> 6 then
    return jsonb_build_object('lauf', 'nicht_jetzt');
  end if;
  if to_regclass('public.waechter_uhr') is null
     or not coalesce((select u.aktiv from public.waechter_uhr u where u.id = 1), false) then
    return jsonb_build_object('lauf', 'uhr_aus');
  end if;
  select s.value::text into v_roh from public.app_state s where s.key = 'state:material';
  if v_roh is null or btrim(v_roh) = '' then return jsonb_build_object('lauf', 'ohne_material'); end if;
  begin
    v_m := v_roh::jsonb;
  exception when others then
    return jsonb_build_object('lauf', 'nicht_gelesen');
  end;
  if jsonb_typeof(v_m) <> 'object' then return jsonb_build_object('lauf', 'nicht_gelesen'); end if;

  -- le porteur du jour de material_logistik (sans porteur : dispo:material)
  begin
    if to_regprocedure('public.netz_motor_traeger(text, date)') is not null then
      v_tr := nullif(public.netz_motor_traeger('material_logistik', (p_jetzt at time zone 'Europe/Berlin')::date) ->> 'traeger', '')::uuid;
    end if;
  exception when others then v_tr := null;
  end;
  v_an := case when v_tr is null then 'dispo:material' else 'konto:' || v_tr::text end;

  perform set_config('josan.intern', 'on', true);
  for m in select * from public._mat_miete_soll(v_m, p_jetzt) loop
    v_soll := v_soll + 1;
    v_quelle := m.o_fakt || ':traeger';
    v_sollq := v_sollq || v_quelle;
    if exists (select 1 from public.notifications n where n.quelle_id = v_quelle and n.zurueckgezogen_am is null) then
      v_schon := v_schon + 1; continue;   -- un fait = une sonnerie (porteur d'hier compris)
    end if;
    v_n := 0;
    for e in select * from public.glocke_empfaenger(v_an) loop
      v_n := v_n + 1;
      if v_gesetzt >= v_max then v_kappe := v_kappe + 1; continue; end if;
      v_id := null;
      insert into public.notifications as n
        (empfaenger_id, an, typ, prioritaet, titel, text, ziel, quelle_id, absender_id)
      values (e, v_an, 'mat_miete_ende', m.o_prio::public.notification_prioritaet, m.o_titel, m.o_text, m.o_ziel, v_quelle, null)
      on conflict (empfaenger_id, quelle_id) where quelle_id is not null do nothing
      returning n.id into v_id;
      if v_id is not null then v_gesetzt := v_gesetzt + 1; end if;
    end loop;
    if v_n = 0 then v_ohne := v_ohne + 1; end if;
  end loop;
  -- D1 (audit M12 05.12, décision M3) : la SORTIE (§11.1) — un fait qui a disparu (location rendue ou archivée, date repoussée) ou un palier remplacé
  -- par le suivant : sa cloche est RETIRÉE (zurueckgezogen_am), jamais effacée. n°266 : jamais de balayage sur une liste vide.
  if jsonb_array_length(case when jsonb_typeof(v_m -> 'miete') = 'array' then v_m -> 'miete' else '[]'::jsonb end) > 0 then
    update public.notifications n
       set zurueckgezogen_am = now()
     where n.typ = 'mat_miete_ende' and n.quelle_id like 'mat-miete:%' and n.zurueckgezogen_am is null
       and not (n.quelle_id = any (v_sollq));
    get diagnostics v_weg = row_count;
  end if;
  perform set_config('josan.intern', '', true);
  return jsonb_build_object('lauf', 'gelaufen', 'an', case when v_tr is null then 'dispo:material' else 'traeger' end,
    'soll', v_soll, 'schon', v_schon, 'gesetzt', v_gesetzt, 'ohne_empfaenger', v_ohne, 'gekappt', v_kappe, 'zurueckgezogen', v_weg,
    'dauer_ms', round(extract(epoch from clock_timestamp() - v_t0) * 1000, 1));
end $$;
comment on function public.material_miete_ende_ticken(timestamptz, boolean) is
  'M10 lot T5b (04.12.2026) : la fin d''une location de matériel (3 / 0 / überfällig) sonne au porteur du jour de material_logistik (sinon dispo:material) sous material:miete_ende_server_1204. Aucun montant. AUS = rien lu, rien écrit. Un fait = une sonnerie, plafond 500, dauer_ms. Job pg_cron material-miete-ende, 06:49 Berlin.';
revoke execute on function public.material_miete_ende_ticken(timestamptz, boolean) from public, anon, authenticated, service_role;
