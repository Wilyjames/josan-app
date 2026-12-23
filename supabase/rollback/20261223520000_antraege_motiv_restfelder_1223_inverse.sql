-- INVERSE de 20261223520000_antraege_motiv_restfelder_1223 (A3-PERSONAL, 23.12.2026). Idempotent ; aucune donnée touchée.
-- Les chemins ajoutés sortent des règles ; le motif redevient lisible comme avant.
update public.app_state_eigen_spec s
   set spec = jsonb_set(s.spec, '{ohne}', (
     select jsonb_agg(
              case when (r ? 'motiv1117') or (r #>> '{wenn,typ}' = 'krank' and r ->> 'durch' = 'state:antraege')
                   then jsonb_set(r, '{pfade}', coalesce((
                          select jsonb_agg(p order by m) from jsonb_array_elements(r -> 'pfade') with ordinality q(p, m)
                           where not (p ->> 1 in ('antragGrund', 'entscheidGrund', 'zurueckGrund', 'aenderung')
                                      or (r #>> '{wenn,typ}' = 'krank'
                                          and p ->> 1 in ('kommentar', 'begruendung', 'text', 'thema', 'notiz', 'dateien', 'rueckfrage', 'antwort')))), '[]'::jsonb))
                   else r end
              order by t.n)
       from jsonb_array_elements(s.spec -> 'ohne') with ordinality t(r, n)))
 where s.grundschluessel = 'state:antraege' and jsonb_typeof(s.spec -> 'ohne') = 'array' and jsonb_array_length(s.spec -> 'ohne') > 0;
