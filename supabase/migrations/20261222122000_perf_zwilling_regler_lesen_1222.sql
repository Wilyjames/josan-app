-- =============================================================================
-- 20261222122000 · C2-VITESSE-SERVEUR (22.12.2026, compte 2, ordre COORD2) — zwilling_regler_lesen : la matrice des profils en une passe.
-- Clé NEUVE read_from["perf:zwilling_regler_lesen_1222"] = "an" (AUS par défaut). Fiche : docs/schalter/perf-zwilling-regler-lesen-1222.md.
-- ÉCRITE SEULEMENT : COORD2 la pose en staging, compare les md5, puis la prod.
--
-- CONSTAT : zwilling_regler_lesen ≈ 329 ms en prod ; au banc (PGlite, monde grossi, clés de prod) ≈ 165–180 ms, dont la
--   « matrix » ≈ 148 ms : zwilling_autonomie_stufen() (≈ 93 ms, dont zwilling_stufe5_schwelle(id) appelée ligne par ligne,
--   fonction SQL SECURITY DEFINER jamais inlinée) puis zwilling_zeile_profile(k.profile) sur chacune des 1 535 lignes du
--   catalogue (≈ 45 ms ; 130 valeurs distinctes seulement).
-- CORRECTIF (clé AN) :
--   ① zwilling_autonomie_stufen_1222() = le corps de 20261219670000 à l'octet, sauf « zwilling_stufe5_schwelle(z.id) is not
--      null » écrit en semi-jointure (exactement sa condition, 20261213775000 : ancre aufgabe_ueberfaellig / nachweis_laeuft_ab /
--      nachtrag, modul <> lohn, domaene <> geld, aucune règle de paie — z.lohnregel est la même condition) ;
--   ② zwilling_regler_lesen_1222() = le corps de 20261217200000 à l'octet, sauf la matrice : compte par (profile, stufe) puis
--      zwilling_zeile_profile une fois par groupe ; les nombres sont les mêmes sommes.
--   zwilling_autonomie_stufen() elle-même n'est PAS touchée (lue par tout le Zwilling).
-- AUS : zwilling_regler_lesen = le corps de 20261217200000 + UNE ligne en tête (l'aiguillage de la clé).
-- ROLLBACK : supabase/rollback/20261222122000_perf_zwilling_regler_lesen_1222_inverse.sql.
-- BANC : src/__tests__/c2-vitesse-serveur-1222/zwilling-regler-lesen-1222-pglite.test.js
-- =============================================================================

create or replace function public.perf_zwilling_regler_lesen_1222_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'perf:zwilling_regler_lesen_1222' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.perf_zwilling_regler_lesen_1222_an() from public, anon, authenticated;
grant execute on function public.perf_zwilling_regler_lesen_1222_an() to service_role;

-- ① zwilling_autonomie_stufen (20261219670000), Stufe 5 en semi-jointure.
create or replace function public.zwilling_autonomie_stufen_1222()
returns table (katalog_id text, stufe int, grenze int) language plpgsql stable security definer set search_path = '' as $$
declare
  v_tx boolean := public.zwilling_autopilot_tx();   -- les clés, UNE fois (comme le cache par instruction de chaque fonction)
  v_s5 boolean := public.zwilling_stufe5_tx();
  v_global int := public.zwilling_selbst_wert('global');
  v_eigene boolean := public.zwilling_selbst_eigene_an();   -- 660000 D4
  v_deckel boolean := public.zwilling_selbst_stopp_deckel_an();   -- 670000 D2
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
             when v_s5 and z.modul <> 'lohn' and z.domaene <> 'geld' and not z.lohnregel   -- C2-VITESSE-SERVEUR 1222 : zwilling_stufe5_schwelle(z.id) is not null, en semi-jointure (même condition, 20261213775000)
                  and exists (select 1 from public.zwilling_anker a where a.katalog_id = z.id
                                and ((a.art = 'regel' and a.element in ('aufgabe_ueberfaellig', 'nachweis_laeuft_ab')) or (a.art = 'modell' and a.element = 'nachtrag'))) then 5
             else 4 end as gr
      from z)
  select g.id,
         case when v_tx
           then least(coalesce(g.gesetzt,
                               case when g.art <> 'aktion' or (g.herkunft = 'inhaberin' and not v_eigene) then case when g.art = 'aktion' then 2 else 1 end end,
                               (select b.stufe from b where b.bereich = case when g.projekte then 'projekte' else g.domaene end),
                               v_global, 2),
                      g.gr,
                      case when v_deckel and (select b.stufe from b where b.bereich = case when g.projekte then 'projekte' else g.domaene end) = 1 then 1 else 5 end)   -- 670000 D2
           else least(coalesce(g.gesetzt, case when g.art = 'aktion' then 2 else 1 end), g.gr) end,
         g.gr
    from g;
end;
$$;
revoke all on function public.zwilling_autonomie_stufen_1222() from public, anon, authenticated;
grant execute on function public.zwilling_autonomie_stufen_1222() to service_role;

-- ② zwilling_regler_lesen (20261217200000), matrice par groupes.
create or replace function public.zwilling_regler_lesen_1222()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
  v_tag date := (now() at time zone 'Europe/Berlin')::date;
  v_eng boolean;
begin
  ich := public.zwilling_regler_garde();
  v_eng := public.fix_profile_sicht_1216_an() and public.zwilling_regler_leitung(ich) is null;   -- FIX-PROFILS G1 : AUS → faux, le corps d'hier
  return jsonb_build_object(
    'ziele', coalesce((select jsonb_agg(jsonb_build_object('modell', a.id, 'name', a.name, 'ist', public.zwilling_ablauf_rejeu(a.id, '{}'::jsonb, 28),
                  'soll', (select z.wert from public.zwilling_regler_soll z where z.objektiv = 'ablauf_fristgerecht:' || a.id and z.aktiv)) order by a.name)
                  from public.tagesbericht_ablaeufe a where a.archiviert_am is null), '[]'::jsonb),
    'matrix', coalesce((with z as (select public.zwilling_zeile_profile(g0.profile) pr, g0.st, g0.n   -- C2-VITESSE-SERVEUR 1222 : les profils une fois par (profile, stufe), pas par ligne du catalogue
                                    from (select k.profile, s.stufe st, count(*) n
                                            from public.zwilling_katalog k join public.zwilling_autonomie_stufen_1222() s on s.katalog_id = k.id   -- C2-VITESSE-SERVEUR 1222 : zwilling_autonomie_stufen(), Stufe 5 en semi-jointure
                                           group by k.profile, s.stufe) g0 offset 0),
                             m as (select p, z.st, sum(z.n)::bigint n from z, unnest(z.pr) p group by p, z.st)   -- C2-VITESSE-SERVEUR 1222 : mêmes comptes (somme des groupes)
                  select jsonb_agg(jsonb_build_object('profil', b, 'konten', cardinality(public.zwilling_profil_konten(b)),
                  'abwesend', case when v_eng then null else public.zwilling_profil_abwesend(b, v_tag) end, 'vertretung', (select v.vertretung from public.zwilling_vertretung v where v.profil = b),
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
                  from (select * from public.zwilling_szenario s where (s.modus = 'entwurf' and not v_eng) or s.erstellt_von = ich order by s.erstellt_am desc limit 30) s), '[]'::jsonb),
    'verlauf', coalesce((select jsonb_agg(x order by x ->> 'am' desc) from (
                  select jsonb_build_object('art', h.art, 'ziel', h.ziel, 'vorher', h.vorher, 'nachher', h.nachher, 'grund', case when v_eng then null else h.grund end,
                         'von_profil', h.von_profil, 'am', h.am) x from public.zwilling_regler_verlauf h order by h.am desc limit 40) q), '[]'::jsonb),
    'darf_regeln', public.zwilling_regler_leitung(ich) is not null,
    'darf_autonomie', coalesce(public.zwilling_regler_leitung(ich) = 'chefin', false),
    'tag', v_tag);
end;
$$;
revoke all on function public.zwilling_regler_lesen_1222() from public, anon, authenticated;
grant execute on function public.zwilling_regler_lesen_1222() to service_role;

-- zwilling_regler_lesen : le corps de 20261217200000 + l'aiguillage de la clé (première ligne).
create or replace function public.zwilling_regler_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
  v_tag date := (now() at time zone 'Europe/Berlin')::date;
  v_eng boolean;
begin
  if public.perf_zwilling_regler_lesen_1222_an() then return public.zwilling_regler_lesen_1222(); end if;   -- C2-VITESSE-SERVEUR 1222 : clé AN → la même lecture, matrice ensembliste (AUS : le corps de 20261217200000, ci-dessous)
  ich := public.zwilling_regler_garde();
  v_eng := public.fix_profile_sicht_1216_an() and public.zwilling_regler_leitung(ich) is null;   -- FIX-PROFILS G1 : AUS → faux, le corps d'hier
  return jsonb_build_object(
    'ziele', coalesce((select jsonb_agg(jsonb_build_object('modell', a.id, 'name', a.name, 'ist', public.zwilling_ablauf_rejeu(a.id, '{}'::jsonb, 28),
                  'soll', (select z.wert from public.zwilling_regler_soll z where z.objektiv = 'ablauf_fristgerecht:' || a.id and z.aktiv)) order by a.name)
                  from public.tagesbericht_ablaeufe a where a.archiviert_am is null), '[]'::jsonb),
    'matrix', coalesce((with z as (select public.zwilling_zeile_profile(k.profile) pr, s.stufe st
                                    from public.zwilling_katalog k join public.zwilling_autonomie_stufen() s on s.katalog_id = k.id),
                             m as (select p, z.st, count(*) n from z, unnest(z.pr) p group by p, z.st)
                  select jsonb_agg(jsonb_build_object('profil', b, 'konten', cardinality(public.zwilling_profil_konten(b)),
                  'abwesend', case when v_eng then null else public.zwilling_profil_abwesend(b, v_tag) end, 'vertretung', (select v.vertretung from public.zwilling_vertretung v where v.profil = b),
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
                  from (select * from public.zwilling_szenario s where (s.modus = 'entwurf' and not v_eng) or s.erstellt_von = ich order by s.erstellt_am desc limit 30) s), '[]'::jsonb),
    'verlauf', coalesce((select jsonb_agg(x order by x ->> 'am' desc) from (
                  select jsonb_build_object('art', h.art, 'ziel', h.ziel, 'vorher', h.vorher, 'nachher', h.nachher, 'grund', case when v_eng then null else h.grund end,
                         'von_profil', h.von_profil, 'am', h.am) x from public.zwilling_regler_verlauf h order by h.am desc limit 40) q), '[]'::jsonb),
    'darf_regeln', public.zwilling_regler_leitung(ich) is not null,
    'darf_autonomie', coalesce(public.zwilling_regler_leitung(ich) = 'chefin', false),
    'tag', v_tag);
end;
$$;
