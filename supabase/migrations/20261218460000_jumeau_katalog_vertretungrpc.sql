-- =============================================================================
-- 20261218460000_jumeau_katalog_vertretungrpc · ROUGES 1218 (REPRISE, pose l) — DELTA après 20261216300000 et 20261216400000
-- (en prod, jamais réécrites ; liste des deltas : scripts/adapt-jumeau-1216/deltas-1218.mjs).
-- Le code : D2 relu (ef45556584) couvre le geste src/modules/tagesbericht/repository.js:531 (« Kann nicht vertreten »,
-- RPC tagesbericht_kann_nicht) par d2_tagesbericht_vertretung_absagen#1 ; l'Ablauf du scan tagesbericht_vertretungrpc (1 pas,
-- « Vertretung Rpc: Kann Nicht », jedes) n'est plus dans le catalogue du code (533 Abläufe, 1375 Schritte).
-- Sur le modèle de 20261217201400 :
--  ① signale_v2_plan.ablauf : le renvoi « tagesbericht_vertretungrpc#1 » passe au pas du code, PAR ÉGALITÉ (une valeur réglée
--    autrement n'est pas touchée) — les signaux tagesbericht_weitergabe / _entschieden (vertretung_meldet, signalPlan.js) ;
--  ② jumeau_katalog_1216 : la ligne (tagesbericht_vertretungrpc, 1) est retirée SEULEMENT si plus rien ne la cite
--    (signale_v2_plan.ablauf, netz_motor_stufen.element, netz_schutz_klassen.element : « id#1 », ou « id » pour l'Ablauf
--    entier) ; encore citée → elle RESTE (notice) : rien ne pointe jamais dans le vide.
-- Données du catalogue seulement (lues sous concept:jumeau_ablaeufe_1216) ; aucune fonction, aucun schéma, aucune paie.
-- Idempotente. Inverse : supabase/rollback/20261218460000_jumeau_katalog_vertretungrpc_inverse.sql (la ligne revient).
-- =============================================================================
do $vrpc$
declare
  n_plan int := 0;
  n_weg int := 0;
  zitiert boolean := false;
begin
  if to_regclass('public.jumeau_katalog_1216') is null then return; end if;

  -- ① le renvoi du plan des signaux
  if to_regclass('public.signale_v2_plan') is not null then
    update public.signale_v2_plan as p set ablauf = 'd2_tagesbericht_vertretung_absagen#1'
     where p.ablauf = 'tagesbericht_vertretungrpc#1';
    get diagnostics n_plan = row_count;
  end if;

  -- ② la ligne, seulement si plus rien ne la cite (chaque table dans son propre « if »)
  if to_regclass('public.signale_v2_plan') is not null then
    zitiert := zitiert or exists (select 1 from public.signale_v2_plan p
      where p.ablauf = 'tagesbericht_vertretungrpc#1' or split_part(p.ablauf, '#', 1) = 'tagesbericht_vertretungrpc');
  end if;
  if to_regclass('public.netz_motor_stufen') is not null then
    zitiert := zitiert or exists (select 1 from public.netz_motor_stufen s
      where (s.art = 'schritt' and s.element = 'tagesbericht_vertretungrpc#1') or (s.art = 'ablauf' and s.element = 'tagesbericht_vertretungrpc'));
  end if;
  if to_regclass('public.netz_schutz_klassen') is not null then
    zitiert := zitiert or exists (select 1 from public.netz_schutz_klassen s
      where (s.art = 'schritt' and s.element = 'tagesbericht_vertretungrpc#1') or (s.art = 'ablauf' and s.element = 'tagesbericht_vertretungrpc'));
  end if;
  if not zitiert then
    delete from public.jumeau_katalog_1216 k where k.ablauf_id = 'tagesbericht_vertretungrpc' and k.nr = 1;
    get diagnostics n_weg = row_count;
  end if;
  raise notice 'ROUGES 1218 : % renvoi(s) du plan rattaché(s), % ligne(s) retirée(s)%', n_plan, n_weg,
    case when zitiert then ', ligne encore citée gardée' else '' end;
end
$vrpc$;
