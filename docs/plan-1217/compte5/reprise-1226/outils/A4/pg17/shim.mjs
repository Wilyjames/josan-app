// double de PGlite sur un vrai PostgreSQL 17 (banc seulement)
import { createRequire } from "node:module"; const pg = createRequire("/tmp/claude-0/s/783197278975/scratchpad/pg17/x.js")("pg");
pg.types.setTypeParser(20, (v) => { const n = Number(v); return Number.isSafeInteger(n) ? n : BigInt(v); });
export class PGlite {
  constructor() { this.c = new pg.Client({ host: "127.0.0.1", port: 5499, user: "postgres", database: process.env.G1_DB }); this.r = this.c.connect(); this.c.on("error", (e) => console.error("pg", e.message)); }
  static async create() { const x = new PGlite(); await x.r; return x; }
  async exec(s) { await this.r; const r = await this.c.query(s); return Array.isArray(r) ? r : [r]; }
  async query(s, p) { await this.r; return this.c.query(s, (p || []).map((x) => (x && typeof x === "object" && !(x instanceof Date) && !Array.isArray(x) && !Buffer.isBuffer(x) ? JSON.stringify(x) : x))); }
  async transaction(f) { await this.exec("begin"); try { const r = await f(this); await this.exec("commit"); return r; } catch (e) { await this.exec("rollback"); throw e; } }
  async dumpDataDir() { return new Blob(["-"]); }
  async close() { await this.c.end(); }
}
