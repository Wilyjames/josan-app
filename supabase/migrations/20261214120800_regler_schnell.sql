-- =============================================================================
-- 20261214120800 · Z1 AUTO-1214 (14.12.2026) — HOTFIX : la Zwilling-Steuerung relit le niveau de TOUT le catalogue en UNE requête.
-- =============================================================================
-- CONSTAT (DOK, prod en lecture seule, compte GF, 14.12 22:36Z) : depuis zwilling:autopilot_1214 AN, « Der Regler konnte nicht
--  gelesen werden ». zwilling_regler_lesen() 7,3 s pour un statement_timeout de 8 s (57014 sous charge) ; zwilling_autonomie_lesen()
--  5,0 s. Cause : 20261214120200 — zwilling_autonomie_stufe(id) → zwilling_selbst_stufe_mit → zwilling_selbst_bereich,
--  zwilling_autopilot_projekte, zwilling_autonomie_grenze, appelées LIGNE PAR LIGNE sur les 1535 lignes du catalogue ; et
--  zwilling_anker n'a d'index que (art, element) : chaque « exists (… where a.katalog_id = k.id) » relit toute la table.
-- CE QUE POSE CETTE MIGRATION (additive, rejouable ; AUCUN DELETE ; ni paie ni plafond lohn 1 touchés) :
--  ① l'index zwilling_anker_katalog_idx (katalog_id, art, element) ;
--  ② public.zwilling_autonomie_stufen() → table (katalog_id, stufe, grenze) : le MÊME calcul que zwilling_autonomie_stufe(id) et
--     zwilling_autonomie_grenze(id), ligne pour ligne, mais ensembliste : les clés (zwilling_autopilot_tx, zwilling_stufe5_tx) et le
--     réglage Selbstständigkeit (dernière version par Bereich, global) lus UNE fois ; ancres, réglage par ligne, Bereich et plafond
--     joints. zwilling_stufe5_schwelle(id) n'est appelée que si la clé Stufe 5 est allumée, comme avant. service_role seul.
--  ③ zwilling_regler_lesen() (matrice) et zwilling_autonomie_lesen() lisent ②. Leur corps est celui d'hier, au caractère près,
--     sauf la source de « stufe » / « grenze ». zwilling_autonomie_stufe(p_id) et zwilling_autonomie_grenze(p_id) ne changent pas
--     (les gestes du Netz et le réglage ligne à ligne les appellent pour UNE ligne).
-- PREUVE : banc src/modules/zwillingRegler/__tests__/regler-schnell-1214-pglite.test.js — JSON des deux lectures égal avant/après
--  au caractère, clé AN et AUS, et (stufe, grenze) identiques pour chaque ligne du catalogue.
-- INVERSE : supabase/rollback/20261214120800_regler_schnell_inverse.sql (les deux corps d'hier, la fonction et l'index retirés).
-- =============================================================================

create index if not exists zwilling_anker_katalog_idx on public.zwilling_anker (katalog_id, art, element);

create or replace function public.zwilling_autonomie_stufen()
returns table (katalog_id text, stufe int, grenze int) language plpgsql stable security definer set search_path = '' as $$
declare
  v_tx boolean := public.zwilling_autopilot_tx();   -- les clés, UNE fois (comme le cache par instruction de chaque fonction)
  v_s5 boolean := public.zwilling_stufe5_tx();
  v_global int := public.zwilling_selbst_wert('global');
begin
  return query
  with b as (select distinct on (s.bereich) s.bereich, s.stufe from public.zwilling_selbststaendigkeit s order by s.bereich, s.version desc),
  z as (
    select k.id, k.art, k.herkunft, k.modul, k.domaene,
           exists (select 1 from public.zwilling_anker a where a.katalog_id = k.id and a.art = 'regel'
                    and a.element in ('lohn_ist_abweichung', 'monat_nicht_abschliessbar', 'lohn_abrechnung_ungesehen', 'abwesenheit_offen')) as lohnregel,
           (k.modul in ('projekte', 'projektierung', 'dokumentation', 'bautagebuch')
              or k.id = any (array['6d7add5cc7'])
              or exists (select 1 from public.zwilling_anker a where a.katalog_id = k.id
                           and a.element ~ '^(nachtrag|lv_|abruf|projekt|baustellen_register|neue_baustelle)')) as projekte,
           (select a.stufe from public.zwilling_autonomie a where a.katalog_id = k.id) as gesetzt
      from public.zwilling_katalog k),
  g as (
    select z.*,
           case
             when z.modul = 'lohn' then 1
             when z.lohnregel then 2
             when not v_tx and z.domaene = 'geld' then 3   -- AUTO-1214 : sous la clé, plus de plafond Geld ; paie inchangée
             when v_s5 and public.zwilling_stufe5_schwelle(z.id) is not null then 5
             else 4 end as gr
      from z)
  select g.id,
         case when v_tx
           then least(coalesce(g.gesetzt,
                               case when g.art <> 'aktion' or g.herkunft = 'inhaberin' then case when g.art = 'aktion' then 2 else 1 end end,
                               (select b.stufe from b where b.bereich = case when g.projekte then 'projekte' else g.domaene end),
                               v_global, 2),
                      g.gr)
           else least(coalesce(g.gesetzt, case when g.art = 'aktion' then 2 else 1 end), g.gr) end,
         g.gr
    from g;
end;
$$;
revoke all on function public.zwilling_autonomie_stufen() from public, anon, authenticated;
grant execute on function public.zwilling_autonomie_stufen() to service_role;

create or replace function public.zwilling_regler_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
  v_tag date := (now() at time zone 'Europe/Berlin')::date;
begin
  ich := public.zwilling_regler_garde();
  return jsonb_build_object(
    'ziele', coalesce((select jsonb_agg(jsonb_build_object('modell', a.id, 'name', a.name, 'ist', public.zwilling_ablauf_rejeu(a.id, '{}'::jsonb, 28),
                  'soll', (select z.wert from public.zwilling_regler_soll z where z.objektiv = 'ablauf_fristgerecht:' || a.id and z.aktiv)) order by a.name)
                  from public.tagesbericht_ablaeufe a where a.archiviert_am is null), '[]'::jsonb),
    'matrix', coalesce((with z as (select public.zwilling_zeile_profile(k.profile) pr, s.stufe st
                                    from public.zwilling_katalog k join public.zwilling_autonomie_stufen() s on s.katalog_id = k.id),
                             m as (select p, z.st, count(*) n from z, unnest(z.pr) p group by p, z.st)
                  select jsonb_agg(jsonb_build_object('profil', b, 'konten', cardinality(public.zwilling_profil_konten(b)),
                  'abwesend', public.zwilling_profil_abwesend(b, v_tag), 'vertretung', (select v.vertretung from public.zwilling_vertretung v where v.profil = b),
                  'fristen', (select count(*) from public.zwilling_frist f where f.aktiv and f.portee = 'profil' and f.portee_ref = b),
                  'zeilen', coalesce((select sum(m.n) from m where m.p = b), 0)::bigint,
                  'stufen', (select jsonb_object_agg(m.st, m.n) from m where m.p = b)) order by o)
                  from unnest(public.zwilling_buero_profile()) with ordinality u(b, o)), '[]'::jsonb),
    'fristen', coalesce((select jsonb_agg(jsonb_build_object('id', f.id, 'art', f.art, 'element', f.element, 'portee', f.portee, 'portee_ref', f.portee_ref,
                  'wert', f.wert, 'einheit', f.einheit, 'herkunft', f.herkunft, 'aktiv', f.aktiv, 'geaendert_am', f.geaendert_am) order by f.art, f.element, f.portee)
                  from public.zwilling_frist f where f.aktiv), '[]'::jsonb),
    'szenarien', coalesce((select jsonb_agg(jsonb_build_object('id', s.id, 'titel', s.titel, 'art', s.art, 'modus', s.modus, 'eingaben', s.eingaben,
                  'ergebnis', s.ergebnis, 'erstellt_am', s.erstellt_am, 'angenommen_am', s.angenommen_am, 'verworfen_am', s.verworfen_am,
                  'meins', s.erstellt_von = ich) order by s.erstellt_am desc)
                  from (select * from public.zwilling_szenario s where s.modus = 'entwurf' or s.erstellt_von = ich order by s.erstellt_am desc limit 30) s), '[]'::jsonb),
    'verlauf', coalesce((select jsonb_agg(x order by x ->> 'am' desc) from (
                  select jsonb_build_object('art', h.art, 'ziel', h.ziel, 'vorher', h.vorher, 'nachher', h.nachher, 'grund', h.grund,
                         'von_profil', h.von_profil, 'am', h.am) x from public.zwilling_regler_verlauf h order by h.am desc limit 40) q), '[]'::jsonb),
    'darf_regeln', public.zwilling_regler_leitung(ich) is not null,
    'darf_autonomie', coalesce(public.zwilling_regler_leitung(ich) = 'chefin', false),
    'tag', v_tag);
end;
$$;

create or replace function public.zwilling_autonomie_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
begin
  ich := public.zwilling_regler_garde();
  return jsonb_build_object(
    'zeilen', coalesce((select jsonb_agg(jsonb_build_object('id', k.id, 'd', k.domaene, 'm', k.modul, 'b', k.bildschirm, 'e', k.eintrag, 'art', k.art,
                  'v', to_jsonb(k.profile), 'stufe', s.stufe, 'grenze', s.grenze,
                  'gesetzt', exists (select 1 from public.zwilling_autonomie a where a.katalog_id = k.id),
                  'verlauf', public.zwilling_autonomie_verlauf(k.id)) order by k.domaene, k.modul, k.id)
                  from public.zwilling_katalog k join public.zwilling_autonomie_stufen() s on s.katalog_id = k.id), '[]'::jsonb),
    'darf_autonomie', coalesce(public.zwilling_regler_leitung(ich) = 'chefin', false));
end;
$$;
