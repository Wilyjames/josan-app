// Écrit le corps de la fonction SQL signal_namen_1223 depuis signalName.js (la seule source). Sans argument : l'affiche. Aucune base.
import { alleNamen } from "../../src/modules/signale1216/signalName.js";
import { fileURLToPath } from "node:url";
const t = (s) => `'${String(s).replace(/'/g, "''")}'`;
export const namenSql = () => `create or replace function public.signal_namen_1223()
returns table (typ text, name text, auskunft boolean) language sql immutable set search_path to 'public', 'pg_temp' as $$
  values
${alleNamen().map((n) => `    (${t(n.typ)}, ${t(n.name)}, ${n.auskunft})`).join(",\n")}
$$;
revoke all on function public.signal_namen_1223() from public, anon, authenticated;`;
if (process.argv[1] === fileURLToPath(import.meta.url)) console.log(namenSql());
