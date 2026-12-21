-- =============================================================================
-- 20261217201400_jumeau_katalog_waisen · C8 lot K1 (REPRISE, 17.12.2026) — les 66 lignes ORPHELINES de jumeau_katalog_1216 (10 Abläufe absents
-- du code, ou pas en trop d'un Ablauf vivant) : renvois rattachés au remplaçant du code, puis lignes retirées.
-- GÉNÉRÉ par node scripts/adapt-jumeau-1216/katalog-waisen-sql.mjs. Retrait décidé par la coordination avec l'accord de la
-- Chefin (17.12) ; à jouer APRÈS 20261217201000 et 20261217201200.
-- État prod reconstruit : 1442 lignes, 534 Abläufe ; après : le catalogue du code exactement (1376 lignes).
-- ① signale_v2_plan.ablauf : 12 signaux, par égalité sur (typ, ancien pas) — une valeur déjà rattachée ou réglée à la
--    main n'est pas touchée. tagesbericht_erinnerung : sans pas (aucun pas « jedes » ; signalPlan.js ohneAblauf).
-- ② retrait : la liste EXPLICITE des 66 clés (ablauf_id, nr), chaque ligne seulement si plus rien ne la cite :
--    signale_v2_plan.ablauf, netz_motor_stufen.element, netz_schutz_klassen.element (art schritt « id#nr » ; art ablauf « id »
--    quand l'Ablauf entier part). Une ligne encore citée RESTE (notice) : rien ne pointe jamais dans le vide.
--    Les éléments « glocke:ln_klaerung » (art signal) et le texte « state:statistik_entscheidungen » de vernetzung_folgen sont
--    des noms de cloche et de table, pas des renvois au catalogue : non touchés.
-- Remplaçants (Ablauf orphelin → Ablauf du code) :
--   d4_verwaltung_einsatz_freigabe → aucun
--   ln_klaerung → d2_ln_klaerung
--   ln_roh → d2_ln_dossier_phase
--   notation_kv__3 → d2_notation_vorschlag_entscheiden
--   projekte_projekterepositoryroh → projekte_ablauf_projekt_aufsetzen
--   statistik_befunde → d4_statistik_befund
--   statistik_entscheidungen → d4_statistik_entscheidung_vorschlag
--   tagesbericht_steuerungrepository (pas en trop) → tagesbericht_steuerungrepository
--   tagesbericht_tagesberichtrepository → d2_tagesbericht_tagesbericht_schreiben
--   verwaltung_kv → d4_verwaltung_personalakte_dokument
-- Paie : aucun pas de paie lu ni écrit. Idempotente. Inverse : supabase/rollback/20261217201400_jumeau_katalog_waisen_inverse.sql (les lignes reviennent).
-- =============================================================================
do $waisen$
declare
  n_plan int := 0;
  n_weg int := 0;
  n_bleibt int := 0;
  w_abl text[];
  w_nr int[];
  w_ganz boolean[];
  w_key text[];
  zit text[] := '{}';
begin
  if to_regclass('public.jumeau_katalog_1216') is null then return; end if;

  -- ① les renvois du plan des signaux
  if to_regclass('public.signale_v2_plan') is not null then
    update public.signale_v2_plan as p set ablauf = v.neu
      from (values
        ('ln_abgelehnt', 'ln_klaerung#1', 'd2_ln_klaerung#1'::text),
        ('ln_abgelehnt_eskalation', 'ln_klaerung#1', 'd2_ln_klaerung#1'::text),
        ('ln_digital_zurueckgesetzt', 'ln_roh#4', 'd2_ln_dossier_phase#1'::text),
        ('ln_klaerung_ueberfaellig', 'ln_klaerung#1', 'd2_ln_klaerung#1'::text),
        ('ma_nachweis_eingereicht', 'verwaltung_kv#6', 'd4_verwaltung_personalakte_dokument#2'::text),
        ('nachweis_eingereicht', 'verwaltung_kv#6', 'd4_verwaltung_personalakte_dokument#2'::text),
        ('notenvorschlag_offen', 'notation_kv__3#2', 'd2_notation_vorschlag_entscheiden#2'::text),
        ('plan_lv', 'projekte_projekterepositoryroh#2', 'projekte_ablauf_lv_lose_fuehren#2'::text),
        ('statistik_daten_unvollstaendig', 'statistik_befunde#1', 'd4_statistik_befund#1'::text),
        ('stellungnahme_erinnerung', 'notation_kv__3#4', 'd2_notation_schuldfrage#1'::text),
        ('stellungnahme_ohne_antwort', 'notation_kv__3#4', 'd2_notation_schuldfrage#1'::text),
        ('tagesbericht_erinnerung', 'tagesbericht_tagesberichtrepository#1', null::text)
      ) as v (typ, alt, neu)
     where p.typ = v.typ and p.ablauf = v.alt;
    get diagnostics n_plan = row_count;
  end if;

  -- ② les lignes orphelines, une à une par la clé ; seulement si plus rien ne les cite. Chaque table citante est lue dans
  --    son propre « if » : une table absente n'est jamais nommée dans une requête exécutée (to_regclass seul dans un where
  --    ne protège pas : la relation est résolue avant).
  select array_agg(v.ablauf_id), array_agg(v.nr), array_agg(v.ganz), array_agg(v.ablauf_id || '#' || v.nr)
    into w_abl, w_nr, w_ganz, w_key
    from (values
    ('d4_verwaltung_einsatz_freigabe', 1, true),
    ('d4_verwaltung_einsatz_freigabe', 2, true),
    ('ln_klaerung', 1, true),
    ('ln_roh', 1, true),
    ('ln_roh', 2, true),
    ('ln_roh', 3, true),
    ('ln_roh', 4, true),
    ('ln_roh', 5, true),
    ('ln_roh', 6, true),
    ('ln_roh', 7, true),
    ('notation_kv__3', 1, true),
    ('notation_kv__3', 2, true),
    ('notation_kv__3', 3, true),
    ('notation_kv__3', 4, true),
    ('notation_kv__3', 5, true),
    ('notation_kv__3', 6, true),
    ('notation_kv__3', 7, true),
    ('projekte_projekterepositoryroh', 1, true),
    ('projekte_projekterepositoryroh', 2, true),
    ('projekte_projekterepositoryroh', 3, true),
    ('statistik_befunde', 1, true),
    ('statistik_befunde', 2, true),
    ('statistik_befunde', 3, true),
    ('statistik_entscheidungen', 1, true),
    ('statistik_entscheidungen', 2, true),
    ('statistik_entscheidungen', 3, true),
    ('tagesbericht_steuerungrepository', 2, false),
    ('tagesbericht_steuerungrepository', 3, false),
    ('tagesbericht_steuerungrepository', 4, false),
    ('tagesbericht_tagesberichtrepository', 1, true),
    ('tagesbericht_tagesberichtrepository', 2, true),
    ('tagesbericht_tagesberichtrepository', 3, true),
    ('tagesbericht_tagesberichtrepository', 4, true),
    ('tagesbericht_tagesberichtrepository', 5, true),
    ('tagesbericht_tagesberichtrepository', 6, true),
    ('tagesbericht_tagesberichtrepository', 7, true),
    ('verwaltung_kv', 1, true),
    ('verwaltung_kv', 2, true),
    ('verwaltung_kv', 3, true),
    ('verwaltung_kv', 4, true),
    ('verwaltung_kv', 5, true),
    ('verwaltung_kv', 6, true),
    ('verwaltung_kv', 7, true),
    ('verwaltung_kv', 8, true),
    ('verwaltung_kv', 9, true),
    ('verwaltung_kv', 10, true),
    ('verwaltung_kv', 11, true),
    ('verwaltung_kv', 12, true),
    ('verwaltung_kv', 13, true),
    ('verwaltung_kv', 14, true),
    ('verwaltung_kv', 15, true),
    ('verwaltung_kv', 16, true),
    ('verwaltung_kv', 17, true),
    ('verwaltung_kv', 18, true),
    ('verwaltung_kv', 19, true),
    ('verwaltung_kv', 20, true),
    ('verwaltung_kv', 21, true),
    ('verwaltung_kv', 22, true),
    ('verwaltung_kv', 23, true),
    ('verwaltung_kv', 24, true),
    ('verwaltung_kv', 25, true),
    ('verwaltung_kv', 26, true),
    ('verwaltung_kv', 27, true),
    ('verwaltung_kv', 28, true),
    ('verwaltung_kv', 29, true),
    ('verwaltung_kv', 30, true)
  ) as v (ablauf_id, nr, ganz);
  if to_regclass('public.signale_v2_plan') is not null then
    zit := zit || array(select u.key from unnest(w_abl, w_ganz, w_key) as u (abl, ganz, key)
      where exists (select 1 from public.signale_v2_plan p where p.ablauf = u.key or (u.ganz and split_part(p.ablauf, '#', 1) = u.abl)));
  end if;
  if to_regclass('public.netz_motor_stufen') is not null then
    zit := zit || array(select u.key from unnest(w_abl, w_ganz, w_key) as u (abl, ganz, key)
      where exists (select 1 from public.netz_motor_stufen s where (s.art = 'schritt' and s.element = u.key) or (u.ganz and s.art = 'ablauf' and s.element = u.abl)));
  end if;
  if to_regclass('public.netz_schutz_klassen') is not null then
    zit := zit || array(select u.key from unnest(w_abl, w_ganz, w_key) as u (abl, ganz, key)
      where exists (select 1 from public.netz_schutz_klassen s where (s.art = 'schritt' and s.element = u.key) or (u.ganz and s.art = 'ablauf' and s.element = u.abl)));
  end if;
  delete from public.jumeau_katalog_1216 as k using unnest(w_abl, w_nr, w_key) as v (ablauf_id, nr, key)
   where k.ablauf_id = v.ablauf_id and k.nr = v.nr
     and not (v.key = any (zit));
  get diagnostics n_weg = row_count;
  select count(*) into n_bleibt from public.jumeau_katalog_1216 k where (k.ablauf_id || '#' || k.nr) = any (zit);
  raise notice 'C8 K1 : % renvoi(s) du plan rattaché(s), % ligne(s) orpheline(s) retirée(s), % encore citée(s) gardée(s)', n_plan, n_weg, n_bleibt;
end
$waisen$;
