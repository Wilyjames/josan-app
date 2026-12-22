// Lädt die bereinigten echten Zeilen in die lokale Welt (PGlite). Keine Verbindung nach außen. Druckt nur Zahlen.
import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module";
const S = "/tmp/claude-0/s/431028195639/scratchpad", R = S + "/final/echt/roh/";
const rq = createRequire(S + "/wt-echt/package.json"); const { PGlite } = await import(rq.resolve("@electric-sql/pglite")); const { pgcrypto } = await import(rq.resolve("@electric-sql/pglite/contrib/pgcrypto"));
const tar = fs.readdirSync(S + "/echt94").filter((f) => /^welt-.*\.tar$/.test(f))[0], basis = S + "/echt94/basis.tar"; if (!fs.existsSync(basis)) fs.copyFileSync(S + "/echt94/" + tar, basis);
const t0 = Date.now(), db = new PGlite({ extensions: { pgcrypto }, loadDataDir: new Blob([fs.readFileSync(basis)]) }); await db.waitReady; console.log("welt offen", Date.now() - t0, "ms", tar);
const da = new Set((await db.query("select c.relname t from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind in ('r','p') and not c.relispartition")).rows.map((x) => x.t));
await db.exec("set session_replication_role = replica;");
const BLEIBT = new Set(["profiles", "app_config"]); const prod = JSON.parse(fs.readFileSync(R + "_alle.json", "utf8")); let leer = 0, geladen = 0, zeilen = 0; const fehler = [], fehlt = [];
const cfgVorher = (await db.query("select key, value from app_config")).rows;
for (const t of da) { if (BLEIBT.has(t)) continue; try { await db.exec(`delete from public."${t}"`); leer++; } catch (e) { fehler.push("leeren " + t + ": " + String(e.message).slice(0, 80)); } }
for (const f of fs.readdirSync(R).filter((x) => x.endsWith(".json") && !x.startsWith("_"))) { const t = f.slice(0, -5); if (t === "app_config") continue; if (!da.has(t)) { fehlt.push(t); continue; }
  const d = JSON.parse(fs.readFileSync(R + f, "utf8")); const sp = (await db.query("select a.attname n, a.attgenerated g from pg_attribute a where a.attrelid=$1::regclass and a.attnum>0 and not a.attisdropped", [`public."${t}"`])).rows.filter((x) => !x.g).map((x) => x.n), hat = Object.keys(d[0] || {}), s = sp.filter((x) => hat.includes(x)).map((x) => `"${x}"`).join(",");
  for (let i = 0; i < d.length; i += 400) { const teil = d.slice(i, i + 400); try { await db.query(`insert into public."${t}" (${s}) overriding system value select ${s} from jsonb_populate_recordset(null::public."${t}", $1::jsonb)`, [JSON.stringify(teil)]); zeilen += teil.length; }
    catch (e) { let ok = 0; for (const z of teil) { try { await db.query(`insert into public."${t}" (${s}) overriding system value select ${s} from jsonb_populate_recordset(null::public."${t}", $1::jsonb)`, [JSON.stringify([z])]); ok++; } catch (e2) { if (fehler.length < 60) fehler.push(t + ": " + String(e2.message).slice(0, 110)); } } zeilen += ok; } } geladen++; }
// app_config: die echten Einstellungen; read_from wie in Produktion
const cfg = JSON.parse(fs.readFileSync(R + "app_config.json", "utf8")); for (const c of cfg) { const s = Object.keys(c).filter((k) => ["key", "value"].includes(k)); await db.query("insert into app_config(key,value) values ($1,$2::jsonb) on conflict (key) do update set value=excluded.value", [c.key, JSON.stringify(c.value)]); }
// Folgen (Sequenzen) hinter die höchste Nummer
await db.exec("set session_replication_role = origin;");
const stich = await db.query("select (select count(*) from mitarbeiter) ma, (select count(*) from baustellen) bs, (select count(*) from schichten) sch, (select count(*) from kv_zeilen) kv, (select count(*) from app_state) st, (select count(*) from zwilling_fakten) fa"); console.log("leer", leer, "Tabellen", geladen, "Zeilen", zeilen, JSON.stringify(stich.rows[0])); console.log("fehlt hier:", fehlt.join(" ").slice(0, 500)); console.log("Fehler", fehler.length, [...new Set(fehler)].slice(0, 25).join("\n"));
fs.writeFileSync(S + "/echt94/" + tar, Buffer.from(await (await db.dumpDataDir("none")).arrayBuffer())); console.log("gespeichert", Math.round((Date.now() - t0) / 1000) + " s"); await db.close(); process.exit(0);
