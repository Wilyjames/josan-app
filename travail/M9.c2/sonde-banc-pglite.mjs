import fs from "node:fs";
import { PGlite } from "/home/user/josan-app/node_modules/@electric-sql/pglite/dist/index.js";
const db = new PGlite();
await db.exec(`create table public.app_state (key text primary key, value text, version int default 1);
create table public.kraftstoff_beleg_stellvertretend (id uuid primary key, aktion text, transaktion_id text, am timestamptz);
create function public.app_state_schalter_an(text) returns boolean language sql as 'select true';`);
const P = ["00000000-0000-4000-8000-000000000001","00000000-0000-4000-8000-000000000002","00000000-0000-4000-8000-000000000003","00000000-0000-4000-8000-000000000004","00000000-0000-4000-8000-000000000005"];
// 1 : hochladen appliqué ; 2 : hochladen sur tx-b, puis 3 : ersetzen appliqué (2 = überholt) ; 4 : entfernen orphelin à 23:30Z (jour de Berlin = lendemain) ; 5 : hochladen orphelin
await db.query(`insert into public.kraftstoff_beleg_stellvertretend values
 ($1,'hochladen','tx-a','2026-11-20T10:00Z'),($2,'hochladen','tx-b','2026-11-21T10:00Z'),($3,'ersetzen','tx-b','2026-11-22T10:00Z'),
 ($4,'entfernen','tx-c','2026-11-22T23:30Z'),($5,'hochladen','tx-d','2026-11-23T10:00Z')`, P);
const fuel = { belege: [
  { id: "b-a", transaktionId: "tx-a", stellvertretend: { protokollId: P[0] } },
  { id: "b-b", transaktionId: "tx-b", stellvertretend: { protokollId: P[2] }, ersetzteDateien: [{ dateiId: "d-old", protokollId: P[2] }] },
  { id: "b-c", transaktionId: "tx-c", status: "eingereicht" } ] };
await db.query("insert into public.app_state (key, value) values ('state:fuelreq', $1)", [JSON.stringify(fuel)]);
const sql = fs.readFileSync(process.argv[2], "utf8");
const res = await db.exec(sql);
for (const r of res) if (r.rows && r.rows.length) console.log(JSON.stringify(r.rows));
