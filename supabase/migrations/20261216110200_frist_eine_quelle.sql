-- =============================================================================
-- 20261216110200 · FIX-CHIFFRES 16.12.2026 (audit 4, point 1.4) — clé hotfix:frist_eine_1216.
-- =============================================================================
-- Constat (vérifié dans le code) : la Frist d'une étape d'Ablauf se réglait à deux endroits, dans deux tables :
--   (a) Cockpit › Expertenansicht › « Einstellung testen » → netz_reglage_anwenden → tagesbericht_ablaeufe.schritte[].frist_werktage
--       (trace : netz_reglage_versionen) ;
--   (b) Regler › Ziele › détail d'un Ablauf → zwilling_frist_setzen → zwilling_frist ('schritt', '<ablauf>#<nr>', firma).
--   zwilling_frist_wert (et le moteur sous zwilling:fristen_wirken_1213, zwilling_frist_wirkt_int) donnent la priorité à (b) :
--   un réglage fait par (a) après (b) ne changeait plus rien, sans un mot.
-- LE CHOIX : UNE source qui vaut = zwilling_frist (c'est elle qui agit) ; le modèle d'Ablauf en est la copie, pour que le
-- Cockpit lise la même valeur. Clé AN :
--  ① (a) écrit → la même valeur est posée dans zwilling_frist (firma), tracée dans zwilling_regler_verlauf ; 0 Werktage
--     (« sofort ») ne peut pas vivre dans zwilling_frist (wert > 0) : la ligne firma est désactivée, le modèle (0) vaut ;
--  ② (b) écrit (firma, werktage, entier 1–30) → la même valeur est recopiée dans l'étape du modèle (version + 1), avec une
--     ligne netz_reglage_versionen (art anwenden, feld frist, quelle hand, grund « FIX-CHIFFRES 1216 … »). Les clés de
--     l'étape (profil, teile, aufgabe_id) sont gardées : seul frist_werktage change. Hors 1–30 ou autre unité : pas de copie.
--  Garde anti-boucle : chaque trigger n'agit qu'au premier niveau (pg_trigger_depth() = 1) ; la copie qu'il fait ne
--  redéclenche pas l'autre.
-- Clé AUS : les deux triggers sortent sans rien faire (le comportement d'hier, à l'octet).
-- Aucun DELETE, aucun DROP, aucune table, aucune donnée de paie.
-- ÉCRITE, JAMAIS APPLIQUÉE PAR LA SESSION FIX-CHIFFRES : REPRISE l'applique.
-- INVERSE : supabase/rollback/20261216110200_frist_eine_quelle_inverse.sql (désactive les deux triggers ; rien n'est effacé).
-- =============================================================================

create or replace function public.hotfix_frist_eine_1216_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select c.value ->> 'hotfix:frist_eine_1216' = 'an' from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.hotfix_frist_eine_1216_an() from public, anon;
grant execute on function public.hotfix_frist_eine_1216_an() to authenticated, service_role;

-- ① Cockpit (netz_reglage_versionen) → zwilling_frist
create or replace function public.frist_eine_1216_aus_reglage()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_el text;
  v_w int;
  v_alt record;   -- record, pas %rowtype : la fonction se crée aussi dans un monde sans ces tables
begin
  if new.feld <> 'frist' or pg_trigger_depth() > 1 or not public.hotfix_frist_eine_1216_an() then
    return null;
  end if;
  if jsonb_typeof(new.neu -> 'frist_werktage') is distinct from 'number' or new.ablauf_id !~ '^[a-z0-9_]{2,40}$' then
    return null;
  end if;
  v_el := new.ablauf_id || '#' || new.nr::text;
  v_w := (new.neu ->> 'frist_werktage')::numeric::int;
  select f.id, f.aktiv, f.wert, f.einheit into v_alt from public.zwilling_frist f where f.art = 'schritt' and f.element = v_el and f.portee = 'firma' and f.portee_ref = '' for update;
  if v_w > 0 then
    insert into public.zwilling_frist (art, element, portee, portee_ref, wert, einheit, herkunft, aktiv, geaendert_am, geaendert_von)
    values ('schritt', v_el, 'firma', '', v_w, 'werktage', 'leitung', true, now(), new.geaendert_von)
    on conflict (art, element, portee, portee_ref) do update set wert = excluded.wert, einheit = 'werktage', herkunft = 'leitung',
      aktiv = true, geaendert_am = now(), geaendert_von = excluded.geaendert_von;
  elsif v_alt.id is not null and v_alt.aktiv then
    update public.zwilling_frist set aktiv = false, geaendert_am = now(), geaendert_von = new.geaendert_von where id = v_alt.id;
  else
    return null;
  end if;
  insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
  values ('frist', 'schritt:' || v_el || '@firma',
          case when v_alt.id is not null and v_alt.aktiv then jsonb_build_object('wert', v_alt.wert, 'einheit', v_alt.einheit) end,
          case when v_w > 0 then jsonb_build_object('wert', v_w, 'einheit', 'werktage') end,
          'FIX-CHIFFRES 1216: aus dem Cockpit (Einstellung testen, Version ' || new.version::text || ')', new.geaendert_von, null);
  return null;
end;
$$;
revoke all on function public.frist_eine_1216_aus_reglage() from public, anon, authenticated;
do $t1$ begin   -- sans le Netz (monde partiel) : pas de trigger, rien d'autre ne change
  if to_regclass('public.netz_reglage_versionen') is not null and to_regclass('public.zwilling_frist') is not null then
    execute 'create or replace trigger frist_eine_1216_aus_reglage after insert on public.netz_reglage_versionen
      for each row execute function public.frist_eine_1216_aus_reglage()';
  end if;
end $t1$;

-- ② Regler (zwilling_frist) → le modèle d'Ablauf
create or replace function public.frist_eine_1216_ins_modell()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_a record;
  v_nr int;
  v_w int;
  v_alt jsonb;
  v_schritte jsonb;
  v_nach int;
  v_version int;
  v_heute text := ((now() at time zone 'Europe/Berlin')::date)::text;
begin
  if pg_trigger_depth() > 1 or not public.hotfix_frist_eine_1216_an() then
    return null;
  end if;
  if new.art <> 'schritt' or new.portee <> 'firma' or not new.aktiv or new.einheit <> 'werktage'
     or new.wert <> trunc(new.wert) or new.wert not between 1 and 30 or new.element !~ '^[a-z0-9_]{2,40}#[1-8]$' then
    return null;
  end if;
  v_nr := split_part(new.element, '#', 2)::int;
  v_w := new.wert::int;
  select a.id, a.schritte, a.version into v_a from public.tagesbericht_ablaeufe a where a.id = split_part(new.element, '#', 1) and a.archiviert_am is null for update;
  if not found then return null; end if;
  select s into v_alt from jsonb_array_elements(v_a.schritte) s where (s ->> 'nr') = v_nr::text limit 1;
  if v_alt is null or (jsonb_typeof(v_alt -> 'frist_werktage') = 'number' and (v_alt ->> 'frist_werktage')::numeric = v_w) then
    return null;
  end if;
  select coalesce(jsonb_agg(case when (s ->> 'nr') = v_nr::text then jsonb_set(s, '{frist_werktage}', to_jsonb(v_w)) else s end order by o), '[]'::jsonb)
    into v_schritte from jsonb_array_elements(v_a.schritte) with ordinality e(s, o);
  update public.tagesbericht_ablaeufe a set schritte = v_schritte, version = a.version + 1, geaendert_am = now(), geaendert_von = new.geaendert_von
   where a.id = v_a.id returning a.version into v_nach;
  perform pg_advisory_xact_lock(hashtext('netz_reglage_versionen'));
  select coalesce(max(version), 0) + 1 into v_version from public.netz_reglage_versionen;
  insert into public.netz_reglage_versionen (version, art, feld, ablauf_id, nr, alt, neu, ablauf_version_vorher, ablauf_version_nachher,
                                             quelle, ergebnis, grund, geaendert_von)
  values (v_version, 'anwenden', 'frist', v_a.id, v_nr, v_alt, jsonb_set(v_alt, '{frist_werktage}', to_jsonb(v_w)), v_a.version, v_nach,
          'hand', jsonb_build_object('art', 'frist', 'quelle', 'regler', 'stichtag', v_heute, 'von', v_heute),
          'FIX-CHIFFRES 1216: aus dem Regler (Ziele, zwilling_frist)', new.geaendert_von);
  return null;
end;
$$;
revoke all on function public.frist_eine_1216_ins_modell() from public, anon, authenticated;
do $t2$ begin
  if to_regclass('public.netz_reglage_versionen') is not null and to_regclass('public.zwilling_frist') is not null then
    execute 'create or replace trigger frist_eine_1216_ins_modell after insert or update on public.zwilling_frist
      for each row execute function public.frist_eine_1216_ins_modell()';
  end if;
end $t2$;
