// SRV2-SCHNELL — l'ouverture du Leitwerk, relevée dans l'app montée (scripts/planspiel-direkt-1223/anfragen.mjs), rejouée dans un vrai PostgreSQL 17.6.
//   PG_MODUL=<…> node scripts/srv2-schnell/leitwerk17.mjs <relevé.json> --db lw [--drole chefin] [--mal 3] [--becken 10] [--weg 60]
// 1. chaque demande seule : temps de base par fonction, somme (ce qui occupe la base).  2. toutes ensemble, au rythme relevé, bassin de connexions comme l'API : durée vue par l'app.
import fs from "node:fs";
import { KONTEN, PASSWORT } from "../r33/boot-bank/welt.mjs";
import { PgRest } from "../r33/boot-bank/pgrest.mjs";
const pg = (await import(process.env.PG_MODUL || "pg")).default;
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const db = arg("db", "lw"), MAL = Number(arg("mal", 3)), BECKEN = Number(arg("becken", 10)), konto = KONTEN.find((k) => k.drole === arg("drole", "chefin"));
const roh = JSON.parse(fs.readFileSync(process.argv[2])).filter((r) => /\/rest\/v1\//.test(r.url));
for (const r of roh) if (r.url[0] === "/") r.url = "https://bank" + r.url;
const konten = new Map(KONTEN.map((k) => [k.email, k]));
const neu = async () => {
  const c = new pg.Client({ host: "127.0.0.1", port: Number(process.env.PGPORT || 5499), user: "postgres", database: db }); await c.connect();
  const s = { query: (q, p) => c.query(q, p), exec: (q) => c.query(q) };
  s.transaction = async (fn) => { await c.query("begin"); try { return await fn(s); } finally { await c.query("rollback"); } };   // toujours annulé
  const rest = new PgRest(s, konten), a = await rest.behandeln({ method: "POST", url: "https://bank/auth/v1/token?grant_type=password", headers: {}, body: JSON.stringify({ email: konto.email, password: PASSWORT }) });
  const jeton = JSON.parse(a.body).access_token;
  return { c, ruf: async (r) => { const v = performance.now(), x = await rest.behandeln({ method: r.m, url: r.url, body: r.body, headers: { authorization: "Bearer " + jeton, accept: r.accept || "*/*" } }); return { ms: performance.now() - v, s: x.status, n: String(x.body || "").length }; } };
};
const name = (r) => new URL(r.url).pathname.replace("/rest/v1/", "").replace("rpc/", "");
const q = (t, p) => { const s = [...t].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(s.length * p))]; };
const eins = await neu(), je = new Map();
for (let i = 0; i < MAL; i++) for (const r of roh) { const x = await eins.ruf(r); (r.t0 ||= []).push(x.ms); r.s = x.s; r.n = x.n; }
for (const r of roh) { const e = je.get(name(r)) || { n: 0, sum: 0, max: 0, b: 0, s: new Set(), ganz: [] }; const m = q(r.t0, 0.5); e.n++; e.sum += m; if (m > e.max) { e.max = m; e.bsp = String(r.body || new URL(r.url).search).slice(0, 90); } e.b += r.n; e.s.add(r.s); je.set(name(r), e); }
const becken = await Promise.all(Array.from({ length: BECKEN }, neu)), frei = [...becken], schlange = [], WEG = Number(arg("weg", 60));
const nimm = () => (frei.length ? Promise.resolve(frei.pop()) : new Promise((f) => schlange.push(f))), gib = (x) => (schlange.length ? schlange.shift()(x) : frei.push(x));
const a = performance.now(); let ende = 0;
await Promise.all(roh.map(async (r) => { await new Promise((f) => setTimeout(f, r.t)); const v = performance.now(), x = await nimm(); await x.ruf(r); gib(x); const d = performance.now() - v + WEG; je.get(name(r)).ganz.push(d); ende = Math.max(ende, performance.now() - a); }));
const alle = [...je.values()].reduce((s, e) => s + e.sum, 0);
console.log(`== ${db} · ${konto.drole} · ${roh.length} demandes · base seule ${(alle / 1000).toFixed(2)} s · ensemble (bassin ${BECKEN}) finies à ${(ende / 1000).toFixed(1)} s`);
console.log("somme ms   part  appels  pire seul | ensemble moitié  pire   octets  fonction");
for (const [n, e] of [...je].sort((x, y) => y[1].sum - x[1].sum).slice(0, Number(arg("top", 30)))) console.log(e.sum.toFixed(0).padStart(8), (100 * e.sum / alle).toFixed(0).padStart(5) + "%", String(e.n).padStart(7), e.max.toFixed(0).padStart(10), "|", q(e.ganz, 0.5).toFixed(0).padStart(15), Math.max(...e.ganz).toFixed(0).padStart(5), String(e.b).padStart(8), "", n, [...e.s].join("/"), "|", e.bsp);
process.exit(0);
