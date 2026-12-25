-- Lecture seule : pourquoi des ordres « faellig » de niveau 4 restent là (aucun nom).
select geste,
       count(*)                                                                   as ordres,
       count(*) filter (where ergebnis ? 'fakt_fehlt_seit')                       as fait_disparu_note,
       min((ergebnis ->> 'fakt_fehlt_seit')::timestamptz)                         as note_depuis,
       count(*) filter (where (ergebnis ->> 'fakt_fehlt_seit')::timestamptz < now() - interval '24 hours') as devrait_etre_ferme,
       min(einspruch_bis)                                                         as delai_fini_depuis
  from public.zwilling_auftraege
 where status = 'faellig' and stufe = 4
 group by geste order by ordres desc;
