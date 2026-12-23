-- =============================================================================
-- C2-KONZEPT-RECHTE (23.12.2026) — LES FAITS DU ZWILLING POUR LES 13 AUTRES PROFILS DU BUREAU, EN LECTURE SEULE.
-- =============================================================================
-- CONSTAT : planspiel_fassung_fakten (20261222160100, C2-LUECKEN-A) est à la direction. Un autre profil n'avait donc AUCUN Fall dans la ville,
--   même pas les siens ; et zwilling_fakten_lesen, qui les lui donne dans l'app, écrit (elle marque chaque fait comme « sonné »).
-- CE FICHIER : une fonction STABLE (PostgreSQL y refuse toute écriture directe), la même forme que celle de la direction, et EXACTEMENT les
--   faits que zwilling_fakten_lesen rend à ce compte : à son profil, ou à un profil qu'il remplace ce jour (jamais un fait protégé), ouverts.
--   Aucun droit neuf. `meldungen` : seulement sa propre cloche, par sorte, le nombre et la dernière date ; aucun texte.
-- Aucune table, aucune donnée. INVERSE : supabase/rollback/20261222152100_planspiel_fassung_fakten_meine_1223_inverse.sql
-- BANC : src/modules/planspielFassung/direkt/__tests__/rechte-pglite.test.js
-- =============================================================================
create or replace function public.planspiel_fassung_fakten_meine_1223()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich   uuid;
  meine text[];
  vertr text[];
begin
  if not public.planspiel_buero_aktiv_1223() then
    raise exception 'Nur für das Büro' using errcode = '42501';
  end if;
  ich := public.zwilling_zustand_garde();
  meine := public.zwilling_verteil_profile(ich);
  vertr := coalesce((select array_agg(e ->> 'profil')
                       from jsonb_array_elements(public.zwilling_vertreten_von(ich, (now() at time zone 'Europe/Berlin')::date)) e), '{}'::text[]);
  return jsonb_build_object(
    'gelesen_am', now(),
    'nur_meine', true,
    'fakten', (select coalesce(jsonb_agg(jsonb_build_object('id', m.id, 'regel', m.regel, 'titel', m.titel, 'daten', m.daten, 'frist', m.frist, 'schwere', m.schwere,
                 'inhaber', to_jsonb(m.inhaber), 'offen', m.offen, 'erste_am', m.erste_am, 'letzte_am', m.letzte_am, 'gemeldet_am', m.gemeldet_am, 'gesperrt', false) order by m.id), '[]'::jsonb)
                 from (select z.*, k.profile as kp from public.zwilling_fakten z left join public.zwilling_katalog k on k.id = z.katalog_id
                        where z.offen and (z.quelle in ('netz', 'ereignis') or z.letzte_am > now() - interval '24 hours')) m
                where (m.inhaber && meine)
                   or (not m.geschuetzt and m.inhaber && vertr)
                   or (not m.geschuetzt and m.kp is not null and public.zwilling_zeile_profile(m.kp) && (meine || vertr))),
    'meldungen', (select coalesce(jsonb_object_agg(n.typ, jsonb_build_object('n', n.n, 'letzte', n.letzte)), '{}'::jsonb)
                    from (select x.typ, count(*)::int n, max(x.created_at) letzte from public.notifications x
                           where x.empfaenger_id = ich and x.typ is not null and x.created_at > now() - interval '30 days' group by x.typ) n));
end
$$;
revoke all on function public.planspiel_fassung_fakten_meine_1223() from public, anon;
grant execute on function public.planspiel_fassung_fakten_meine_1223() to authenticated;
comment on function public.planspiel_fassung_fakten_meine_1223() is
  'Planspiel im Direktbetrieb (1223): die offenen Fakten des eigenen Profils, wie zwilling_fakten_lesen, aber ohne etwas zu schreiben.';
