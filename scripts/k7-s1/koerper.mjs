// les corps des fonctions (pour classer : « contrôle visible » ou non), depuis le banc
import fs from "node:fs"; import { weltHolen } from "../planspiel-abnahme-1222/bank.mjs";
const db = await weltHolen();
const r = (await db.query(`select p.proname n, pg_get_function_identity_arguments(p.oid) i, p.prosrc s, p.provolatile v, p.proretset st, format_type(p.prorettype,null) ret, l.lanname l from pg_proc p join pg_namespace ns on ns.oid=p.pronamespace join pg_language l on l.oid=p.prolang where ns.nspname='public'`)).rows;
fs.writeFileSync(process.argv[2], JSON.stringify(r)); await db.close(); process.exit(0);
