-- A3-PERSONAL · 23.12.2026 · LECTURE SEULE pour COORD2. Rend UN SEUL NOMBRE, aucun nom, aucun texte, aucun motif.
-- Question : combien de lignes des anciennes archives du journal portent le motif d'une demande d'absence ?
--   0 = rien à cacher ; plus de 0 = QM peut encore lire ces motifs dans les vieilles archives.
-- Une ligne présente deux fois (journal et archive) compte une fois.
begin transaction read only;
with quelle as (
  select case when a.value like '{"t20_ausgelagert"%' then e.value else a.value end as value
    from public.app_state a
    left join archiv.eventlog_kv_tage e on e.key = a.key
   where a.key like 'state:eventlog%'
), text_da as materialized (
  select value from quelle
   where left(ltrim(value), 1) in ('[', '{') and (value like '%antraege%' or value like '%urlaub_storniert%' or value like '%zeitbefund_abwesenheit%')
), zeile as (
  select z from text_da, jsonb_path_query(value::jsonb,
    'strict $.** ? (@.type() == "object" && (@.domaene == "antraege" || @.aktion == "urlaub_storniert" || @.aktion == "zeitbefund_abwesenheit"))', silent => true) z
)
select count(distinct coalesce(z ->> 'id', md5(z::text))) as zeilen_mit_motiv
  from zeile
 where exists (select 1 from jsonb_path_query(z, 'strict $.** ? (@.type() == "object").keyvalue() ? (@.key == "grund" || @.key == "antragGrund" || @.key == "entscheidGrund" || @.key == "zurueckGrund" || @.key == "begruendung" || @.key == "kommentar")', silent => true) f
                where btrim(coalesce(f ->> 'value', '')) <> '');
rollback;
