-- =============================================================================
-- 20261222188000 · C4-PROGNOSE (23.12.2026, compte 4, ligne 44 du contrat direct) — la porte de lecture du Bauer « kom » (Z_kom).
-- ÉCRITE SEULEMENT : COORD2 la pose en staging, puis en prod.
--
-- POURQUOI. Le Bauer montre « Vorhersage gegen Ist ». Cinq de ses tables sont fermées au client (zwilling_kette_woche, son
--   historique de corrections, zwilling_prognose_woche, zwilling_fakten, zwilling_fakt_klingel) et `notifications` ne montre à
--   chacun que sa propre cloche. La lecture existante des faits (zwilling_fakten_lesen) ÉCRIT (elle marque « a sonné ») :
--   interdite pour regarder.
-- QUOI. Une fonction, STABLE (elle ne peut rien écrire). Elle rend des nombres, des dates et des codes de règle ou de type :
--   ni nom, ni compte, ni titre, ni texte, ni motif, ni montant.
-- DROITS. Bureau actif : la chaîne de l'heure et ses prévisions (déjà ouvertes au bureau par zwilling_kette_woche_lesen et
--   zwilling_lernen_lesen). Direction seule (zwilling_regler_leitung) : les comptes sur les avertissements et les Mitteilungen
--   de tout le monde ; pour les autres « fakten » et « meldungen » valent null, et « leitung » vaut false.
-- LA PAIE RESTE DEHORS : une règle ou un type « lohn », « gehalt », « vorschuss » ne sort pas ; seul un oui/non dit qu'il y en a.
-- INVERSE : supabase/rollback/20261222188000_planspiel_kom_lesen_1223_inverse.sql. REJOUABLE.
-- BANC : src/modules/planspielFassung/direkt/__tests__/kom-pglite.test.js
-- =============================================================================

create or replace function public.planspiel_kom_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid := auth.uid();
  v_leitung boolean;
  v_fakten jsonb;
  v_lohn boolean;
  v_meld jsonb;
begin
  if ich is null or cardinality(public.zwilling_konto_profile(ich)) = 0 then
    raise exception 'Nur für das Büro' using errcode = '42501';
  end if;
  v_leitung := public.zwilling_regler_leitung(ich) is not null;
  if v_leitung then
    -- [regel, herkunft, offen, ende, frist, erste_am, geschlossen_am, Zahl der Klingeln, erste Klingel]
    select coalesce(jsonb_agg(jsonb_build_array(f.regel, f.herkunft, f.offen, f.ende, f.frist, f.erste_am, f.geschlossen_am, k.n, k.erste) order by f.erste_am, f.id), '[]'::jsonb)
      into v_fakten
      from public.zwilling_fakten f
      left join (select fakt_id, count(*)::int n, min(am) erste from public.zwilling_fakt_klingel group by fakt_id) k on k.fakt_id = f.id
     where coalesce(f.regel, '') !~* '(lohn|vorschuss|gehalt)' and f.herkunft !~* '(lohn|vorschuss|gehalt)';
    v_lohn := exists (select 1 from public.zwilling_fakten f where coalesce(f.regel, '') ~* '(lohn|vorschuss|gehalt)' or f.herkunft ~* '(lohn|vorschuss|gehalt)');
    -- une ligne par type, une par urgence, une en tout, et une par (type, urgence) pour l'urgence la plus fréquente d'un type
    with m as (
      select n.typ, n.prioritaet::text prio, n.created_at, n.gelesen_am, n.zurueckgezogen_am, n.bestaetigt_am, n.abgelehnt_am, n.deadline
        from public.notifications n where n.typ !~* '(lohn|vorschuss|gehalt)' and n.typ <> 'chat_nachricht'
    ), g as (
      select grouping(m.typ) gt, grouping(m.prio) gp, m.typ, m.prio, count(*)::int n, count(m.gelesen_am)::int gelesen, count(m.zurueckgezogen_am)::int zurueck,
             count(*) filter (where m.gelesen_am is null and m.zurueckgezogen_am is null and m.bestaetigt_am is null and m.abgelehnt_am is null)::int ohne,
             percentile_cont(0.5) within group (order by (extract(epoch from m.gelesen_am - m.created_at) / 3600)::float8) med,
             count(m.bestaetigt_am)::int bestaetigt, count(m.abgelehnt_am)::int abgelehnt, count(m.deadline)::int mit_frist, min(m.created_at) von, max(m.created_at) bis
        from m group by grouping sets ((m.typ), (m.prio), (m.typ, m.prio), ())
    )
    select jsonb_build_object(
        'alle', (select to_jsonb(x) - 'gt' - 'gp' - 'typ' - 'prio' from g x where x.gt = 1 and x.gp = 1),
        'prio', coalesce((select jsonb_object_agg(x.prio, jsonb_build_array(x.n, x.gelesen, x.zurueck, x.ohne, x.med)) from g x where x.gt = 1 and x.gp = 0), '{}'::jsonb),
        'arten', coalesce((select jsonb_agg(jsonb_build_array(x.typ, (select y.prio from g y where y.gt = 0 and y.gp = 0 and y.typ = x.typ
                     order by y.n desc, array_position(array['kritisch', 'wichtig', 'info'], y.prio) limit 1), x.n, x.gelesen, x.zurueck, x.ohne, x.med) order by x.n desc, x.typ)
                   from g x where x.gt = 0 and x.gp = 1), '[]'::jsonb))
      into v_meld;
  end if;
  return jsonb_build_object(
    'kette', coalesce((select jsonb_agg(jsonb_build_array(w.montag, w.glied, w.stunden, w.geschrieben_am) order by w.montag, w.glied) from public.zwilling_kette_woche w), '[]'::jsonb),
    'korr', coalesce((select jsonb_agg(jsonb_build_array(v.montag, v.glied, v.vorher, v.nachher, v.am) order by v.am, v.nr) from public.zwilling_kette_woche_verlauf v), '[]'::jsonb),
    'fest', coalesce((select jsonb_agg(jsonb_build_array(p.montag, p.glied, p.stunden, p.geschrieben_am) order by p.montag, p.glied) from public.zwilling_prognose_woche p), '[]'::jsonb),
    'leitung', v_leitung, 'fakten', v_fakten, 'lohn_aussen', v_lohn, 'meldungen', v_meld);
end;
$$;
comment on function public.planspiel_kom_lesen() is
  'C4 (23.12.2026) : lecture seule pour le Planspiel (Z_kom) : chaîne de l''heure, prévisions, et pour la direction les comptes sur avertissements et Mitteilungen. Nombres, dates et codes ; ni nom, ni texte, ni paie.';
revoke all on function public.planspiel_kom_lesen() from public, anon, authenticated;
grant execute on function public.planspiel_kom_lesen() to authenticated, service_role;
