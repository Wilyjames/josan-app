-- =============================================================================
-- 20261220700100 · SRV2-SCHNELL (24.12.2026, compte 4) — LE JOURNAL DES PHASES D'UN DOSSIER (concept §14.2) : LE FICHIER QUI MANQUAIT.
-- DÉJÀ EN PRODUCTION (empreintes lues le 24.12.) : ce fichier ne sert qu'à une base neuve, pour qu'elle soit pareille. Rien à y poser.
-- CONSTAT : ce texte a été posé depuis docs/plan-1217/compte3/besoins/concept-v2-dossier-phasen-1220.sql, sans jamais entrer dans supabase/migrations.
-- CE QU'IL POSE : ce texte, sans un mot changé.
--   Après lui, la classe de la table neuve (garde ①), si aucune n'est dite.
-- GARDE : là où il est déjà posé (production), rien n'est exécuté : des migrations plus récentes ont pu compléter ces fonctions.
-- INVERSE : supabase/rollback/20261220700100_v2_dossier_phasen_1220_inverse.sql
-- BANC : src/__tests__/srv2-schnell2-1223/basis-wie-produktion.test.js
-- =============================================================================
do $einmal$
begin
  if to_regprocedure('public.v2_dossier_phasen_an()') is not null then raise notice '% : schon da, nichts zu tun', 'public.v2_dossier_phasen_an()'; return; end if;
  execute $srv2$
-- ============================================================
--  BESOIN COORD2 · concept:v2_dossier_phasen_1220 (n°105, lot 13, compte 3, 20.12.2026) — concept §14.2 « Cycle de vie ».
--  ÉCRIT SEULEMENT : jamais posé par le lot (aucun fichier dans supabase/). Inverse : concept-v2-dossier-phasen-1220_inverse.sql.
--  Banc PGlite : src/modules/v2/dossier/__tests__/dossier-phasen-1220-pglite.test.js.
--  ① public.zwilling_entscheidung_phasen : journal APPEND-ONLY des passages d'un dossier dans les 14 nœuds du schéma
--    (entscheidung_id, von, nach, wer = auth.uid(), am). Aucun texte libre (ni motif, ni nom), aucune paie. La table des dossiers
--    (zwilling_entscheidungen, 3 phases) n'est PAS modifiée : aucun RPC existant ne change.
--  ② zwilling_entscheidung_phase_notieren(p_id, p_von, p_nach) : clés concept:v2_dossier_1218 ET concept:v2_dossier_phasen_1220
--    « an » (sinon 55000) ; Büro (zwilling_regler_garde) ; le passage suit une flèche du schéma (sinon 22023) ; p_von = la dernière
--    note, ou (sans note) un nœud compatible avec la phase stockée (sinon PT409 : « inzwischen geändert »).
--  ③ zwilling_entscheidung_phasen_lesen(p_ids text[]) : { id: [{ phase, am }] } (au plus 200 ids) ; jamais « wer ».
--  Aucun DELETE, aucun DROP.
-- ============================================================

create table if not exists public.zwilling_entscheidung_phasen (
  id             bigint generated always as identity primary key,
  entscheidung_id text not null references public.zwilling_entscheidungen (id),
  von            text not null,
  nach           text not null,
  wer            uuid not null,
  am             timestamptz not null default now(),
  check (von in ('uebung', 'variante_gespeichert', 'vorgeschlagen', 'genehmigt', 'abgelehnt_abgelaufen', 'revalidierung', 'aenderung_erkannt',
                 'neue_entscheidung', 'in_ausfuehrung', 'teilweise', 'wiederaufnehmen', 'ausgefuehrt', 'geprueft', 'abgeschlossen')),
  check (nach in ('uebung', 'variante_gespeichert', 'vorgeschlagen', 'genehmigt', 'abgelehnt_abgelaufen', 'revalidierung', 'aenderung_erkannt',
                  'neue_entscheidung', 'in_ausfuehrung', 'teilweise', 'wiederaufnehmen', 'ausgefuehrt', 'geprueft', 'abgeschlossen'))
);
comment on table public.zwilling_entscheidung_phasen is '§14.2 (1220) : journal des passages du cycle de vie d''un dossier. Append-only. Nur über RPC.';
create index if not exists zwilling_entscheidung_phasen_id_idx on public.zwilling_entscheidung_phasen (entscheidung_id, id);
alter table public.zwilling_entscheidung_phasen enable row level security;
revoke all on table public.zwilling_entscheidung_phasen from public, anon, authenticated;

create or replace function public.v2_dossier_phasen_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select public.v2_dossier_an()
     and coalesce((select value ->> 'concept:v2_dossier_phasen_1220' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.v2_dossier_phasen_an() from public, anon, authenticated;
grant execute on function public.v2_dossier_phasen_an() to service_role;

-- les flèches du schéma (= src/modules/v2/dossier/speicher.js UEBERGAENGE ; banc : égalité)
create or replace function public.v2_dossier_phasen_pfeil(p_von text, p_nach text)
returns boolean language sql immutable set search_path = '' as $$
  select (p_von, p_nach) in (
    ('uebung', 'variante_gespeichert'), ('uebung', 'abgelehnt_abgelaufen'),
    ('variante_gespeichert', 'vorgeschlagen'), ('variante_gespeichert', 'abgelehnt_abgelaufen'),
    ('vorgeschlagen', 'genehmigt'), ('vorgeschlagen', 'abgelehnt_abgelaufen'),
    ('genehmigt', 'revalidierung'), ('genehmigt', 'in_ausfuehrung'),
    ('revalidierung', 'in_ausfuehrung'), ('revalidierung', 'aenderung_erkannt'),
    ('aenderung_erkannt', 'neue_entscheidung'),
    ('neue_entscheidung', 'vorgeschlagen'),
    ('in_ausfuehrung', 'teilweise'), ('in_ausfuehrung', 'wiederaufnehmen'), ('in_ausfuehrung', 'ausgefuehrt'), ('in_ausfuehrung', 'aenderung_erkannt'),
    ('teilweise', 'wiederaufnehmen'), ('teilweise', 'ausgefuehrt'),
    ('wiederaufnehmen', 'in_ausfuehrung'), ('wiederaufnehmen', 'neue_entscheidung'), ('wiederaufnehmen', 'abgeschlossen'),
    ('ausgefuehrt', 'geprueft'), ('ausgefuehrt', 'abgeschlossen'),
    ('geprueft', 'abgeschlossen'),
    ('abgelehnt_abgelaufen', 'neue_entscheidung'));
$$;
revoke all on function public.v2_dossier_phasen_pfeil(text, text) from public, anon, authenticated;

create or replace function public.zwilling_entscheidung_phase_notieren(p_id text, p_von text, p_nach text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  e public.zwilling_entscheidungen;
  letzte text;
begin
  if not public.v2_dossier_phasen_an() then raise exception 'Lebenszyklus ist aus' using errcode = '55000'; end if;
  ich := public.zwilling_regler_garde();
  select * into e from public.zwilling_entscheidungen where id = p_id for update;
  if not found then raise exception 'Entscheidung unbekannt' using errcode = '22023'; end if;
  if not public.v2_dossier_phasen_pfeil(p_von, p_nach) then raise exception 'Übergang nicht erlaubt' using errcode = '22023'; end if;
  select p.nach into letzte from public.zwilling_entscheidung_phasen p where p.entscheidung_id = p_id order by p.id desc limit 1;
  if not (p_von = letzte
          or (e.phase = 'gespeichert' and p_von in ('uebung', 'variante_gespeichert'))
          or (e.phase = 'verworfen' and p_von = 'abgelehnt_abgelaufen')
          or (e.phase = 'entschieden' and p_von in ('vorgeschlagen', 'genehmigt', 'in_ausfuehrung', 'ausgefuehrt', 'wiederaufnehmen',
                                                     'abgelehnt_abgelaufen', 'abgeschlossen', 'geprueft'))) then
    raise exception 'Inzwischen geändert' using errcode = 'PT409';
  end if;
  insert into public.zwilling_entscheidung_phasen (entscheidung_id, von, nach, wer) values (p_id, p_von, p_nach, ich);
  return jsonb_build_object('id', p_id, 'phase', p_nach, 'am', now());
end;
$$;
revoke all on function public.zwilling_entscheidung_phase_notieren(text, text, text) from public, anon;
grant execute on function public.zwilling_entscheidung_phase_notieren(text, text, text) to authenticated, service_role;

create or replace function public.zwilling_entscheidung_phasen_lesen(p_ids text[])
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
begin
  if not public.v2_dossier_phasen_an() then raise exception 'Lebenszyklus ist aus' using errcode = '55000'; end if;
  ich := public.zwilling_regler_garde();
  if p_ids is null or cardinality(p_ids) > 200 then raise exception 'Höchstens 200 Dossiers' using errcode = '22023'; end if;
  return coalesce((select jsonb_object_agg(x.entscheidung_id, x.liste) from (
    select p.entscheidung_id, jsonb_agg(jsonb_build_object('phase', p.nach, 'am', p.am) order by p.id) liste
      from public.zwilling_entscheidung_phasen p where p.entscheidung_id = any (p_ids) group by p.entscheidung_id) x), '{}'::jsonb);
end;
$$;
revoke all on function public.zwilling_entscheidung_phasen_lesen(text[]) from public, anon;
grant execute on function public.zwilling_entscheidung_phasen_lesen(text[]) to authenticated, service_role;
$srv2$;
end
$einmal$;
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('zwilling_entscheidung_phasen', 'betrieb', 'V2 (20.12.2026) : im Betrieb erfasst, wird mit ihm geleert.', null, 0)
on conflict (tabelle) do nothing;
