-- SRV2-SCHNELL (24.12.2026) : LECTURE SEULE, pour COORD2. Le texte de neuf fonctions et de quatre déclencheurs de la production, différents d'une base montée depuis le dépôt.
-- Seulement du code, aucune donnée. Le résultat va dans prets/SRV2-SCHNELL-textes-prod.txt.
select p.oid::regprocedure::text as nom, pg_get_functiondef(p.oid) as texte
  from pg_proc p where p.pronamespace = 'public'::regnamespace
   and p.proname in ('app_state_ma_projektion', 'audit_g6_funktionen_aus_spur', 'dokumente_kopf_stand_folgen', 'netz_cockpit_teil', 'v2_erinnerungen_zurueckgezogen',
                     'zwilling_auftrag_ja', 'zwilling_auftrag_unklar_klaeren', 'zwilling_ja_garde', 'zwilling_ja_zeile')
union all
select 'trigger ' || t.tgname, pg_get_triggerdef(t.oid) from pg_trigger t
 where t.tgrelid = 'public.app_state'::regclass and t.tgname in ('trg_95_kv_spiegel', 'trg_95_kv_spiegel_weg', 'trg_96_kv_lese_form', 'trg_96_kv_lese_form_weg')
 order by 1;
