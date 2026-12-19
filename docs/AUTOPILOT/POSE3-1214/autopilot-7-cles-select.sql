-- =============================================================================
--  POSE 3 · AUTO-1214 — les 7 clés de l'autopilote : le MÊME SELECT, joué AVANT et APRÈS l'allumage. LECTURE SEULE.
--  Aucune écriture, aucun DELETE, aucune donnée personnelle, aucune donnée de paie lue. À jouer en rôle postgres
--  (éditeur SQL) : autopilot_darf/autopilot_stufe sont réservées à service_role.
--  Les 7 clés : zwilling:autopilot_1214 (maîtresse) + autopilot:plan_1214, autopilot:terrain_1214, autopilot:geld_1214,
--  autopilot:res_1214, autopilot:verw_1214, autopilot:komm_1214 (= "an"). Jamais lohn ni paie (aucune clé ; grenze lohn 1).
--  komm : sa propre fonction komm_autopilot_1214_an() vient de 20261214190000 (AUTO-KOMM) ; si elle manque,
--  la colonne komm_an dit « migration 190000 absente » et rien ne casse.
--  Vérifié en PGlite (14.12, UTC et Europe/Berlin) sur la tête POSE 3 9aa6f2ba71, avec et sans 20261214190000.
-- =============================================================================

-- ① AVANT (clés absentes ou ≠ "an") — attendu :
--   cles = 0 sur 7 ; netz, plan, terrain, ln, geld, res, verw, komm : stufe 4, darf 00000 ; lohn, paie : stufe NULL, darf 00000 ;
--   komm_an = false (ou « migration 190000 absente »)
-- ② APRÈS (les 7 clés = "an") — attendu :
--   cles = 7 sur 7 ; netz, plan, terrain, geld, res, verw, komm : stufe 4, darf 11110 ; ln : stufe 4, darf 00000 ;
--   lohn, paie : stufe NULL, darf 00000 ; komm_an = true
--   (darf = autopilot_darf(domaine, n) pour n = 1..5 ; « 11110 » = jusqu'au niveau 4 compris, jamais le 5)

select coalesce(sum(((c.value ->> k) = 'an')::int), 0) || ' sur 7' as cles
  from public.app_config c
 cross join unnest(array['zwilling:autopilot_1214', 'autopilot:plan_1214', 'autopilot:terrain_1214', 'autopilot:geld_1214',
                         'autopilot:res_1214', 'autopilot:verw_1214', 'autopilot:komm_1214']) k
 where c.key = 'read_from';

select d.nr, d.domaene, public.autopilot_stufe(d.domaene) as stufe,
       concat(public.autopilot_darf(d.domaene, 1)::int, public.autopilot_darf(d.domaene, 2)::int, public.autopilot_darf(d.domaene, 3)::int,
              public.autopilot_darf(d.domaene, 4)::int, public.autopilot_darf(d.domaene, 5)::int) as darf
  from unnest(array['netz', 'plan', 'terrain', 'ln', 'geld', 'res', 'verw', 'komm', 'lohn', 'paie']) with ordinality as d(domaene, nr)
 order by d.nr;

select case when to_regprocedure('public.komm_autopilot_1214_an()') is null then 'migration 190000 absente'
            else substring(query_to_xml('select public.komm_autopilot_1214_an() as a', false, false, '')::text from '<a>([a-z]+)</a>') end as komm_an;   -- appel dynamique : sans 190000, rien à résoudre
