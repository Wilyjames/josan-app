-- Inverse exact de 20261128400100_kraftstoff_einsatzleitung_maske_notiz_teil.sql :
-- retire les 4 chemins de la règle 1 de einsatzleitung_ohne (la note reste).
update public.app_state_eigen_spec s
   set spec = jsonb_set(s.spec, '{einsatzleitung_ohne,0,pfade}', coalesce((
         select jsonb_agg(p order by n) from jsonb_array_elements(s.spec #> '{einsatzleitung_ohne,0,pfade}') with ordinality x(p, n)
          where p not in ('["bewegungen","*","notiz"]'::jsonb, '["belege","*","ablehnungen","*","betragAngenommen"]'::jsonb,
                          '["belege","*","ersetzteDateien","*","ocrBetrag"]'::jsonb, '["belege","*","ersetzteDateien","*","ocrTickets","*","betrag"]'::jsonb)), '[]'::jsonb))
 where s.grundschluessel = 'state:fuelreq'
   and jsonb_typeof(s.spec #> '{einsatzleitung_ohne,0,pfade}') = 'array';
