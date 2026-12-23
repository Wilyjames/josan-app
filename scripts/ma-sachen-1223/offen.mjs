// MA-3 · MEINE SACHEN · 23.12.2026 — le banc qui reste ouvert (monde INVENTÉ, aucune vraie base) : POST / avec le corps d'une fonction async.
// Usage : node scripts/ma-sachen-1223/offen.mjs --karte <CLES.tsv> [--port 4713] [--dist <build>] [--an a,b]
// Dans le corps : bank, W (sessions gardées par nom), h.neu({ person, breite }), h.tippe, h.gross (éléments trop petits, débordements), log.
import http from "node:http"; import path from "node:path"; import fs from "node:fs";
const PWD0 = process.env.PWD; const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const karte = path.resolve(PWD0, arg("karte")), dist = arg("dist") && path.resolve(PWD0, arg("dist"));
const { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs"); const { PERSONEN, welt } = await import("./welt.mjs");
const bank = await bankStarten({ karte, dist, welt, an: String(arg("an", "")).split(",").filter(Boolean) });
const W = {};
const h = { PERSONEN,
  neu: async (o = {}) => { const { wer, ...r } = o; const s = await bank.sitzung({ drole: "mitarbeiter", person: wer ? PERSONEN[wer] : null, breite: 360, hoehe: 780, planspiel: false, ruhig: 400, ...r }); return s; },
  tippe: async (p, wort, { genau = true, n = 0 } = {}) => { const l = p.getByText(wort, { exact: genau }).filter({ visible: true }).nth(n); await l.scrollIntoViewIfNeeded({ timeout: 4000 }); await l.click({ timeout: 4000 }); await p.waitForTimeout(500); },
  text: (p) => p.evaluate(() => document.body.innerText),
  griffe: (p) => p.evaluate(() => [...document.querySelectorAll("button,a[href],input,select,textarea,[role=button]")].filter((e) => e.getBoundingClientRect().width > 0).map((e) => { const r = e.getBoundingClientRect(); return `${e.tagName.toLowerCase()} « ${(e.innerText || e.getAttribute("aria-label") || e.placeholder || e.type || "").replace(/\s+/g, " ").slice(0, 60)} » ${Math.round(r.width)}x${Math.round(r.height)}${e.dataset.anker ? " #" + e.dataset.anker : ""}${e.disabled ? " gris" : ""}`; })),
  kv: async (k) => { const v = (await bank.db.query("select value from public.app_state where key=$1", [k])).rows[0]?.value; return typeof v === "string" ? JSON.parse(v) : v; },
  setz: (k, v) => bank.db.query("insert into public.app_state (key,value,version) values ($1,$2,900001) on conflict (key) do update set value=excluded.value, version=public.app_state.version+1", [k, JSON.stringify(v)]),
  sql: async (q, v) => (await bank.db.query(q, v)).rows };
const AF = Object.getPrototypeOf(async () => {}).constructor;
http.createServer(async (req, res) => { let b = ""; for await (const c of req) b += c; const aus = [];
  try { const r = await new AF("bank", "W", "h", "fs", "log", b)(bank, W, h, fs, (...x) => aus.push(x.map((y) => (typeof y === "string" ? y : JSON.stringify(y))).join(" "))); if (r !== undefined) aus.push(typeof r === "string" ? r : JSON.stringify(r, null, 1)); } catch (e) { aus.push("FEHLER " + e.stack.slice(0, 900)); }
  res.end(aus.join("\n") + "\n"); }).listen(Number(arg("port", 4713)), "127.0.0.1", () => console.log("offen"));
