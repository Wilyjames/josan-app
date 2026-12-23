// RECETTE · le banc qui reste ouvert (d'après scripts/ma-telefon-1223/offen.mjs) : POST / avec le corps d'une fonction async (bank, S, neu, sql, kv, tippe, log). S = les sessions gardées par nom.
//  node offen.mjs --arbre <dépôt> --dist <build> --karte <CLES.tsv> --port 4801 [--an a,b]
import http from "node:http"; import path from "node:path"; import { pathToFileURL } from "node:url";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const ARBRE = path.resolve(arg("arbre")), karte = path.resolve(arg("karte")), dist = path.resolve(arg("dist"));
const { bankStarten } = await import(pathToFileURL(path.join(ARBRE, "scripts/planspiel-abnahme-1222/bank.mjs")).href);
const bank = await bankStarten({ karte, dist, bauen: false, an: String(arg("an", "")).split(",").filter(Boolean) }); const S = {};
const neu = async (name, drole, breite = 1440, mehr = {}) => { if (S[name]) await S[name].zu(); return (S[name] = await bank.sitzung({ drole, breite, planspiel: false, ruhig: 300, ...mehr })); };
const sql = async (q, v) => (await bank.db.query(q, v)).rows, kv = async (k) => (await sql("select value from public.app_state where key=$1", [k]))[0]?.value;
const tippe = async (p, wort, { genau = true, n = 0 } = {}) => { const l = p.getByText(wort, { exact: genau }).filter({ visible: true }).nth(n); await l.scrollIntoViewIfNeeded(); await l.click({ timeout: 4000 }); await p.waitForTimeout(400); };
const AF = Object.getPrototypeOf(async () => {}).constructor;
http.createServer(async (req, res) => { let b = ""; for await (const c of req) b += c; const aus = []; const log = (...x) => aus.push(x.map((y) => (typeof y === "string" ? y : JSON.stringify(y, null, 1))).join(" "));
  try { const r = await new AF("bank", "S", "neu", "sql", "kv", "tippe", "log", b)(bank, S, neu, sql, kv, tippe, log); if (r !== undefined) log(r); } catch (e) { log("FEHLER " + e.stack.slice(0, 900)); } res.end(aus.join("\n") + "\n"); }).listen(Number(arg("port", 4801)), "127.0.0.1", () => console.log("offen"));
