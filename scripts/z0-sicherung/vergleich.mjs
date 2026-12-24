// Z0 · 24.12.2026 — quelles tables l'export entier (sicherung_export_buendel) a-t-il, que le plan du Worker n'a pas, et l'inverse ?
//  Monde : PGlite + toutes les migrations, aucune donnée réelle.   node scripts/z0-sicherung/vergleich.mjs
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { SUPABASE_DEKOR, SUPABASE_STANDARDRECHTE, migrationsReihenfolge, ohneSupabaseExtension } from "../lib/migrations-bootstrap.mjs";
const DIR = "supabase/migrations", db = new PGlite({ extensions: { pgcrypto } });
await db.exec(SUPABASE_DEKOR); await db.exec(SUPABASE_STANDARDRECHTE);
for (const f of await migrationsReihenfolge(DIR)) await db.exec(ohneSupabaseExtension(fs.readFileSync(path.join(DIR, f), "utf8")));
const q = async (s) => (await db.query(s)).rows;
const buendel = Object.keys(JSON.parse((await q("select public.sicherung_export_buendel()::text t"))[0].t).tabellen);
const plan = JSON.parse((await q("select public.sicherung_export_plan()::text t"))[0].t).tabellen.map((x) => x.tabelle);
const liste = (await q("select e from public.sicherung_export_tabellen() e")).map((x) => x.e);
const ohne = (a, b) => a.filter((x) => !b.includes(x));
console.log(JSON.stringify({ buendel: buendel.length, plan: plan.length, liste: liste.length, imBuendelNichtImPlan: ohne(buendel, plan), imPlanNichtImBuendel: ohne(plan, buendel), inListeNichtImPlan: ohne(liste, plan) }, null, 1));
process.exit(0);
