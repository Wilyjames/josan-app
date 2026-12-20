-- =============================================================================
-- 20261204200130 · M10 LOT T5b (04.12.2026) — LA FIN D'UNE LOCATION DE MATÉRIEL SONNE AU SERVEUR.
-- =============================================================================
-- CONSTAT (audit concept, T5) : la fin d'une location (state:material.miete[], material/miete.js#mieteHinweise,
--  material/mieteEnde.js) n'existe que comme INDICE à l'écran (« Rückgabe in 2 Tagen fällig », « überfällig ») :
--  aucune Glocke, aucun fait du Netz. Personne devant l'écran Miete = personne n'apprend que le matériel loué doit
--  repartir chez le loueur.
--
-- CE QUE POSE CETTE MIGRATION (rien ne change à la pose : clé absente = AUS) :
--  ① public._mat_miete_soll(p_m, p_jetzt) — la RÈGLE, pure, traduite de miete.js#mieteHinweise pour la date de
--    retour prévue (rueckgabeGeplant, « AAAA-MM-JJ » strict comme mieteTag) d'une location OUVERTE (ni rendue :
--    rueckgabeIst lisible ou status « zurueckgegeben » ; ni archivée : archiv.art) :
--      3 (1 à 3 jours, MIETE_WARN_TAGE, info) · 0 (le jour même, wichtig) · ueberfaellig (dépassée, wichtig).
--    Id du fait : mat-miete:<id>:<rueckgabeGeplant>:<3|0|ueberfaellig> ; texte : la désignation et la Baustelle,
--    JAMAIS un prix, une caution, des frais ni le contact du loueur (Mietmaterial = argent : la cloche AVERTIT,
--    rien de plus) ; ziel {"view":"material"}. Une location sans id ne sonne pas (aucun id stable).
--  ② public.material_miete_ende_ticken(p_jetzt, p_morgens) — le TICK :
--    · read_from["material:miete_ende_server_1204"] ≠ "an" → {lauf:"aus"} AVANT toute autre lecture ;
--    · p_morgens = true : 06:xx Berlin seulement ; waechter_uhr.aktiv = false → {lauf:"uhr_aus"} ;
--    · state:material absent → {lauf:"ohne_material"} ; illisible → {lauf:"nicht_gelesen"} ;
--    · DESTINATAIRE : le PORTEUR DU JOUR de material_logistik (netz_motor_traeger), konto:<uuid> ; sans porteur :
--      dispo:material. quelle_id = <id du fait>:traeger ; UN FAIT = UNE SONNERIE (une cloche non retirée du même
--      fait, quel qu'en soit le destinataire, suffit) ; on conflict do nothing ; PLAFOND 500 ; dauer_ms.
--  ③ pg_cron « material-miete-ende » '49 4,5 * * *' (06:49 Berlin).
-- HORS DE CE LOT (dit dans la fiche) : les indices « Baustelle beendet » et « Baustelle nicht (mehr) im Plan » de
--  mieteEnde.js (ils lisent le plan de la semaine, l'archive des Baustellen et la clôture de projet derrière
--  l'interrupteur AUS de mieteEndeProjekt.js) restent des indices de l'écran.
-- Le fait du Netz `material:miete_ende` (lien S101 → Ablauf « mietmaterial », schutz geld) : 20261204200150.
-- CE QU'ELLE NE FAIT PAS : aucun DELETE ; aucun droit nouveau ; aucune donnée de paie ; aucun montant lu pour la
--  cloche (preis, nebenkosten, kaution ne sont pas lus) ; le navigateur ne change pas (il n'avait aucune cloche).
-- DROITS : SECURITY DEFINER, search_path '' ; exécutables par PERSONNE ; seul le job appelle ②.
-- INVERSE : supabase/rollback/20261204200130_material_miete_ende_server_inverse.sql (jamais joué d'office).
-- Fiche : docs/schalter/material-miete-ende-server-1204.md
-- Banc : src/__tests__/m10-t45/t45-miete-ende-server-pglite.test.js
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create or replace function public._mat_miete_soll(p_m jsonb, p_jetzt timestamptz default now())
returns table (o_fakt text, o_stufe text, o_prio text, o_titel text, o_text text, o_ziel jsonb)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  m        jsonb;
  v_heute  date := (p_jetzt at time zone 'Europe/Berlin')::date;
  v_id     text;
  v_plan   text;
  v_ist    text;
  v_bis    date;
  v_tage   int;
  v_bez    text;
  v_bs     text;
  v_dat    text;
  v_liste  jsonb := case when jsonb_typeof(p_m -> 'miete') = 'array' then p_m -> 'miete' else '[]'::jsonb end;
begin
  for m in select x from jsonb_array_elements(v_liste) x where jsonb_typeof(x) = 'object' loop
    -- ouverte : ni rendue (rueckgabeIst lisible, ou status « zurueckgegeben »), ni archivée (archiv.art)
    v_ist := btrim(public._mat_js_s(m -> 'rueckgabeIst'));
    if v_ist ~ '^\d{4}-\d{2}-\d{2}$' and left(v_ist, 4)::int >= 1000 then
      begin
        continue when to_char(to_date(v_ist, 'YYYY-MM-DD'), 'YYYY-MM-DD') = v_ist;   -- mieteTag lisible : rendue
      exception when others then null;   -- un 30.02 n'est pas un jour : pas rendue
      end;
    end if;
    continue when jsonb_typeof(m -> 'status') = 'string' and m ->> 'status' = 'zurueckgegeben';
    continue when jsonb_typeof(m -> 'archiv') = 'object' and public._uk_js_wahr(m -> 'archiv' -> 'art');
    v_id := public._uk_js_clean(public._mat_js_s(m -> 'id'));
    continue when v_id = '';
    v_plan := btrim(public._mat_js_s(m -> 'rueckgabeGeplant'));
    continue when v_plan !~ '^\d{4}-\d{2}-\d{2}$' or left(v_plan, 4)::int < 1000;
    begin
      v_bis := to_date(v_plan, 'YYYY-MM-DD');
      if to_char(v_bis, 'YYYY-MM-DD') <> v_plan then v_bis := null; end if;   -- un 30.02 n'est pas un jour (mieteTag)
    exception when others then v_bis := null;
    end;
    continue when v_bis is null;
    v_tage := v_bis - v_heute;
    continue when v_tage > 3;
    o_stufe := case when v_tage < 0 then 'ueberfaellig' when v_tage = 0 then '0' else '3' end;
    v_bez := coalesce(nullif(public._uk_js_clean(public._mat_js_s(m -> 'bezeichnung')), ''), 'Mietmaterial');
    v_bs := public._uk_js_clean(public._mat_js_s(m -> 'baustelle'));
    v_dat := to_char(v_bis, 'DD.MM.YYYY');
    o_fakt := left('mat-miete:' || v_id || ':' || v_plan || ':' || o_stufe, 150);
    o_prio := case when o_stufe = '3' then 'info' else 'wichtig' end;
    o_titel := case o_stufe when 'ueberfaellig' then 'Mietmaterial: Rückgabe überfällig' when '0' then 'Mietmaterial: Rückgabe heute fällig'
                            else 'Mietmaterial: Rückgabe bald fällig' end;
    o_text := v_bez || case when v_bs <> '' then ' · ' || v_bs else '' end || ' — ' || case o_stufe
                when 'ueberfaellig' then 'Rückgabe an den Vermieter war am ' || v_dat || ' geplant und ist nicht erfasst.'
                when '0' then 'Rückgabe an den Vermieter heute fällig (' || v_dat || ').'
                else 'Rückgabe an den Vermieter in ' || v_tage || case when v_tage = 1 then ' Tag' else ' Tagen' end || ' fällig (' || v_dat || ').' end;
    o_ziel := '{"view": "material"}'::jsonb;
    return next;
  end loop;
end $$;
revoke execute on function public._mat_miete_soll(jsonb, timestamptz) from public, anon, authenticated, service_role;

-- ② ---------------------------------------------------------------------------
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
  perform set_config('josan.intern', '', true);
  return jsonb_build_object('lauf', 'gelaufen', 'an', case when v_tr is null then 'dispo:material' else 'traeger' end,
    'soll', v_soll, 'schon', v_schon, 'gesetzt', v_gesetzt, 'ohne_empfaenger', v_ohne, 'gekappt', v_kappe,
    'dauer_ms', round(extract(epoch from clock_timestamp() - v_t0) * 1000, 1));
end $$;
comment on function public.material_miete_ende_ticken(timestamptz, boolean) is
  'M10 lot T5b (04.12.2026) : la fin d''une location de matériel (3 / 0 / überfällig) sonne au porteur du jour de material_logistik (sinon dispo:material) sous material:miete_ende_server_1204. Aucun montant. AUS = rien lu, rien écrit. Un fait = une sonnerie, plafond 500, dauer_ms. Job pg_cron material-miete-ende, 06:49 Berlin.';
revoke execute on function public.material_miete_ende_ticken(timestamptz, boolean) from public, anon, authenticated, service_role;

-- ③ ---------------------------------------------------------------------------
do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then
    perform cron.schedule('material-miete-ende', '49 4,5 * * *',
      $job$ select public.material_miete_ende_ticken(now(), true) $job$);
  else
    raise notice 'pg_cron absent — job "material-miete-ende" à planifier au staging/prod.';
  end if;
end $$;
