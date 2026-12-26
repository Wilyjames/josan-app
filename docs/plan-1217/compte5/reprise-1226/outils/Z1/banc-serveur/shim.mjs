// PGlite → vrai PostgreSQL 17 (même petite API : exec, query, transaction, dumpDataDir, close)
import { createRequire } from "node:module"; const require = createRequire("/tmp/claude-0/s/687327223214/scratchpad/pg/x.js"); const pg = require("pg");
pg.types.setTypeParser(20, (v) => Number(v)); 
const DB = process.env.PGZ1 || "monde";
export class PGlite {
  constructor(){ this.b=(async()=>{const a=new pg.Client({host:"127.0.0.1",port:5499,user:"postgres",database:"postgres"});await a.connect();await a.query(`drop database if exists ${DB}`);await a.query(`create database ${DB}`);await a.end();this.c=new pg.Client({host:"127.0.0.1",port:5499,user:"postgres",database:DB});this.c.on("notice",()=>{});await this.c.connect();})(); this.waitReady=this.b; }
  static async create(){ const d=new PGlite(); await d.b; return d; }
  async exec(sql){ await this.b; const r=await this.c.query(sql); return Array.isArray(r)?r:[r]; }
  async query(sql,p){ await this.b; const r=await this.c.query(sql,p&&p.map(x=>x!==null&&typeof x==="object"&&!Array.isArray(x)&&!(x instanceof Date)?JSON.stringify(x):x)); return {rows:r.rows,affectedRows:r.rowCount,fields:r.fields}; }
  async transaction(f){ await this.exec("begin"); try{const r=await f(this);await this.exec("commit");return r}catch(e){await this.exec("rollback");throw e} }
  async dumpDataDir(){ return new Blob(["x"]); }
  async close(){ await this.c.end(); }
}
