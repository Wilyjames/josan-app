// SRV2-SCHNELL — rejoue dans un vrai PostgreSQL 17.6 les lectures relevées dans l'app montée (même double PostgREST que le banc), chaque lecture distincte seule.
//   PG_MODUL=<…> node scripts/srv2-schnell/wieder17.mjs <relevé.json> --db neu2 [--mal 5]   → les plus lentes : fonction, moitié, pire, taille, écrans
import fs from "node:fs";
import { KONTEN } from "../r33/boot-bank/welt.mjs";
import { PgRest } from "../r33/boot-bank/pgrest.mjs";
const pg = (await import(process.env.PG_MODUL || "pg")).default;
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const db = arg("db", "neu2"), MAL = Number(arg("mal", 5));
const c = new pg.Client({ host: "127.0.0.1", port: Number(process.env.PGPORT || 5499), user: "postgres", database: db }); await c.connect();
const seele = { query: (s, p) => c.query(s, p), exec: (s) => c.query(s) };
seele.transaction = async (fn) => { await c.query("begin"); try { const r = await fn(seele); await c.query("rollback"); return r; } catch (e) { await c.query("rollback"); throw e; } };   // toujours annulé : une mesure ne laisse rien
const rest = new PgRest(seele, new Map(KONTEN.map((k) => [k.email, k])));
const roh = JSON.parse(fs.readFileSync(process.argv[2])), je = new Map();
for (const [drole, l] of Object.entries(roh)) {
  const konto = KONTEN.find((k) => k.drole === drole), a = await rest.behandeln({ method: "POST", url: "https://bank/auth/v1/token?grant_type=password", headers: {}, body: JSON.stringify({ email: konto.email, password: (await import("../r33/boot-bank/welt.mjs")).PASSWORT }) });
  const jeton = JSON.parse(a.body).access_token; if (!jeton) throw new Error("connexion : " + a.body);
  const vu = new Map(); for (const r of l) { if (!/\/rest\/v1\//.test(r.url) || !["GET", "POST"].includes(r.m)) continue; const k = r.m + r.url + (r.body || ""); if (vu.has(k)) { vu.get(k).vues.add(r.vue); continue; } vu.set(k, { ...r, vues: new Set([r.vue]) }); }
  for (const r of vu.values()) {
    const name = new URL(r.url).pathname.replace("/rest/v1/", ""), t = []; let s = 0, n = 0;
    for (let i = 0; i < MAL; i++) { const v = performance.now(); const x = await rest.behandeln({ method: r.m, url: r.url, body: r.body, headers: { authorization: "Bearer " + jeton, accept: r.accept || "*/*", prefer: r.prefer || "" } }); t.push(performance.now() - v); s = x.status; n = String(x.body || "").length; if (t[0] < 15 && i > 0) break; }
    t.sort((x, y) => x - y); const e = je.get(name) || { max: 0, wer: "", n: 0, s, vues: new Set(), anz: 0, bsp: "" }; e.anz++; const m = t[Math.floor(t.length / 2)];
    if (m > e.max) { e.max = m; e.wer = drole; e.n = n; e.s = s; e.bsp = decodeURIComponent(new URL(r.url).search).slice(0, 110) + " " + String(r.body || "").slice(0, 90); } for (const v of r.vues) e.vues.add(v); je.set(name, e);
  }
}
for (const [n, e] of [...je].sort((a, b) => b[1].max - a[1].max).slice(0, Number(arg("top", 30)))) console.log(e.max.toFixed(0).padStart(6), "ms", n.padEnd(46), String(e.s), String(e.n).padStart(8), e.wer.padEnd(13), [...e.vues].slice(0, 5).join(","), "|", e.bsp);
await c.end(); process.exit(0);
