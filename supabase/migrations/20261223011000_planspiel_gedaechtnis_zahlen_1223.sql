-- =============================================================================
-- PLANSPIEL, DIREKT (C2-PS-KONZEPT-ENTSCHEIDUNG-2, 23.12.2026) — DAS GEDÄCHTNIS DER ENTSCHEIDUNGEN, in EINER Lesung.
-- Warum : les tables zwilling_* et netz_motor_* n'ont pas de lecture directe, et aucune porte de l'app ne rend ces comptes.
-- Rend des NOMBRES, des dates et des états : Meldungen gelöst/offen, prévision de la semaine et stunden je Glied, Aufträge des Zwillings,
--   changements de Stufe, horloge et réglages du moteur, exécutions des 28 derniers jours par domaine.
--   Jamais un nom, un titre, un objet, un destinataire, un motif, un montant ; le Lohn n'est que compté avec le reste.
-- STABLE, lecture seule, Geschäftsführung ou Administrator (42501 sinon). Aucune table neuve, aucune fonction redéfinie.
-- Inverse : supabase/rollback/20261223011000_planspiel_gedaechtnis_zahlen_1223_inverse.sql
-- =============================================================================
create or replace function public.planspiel_gedaechtnis_zahlen(p_montag date default null)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid := auth.uid();
  heute date := (now() at time zone 'Europe/Berlin')::date;
  montag_ date := coalesce(p_montag, date_trunc('week', now() at time zone 'Europe/Berlin')::date);
begin
  if ich is null or not public.zwilling_darf_regeln(ich) then
    raise exception 'Nur Geschäftsführung oder Administrator' using errcode = '42501';
  end if;
  return jsonb_build_object(
    'fakten', (select jsonb_build_object('n', count(*), 'seit', min(f.erste_am), 'offen', count(*) filter (where f.offen), 'zu', count(*) filter (where not f.offen),
        'mitteTage', percentile_disc(0.5) within group (order by floor(extract(epoch from coalesce(f.geschlossen_am, f.letzte_am) - f.erste_am) / 86400)) filter (where not f.offen),
        'offenMitteTage', percentile_disc(0.5) within group (order by floor(extract(epoch from now() - f.erste_am) / 86400)) filter (where f.offen),
        'offenUeber7', count(*) filter (where f.offen and f.erste_am < now() - interval '7 days'),
        'offenAelteste', max(floor(extract(epoch from now() - f.erste_am) / 86400)) filter (where f.offen),
        'mitFrist', count(*) filter (where f.offen and f.frist is not null), 'fristVorbei', count(*) filter (where f.offen and f.frist < heute),
        'ende', (select coalesce(jsonb_object_agg(e.k, e.n), '{}'::jsonb) from (select coalesce(z.ende, 'ohne') k, count(*) n from public.zwilling_fakten z where not z.offen group by 1) e),
        'schwere', (select coalesce(jsonb_object_agg(e.k, e.n), '{}'::jsonb) from (select coalesce(z.schwere, 'ohne') k, count(*) n from public.zwilling_fakten z where z.offen group by 1) e))
      from public.zwilling_fakten f),
    'vor', jsonb_build_object(
      'prognose', (select coalesce(jsonb_agg(jsonb_build_array(p.montag, p.glied, p.stunden, p.geschrieben_am) order by p.glied), '[]'::jsonb) from public.zwilling_prognose_woche p where p.montag = montag_),
      'ist', (select coalesce(jsonb_agg(jsonb_build_array(w.montag, w.g) order by w.montag), '[]'::jsonb) from (
          select k.montag, jsonb_object_agg(k.glied, k.stunden) g from public.zwilling_kette_woche k where k.montag < montag_ and k.montag >= montag_ - 56 group by k.montag) w),
      'korrekturen', (select count(*) from public.zwilling_kette_woche_verlauf)),
    'auftraege', (select jsonb_build_object('n', count(*), 'von', min(a.erstellt_am), 'bis', max(a.erstellt_am), 'ausgefuehrt', count(a.ausgefuehrt_am), 'entschieden', count(a.entschieden_am),
        'rueck', count(a.rueckgaengig_am), 'jaUngueltig', count(*) filter (where a.status = 'verworfen' and a.entschieden_am is not null), 'ergebnis', count(a.ergebnis),
        'status', (select coalesce(jsonb_object_agg(e.k, e.n), '{}'::jsonb) from (select z.status k, count(*) n from public.zwilling_auftraege z group by 1) e),
        'stufe', (select coalesce(jsonb_object_agg(e.k, e.n), '{}'::jsonb) from (select z.stufe k, count(*) n from public.zwilling_auftraege z group by 1) e),
        'ablauf', (select coalesce(jsonb_agg(jsonb_build_array(e.a, d.domaene, e.n) order by e.n desc, e.a), '[]'::jsonb) from (select z.ablauf a, count(*) n from public.zwilling_auftraege z group by 1 order by 2 desc, 1 limit 12) e left join public.zwilling_ablauf_domaene d on d.ablauf_id = e.a),
        'einspruch', (select coalesce(jsonb_agg(jsonb_build_array(e.ablauf, d.domaene, e.stufe, e.erstellt_am, e.einspruch_bis) order by e.einspruch_bis), '[]'::jsonb) from (select z.* from public.zwilling_auftraege z where z.status = 'einspruch_frist' order by z.einspruch_bis limit 5) e left join public.zwilling_ablauf_domaene d on d.ablauf_id = e.ablauf))
      from public.zwilling_auftraege a),
    'regler', (select jsonb_build_object('n', count(*), 'letzte', max(r.am),
        'art', (select coalesce(jsonb_object_agg(e.k, e.n), '{}'::jsonb) from (select z.art k, count(*) n from public.zwilling_regler_verlauf z group by 1) e),
        'wechsel', (select coalesce(jsonb_agg(jsonb_build_array(e.v, e.w, e.n) order by e.n desc, e.v, e.w), '[]'::jsonb) from (
            select z.vorher ->> 'stufe' v, z.nachher ->> 'stufe' w, count(*) n from public.zwilling_regler_verlauf z where z.art = 'autonomie' group by 1, 2 order by 3 desc limit 6) e),
        'ohnePerson', count(*) filter (where r.von is null))
      from public.zwilling_regler_verlauf r),
    'uhr', (select jsonb_build_object('anSeit', u.an_seit, 'letzterLauf', u.letzter_lauf, 'zaehler', u.letzte_zaehler) from public.zwilling_autopilot_uhr u where u.id = 1),
    'seite', (select coalesce(jsonb_object_agg(s.bereich, jsonb_build_array(s.stufe, s.am)), '{}'::jsonb) from (select distinct on (x.bereich) x.bereich, x.stufe, x.am from public.zwilling_selbststaendigkeit x order by x.bereich, x.id desc) s),
    'motor', (select public.netz_motor_werte() || jsonb_build_object('version', e.version, 'seit', e.geaendert_am, 'aenderungen', (select count(*) from public.netz_motor_einstellungen_verlauf)) from public.netz_motor_einstellungen e where e.id = 1),
    'spur', (select coalesce(jsonb_agg(jsonb_build_array(s.am, s.art, s.anzahl) order by s.am desc), '[]'::jsonb) from (select x.am, x.art, x.anzahl from public.komm_autopilot_1214_spur x order by x.am desc limit 3) s),
    'messung', (select coalesce(jsonb_object_agg(m.b, jsonb_build_array(m.a, m.k, m.f)), '{}'::jsonb) from (
        select public.zwilling_selbst_bereich(x.katalog_id) b, count(*) filter (where x.ergebnis = 'ausgefuehrt') a, count(*) filter (where x.ergebnis = 'korrigiert') k, count(*) filter (where x.ergebnis = 'fehler') f
          from public.zwilling_autonomie_messung x where x.am > now() - interval '28 days' group by 1) m where m.b is not null),
    'ablaeufe', (select coalesce(jsonb_object_agg(d.ablauf_id, jsonb_build_array(s.stufe, k.deckel, d.domaene)), '{}'::jsonb) from public.zwilling_ablauf_domaene d
        left join public.zwilling_ablauf_stufe s on s.ablauf_id = d.ablauf_id left join public.zwilling_ablauf_deckel k on k.ablauf_id = d.ablauf_id),
    'vertretung', (select coalesce(jsonb_object_agg(v.profil, v.vertretung), '{}'::jsonb) from public.zwilling_vertretung v),
    'traeger', (select coalesce(jsonb_object_agg(t.profil, t.n), '{}'::jsonb) from (select x.profil, count(distinct x.konto) n from public.zwilling_profil_traeger x where x.entfernt_am is null group by 1) t),
    'entscheidungen', jsonb_build_object('zwilling_entscheidungen', (select count(*) from public.zwilling_entscheidungen), 'ln_entscheidungen', (select count(*) from public.ln_entscheidungen),
        'statistik_entscheidungen', (select count(*) from public.statistik_entscheidungen), 'autopilot_planung_spur', (select count(*) from public.autopilot_planung_spur)),
    'gelesen_am', now());
end;
$$;
revoke all on function public.planspiel_gedaechtnis_zahlen(date) from public, anon;
grant execute on function public.planspiel_gedaechtnis_zahlen(date) to authenticated, service_role;
comment on function public.planspiel_gedaechtnis_zahlen(date) is
  'Planspiel direkt (23.12.2026) : la mémoire des décisions en nombres, dates et états seulement ; Geschäftsführung ou Administrator ; lecture seule.';
