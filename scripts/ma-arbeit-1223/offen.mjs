// MA-1 · 23.12.2026 — das offene Bank-Fenster des Mitarbeiters (nach scripts/ma-telefon-1223/offen.mjs) : POST / mit dem Rumpf einer async-Funktion (bank, S, neu, WER, sql, kv, tippe, log).
//  node scripts/ma-arbeit-1223/offen.mjs --karte <CLES.tsv> --dist <build> --port 4811 [--an a,b]
import http from "node:http"; import path from "node:path";
const PWD0 = process.env.PWD, arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const karte = path.resolve(PWD0, arg("karte")), dist = path.resolve(PWD0, arg("dist"));
const { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs"), { ma1Welt, WER } = await import("./welt.mjs");
const bank = await bankStarten({ karte, dist, bauen: false, welt: ma1Welt, an: String(arg("an", "")).split(",").filter(Boolean) }), S = {};
const neu = async (name, wer, breite = 360, mehr = {}) => { if (S[name]) await S[name].zu(); return (S[name] = await bank.sitzung({ ...(WER[wer] ? { person: WER[wer] } : { drole: wer }), breite, hoehe: breite <= 414 ? 780 : 900, planspiel: false, ruhig: 300, ...mehr })); };
const sql = async (q, v) => (await bank.db.query(q, v)).rows, kv = async (k) => (await sql("select value from public.app_state where key=$1", [k]))[0]?.value;
const tippe = async (p, wort, { genau = true, n = 0 } = {}) => { const l = p.getByText(wort, { exact: genau }).filter({ visible: true }).nth(n); await l.scrollIntoViewIfNeeded(); await l.click({ timeout: 4000 }); await p.waitForTimeout(500); };
const AF = Object.getPrototypeOf(async () => {}).constructor;
http.createServer(async (req, res) => { let b = ""; for await (const c of req) b += c; const aus = [], log = (...x) => aus.push(x.map((y) => (typeof y === "string" ? y : JSON.stringify(y, null, 1))).join(" "));
  try { const r = await new AF("bank", "S", "neu", "WER", "sql", "kv", "tippe", "log", b)(bank, S, neu, WER, sql, kv, tippe, log); if (r !== undefined) log(r); } catch (e) { log("FEHLER " + e.stack.slice(0, 900)); } res.end(aus.join("\n") + "\n"); }).listen(Number(arg("port", 4811)), "127.0.0.1", () => console.log("offen"));
