-- =============================================================================
-- 20261218590000 · DOSSIER R6 À DEUX ONGLETS (relecture du compte 2, lot F48 (3), docs/plan-1217/audit/ZWEI-TABS-C1.md ;
-- fenêtre DOSSIER, 18.12.2026) — PLUS D'ORDRE ORPHELIN.
-- CONSTAT : speicher.js entscheiden crée l'ordre de la Vernetzung (handeln) PUIS demande au serveur de noter le choix. Un second
-- onglet resté sur l'écran d'avant décidait une autre option : le serveur refusait (« Schon entschieden »), mais son ordre
-- « wartet_ja » restait vivant hors du dossier — un « Ja » ailleurs l'exécutait.
-- Clé fix:v2_dossier_zwei_tabs_1218 (app_config.read_from), AUS par défaut, AVEC le dossier stocké (public.v2_dossier_an()).
--  ① table public.zwilling_entscheidung_reservierung (une ligne par dossier : l'option réservée, qui, quand), classe betrieb ;
--  ② public.zwilling_entscheidung_reservieren(p_id, p_option) : relit le dossier « for update » JUSTE AVANT l'ordre ; refuse
--     40001 « Inzwischen geändert — bitte neu laden » si le dossier n'est plus « gespeichert » (sauf la même option déjà décidée :
--     idempotent) ou si une AUTRE option est réservée depuis moins de 10 minutes ; sinon réserve (ou renouvelle) cette option ;
--  ③ public.zwilling_entscheidung_entscheiden REDÉFINIE = corps de 20261218490000 À L'IDENTIQUE + la clause G7 (gardée : elle
--     n'agit que si 20261218540200 est posée, sa clé AN) + clé 590000 AN : la réservation de cette option doit exister (40001).
--     Clé AUS : la clause est sautée, même sortie. Le client (speicher.js) retire l'ordre (« Nein ») si le serveur refuse ensuite.
--  Garde du Büro (zwilling_regler_garde) ; aucune lecture de paie ; aucun DELETE.
-- INVERSE : supabase/rollback/20261218590000_v2_dossier_zwei_tabs_inverse.sql (corps sans la clause 590000 ; table gardée).
-- =============================================================================

create or replace function public.v2_dossier_zwei_tabs_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select public.v2_dossier_an()
     and coalesce((select value ->> 'fix:v2_dossier_zwei_tabs_1218' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.v2_dossier_zwei_tabs_an() from public, anon, authenticated;
grant execute on function public.v2_dossier_zwei_tabs_an() to service_role;

create table if not exists public.zwilling_entscheidung_reservierung (
  entscheidung_id text primary key references public.zwilling_entscheidungen (id),
  option          text not null,
  reserviert_von  uuid,
  reserviert_am   timestamptz not null default now()
);
comment on table public.zwilling_entscheidung_reservierung is 'V2 Dossier R6 (18.12.2026, 590000) : die kurz vor dem Auftrag reservierte Option eines Entscheidungsdossiers (zwei Tabs). Nie löschen.';
alter table public.zwilling_entscheidung_reservierung enable row level security;   -- aucune politique : seules les fonctions security definer y touchent
revoke all on table public.zwilling_entscheidung_reservierung from public, anon, authenticated;

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is null then return; end if;
  insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung)
  values ('zwilling_entscheidung_reservierung', 'betrieb', 'V2 Dossier R6 (18.12, 590000) : Reservierung der Option vor dem Auftrag der Vernetzung (zwei Tabs).', null, 0)
  on conflict (tabelle) do nothing;
end
$kl$;

create or replace function public.zwilling_entscheidung_reservieren(p_id text, p_option text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  e public.zwilling_entscheidungen;
  r public.zwilling_entscheidung_reservierung;
begin
  if not public.v2_dossier_zwei_tabs_an() then raise exception 'Reservierung ist aus' using errcode = '55000'; end if;
  ich := public.zwilling_regler_garde();
  select * into e from public.zwilling_entscheidungen where id = p_id for update;
  if not found then raise exception 'Unbekannte Entscheidung' using errcode = '22023'; end if;
  if not exists (select 1 from jsonb_array_elements(e.optionen) x where x ->> 'id' = p_option) then
    raise exception 'Unbekannte Option' using errcode = '22023';
  end if;
  if e.phase = 'entschieden' and e.gewaehlt = p_option then
    return jsonb_build_object('id', e.id, 'option', p_option, 'phase', e.phase, 'neu', false);
  end if;
  if e.phase <> 'gespeichert' then raise exception 'Inzwischen geändert — bitte neu laden' using errcode = '40001'; end if;
  select * into r from public.zwilling_entscheidung_reservierung where entscheidung_id = e.id for update;
  if found and r.option <> p_option and r.reserviert_am > now() - interval '10 minutes' then
    raise exception 'Inzwischen geändert — bitte neu laden' using errcode = '40001';
  end if;
  insert into public.zwilling_entscheidung_reservierung (entscheidung_id, option, reserviert_von, reserviert_am)
  values (e.id, p_option, ich, now())
  on conflict (entscheidung_id) do update set option = excluded.option, reserviert_von = excluded.reserviert_von, reserviert_am = excluded.reserviert_am;
  return jsonb_build_object('id', e.id, 'option', p_option, 'phase', e.phase, 'neu', true);
end;
$$;
revoke all on function public.zwilling_entscheidung_reservieren(text, text) from public, anon;
grant execute on function public.zwilling_entscheidung_reservieren(text, text) to authenticated, service_role;

-- ③ entscheiden : corps de 20261218490000 + clause G7 gardée + clause 590000 (clé AN)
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
  -- G7 (20261218540200), s'il est posé : relecture valide des sources (clé v2audit:g7_vorpruefung_1218 AN seulement)
  if to_regprocedure('public.v2_dossier_vorpruefung_an()') is not null then
    if public.v2_dossier_vorpruefung_an() and not public.v2_dossier_vorgeprueft(e.id) then
      raise exception 'Neu prüfen: Quellen seit der Diagnose geändert oder nicht gelesen' using errcode = '22023';
    end if;
  end if;
  -- 590000 (deux onglets, clé fix:v2_dossier_zwei_tabs_1218 AN seulement) : la réservation de CETTE option, posée juste avant
  -- l'ordre de la Vernetzung, doit exister et dater de moins de 10 minutes — sinon « inzwischen geändert » (40001)
  if public.v2_dossier_zwei_tabs_an() and not exists (
       select 1 from public.zwilling_entscheidung_reservierung r
        where r.entscheidung_id = e.id and r.option = p_option and r.reserviert_am > now() - interval '10 minutes') then
    raise exception 'Inzwischen geändert — bitte neu laden' using errcode = '40001';
  end if;
  update public.zwilling_entscheidungen set phase = 'entschieden', gewaehlt = p_option, effekt = p_effekt, auftrag_id = p_auftrag_id,
    auftrag_schluessel = case when p_auftrag_id is not null then v_schl end, entschieden_von = ich, entschieden_am = now(),
    verlauf = verlauf || jsonb_build_array(jsonb_build_object('nach', 'entschieden', 'option', p_option, 'wirkung', p_effekt, 'wer', ich, 'zeit', now()))
   where id = e.id returning * into e;
  return public.v2_dossier_zeile(e) || jsonb_build_object('neu', true);
end;
$$;
revoke all on function public.zwilling_entscheidung_entscheiden(text, text, text, uuid) from public, anon;
grant execute on function public.zwilling_entscheidung_entscheiden(text, text, text, uuid) to authenticated, service_role;
