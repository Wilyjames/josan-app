-- =============================================================================
-- 20261223154000 · C2-ANSCHLUSS-PLAN lot 3 (23.12.2026) — LE FAIT ET LE PRÉVU DES TAGESBERICHTE, EN UNE LECTURE.
-- =============================================================================
-- La ville comptait les Tagesberichte et n'en disait jamais le contenu : « tagesbericht_lesen » demande une personne à la fois.
-- Cette fonction rend, par personne, les jours écrits des p_tage derniers jours et d'aujourd'hui (Berlin) : fait et prévu, chaque texte coupé à 400 signes.
-- MÊME PORTE que tagesbericht_team : la Leitung seule (tagesbericht_konto), jamais les jours de la Geschäftsführung (tagesbericht_schreibt).
-- Un jour d'absence (Urlaub, krank, frei) n'est pas rendu du tout, et aucun statut ne sort : on ne peut donc pas en lire la raison.
-- STABLE : aucune écriture. INVERSE : supabase/rollback/20261223154000_planspiel_tagesberichte_kurz_1223_inverse.sql
-- =============================================================================
create or replace function public.planspiel_tagesberichte_kurz_1223(p_tage integer default 7)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_heute date := public.tagesbericht_heute();
begin
  if public.tagesbericht_konto() <> 'leitung' then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if p_tage is null or p_tage < 1 or p_tage > 31 then
    raise exception 'Zeitraum ungültig (1 bis 31 Tage)' using errcode = '22023';
  end if;
  return jsonb_build_object('heute', v_heute, 'personen', coalesce((
    select jsonb_agg(jsonb_build_object('profil_id', t.profil_id, 'tage', t.tage) order by t.profil_id)
      from (
        select g.profil_id,
               jsonb_agg(jsonb_build_object('datum', g.datum,
                 'erledigt', coalesce((select jsonb_agg(jsonb_build_object('thema', th.titel, 'text', left(e.erledigt, 400)) order by th.position, th.id)
                                         from public.tagesbericht_eintraege e join public.tagesbericht_themen th on th.id = e.thema_id
                                        where e.tag_id = g.id and btrim(coalesce(e.erledigt, '')) <> ''), '[]'::jsonb),
                 'geplant', case when btrim(coalesce(g.geplant, '')) <> '' then jsonb_build_array(jsonb_build_object('thema', null, 'text', left(g.geplant, 400))) else '[]'::jsonb end
                         || coalesce((select jsonb_agg(jsonb_build_object('thema', th.titel, 'text', left(e.geplant, 400)) order by th.position, th.id)
                                        from public.tagesbericht_eintraege e join public.tagesbericht_themen th on th.id = e.thema_id
                                       where e.tag_id = g.id and btrim(coalesce(e.geplant, '')) <> ''), '[]'::jsonb)) order by g.datum) as tage
          from public.tagesbericht_tage g
         where g.archiviert_am is null and g.datum between v_heute - p_tage and v_heute
           and coalesce(g.status, '') not in ('urlaub', 'krank', 'frei')
           and public.tagesbericht_schreibt(g.profil_id)
         group by g.profil_id) t), '[]'::jsonb));
end;
$$;
revoke all on function public.planspiel_tagesberichte_kurz_1223(integer) from public, anon;
grant execute on function public.planspiel_tagesberichte_kurz_1223(integer) to authenticated;
comment on function public.planspiel_tagesberichte_kurz_1223(integer) is 'Planspiel: Erledigt und Geplant der letzten Tage, nur für die Leitung, ohne Abwesenheiten (23.12.2026)';
