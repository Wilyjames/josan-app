// MA-TELEFON · 23.12.2026 — le banc qui reste ouvert : POST / avec le corps d'une fonction async (bank, s, p, netz, h) ; répond en JSON.
// Usage : node scripts/ma-telefon-1223/offen.mjs --karte <CLES.tsv> --port 4711 [--dist <build>] [--an a,b] [--welt gross]
// netz(s, "weg") : téléphone sans réseau (navigator.onLine faux, tout tombe) · "stumm" : réseau annoncé mais rien ne passe (tunnel) · "da".
import http from "node:http"; import path from "node:path";
const PWD0 = process.env.PWD; const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const karte = path.resolve(PWD0, arg("karte")), dist = arg("dist") && path.resolve(PWD0, arg("dist"));
const { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs");
const bank = await bankStarten({ karte, dist, an: String(arg("an", "")).split(",").filter(Boolean), ...(arg("welt") === "gross" ? { welt: (await import("./welt-ma-gross.mjs")).weltMaGross() } : {}) });
const FAKE = "https://bank.supabase.co";
export async function neu(o = {}) { const s = await bank.sitzung({ drole: "mitarbeiter", breite: 360, hoehe: 780, planspiel: false, ruhig: 400, ...o }); s.netz = "da"; s.haengt = [];
  await s.ctx.route(FAKE + "/**", async (r) => { if (s.netz === "weg") return r.abort("internetdisconnected"); if (s.netz === "stumm") { s.haengt.push(r); return; } return r.fallback(); });
  await s.page.setViewportSize({ width: o.breite || 360, height: 780 }); return s; }
const netz = async (s, z) => { s.netz = z; await s.ctx.setOffline(z === "weg"); if (z === "da") for (const r of s.haengt.splice(0)) await r.abort("connectionreset").catch(() => {}); };
const h = { neu, FAKE,
  tippe: async (p, wort, { genau = true, n = 0 } = {}) => { const l = p.getByText(wort, { exact: genau }).filter({ visible: true }).nth(n); await l.scrollIntoViewIfNeeded(); await l.tap({ timeout: 4000 }); await p.waitForTimeout(500); },
  text: (p) => p.evaluate(() => document.body.innerText), kv: async (k) => (await bank.db.query("select value from public.app_state where key=$1", [k])).rows[0]?.value,
  sql: async (q, v) => (await bank.db.query(q, v)).rows };
let s = await neu(); console.log("offen", JSON.stringify(s.zeiten));
const AF = Object.getPrototypeOf(async () => {}).constructor;
http.createServer(async (req, res) => { let b = ""; for await (const c of req) b += c; const aus = []; try { const r = await new AF("bank", "s", "p", "netz", "h", "log", "setS", b)(bank, s, s.page, netz, h, (...x) => aus.push(x.map((y) => typeof y === "string" ? y : JSON.stringify(y)).join(" ")), (x) => (s = x)); if (r !== undefined) aus.push(typeof r === "string" ? r : JSON.stringify(r, null, 1)); } catch (e) { aus.push("FEHLER " + e.stack.slice(0, 900)); } res.end(aus.join("\n") + "\n"); }).listen(Number(arg("port", 4711)), "127.0.0.1");
