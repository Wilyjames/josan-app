-- =============================================================================
-- 20261223020000 · C2-PLAN-MOTOR (23.12.2026, compte 2) — le Planspiel en direct lit la mémoire du Zwilling en une seule lecture.
-- ÉCRITE SEULEMENT : COORD2 la pose en staging, puis en prod.
--
-- CONSTAT : la maquette lisait zwilling_auftraege, zwilling_fakten, zwilling_regler_verlauf, zwilling_kette_woche et
--   zwilling_selbststaendigkeit avec le compte du serveur. Une session de l'app n'y a pas droit (42501), et les fonctions existantes ne
--   suffisent pas : zwilling_auftraege_lesen s'arrête à 200, zwilling_regler_lesen à 40, zwilling_fakten_lesen ÉCRIT et tait les cas fermés.
-- CE QUI EST RENDU : des comptes seulement (par état, par sorte, par règle), les heures par Bahnhof et par semaine, la règle en vigueur par
--   Bereich. Aucune personne, aucun montant, aucun contenu d'un cas.
-- LECTURE SEULE. Garde : zwilling_regler_garde (Büro, Regler AN), puis la direction (zwilling_regler_leitung).
-- Fonction neuve, appelée par le seul Planspiel en direct : rien ne change pour l'app d'aujourd'hui.
-- ROLLBACK : supabase/rollback/20261223020000_planspiel_motoren_lesen_1223_inverse.sql.
-- BANC : src/modules/planspielFassung/direkt/__tests__/motorenlesen-pglite.test.js
-- =============================================================================
create or replace function public.planspiel_motoren_lesen_1223()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
begin
  ich := public.zwilling_regler_garde();
  if public.zwilling_regler_leitung(ich) is null then
    raise exception 'Nur für die Geschäftsführung' using errcode = '42501';
  end if;
  return jsonb_build_object(
    'auftraege', coalesce((select jsonb_agg(to_jsonb(x) order by x.n desc, x.status, x.stufe, x.geste) from (
        select a.status, a.stufe, a.geste, count(*)::int as n, min(a.erstellt_am) as von, max(a.erstellt_am) as bis,
               count(a.entschieden_am)::int as entschieden, count(a.ausgefuehrt_am)::int as ausgefuehrt
          from public.zwilling_auftraege a group by a.status, a.stufe, a.geste) x), '[]'::jsonb),
    'regler', coalesce((select jsonb_agg(to_jsonb(x) order by x.n desc, x.art) from (
        select v.art, count(*)::int as n, max(v.am) as zuletzt from public.zwilling_regler_verlauf v group by v.art) x), '[]'::jsonb),
    'geloest', (select jsonb_build_object('zahl', count(*)::int,
        'mitte_tage', (select d.t[array_length(d.t, 1) / 2 + 1] from (
            select array_agg(q.t order by q.t) as t from (select extract(epoch from f.letzte_am - f.erste_am)::float8 / 86400 as t
              from public.zwilling_fakten f where not f.offen and f.letzte_am >= f.erste_am) q) d),
        'je_regel', coalesce((select jsonb_agg(to_jsonb(x) order by x.n desc, x.regel) from (
            select g.regel, count(*)::int as n from public.zwilling_fakten g where not g.offen group by g.regel) x), '[]'::jsonb))
        from public.zwilling_fakten z where not z.offen),
    'entscheidungen', (select count(*)::int from public.zwilling_entscheidungen e where e.entschieden_am is not null),
    'kette', coalesce((select jsonb_agg(jsonb_build_object('montag', w.montag, 'glied', w.glied, 'stunden', w.stunden) order by w.montag, w.glied)
        from public.zwilling_kette_woche w), '[]'::jsonb),
    'selbst', coalesce((select jsonb_agg(jsonb_build_object('bereich', s.bereich, 'stufe', s.stufe, 'am', s.am, 'grund', s.grund) order by s.id) from (
        select distinct on (t.bereich) t.* from public.zwilling_selbststaendigkeit t order by t.bereich, t.version desc) s), '[]'::jsonb));
end;
$$;
revoke all on function public.planspiel_motoren_lesen_1223() from public, anon;
grant execute on function public.planspiel_motoren_lesen_1223() to authenticated, service_role;
comment on function public.planspiel_motoren_lesen_1223() is 'Planspiel, direkt: Vorschläge, Einstellungen, gelöste Fälle (nur Zahlen), Stunden je Bahnhof, Regel je Bereich. Nur Geschäftsführung, nur lesen.';
