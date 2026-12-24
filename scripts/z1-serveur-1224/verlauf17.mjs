// Z1, audit du serveur (24.12.2026) : verlauf_seite_brut avant et après, mêmes pages au caractère, par tirage au sort, sur deux bases PostgreSQL 17 au même contenu.
//   PG_MODUL=<…/pg/lib/index.js> node scripts/z1-serveur-1224/verlauf17.mjs --db vor,nach [--n 400] [--samen 1]
// Le journal doit porter des lignes « verlauf » (données inventées), dont plusieurs à la même heure exacte.
import { KONTEN } from "../r33/boot-bank/welt.mjs";
const pg = (await import(process.env.PG_MODUL || "pg")).default;
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
let s = Number(arg("samen", 1)); const zufall = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
const eins = (a) => a[Math.floor(zufall() * a.length)];
const C = []; for (const d of arg("db", "vor,nach").split(",")) { const c = new pg.Client({ host: "127.0.0.1", port: Number(process.env.PGPORT || 5499), user: "postgres", database: d }); await c.connect(); C.push(c); }
const beide = (sql, p) => Promise.all(C.map(async (c) => { const a = performance.now(); try { const r = await c.query(sql, p); return { rows: r.rows, ms: performance.now() - a }; } catch (e) { return { rows: [{ f: e.code + e.message }], ms: 0 }; } }));
const zeilen = (await C[0].query("select id, am::text am, domaene, ref_text from public.event_log where quelle_key = 'verlauf' order by random() limit 300")).rows;
const DOM = [null, null, null, ...new Set(zeilen.map((z) => z.domaene)), "gibts_nicht"];
let n = 0, ungleich = 0, voll = 0, leer = 0; const T = {};
for (let i = 0; i < Number(arg("n", 400)); i++) {
  const k = eins(KONTEN), z = eins(zeilen), y = eins(zeilen);
  const p = [eins(DOM), zufall() < 0.7 ? eins([z.am, "2000-01-01", "2026-12-10"]) : null, zufall() < 0.3 ? y.am : null, zufall() < 0.1 ? z.ref_text : null, null, null, eins([500, 500, 500, 200, 50, 1, 0, 9999, null])];
  if (zufall() < 0.4) { p[4] = y.am; if (zufall() < 0.9) p[5] = y.id; }
  await beide("begin"); await beide("select set_config('role','authenticated',true), set_config('request.jwt.claims',$1,true)", [JSON.stringify({ sub: k.id, role: "authenticated" })]);
  const r = await beide("select t::text t, current_setting('enable_bitmapscan') b from public.verlauf_seite_brut($1,$2,$3,$4,$5,$6,$7) t", p); await beide("rollback");
  const a = JSON.stringify(r[0].rows), b = JSON.stringify(r[1].rows); n++; if (a !== b) { ungleich++; if (ungleich < 6) console.log("≠", k.drole, JSON.stringify(p), r[0].rows.length, r[1].rows.length, a.slice(0, 120), b.slice(0, 120)); }
  if (r[0].rows.length >= 200) voll++; if (!r[0].rows.length) leer++;
  const t = T[k.drole] ??= [0, 0, 0]; t[0]++; t[1] += r[0].ms; t[2] += r[1].ms;
}
console.log(`${n} pages comparées, ${ungleich} différences ; ${voll} de 200 lignes ou plus, ${leer} vides`);
console.log(Object.entries(T).map(([k, t]) => `${k} ${Math.round(t[1] / t[0])} → ${Math.round(t[2] / t[0])} ms`).join(" · "));
for (const c of C) await c.end(); process.exit(ungleich ? 1 : 0);
