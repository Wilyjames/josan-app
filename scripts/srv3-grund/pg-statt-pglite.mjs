// SRV3-GRUND (23.12.2026) — même visage que PGlite, mais derrière : un vrai PostgreSQL local (jamais une base distante).
//   Se charge par haken.mjs à la place de « @electric-sql/pglite ». PG_MODUL = chemin du paquet « pg », PGPORT = port local.
const pg = (await import(process.env.PG_MODUL || "pg")).default;
pg.types.setTypeParser(20, Number);
export class PGlite {
  constructor() { this.c = new pg.Client({ host: "127.0.0.1", port: Number(process.env.PGPORT || 5499), user: "postgres", database: process.env.SRV3_DB || "monde" }); this.da = this.c.connect(); }
  static async create(o) { const d = new PGlite(o); await d.da; return d; }
  async exec(sql) { await this.da; return [].concat(await this.c.query(sql)); }
  async query(sql, p = []) { await this.da; const r = await this.c.query(sql, p); return { rows: r.rows || [], affectedRows: r.rowCount || 0 }; }
  async dumpDataDir() { return new Blob([]); }
  async close() { await this.da; await this.c.end(); }
}
