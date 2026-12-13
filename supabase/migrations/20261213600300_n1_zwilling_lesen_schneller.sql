-- =============================================================================
-- N1 (13.12.2026, lot réseau) — LES PLUS LENTES DU BALAYAGE (n1-netz-balayage-pglite, 241 fonctions × 20 comptes),
-- MÊME SORTIE, MOINS DE TRAVAIL. Mesures sur le modèle PGlite (1535 lignes de catalogue), détail : rapport N1.
--  ① zwilling_regler_lesen (moy. 649 ms, max 895) : la « matrix » recalculait, pour CHACUN des 15 profils du Büro, les
--     1535 lignes du catalogue (zwilling_zeile_profile + zwilling_autonomie_stufe), soit 2 × 15 × 1535 appels. Elle les
--     calcule maintenant UNE fois par ligne, puis compte par profil. Mêmes fonctions appelées, même ordre, même sortie
--     (« zeilen » bigint, « stufen » null quand le profil n'a aucune ligne) — banc d'égalité avant/après.
--  ② zwilling_autonomie_lesen (moy. 120 ms) : zwilling_autonomie_verlauf lit zwilling_autonomie_messung PAR LIGNE du
--     catalogue (katalog_id = …, am >= now() - 28 jours) sans index : la table grossit à chaque action exécutée, chaque
--     lecture la parcourait 1535 fois. Index (katalog_id, am). Aucun corps changé.
-- Additive : aucune table, aucune donnée, aucun droit changé. Inverse : supabase/rollback/ (le corps d'avant, l'index
-- retiré — aucune donnée effacée).
-- =============================================================================

do $n1$
begin
  if to_regprocedure('public.zwilling_regler_lesen()') is not null then
    execute $f1$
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
    'matrix', coalesce((with z as (select public.zwilling_zeile_profile(k.profile) pr, public.zwilling_autonomie_stufe(k.id) st
                                    from public.zwilling_katalog k),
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
$f1$;
  end if;
  if to_regclass('public.zwilling_autonomie_messung') is not null then
    execute 'create index if not exists zwilling_autonomie_messung_katalog_am_idx on public.zwilling_autonomie_messung (katalog_id, am)';
  end if;
end
$n1$;
