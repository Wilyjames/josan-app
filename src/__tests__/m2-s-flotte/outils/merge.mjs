import { basisAufbauen } from "../../droits-fuites/_basis.js";
const db = await basisAufbauen();
const r = await db.query("select x ->> 'recht' r, jsonb_array_length(x -> 'pfade') n, public.app_state_eigen_lesen_mergebar(x -> 'pfade', '{\"lesen\":true}'::jsonb) m from public.app_state_eigen_spec s, jsonb_array_elements(s.spec -> 'einsatzleitung_ohne') x where grundschluessel = 'state:fuelreq'");
console.log(r.rows);
for (const t of ['[["anfragen","*","betrag"],["anfragen","*","belegBetrag"]]', '[["anfragen","*","betrag"],["belege","*","betrag"]]', '[["anfragen","*","betrag"],["anfragen","*","ocrTickets","*","betrag"]]'])
  console.log(t, (await db.query("select public.app_state_eigen_lesen_mergebar($1::jsonb, '{\"lesen\":true}'::jsonb) m", [t])).rows[0].m);
