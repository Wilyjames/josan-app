-- Inverse exact de 20261128400000_kraftstoff_ablehnung_einsatzleitung_maske.sql :
-- retire les 5 chemins belege[*].ablehnungen[*] de la règle 1 de einsatzleitung_ohne (la note reste).
update public.app_state_eigen_spec s
   set spec = jsonb_set(s.spec, '{einsatzleitung_ohne,0,pfade}', coalesce((
         select jsonb_agg(p order by n) from jsonb_array_elements(s.spec #> '{einsatzleitung_ohne,0,pfade}') with ordinality x(p, n)
          where not (p ->> 0 = 'belege' and p ->> 2 = 'ablehnungen')), '[]'::jsonb))
 where s.grundschluessel = 'state:fuelreq'
   and jsonb_typeof(s.spec #> '{einsatzleitung_ohne,0,pfade}') = 'array';
