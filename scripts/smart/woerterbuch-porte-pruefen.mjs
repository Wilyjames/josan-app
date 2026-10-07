// ============================================================
//  SMART v2 · LOT H — LA PORTE SQL DU WÖRTERBUCH, JUGÉE PAR LE SCHÉMA.
//  (Mémoire « le registre ment » : une migration se prouve par ce qu'elle a
//   POSÉ dans la base, jamais par le registre des migrations.)
//
//  Usage : node scripts/smart/woerterbuch-porte-pruefen.mjs <staging|production>
//  Deux faits sont lus : la permission « woerterbuch.write » du rôle
//  administrator dans role_permissions, et la branche « state:woerterbuch »
//  dans le corps de app_state_schreibbar. Sortie : POSEE, TEILWEISE ou FEHLT.
//  Le jeton ne s'imprime jamais (sql-mondes.mjs).
// ============================================================
import { sql } from "../v10/balayage/sql-mondes.mjs";
import process from "node:process";

const monde = process.argv[2];
if (!monde) { console.error("usage: <staging|production>"); process.exit(2); }

const perm = await sql(monde,
  "select count(*)::int as n from public.role_permissions where rolle = 'administrator' and permission = 'woerterbuch.write'");
const fn = await sql(monde,
  "select position('state:woerterbuch' in prosrc) > 0 as da from pg_proc where proname = 'app_state_schreibbar'");
const permDa = Array.isArray(perm) && perm[0] && Number(perm[0].n) === 1;
const fnDa = Array.isArray(fn) && fn[0] && fn[0].da === true;
const stand = permDa && fnDa ? "POSEE" : (permDa || fnDa ? "TEILWEISE" : "FEHLT");
console.log(`${monde} : ${stand} — permission ${permDa ? "da" : "fehlt"}, branche ${fnDa ? "da" : "fehlt"}`);
process.exit(stand === "POSEE" ? 0 : 1);
