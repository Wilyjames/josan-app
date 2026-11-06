import { PGlite } from "@electric-sql/pglite";
import { lectureSeule, letztesErgebnis } from "./scripts/pose/droits-fuites-kit.mjs";
const db = new PGlite(); await db.exec("create table t (n int)");
const r = {};
try { const x = await db.exec(lectureSeule("insert into t values (1) returning n")); r.ecrit = "PASSÉ " + JSON.stringify(x.map(y => y.rows)); } catch (e) { r.ecrit = "refus " + e.code + " " + e.message; }
try { const x = await db.exec(lectureSeule("select 42 as n;")); r.lit = JSON.stringify(letztesErgebnis(x.map(y => y.rows))); } catch (e) { r.lit = "ERR " + e.message; }
try { const x = await db.exec(lectureSeule("select 1; delete from t")); r.multi = "PASSÉ"; } catch (e) { r.multi = "refus " + e.code; }
r.lignes = (await db.query("select count(*)::int n from t")).rows[0].n;
console.log(JSON.stringify(r)); await db.close();
