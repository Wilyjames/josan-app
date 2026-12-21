-- =============================================================================
-- 20261112420200 · SMART CH6 — LA DERNIÈRE AUDIT-PROBE D'UN CHANTIER, RANGÉE CÔTÉ SERVEUR
-- (PLAN-SMART-1112 §2 CH6 ; V5 §3 ligne 7, §15 réponse 2). Numéro PROVISOIRE, à confirmer
-- par A.mig (plage M2 420000–429999).
-- =============================================================================
-- CONSTAT : l'Audit-Probe (src/lib/audit/probe.js, auditProbe) se calcule à la demande dans
-- l'Akte d'un chantier (AkteAnsicht.jsx) et n'est rangée nulle part : la Lage ne peut pas dire
-- « Radar : 82 %, 4 Lücken », elle ne compte que les règles de la file.
--
-- INTERRUPTEUR NEUF : app_config.read_from["smart.radar_lage"] = 'ein'.
-- Absent / toute autre valeur (AUS, défaut) : les deux portes refusent (42501), rien n'est
-- rangé, la Lage et le menu restent MOT POUR MOT comme aujourd'hui.
-- EIN : la dernière probe de chaque chantier est rangée (une ligne par cible), et la Lage de
-- GF, Teamleiter, QM, LN-Management, Projektmanager et Administrator la relit.
--
-- ① table public.audit_probe_ablage : UNE ligne par cible (ziel_art, ziel_id) — la DERNIÈRE probe.
--    On ne range que le verdict des six points (punkt, gedeckt), jamais les lignes détaillées
--    (aucun nom de personne, aucune pièce). RLS active, AUCUN droit direct.
-- ② audit_probe_ablegen(p_ziel_art, p_ziel_id, p_bezeichnung, p_punkte) : les six points
--    connus, chacun une fois, gedeckt true/false/null ; le serveur compte lui-même
--    (score = gedeckt / gesamt, arrondi ; Lücken = gesamt − gedeckt : un point non évalué
--    est une lacune, jamais un succès).
-- ③ audit_probe_lage() : les probes rangées, la plus faible d'abord.
-- Gardes : interrupteur EIN ; compte actif qui porte le DROIT RÉGLABLE « sonder.smart_radar »
-- (hat_recht, Rechte-Editor — remarque A.mig 08:00Z : pas de noms de rôle en dur) sinon 42501 ;
-- cible ou points mal formés → 22023. anon : aucun droit.
-- ⓪ catalogue : sonder.smart_radar (art sonder, groupe Smart), standard = les six profils du plan
--    (master, chefin, teamleiter, qm, lnb, projektmanager), master inamovible ; semis au PREMIER
--    passage seulement (un second passage ne rend rien de ce qu'un administrateur aurait retiré).
--    Le droit ne sert qu'aux deux portes de ce fichier : sans l'interrupteur EIN, il ne change rien.
-- Additive : aucune table existante, aucun droit existant, aucune donnée touchés. Jamais DELETE.
-- Idempotente.
-- ROLLBACK : retirer la clé (AUS). Le droit reste au catalogue (réglable, sans effet tant que AUS).
-- Fiche : docs/schalter/smart-radar-lage.md
-- =============================================================================

-- ⓪ le droit réglable (modèle 20261108210000 sonder.aufgabe_geben)
do $do$
declare
  v_erster boolean := true;
begin
  if to_regclass('public.rechte_katalog') is not null then
    v_erster := not exists (select 1 from public.rechte_katalog where recht = 'sonder.smart_radar');
    insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung, standard, unentziehbar) values
      ('sonder.smart_radar', 'sonder', 'Smart', 'Compliance-Radar in der Lage',
       'Sieht in der Lage den Radar (Ergebnis der letzten Audit-Probe je Baustelle) und legt das Ergebnis einer Audit-Probe ab.',
       array['master', 'chefin', 'teamleiter', 'qm', 'lnb', 'projektmanager']::text[], array['master']::text[])
    on conflict (recht) do nothing;
  end if;
  if v_erster then
    insert into public.role_permissions (rolle, permission) values
      ('administrator',        'sonder.smart_radar'),
      ('geschaeftsfuehrung',   'sonder.smart_radar'),
      ('teamleiter',           'sonder.smart_radar'),
      ('qualitaetsmanagement', 'sonder.smart_radar'),
      ('ln_manager',           'sonder.smart_radar'),
      ('projektmanager',       'sonder.smart_radar')
    on conflict do nothing;
  end if;
end
$do$;

create or replace function public.smart_radar_lage_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'smart.radar_lage' from public.app_config c where c.key = 'read_from'), '') = 'ein'
$$;
revoke all on function public.smart_radar_lage_an() from public, anon;
grant execute on function public.smart_radar_lage_an() to authenticated, service_role;

create table if not exists public.audit_probe_ablage (
  ziel_art       text        not null check (ziel_art in ('akte', 'baustelle', 'kasten')),
  ziel_id        text        not null check (char_length(ziel_id) between 1 and 200),
  bezeichnung    text        check (bezeichnung is null or char_length(bezeichnung) <= 200),
  punkte         jsonb       not null check (jsonb_typeof(punkte) = 'array'),
  gedeckt        integer     not null,
  offen          integer     not null,
  nicht_bewertet integer     not null,
  gesamt         integer     not null,
  score          integer     not null check (score between 0 and 100),
  luecken        integer     not null,
  gemessen_am    timestamptz not null default now(),
  gemessen_von   uuid        references public.profiles (id) on delete set null,   -- remarque A.mig (08:00Z) : un profil supprimé ne fait pas tomber le verdict du chantier
  primary key (ziel_art, ziel_id)
);
alter table public.audit_probe_ablage enable row level security;
revoke all on table public.audit_probe_ablage from public, anon, authenticated;
grant all on table public.audit_probe_ablage to service_role;

comment on table public.audit_probe_ablage is
  'SMART CH6 (12.11.2026) : la dernière Audit-Probe de chaque chantier (verdict des six points seulement), lue par la Lage. Écrite et lue seulement par audit_probe_ablegen / audit_probe_lage, derrière read_from[smart.radar_lage].';

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('audit_probe_ablage', 'betrieb',
   'SMART CH6 (12.11.2026) : le verdict de la dernière Audit-Probe par chantier (six points couverts ou non), pour la Lage. '
   'Aucun nom de personne, aucune pièce ; sans effet sur la paie ni sur le plan.',
   null, 1)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

create or replace function public.smart_radar_garde()
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
begin
  if not public.smart_radar_lage_an() then
    raise exception 'smart.radar_lage ist aus' using errcode = '42501';
  end if;
  if ich is null
     or not exists (select 1 from public.profiles p where p.id = ich and coalesce(p.aktiv, false))
     or not public.hat_recht('sonder.smart_radar') then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  return ich;
end
$$;
revoke all on function public.smart_radar_garde() from public, anon, authenticated;

create or replace function public.audit_probe_ablegen(p_ziel_art text, p_ziel_id text, p_bezeichnung text, p_punkte jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich  uuid := public.smart_radar_garde();
  za   text := btrim(coalesce(p_ziel_art, ''));
  zi   text := btrim(coalesce(p_ziel_id, ''));
  bez  text := nullif(left(btrim(coalesce(p_bezeichnung, '')), 200), '');
  punkte jsonb;
  g int; o int; n int; t int;
  bekannt constant text[] := array['leistungen', 'ln_deckung', 'qualifikationen', 'einweisung', 'kontrolle', 'verlauf'];
begin
  if za not in ('akte', 'baustelle', 'kasten') or char_length(zi) not between 1 and 200 then
    raise exception 'Unbekanntes Ziel' using errcode = '22023';
  end if;
  if p_punkte is null or jsonb_typeof(p_punkte) <> 'array'
     or jsonb_array_length(p_punkte) <> array_length(bekannt, 1)
     or exists (select 1 from jsonb_array_elements(p_punkte) e
                 where jsonb_typeof(e) <> 'object'
                    or not ((e ->> 'punkt') = any (bekannt))
                    or coalesce(jsonb_typeof(e -> 'gedeckt'), 'null') not in ('boolean', 'null'))
     or (select count(distinct e ->> 'punkt') from jsonb_array_elements(p_punkte) e) <> array_length(bekannt, 1) then
    raise exception 'Ungültige Probe' using errcode = '22023';
  end if;
  -- On ne garde que le verdict : { punkt, gedeckt }.
  select jsonb_agg(jsonb_build_object('punkt', e ->> 'punkt', 'gedeckt', e -> 'gedeckt') order by array_position(bekannt, e ->> 'punkt'))
    into punkte from jsonb_array_elements(p_punkte) e;
  select count(*) filter (where (e -> 'gedeckt') = 'true'::jsonb),
         count(*) filter (where (e -> 'gedeckt') = 'false'::jsonb),
         count(*) filter (where coalesce(jsonb_typeof(e -> 'gedeckt'), 'null') = 'null'),
         count(*)
    into g, o, n, t from jsonb_array_elements(punkte) e;
  insert into public.audit_probe_ablage as a
         (ziel_art, ziel_id, bezeichnung, punkte, gedeckt, offen, nicht_bewertet, gesamt, score, luecken, gemessen_am, gemessen_von)
  values (za, zi, bez, punkte, g, o, n, t, round(100.0 * g / t)::int, t - g, now(), ich)
  on conflict (ziel_art, ziel_id) do update set
         bezeichnung = excluded.bezeichnung, punkte = excluded.punkte, gedeckt = excluded.gedeckt,
         offen = excluded.offen, nicht_bewertet = excluded.nicht_bewertet, gesamt = excluded.gesamt,
         score = excluded.score, luecken = excluded.luecken, gemessen_am = excluded.gemessen_am,
         gemessen_von = excluded.gemessen_von;
  return jsonb_build_object('ziel_art', za, 'ziel_id', zi, 'score', round(100.0 * g / t)::int, 'luecken', t - g);
end
$$;
revoke all on function public.audit_probe_ablegen(text, text, text, jsonb) from public, anon;
grant execute on function public.audit_probe_ablegen(text, text, text, jsonb) to authenticated;

create or replace function public.audit_probe_lage()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := public.smart_radar_garde();
begin
  return coalesce((
    select jsonb_agg(jsonb_build_object(
             'ziel_art', a.ziel_art, 'ziel_id', a.ziel_id, 'bezeichnung', a.bezeichnung,
             'gedeckt', a.gedeckt, 'offen', a.offen, 'nicht_bewertet', a.nicht_bewertet,
             'gesamt', a.gesamt, 'score', a.score, 'luecken', a.luecken, 'gemessen_am', a.gemessen_am)
           order by a.score, a.gemessen_am desc, a.ziel_id)
      from public.audit_probe_ablage a), '[]'::jsonb);
end
$$;
revoke all on function public.audit_probe_lage() from public, anon;
grant execute on function public.audit_probe_lage() to authenticated;
