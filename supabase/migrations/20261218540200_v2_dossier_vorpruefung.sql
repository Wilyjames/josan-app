-- =============================================================================
-- 20261218540200_v2_dossier_vorpruefung (plan 1217, AUDIT-16 §16.4/16.8 relu par V2-RACCORD, lot G7, 18.12.2026) —
-- VALIDATION JUSTE AVANT L'EXÉCUTION D'UN DOSSIER DE DÉCISION.
-- Concept 14.3 / 16.4 / 16.8 (v2/ausfuehrung/vorpruefung.js vorAnwendung) : juste avant d'agir, relire les sources ; si une
-- source a changé depuis le diagnostic, ou n'a pas pu être relue, l'accord tombe (nouvel accord) et RIEN n'est exécuté.
-- Clé v2audit:g7_vorpruefung_1218 (app_config.read_from), AUS par défaut, AVEC le dossier stocké (public.v2_dossier_an()).
--  ① table public.zwilling_entscheidung_vorpruefungen : chaque relecture (versions relues, écarts, qui, quand) — ajoutée, jamais
--    réécrite.
--  ② public.zwilling_entscheidung_vorpruefen(p_id, p_relesen) : compare les versions relues aux versions du diagnostic stocké
--    (zwilling_entscheidungen.diagnose -> 'versionen', posées à l'enregistrement depuis R6) ; une source absente/non lue ou une
--    version différente → gueltig = false ; un diagnostic sans aucune version → gueltig = false (rien ne prouve la fraîcheur).
--  ③ public.zwilling_entscheidung_entscheiden REDÉFINIE : corps de 20261218490000 À L'IDENTIQUE + UNE clause, seulement clé G7 AN :
--    sans relecture valide de moins de 15 minutes → 22023 « Neu prüfen ». Clé AUS : la clause est sautée, même sortie.
--  Garde du Büro (zwilling_regler_garde) ; clé AUS : 55000 avant toute lecture. Aucune lecture de la paie.
-- Inverse : supabase/rollback/20261218540200_v2_dossier_vorpruefung_inverse.sql (corps de 490000 rendu ; la table reste).
-- =============================================================================

create or replace function public.v2_dossier_vorpruefung_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select public.v2_dossier_an()
     and coalesce((select value ->> 'v2audit:g7_vorpruefung_1218' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.v2_dossier_vorpruefung_an() from public, anon, authenticated;
grant execute on function public.v2_dossier_vorpruefung_an() to service_role;

create table if not exists public.zwilling_entscheidung_vorpruefungen (
  id              uuid primary key default gen_random_uuid(),
  entscheidung_id text not null references public.zwilling_entscheidungen (id),
  relesen         jsonb not null default '{}'::jsonb,
  geaendert       jsonb not null default '[]'::jsonb,
  nicht_gelesen   jsonb not null default '[]'::jsonb,
  gueltig         boolean not null,
  geprueft_von    uuid,
  geprueft_am     timestamptz not null default now()
);
comment on table public.zwilling_entscheidung_vorpruefungen is 'V2 G7 (18.12.2026) : Prüfung der Quellen direkt vor der Ausführung einer Entscheidung. Nie löschen, nie überschreiben.';
alter table public.zwilling_entscheidung_vorpruefungen enable row level security;   -- aucune politique : seules les fonctions security definer y touchent
revoke all on table public.zwilling_entscheidung_vorpruefungen from public, anon, authenticated;
create index if not exists zwilling_entscheidung_vorpruefungen_e_idx on public.zwilling_entscheidung_vorpruefungen (entscheidung_id, geprueft_am);

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is null then return; end if;
  insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung)
  values ('zwilling_entscheidung_vorpruefungen', 'betrieb', 'V2 G7 (18.12) : Prüfungen der Quellen vor der Ausführung der Entscheidungsdossiers im Betrieb.', null, 0)
  on conflict (tabelle) do nothing;
end
$kl$;

-- La dernière relecture du dossier est-elle valide et récente (15 min) ?
create or replace function public.v2_dossier_vorgeprueft(p_id text)
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select v.gueltig and v.geprueft_am > now() - interval '15 minutes'
                     from public.zwilling_entscheidung_vorpruefungen v
                    where v.entscheidung_id = p_id order by v.geprueft_am desc, v.id desc limit 1), false);
$$;
revoke all on function public.v2_dossier_vorgeprueft(text) from public, anon, authenticated;
grant execute on function public.v2_dossier_vorgeprueft(text) to service_role;

create or replace function public.zwilling_entscheidung_vorpruefen(p_id text, p_relesen jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  e public.zwilling_entscheidungen;
  alt jsonb;
  k text;
  v_alt text;
  geaendert jsonb := '[]'::jsonb;
  nicht jsonb := '[]'::jsonb;
  ok boolean;
  vp public.zwilling_entscheidung_vorpruefungen;
begin
  if not public.v2_dossier_vorpruefung_an() then raise exception 'Vorprüfung ist aus' using errcode = '55000'; end if;
  ich := public.zwilling_regler_garde();
  select * into e from public.zwilling_entscheidungen where id = p_id;
  if not found then raise exception 'Unbekannte Entscheidung' using errcode = '22023'; end if;
  if e.phase <> 'gespeichert' then raise exception 'Entscheidung ist %', e.phase using errcode = '22023'; end if;
  if p_relesen is null or jsonb_typeof(p_relesen) <> 'object' or octet_length(p_relesen::text) > 20000 then
    raise exception 'Ungültige Lesung' using errcode = '22023';
  end if;
  if public.v2_dossier_verbotene_schluessel(p_relesen) then raise exception 'Lohn, Abwesenheitsgrund oder Wohnort ist tabu' using errcode = '22023'; end if;
  alt := case when jsonb_typeof(e.diagnose -> 'versionen') = 'object' then e.diagnose -> 'versionen' else '{}'::jsonb end;
  for k, v_alt in select x.key, x.value #>> '{}' from jsonb_each(alt) x order by x.key loop
    if not (p_relesen ? k) or jsonb_typeof(p_relesen -> k) = 'null' or btrim(coalesce(p_relesen ->> k, '')) = '' then
      nicht := nicht || to_jsonb(k);
    elsif btrim(p_relesen ->> k) is distinct from btrim(coalesce(v_alt, '')) then
      geaendert := geaendert || jsonb_build_object('quelle', k, 'alt', v_alt, 'neu', p_relesen ->> k);
    end if;
  end loop;
  ok := alt <> '{}'::jsonb and jsonb_array_length(geaendert) = 0 and jsonb_array_length(nicht) = 0;
  insert into public.zwilling_entscheidung_vorpruefungen (entscheidung_id, relesen, geaendert, nicht_gelesen, gueltig, geprueft_von)
  values (e.id, p_relesen, geaendert, nicht, ok, ich)
  returning * into vp;
  return jsonb_build_object('id', vp.id, 'entscheidung_id', e.id, 'gueltig', ok, 'geaendert', geaendert, 'nicht_gelesen', nicht,
    'ohne_quellen', alt = '{}'::jsonb, 'geprueft_am', vp.geprueft_am);
end;
$$;
revoke all on function public.zwilling_entscheidung_vorpruefen(text, jsonb) from public, anon;
grant execute on function public.zwilling_entscheidung_vorpruefen(text, jsonb) to authenticated, service_role;

-- ③ entscheiden : corps de 20261218490000 + la clause G7 (clé AN seulement)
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
  -- G7 (20261218540200) : clé v2audit:g7_vorpruefung_1218 AN seulement — une relecture des sources, juste avant, sans écart
  if public.v2_dossier_vorpruefung_an() and not public.v2_dossier_vorgeprueft(e.id) then
    raise exception 'Neu prüfen: Quellen seit der Diagnose geändert oder nicht gelesen' using errcode = '22023';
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
