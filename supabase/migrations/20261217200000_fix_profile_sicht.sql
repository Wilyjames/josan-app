-- =============================================================================
-- 20261217200000 · REPRISE 16.12.2026, renuméroté le 17.12 (C7) — FIX-PROFILS LOT 1 · clé `fix:profile_sicht_1216` (AUS par défaut). Audit 2, G1.
-- =============================================================================
-- « Regler & Simulation » : la lecture (zwilling_regler_lesen) est ouverte à tout le bureau (garde : un profil Büro) et rend
-- à chacun qui est absent aujourd'hui (matrix[].abwesend), le texte libre `grund` des réglages de la Leitung, et les
-- Szenarien en brouillon des autres (intitulés « Abwesend: … »).
--  ① public.fix_profile_sicht_1216_an() → boolean : read_from["fix:profile_sicht_1216"] = "an" (absente, autre valeur : faux).
--  ② zwilling_regler_lesen = corps de 20261214120800 (regler_schnell, en prod — sa dernière définition) + la condition v_eng (clé AN ET l'appelant n'est pas la Leitung au sens
--     de zwilling_regler_leitung — l'union des profils, décision de REPRISE) : `abwesend` → null, `grund` → null, Szenarien
--     → les siens seulement. La Leitung lit tout, comme hier. Clé AUS : v_eng est faux — la même sortie qu'aujourd'hui.
-- Aucune table, aucune donnée, aucun droit, aucun DELETE, aucun DROP, aucune paie. Le client (même clé) ne monte plus la carte
-- Regler hors Leitung (src/lib/fixProfileSicht1216.js).
-- INVERSE : supabase/rollback/20261217200000_fix_profile_sicht_inverse.sql (le corps de 20261214120800 à l'octet ; la fonction
-- ① laissée en place, inerte).
-- =============================================================================

create or replace function public.fix_profile_sicht_1216_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select c.value ->> 'fix:profile_sicht_1216' = 'an' from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.fix_profile_sicht_1216_an() from public, anon;
grant execute on function public.fix_profile_sicht_1216_an() to authenticated, service_role;

do $fp1$
begin
  if to_regprocedure('public.zwilling_regler_lesen()') is not null then
    execute $f1$
create or replace function public.zwilling_regler_lesen()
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
$f1$;
  end if;
end
$fp1$;
