import { createRequire } from "node:module"; const pg = createRequire("/tmp/claude-0/s/783197278975/scratchpad/pg17/x.js")("pg");
export const W = process.env.G1_W || "/tmp/claude-0/s/783197278975/scratchpad/w/"; export const S = "/tmp/claude-0/s/783197278975/scratchpad/pg17/";
export const auf = async (db, o = {}) => { const c = new pg.Client({ host: "127.0.0.1", port: 5499, user: "postgres", database: db, ...o }); await c.connect(); c.on("notice", (n) => console.log("  NOTICE", n.message.slice(0, 200))); return c; };
export const admin = async (s) => { const c = await auf("postgres"); await c.query(s); await c.end(); };
export const zeit = async (n, f) => { const t = performance.now(); const r = await f(); console.log(`  ${n}: ${((performance.now() - t) / 1000).toFixed(1)} s`); return r; };
/** Chaque table de chaque schéma de l'app : lignes et empreinte ; chaque séquence : sa valeur. */
export async function abdruck(c) {
  const o = {}; const t = (await c.query("select n.nspname s, c.relname t from pg_class c join pg_namespace n on n.oid=c.relnamespace where c.relkind in ('r','p') and not c.relispartition and n.nspname in ('public','archiv','auth','vault','cron','storage') order by 1,2")).rows;
  for (const x of t) { const r = (await c.query(`select count(*)::int n, md5(coalesce(string_agg(x, chr(10) order by x), '')) m from (select to_jsonb(t)::text x from ${x.s}."${x.t}" t) q`)).rows[0]; o[`${x.s}.${x.t}`] = [r.n, r.m]; }
  for (const x of (await c.query("select schemaname s, sequencename t from pg_sequences where schemaname in ('public','archiv')")).rows) { const r = (await c.query(`select last_value + case when is_called then 1 else 0 end v from ${x.s}."${x.t}"`)).rows[0]; o[`seq ${x.s}.${x.t}`] = [Number(r.v), ""]; }
  return o;
}
export function vergleich(a, b) { const l = []; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const x = a[k] || [0, "fehlt"], y = b[k] || [0, "fehlt"]; if (k.startsWith("seq ") ? x[0] > y[0] : x[0] !== y[0] || x[1] !== y[1]) l.push([k, x[0], y[0]]); } return l; }
/** R2 factice, sur disque de mémoire : mêmes règles que celui du banc t18 (parties égales). */
export function fach() { const o = new Map(); const strom = (b) => new Blob([b]).stream(); return { o,
  head: async (k) => (o.has(k) ? { key: k, customMetadata: o.get(k).meta } : null), put: async (k, b, opt) => { o.set(k, { b: new Uint8Array(typeof b === "string" ? new TextEncoder().encode(b) : b), meta: { ...(opt && opt.customMetadata) } }); return { key: k }; },
  get: async (k) => { if (!o.has(k)) return null; const x = o.get(k); return { key: k, customMetadata: x.meta, get body() { return strom(x.b); }, arrayBuffer: async () => x.b.buffer.slice(x.b.byteOffset, x.b.byteOffset + x.b.byteLength) }; },
  createMultipartUpload: async (k) => { const T = []; return { uploadPart: async (n, b) => { T[n - 1] = new Uint8Array(b); return { partNumber: n, etag: String(n) }; }, complete: async () => { for (let i = 0; i < T.length - 1; i++) if (T[i].length !== T[0].length) throw new Error("R2: parties inégales"); o.set(k, { b: Buffer.concat(T), meta: {} }); return { key: k }; }, abort: async () => {} }; } }; }
