// ============================================================
//  K4 · 23.12.2026 — DOKUMENTE IM DIREKTEN PLANSPIEL : der Prüfstand ohne Bildschirm.
//  Base PGlite entièrement INVENTÉE (welt.mjs + woche.mjs), aucun réseau. Deux copies séparées des modules de l'app :
//  « stadt » lit (la direction), « geraet » écrit dans un autre fil (téléphone ou bureau). Ainsi une valeur gardée en mémoire par la ville ne passe pas pour lue.
//  Forme reprise de docs/plan-1217/planspiel-direkt-1223/ausfuhr/kern.mjs (bus).
// ============================================================
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { Worker } from "node:worker_threads";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";

const WURZEL = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../.."); process.chdir(WURZEL);
const { weltBauen, KONTEN, PASSWORT, LESETUER_STAGING } = await import("../r33/boot-bank/welt.mjs");
const { PgRest } = await import("../r33/boot-bank/pgrest.mjs");
const { wocheBauen } = await import("../planspiel-abnahme-1222/woche.mjs");
const TMP = path.resolve(process.env.BANK_TMP || "/tmp/planspiel-abnahme");
export { KONTEN };

async function welt() {
  const h = crypto.createHash("sha1").update("k4" + new Date().toDateString());
  for (const f of fs.readdirSync("supabase/migrations").sort()) h.update(f + fs.statSync(path.join("supabase/migrations", f)).size);
  for (const f of ["scripts/r33/boot-bank/welt.mjs", "scripts/planspiel-abnahme-1222/woche.mjs", "src/lib/demoData.js"]) h.update(fs.readFileSync(f));
  const datei = path.join(TMP, `welt-k4-${h.digest("hex").slice(0, 12)}.tar`);
  if (fs.existsSync(datei)) return new PGlite({ extensions: { pgcrypto }, loadDataDir: new Blob([fs.readFileSync(datei)]) });
  const { db, tags } = await weltBauen({ lesetuer: LESETUER_STAGING }); await wocheBauen(db, { tags, konten: KONTEN });
  fs.mkdirSync(TMP, { recursive: true }); fs.writeFileSync(datei, Buffer.from(await (await db.dumpDataDir("none")).arrayBuffer()));
  return db;
}

/** @param karte { clé: 'an' } en plus de celles du monde */
export async function dienstStarten({ karte = {} } = {}) {
  const db = await welt(); await db.waitReady;
  const da = (await db.query("select value from public.app_config where key='read_from'")).rows[0].value;
  await db.query("update public.app_config set value=$1::jsonb where key='read_from'", [JSON.stringify({ ...da, ...karte })]);
  const rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k]))), http4 = {};
  const srv = http.createServer((q, a) => { let b = ""; q.on("data", (x) => (b += x)); q.on("end", async () => {
    let r; try { r = await rest.behandeln({ method: q.method, url: "https://bank.supabase.co" + q.url, headers: q.headers, body: b || null }); } catch (e) { r = { status: 500, body: JSON.stringify({ message: String(e.message) }) }; }
    if (r.status >= 400) { const k = `${r.status} ${q.url.split("?")[0]} ${String(r.body || "").slice(0, 160)}`; http4[k] = (http4[k] || 0) + 1; }
    a.writeHead(r.status, { "content-type": "application/json", ...(r.headers || {}) }); a.end([204, 304].includes(r.status) ? undefined : r.body); }); });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  const o = { port: srv.address().port, wurzel: WURZEL, tmp: TMP, passwort: PASSWORT };
  const w = new Worker(new URL("./haelfte.mjs", import.meta.url), { workerData: { k4: { ...o, name: "geraet" } } }), warten = new Map(); let nr = 0;
  await new Promise((ok, no) => { w.once("message", ok); w.once("error", no); });
  w.on("message", (m) => { const p = warten.get(m.nr); if (!p) return; warten.delete(m.nr); if (m.fehler) p.no(new Error(m.fehler)); else p.ok(m.r); });
  /** Un geste sur l'appareil : `fn` est envoyée en texte, elle reçoit (L, an, sb, x). */
  const geraet = (fn, x = null) => new Promise((ok, no) => { warten.set(++nr, { ok, no }); w.postMessage({ nr, text: `return (${fn.toString()})(L, an, sb, x)`, x }); });
  const stadt = await (await import("./haelfte.mjs")).haelfte({ ...o, name: "stadt" });
  const lies = async (k) => { const v = ((await db.query("select value from public.app_state where key=$1", [k])).rows[0] || {}).value; return typeof v === "string" ? JSON.parse(v) : v; };
  const schreib = (k, v) => db.query("update public.app_state set value=$2, version=version+1 where key=$1", [k, JSON.stringify(v)]);
  return { db, http4, stadt, geraet, lies, schreib, zu: async () => { await w.terminate(); await stadt.zu(); srv.close(); await db.close(); } };
}
