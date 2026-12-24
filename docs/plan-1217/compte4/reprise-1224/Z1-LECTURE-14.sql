-- Z1, lecture n° 14 (24.12.2026), pour COORD : les deux mémoires des verdicts de protection servent-elles en production ? LECTURE SEULE, des nombres et des heures.
-- Durée : moins d'une seconde. Résultat dans Z1-LECTURE-14-ERGEBNIS.txt. Si possible deux fois, à cinq minutes d'écart.
begin transaction read only;
-- A · les verdicts gardés : combien valent encore maintenant (« gueltig »), quand ils ont été écrits
with a as materialized (select public.netz_schutz_abdruck_1223() jetzt)
select now() as lu_le, count(*) verdicts, count(*) filter (where m.abdruck = a.jetzt) gueltig, count(distinct m.abdruck) empreintes, min(m.am) plus_vieux, max(m.am) plus_neuf
  from public.netz_schutz_urteile_1223 m cross join a;
-- B · la carte de netz_eskalation_lesen : écrite quand
select id, am, now() - am as alter from public.netz_schutz_karte_gemerkt_1223;
-- C · ce dont les deux dépendent : combien d'écritures par table depuis le début des statistiques, et la dernière analyse
select relname, n_live_tup lignes, n_tup_ins ins, n_tup_upd upd, n_tup_del del, last_autovacuum, last_autoanalyze from pg_stat_user_tables
 where relname in ('tagesbericht_ablaeufe', 'tagesbericht_funktionen', 'netz_schutz_klassen', 'netz_motor_einstellungen', 'netz_echt_alles', 'netz_steuerung_versionen', 'app_config', 'netz_schutz_urteile_1223', 'netz_schutz_karte_gemerkt_1223',
   'tagesbericht_netz_vorschlaege', 'netz_motor_vorgaenge', 'netz_motor_aktionen', 'tagesbericht_zuordnungen', 'zwilling_autonomie_messung') order by 1;
rollback;
