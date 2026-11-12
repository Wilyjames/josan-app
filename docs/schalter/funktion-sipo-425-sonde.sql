-- =============================================================================
-- SONDE « comptage n°2 » — interrupteur read_from["funktion.sipo_425"] (HOTFIX Sipo ⇒ 425, 12.11.2026)
-- LECTURE SEULE : un seul SELECT, aucune écriture, aucun verrou. À lancer en staging puis en prod,
-- AVANT l'allumage puis APRÈS (≥ 5 min, le temps que les clients relisent read_from).
-- Une ligne par mesure : (mesure, valeur). Aucun nom, aucune donnée de paie : des nombres seulement.
--
-- Écritures reconnues (comme funktionsCode) — Sipo : « 100 … », SIPO, SI, SICHERUNGSPOSTEN, ASP ;
-- 425 : « 425 … », WS HFE, HFE, WSHFE.
-- La liste d'un salarié = la Zuordnung de la Verwaltung (state:verwaltung.maFunktionen[id]) si elle
-- existe, sinon sa fiche (app:stammdaten.mitarbeiter[].funktionen) — la règle de funktionenVon.
-- =============================================================================
with
cfg as (
  select value -> 'funktion.sipo_425' as schalter from public.app_config where key = 'read_from'
),
vw as (
  select coalesce((value::jsonb) -> 'maFunktionen', '{}'::jsonb) as karte
    from public.app_state where key = 'state:verwaltung'
),
sd as (
  select coalesce((value::jsonb) -> 'mitarbeiter', '[]'::jsonb) as liste
    from public.app_state where key = 'app:stammdaten'
),
ma as (   -- la liste effective de chaque salarié (Zuordnung d'abord, fiche sinon)
  select m ->> 'id' as id,
         case when jsonb_typeof((select karte from vw) -> (m ->> 'id')) = 'array'
              then (select karte from vw) -> (m ->> 'id')
              else coalesce(m -> 'funktionen', '[]'::jsonb) end as fn
    from sd, jsonb_array_elements(sd.liste) m
   where jsonb_typeof(m) = 'object'
),
flag as (
  select id,
         exists (select 1 from jsonb_array_elements_text(case when jsonb_typeof(fn) = 'array' then fn else '[]'::jsonb end) f
                  where upper(btrim(f)) ~ '^(100( |$)|SIPO|SI$|SICHERUNGSPOSTEN|ASP$)') as sipo,
         exists (select 1 from jsonb_array_elements_text(case when jsonb_typeof(fn) = 'array' then fn else '[]'::jsonb end) f
                  where upper(btrim(f)) ~ '^(425( |$)|WS HFE$|HFE$|WSHFE$)') as hfe
    from ma
),
tab as (   -- les tables (si la Zuordnung y est aussi) : ma_funktionen, une ligne par (salarié, fonction)
  select mitarbeiter_id,
         bool_or(upper(btrim(funktion)) ~ '^(100( |$)|SIPO|SI$|SICHERUNGSPOSTEN|ASP$)') as sipo,
         bool_or(upper(btrim(funktion)) ~ '^(425( |$)|WS HFE$|HFE$|WSHFE$)') as hfe
    from public.ma_funktionen group by mitarbeiter_id
)
select 'a_schalter' as mesure, coalesce((select schalter #>> '{}' from cfg), '(absent)') as valeur
union all select 'b_salaries_total',           count(*)::text from flag
union all select 'c_sipo_sans_425 (règle touche)', count(*) filter (where sipo and not hfe)::text from flag
union all select 'd_sipo_avec_425_brut',        count(*) filter (where sipo and hfe)::text from flag
union all select 'e_425_brut_sans_sipo',        count(*) filter (where hfe and not sipo)::text from flag
union all select 'f_425_brut_total',            count(*) filter (where hfe)::text from flag
union all select 'g_table_sipo_sans_425',       count(*) filter (where sipo and not hfe)::text from tab
union all select 'h_table_425_total',           count(*) filter (where hfe)::text from tab
union all select 'i_empreinte_zuordnung',       coalesce((select md5(karte::text) from vw), '(absent)')
union all select 'j_empreinte_fiches_fn',       coalesce((select md5(string_agg(id || ':' || fn::text, '|' order by id)) from ma), '(absent)');
-- ATTENDU
--   AVANT l'allumage : a = (absent) ; c = N (nombre de Sipo sans 425) ; f = F ; h = H ; i, j = deux empreintes.
--   APRÈS l'allumage : a = ein ; b, c, d, e, f, g, h, i, j STRICTEMENT IDENTIQUES à AVANT
--     (la règle est dérivée à la lecture : RIEN n'est écrit ; si f, h, i ou j bougent sans
--     saisie humaine entre-temps, c'est une écriture → éteindre et le signaler).
--   Effet visible attendu (hors SQL) : les N salariés de « c » apparaissent avec « 425 WS HFE ·
--   automatisch (Sipo) » et ne sortent plus en violet sur une Schicht 425 (rouvrir le plan).
-- RETOUR : update public.app_config set value = value - 'funktion.sipo_425' where key = 'read_from';
