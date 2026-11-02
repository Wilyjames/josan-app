// Verification PAR L'EFFET de 20261009150000, en LECTURE SEULE, sur les deux mondes.
// Aucune ecriture : trois SELECT.
import { sql } from "./sql-mondes.mjs";

let manque = 0;
const dire = (ok, txt) => { if (!ok) manque++; console.log(`  ${ok ? "OUI" : "NON"}  ${txt}`); };

for (const monde of ["staging", "production"]) {
  console.log(`\n${monde} :`);
  const lohn = await sql(monde, "select rolle::text as r from public.role_permissions where permission = 'lohn.select' and rolle::text in ('statistiker','projektmanager')");
  dire(lohn.length === 0, `statistiker et projektmanager ne portent plus lohn.select (restants : ${lohn.map((x) => x.r).join(", ") || "aucun"})`);
  const pk = await sql(monde, "select rolle::text as r from public.role_permissions where permission = 'personalkosten.select' order by 1");
  dire(pk.length === 2, `personalkosten.select porte par : ${pk.map((x) => x.r).join(", ") || "PERSONNE"}`);
  const def = await sql(monde, "select pg_get_functiondef('public.app_state_lesbar(text)'::regprocedure) as d");
  dire(/state:lohnkosten/.test(String(def[0]?.d || "")), "app_state_lesbar ouvre state:lohnkosten a part");
}
console.log(manque ? `\n${manque} point(s) NON.` : "\nTout est en place dans les deux mondes.");
process.exit(manque ? 1 : 0);
