// Banc de la SONDE 39 — elle ne fait pas que parser : elle DÉTECTE.
// Deux fonctions semées sur un vrai moteur PostgreSQL en mémoire (PGlite) :
// l'une refermée comme le fait le correctif w477, l'autre laissée ouverte à
// PUBLIC. La sonde doit rendre rechte=2 et noch_offen_fuer_public=1.
// Aucune base distante, aucune écriture hors de la base jetable du banc.
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
const src = readFileSync("docs/AUDIT-SUPABASE-24-10/AUDIT-SONDES.sql", "utf8").split("\n");
const i = src.findIndex((l) => /^--\s*SONDE\s+39\b/.test(l));
const sql = src.slice(i).filter((l) => !/^\s*--/.test(l)).join("\n").split(/;\s*(?:\n|$)/)[0].trim();
const db = new PGlite();
await db.exec("create role authenticated; create role anon;");
// deux fonctions : une refermee (w477 fait), une laissee ouverte a PUBLIC
await db.exec(`create function f_fermee(p text) returns text language sql as $$ select p $$;
               revoke execute on function f_fermee(text) from public;
               grant execute on function f_fermee(text) to authenticated;
               create function f_ouverte(p int) returns int language sql as $$ select p $$;
               grant execute on function f_ouverte(int) to authenticated;`);
const r = await db.query(sql);
const o = r.rows[0];
console.log(JSON.stringify(o));
const attendu = o.rechte === 2 && o.noch_offen_fuer_public === 1;
console.log(attendu ? "SONDE 39 : DETECTE (rechte=2, ouverte_a_public=1)"
                    : "SONDE 39 : NE DETECTE PAS — attendu rechte=2 et ouverte_a_public=1");
process.exit(attendu ? 0 : 1);
