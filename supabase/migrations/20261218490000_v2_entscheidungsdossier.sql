-- =============================================================================
-- 20261218490000_v2_entscheidungsdossier (plan 1217, DOSSIER LOT R6, 18.12.2026) — LE DOSSIER DE DÉCISION STOCKÉ (concept 14.1, 14.2).
-- Clé concept:v2_dossier_1218 (app_config.read_from), AUS par défaut. Décision du 18.12 (LISTE-RESTE-V2 §H) : « réutiliser l'ordre
-- de la Vernetzung, un seul exécuteur ».
--  ① table public.zwilling_entscheidungen : un dossier = diagnostic (état de départ : sources lues ou « nicht gelesen », versions,
--    date de référence), options (variantes), choix, QUI a décidé et QUAND (posés par le SERVEUR : auth.uid(), now()), et la
--    référence à l'ordre exécuté (auftrag_id → public.zwilling_auftraege). Le diagnostic et les options ne se réécrivent jamais :
--    un nouveau diagnostic donne un nouvel id (ent-<16 hex>, dossier/entscheidung.js entscheidungsId).
--  ② UN SEUL EXÉCUTEUR : ce fichier n'écrit AUCUNE donnée métier et ne crée AUCUN ordre. L'ordre naît par
--    public.zwilling_auftrag_anlegen (Vernetzung V5/V6, niveau revérifié) avec la clé « v2dossier:<id>:<option> » ; il s'exécute par
--    l'exécuteur commun (src/lib/vernetzung/ausfuehren.js). zwilling_entscheidung_entscheiden n'accepte qu'un ordre EXISTANT portant
--    exactement cette clé : aucun second chemin d'écriture. L'état d'exécution est lu à la source (jointure), jamais recopié.
--  ③ Paie : un ordre dont le geste ou l'Ablauf touche la paie (nom, ou domaine « lohn » du catalogue) est refusé (22023) ; une clé
--    de paie ou de motif d'absence, à toute profondeur du diagnostic, du mandat ou des options, est refusée (22023).
--  ④ RPC (authenticated, Büro : zwilling_regler_garde) : zwilling_entscheidung_speichern, zwilling_entscheidung_entscheiden,
--    zwilling_entscheidung_verwerfen, zwilling_entscheidungen_lesen. Clé AUS : 55000 avant toute lecture.
-- Aucune porte de droits redéfinie, aucune fonction existante redéfinie, aucun DELETE.
-- Inverse : supabase/rollback/20261218490000_v2_entscheidungsdossier_inverse.sql (la table reste : nie löschen).
-- =============================================================================

create or replace function public.v2_dossier_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'concept:v2_dossier_1218' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.v2_dossier_an() from public, anon, authenticated;
grant execute on function public.v2_dossier_an() to service_role;

-- ① la table ---------------------------------------------------------------------------------------------------------------------
create table if not exists public.zwilling_entscheidungen (
  id                 text primary key check (id ~ '^ent-[0-9a-f]{16}$'),
  objekt             text not null check (char_length(objekt) between 1 and 300),
  diagnose           jsonb not null default '{}'::jsonb,
  mandat             jsonb not null default '{}'::jsonb,
  optionen           jsonb not null default '[]'::jsonb check (jsonb_typeof(optionen) = 'array'),
  phase              text not null default 'gespeichert' check (phase in ('gespeichert', 'entschieden', 'verworfen')),
  gewaehlt           text,
  effekt             text check (effekt is null or effekt in ('nichts', 'signal', 'vorschlag', 'wartet_ja', 'einspruch_frist')),
  auftrag_id         uuid references public.zwilling_auftraege (id),
  auftrag_schluessel text,
  grund              text,
  erstellt_von       uuid,
  erstellt_am        timestamptz not null default now(),
  entschieden_von    uuid,
  entschieden_am     timestamptz,
  verlauf            jsonb not null default '[]'::jsonb
);
comment on table public.zwilling_entscheidungen is 'V2 R6 (18.12.2026) : Entscheidungsdossiers (Diagnose, Optionen, Wahl, wer, wann, Auftrag der Vernetzung). Nie löschen.';
alter table public.zwilling_entscheidungen enable row level security;   -- aucune politique : seules les fonctions security definer y touchent
revoke all on table public.zwilling_entscheidungen from public, anon, authenticated;
create index if not exists zwilling_entscheidungen_auftrag_idx on public.zwilling_entscheidungen (auftrag_id);

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is null then return; end if;
  insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung)
  values ('zwilling_entscheidungen', 'betrieb', 'V2 R6 (18.12) : Entscheidungsdossiers (Diagnose, Optionen, Wahl, wer und wann, Auftrag der Vernetzung) im Betrieb.', null, 0)
  on conflict (tabelle) do nothing;
end
$kl$;

-- la paie : un nom qui la touche (même forme que dossier/entscheidung.js NIE)
create or replace function public.v2_dossier_paie(p text)
returns boolean language sql immutable set search_path = '' as $$
  select coalesce(p, '') ~* '(^|[-:_.[:space:]])(lohn|paie|gehalt|lohnsaetze)([-:_.[:space:]]|$)';
$$;
revoke all on function public.v2_dossier_paie(text) from public, anon, authenticated;

-- ni paie ni motif d'absence dans un dossier : une CLÉ qui les nomme, à toute profondeur, est refusée (exigence COORD 18.12)
create or replace function public.v2_dossier_verbotene_schluessel(p jsonb)
returns boolean language sql immutable set search_path = '' as $$
  with recursive t(v) as (
    select coalesce(p, '{}'::jsonb)
    union all
    select c.v from t, lateral (
      select e.value as v from jsonb_each(case when jsonb_typeof(t.v) = 'object' then t.v else '{}'::jsonb end) e
      union all
      select a.value from jsonb_array_elements(case when jsonb_typeof(t.v) = 'array' then t.v else '[]'::jsonb end) a
    ) c
  )
  select exists (select 1 from t, jsonb_object_keys(case when jsonb_typeof(t.v) = 'object' then t.v else '{}'::jsonb end) k
                  where k ~* '(lohn|gehalt|paie|stundensatz|lohnsatz|brutto|netto|verdienst|abwesenheitsgrund|abwesenheit_grund|abwesenheitsart|krank|urlaub|motiv)');
$$;
revoke all on function public.v2_dossier_verbotene_schluessel(jsonb) from public, anon, authenticated;

-- une ligne lisible : l'ordre est lu À LA SOURCE (jamais recopié)
create or replace function public.v2_dossier_zeile(e public.zwilling_entscheidungen)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', e.id, 'objekt', e.objekt, 'diagnose', e.diagnose, 'mandat', e.mandat, 'optionen', e.optionen,
    'phase', e.phase, 'gewaehlt', e.gewaehlt, 'effekt', e.effekt, 'auftrag_schluessel', e.auftrag_schluessel, 'grund', e.grund,
    'erstellt_von', e.erstellt_von, 'erstellt_am', e.erstellt_am, 'entschieden_von', e.entschieden_von, 'entschieden_am', e.entschieden_am,
    'verlauf', e.verlauf,
    'auftrag', (select jsonb_build_object('id', a.id, 'geste', a.geste, 'ablauf', a.ablauf, 'schritt', a.schritt, 'stufe', a.stufe,
                  'status', a.status, 'einspruch_bis', a.einspruch_bis, 'entschieden_am', a.entschieden_am,
                  'ausgefuehrt_am', a.ausgefuehrt_am, 'rueckgaengig_am', a.rueckgaengig_am)
                  from public.zwilling_auftraege a where a.id = e.auftrag_id));
$$;
revoke all on function public.v2_dossier_zeile(public.zwilling_entscheidungen) from public, anon, authenticated;

-- ④ speichern : diagnostic + options, une fois pour toutes (même id → le dossier déjà stocké, neu = false) ---------------------------
create or replace function public.zwilling_entscheidung_speichern(p_id text, p_objekt text, p_diagnose jsonb, p_mandat jsonb, p_optionen jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  o jsonb;
  ids text[] := '{}';
  e public.zwilling_entscheidungen;
begin
  if not public.v2_dossier_an() then raise exception 'Entscheidungsdossier ist aus' using errcode = '55000'; end if;
  ich := public.zwilling_regler_garde();
  if coalesce(p_id, '') !~ '^ent-[0-9a-f]{16}$' then raise exception 'Ungültige Entscheidung' using errcode = '22023'; end if;
  if btrim(coalesce(p_objekt, '')) = '' or char_length(p_objekt) > 300 then raise exception 'Objekt fehlt' using errcode = '22023'; end if;
  if jsonb_typeof(p_optionen) is distinct from 'array' or jsonb_array_length(p_optionen) < 1 or jsonb_array_length(p_optionen) > 20 then
    raise exception 'Optionen fehlen' using errcode = '22023';
  end if;
  if p_diagnose is not null and jsonb_typeof(p_diagnose) <> 'object' then raise exception 'Ungültige Diagnose' using errcode = '22023'; end if;
  if p_mandat is not null and jsonb_typeof(p_mandat) <> 'object' then raise exception 'Ungültiges Mandat' using errcode = '22023'; end if;
  if octet_length(coalesce(p_diagnose, '{}'::jsonb)::text) + octet_length(coalesce(p_mandat, '{}'::jsonb)::text) + octet_length(p_optionen::text) > 200000 then
    raise exception 'Dossier zu groß' using errcode = '22023';
  end if;
  if public.v2_dossier_verbotene_schluessel(p_diagnose) or public.v2_dossier_verbotene_schluessel(p_mandat)
     or public.v2_dossier_verbotene_schluessel(p_optionen) then
    raise exception 'Lohn oder Abwesenheitsgrund ist tabu' using errcode = '22023';
  end if;
  for o in select x from jsonb_array_elements(p_optionen) x loop
    if jsonb_typeof(o) <> 'object' or coalesce(o ->> 'id', '') !~ '^[a-z0-9_:.-]{3,80}$' or (o ->> 'id') = any (ids) then
      raise exception 'Ungültige Option' using errcode = '22023';
    end if;
    if public.v2_dossier_paie(o ->> 'geste') or public.v2_dossier_paie(o ->> 'ablauf') then
      raise exception 'Lohn ist tabu' using errcode = '22023';
    end if;
    ids := ids || (o ->> 'id');
  end loop;
  select * into e from public.zwilling_entscheidungen where id = p_id;
  if found then return public.v2_dossier_zeile(e) || jsonb_build_object('neu', false); end if;
  insert into public.zwilling_entscheidungen (id, objekt, diagnose, mandat, optionen, erstellt_von, verlauf)
  values (p_id, btrim(p_objekt), coalesce(p_diagnose, '{}'::jsonb), coalesce(p_mandat, '{}'::jsonb), p_optionen, ich,
          jsonb_build_array(jsonb_build_object('nach', 'gespeichert', 'wer', ich, 'zeit', now())))
  returning * into e;
  return public.v2_dossier_zeile(e) || jsonb_build_object('neu', true);
end;
$$;

-- ④ entscheiden : le choix, qui, quand ; la référence à l'ordre que la Vernetzung a créé (rien n'est créé ici) ----------------------
create or replace function public.zwilling_entscheidung_entscheiden(p_id text, p_option text, p_effekt text, p_auftrag_id uuid default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  e public.zwilling_entscheidungen;
  a public.zwilling_auftraege;
  v_schl text;
begin
  if not public.v2_dossier_an() then raise exception 'Entscheidungsdossier ist aus' using errcode = '55000'; end if;
  ich := public.zwilling_regler_garde();
  select * into e from public.zwilling_entscheidungen where id = p_id for update;
  if not found then raise exception 'Unbekannte Entscheidung' using errcode = '22023'; end if;
  if not exists (select 1 from jsonb_array_elements(e.optionen) x where x ->> 'id' = p_option) then
    raise exception 'Unbekannte Option' using errcode = '22023';
  end if;
  if coalesce(p_effekt, '') not in ('nichts', 'signal', 'vorschlag', 'wartet_ja', 'einspruch_frist') then
    raise exception 'Ungültige Wirkung' using errcode = '22023';
  end if;
  v_schl := 'v2dossier:' || e.id || ':' || p_option;
  if p_effekt in ('nichts', 'signal') then
    if p_auftrag_id is not null then raise exception 'Ohne Auftrag erwartet' using errcode = '22023'; end if;
  else
    if p_auftrag_id is null then raise exception 'Auftrag fehlt' using errcode = '22023'; end if;
    select * into a from public.zwilling_auftraege where id = p_auftrag_id;
    if not found or a.schluessel <> v_schl then raise exception 'Auftrag gehört nicht zu dieser Entscheidung' using errcode = '22023'; end if;
    if public.v2_dossier_paie(a.geste) or public.v2_dossier_paie(a.ablauf)
       or exists (select 1 from public.zwilling_ablauf_domaene d where d.ablauf_id = a.ablauf and d.domaene = 'lohn') then
      raise exception 'Lohn ist tabu' using errcode = '22023';
    end if;
  end if;
  if e.phase = 'entschieden' then
    if e.gewaehlt = p_option and e.effekt = p_effekt and e.auftrag_id is not distinct from p_auftrag_id then
      return public.v2_dossier_zeile(e) || jsonb_build_object('neu', false);
    end if;
    raise exception 'Schon entschieden' using errcode = '22023';
  end if;
  if e.phase <> 'gespeichert' then raise exception 'Entscheidung ist %', e.phase using errcode = '22023'; end if;
  update public.zwilling_entscheidungen set phase = 'entschieden', gewaehlt = p_option, effekt = p_effekt, auftrag_id = p_auftrag_id,
    auftrag_schluessel = case when p_auftrag_id is not null then v_schl end, entschieden_von = ich, entschieden_am = now(),
    verlauf = verlauf || jsonb_build_array(jsonb_build_object('nach', 'entschieden', 'option', p_option, 'wirkung', p_effekt, 'wer', ich, 'zeit', now()))
   where id = e.id returning * into e;
  return public.v2_dossier_zeile(e) || jsonb_build_object('neu', true);
end;
$$;

-- ④ verwerfen : un dossier non décidé s'abandonne sans effet métier (14.2) --------------------------------------------------------
create or replace function public.zwilling_entscheidung_verwerfen(p_id text, p_grund text default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  e public.zwilling_entscheidungen;
begin
  if not public.v2_dossier_an() then raise exception 'Entscheidungsdossier ist aus' using errcode = '55000'; end if;
  ich := public.zwilling_regler_garde();
  select * into e from public.zwilling_entscheidungen where id = p_id for update;
  if not found then raise exception 'Unbekannte Entscheidung' using errcode = '22023'; end if;
  if e.phase <> 'gespeichert' then raise exception 'Entscheidung ist %', e.phase using errcode = '22023'; end if;
  update public.zwilling_entscheidungen set phase = 'verworfen', grund = nullif(btrim(coalesce(p_grund, '')), ''),
    entschieden_von = ich, entschieden_am = now(),
    verlauf = verlauf || jsonb_build_array(jsonb_build_object('nach', 'verworfen', 'wer', ich, 'zeit', now()))
   where id = e.id returning * into e;
  return public.v2_dossier_zeile(e);
end;
$$;

-- ④ lesen : un dossier (p_id) ou les 200 derniers, avec l'état de l'ordre lu à la source ----------------------------------------
create or replace function public.zwilling_entscheidungen_lesen(p_id text default null)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
begin
  if not public.v2_dossier_an() then raise exception 'Entscheidungsdossier ist aus' using errcode = '55000'; end if;
  ich := public.zwilling_regler_garde();
  return coalesce((select jsonb_agg(public.v2_dossier_zeile(e) order by e.erstellt_am desc, e.id)
                     from (select * from public.zwilling_entscheidungen x where p_id is null or x.id = p_id
                            order by x.erstellt_am desc limit 200) e), '[]'::jsonb);
end;
$$;

revoke all on function public.zwilling_entscheidung_speichern(text, text, jsonb, jsonb, jsonb) from public, anon;
revoke all on function public.zwilling_entscheidung_entscheiden(text, text, text, uuid) from public, anon;
revoke all on function public.zwilling_entscheidung_verwerfen(text, text) from public, anon;
revoke all on function public.zwilling_entscheidungen_lesen(text) from public, anon;
grant execute on function public.zwilling_entscheidung_speichern(text, text, jsonb, jsonb, jsonb) to authenticated, service_role;
grant execute on function public.zwilling_entscheidung_entscheiden(text, text, text, uuid) to authenticated, service_role;
grant execute on function public.zwilling_entscheidung_verwerfen(text, text) to authenticated, service_role;
grant execute on function public.zwilling_entscheidungen_lesen(text) to authenticated, service_role;
