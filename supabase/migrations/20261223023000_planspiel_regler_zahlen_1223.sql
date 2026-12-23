-- =============================================================================
-- PLANSPIEL, DIREKT (C2-PLAN-EINSTELLEN, 23.12.2026) — DIE UHR, DIE GRENZEN UND DIE WARTENDEN AUFTRÄGE, in EINER Lesung.
-- Warum : ces tables n'ont aucune lecture directe (revoke), et zwilling_auftraege_lesen ne rend que les 200 derniers Aufträge : compter
-- cette liste donnerait un total faux dès le 201e. « Alle Einstellungen » a besoin des totaux.
-- Rend : réglages du Netz et leur version, les deux horloges, les niveaux posés à la main avec leur raison, et des NOMBRES d'Aufträge
--   (par état, niveau, geste, Ablauf). Jamais un nom, un compte, un brouillon, un objet, un montant.
-- STABLE, lecture seule, Geschäftsführung ou Administrator (42501 sinon). Aucune table neuve, aucune fonction redéfinie.
-- Inverse : supabase/rollback/20261223023000_planspiel_regler_zahlen_1223_inverse.sql
-- =============================================================================
create or replace function public.planspiel_regler_zahlen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid := auth.uid();
begin
  if ich is null or not public.zwilling_darf_regeln(ich) then
    raise exception 'Nur Geschäftsführung oder Administrator' using errcode = '42501';
  end if;
  return jsonb_build_object(
    'netz', jsonb_build_object(
      'einstellungen', (select jsonb_build_object('werte', e.werte, 'version', e.version, 'geaendert_am', e.geaendert_am, 'grund', e.grund)
                          from public.netz_motor_einstellungen e order by e.id limit 1),
      'stufenZeilen', (select count(*) from public.netz_motor_stufen),
      'uhr', (select jsonb_build_object('an_seit', u.an_seit, 'echt_seit', u.echt_seit, 'letzter_lauf', u.letzter_lauf, 'letzter_modus', u.letzter_modus, 'letzte_zaehler', u.letzte_zaehler)
                from public.netz_motor_uhr u limit 1)),
    'selbst', coalesce((select jsonb_agg(jsonb_build_object('bereich', s.bereich, 'stufe', s.stufe, 'grund', s.grund, 'am', s.am) order by s.id)
                          from public.zwilling_selbststaendigkeit s), '[]'::jsonb),
    'uhr', (select jsonb_build_object('an_seit', a.an_seit, 'letzter_lauf', a.letzter_lauf, 'letzte_zaehler', a.letzte_zaehler)
              from public.zwilling_autopilot_uhr a limit 1),
    'auftraege', (
      select jsonb_build_object(
        'status', coalesce((select jsonb_agg(to_jsonb(x) order by x.n desc, x.status) from (select a.status, count(*) n, min(a.erstellt_am) von, max(a.erstellt_am) bis from public.zwilling_auftraege a group by 1) x), '[]'::jsonb),
        'stufe', coalesce((select jsonb_agg(to_jsonb(x) order by x.stufe, x.status) from (select a.stufe, a.status, count(*) n from public.zwilling_auftraege a group by 1, 2) x), '[]'::jsonb),
        'geste', coalesce((select jsonb_agg(to_jsonb(x) order by x.n desc, x.geste, x.status) from (select a.geste, a.status, count(*) n from public.zwilling_auftraege a group by 1, 2 order by 3 desc, 1, 2 limit 40) x), '[]'::jsonb),
        'ablauf', coalesce((select jsonb_agg(to_jsonb(x) order by x.n desc, x.ablauf) from (select a.ablauf, count(*) n from public.zwilling_auftraege a group by 1 order by 2 desc, 1 limit 30) x), '[]'::jsonb),
        'ablaufStatus', coalesce((select jsonb_agg(to_jsonb(x) order by x.n desc, x.ablauf, x.status, x.stufe) from (select a.ablauf, a.status, a.stufe, count(*) n from public.zwilling_auftraege a group by 1, 2, 3) x), '[]'::jsonb),
        'entschieden', (select count(*) from public.zwilling_auftraege a where a.entschieden_am is not null),
        'ausgefuehrt', (select count(*) from public.zwilling_auftraege a where a.ausgefuehrt_am is not null),
        'einspruch', jsonb_build_object('bis', (select max(a.einspruch_bis) from public.zwilling_auftraege a)))),
    'gelesen_am', now());
end;
$$;
revoke all on function public.planspiel_regler_zahlen() from public, anon;
grant execute on function public.planspiel_regler_zahlen() to authenticated, service_role;
comment on function public.planspiel_regler_zahlen() is
  'Planspiel direkt (23.12.2026) : horloges et réglages du Netz, niveaux posés à la main, Aufträge en nombres seulement ; Geschäftsführung ou Administrator ; lecture seule.';
