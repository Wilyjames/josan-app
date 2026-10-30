// K3-COCKPIT-29 · Netzprobe des MA-Kaltstarts auf Staging (nur lesen): Status der Supabase-Lesungen, Fehlertexte. Beleg zu K29.29.
import { chromium } from "playwright";
const { anmeldenVt2609ImFenster } = await import("../../v10/oeil/vt2609-anmeldung.mjs");
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
const p = await ctx.newPage(); const log = [];
p.on("response", async (r) => { const u = r.url(); if (!/supabase\.co/.test(u)) return; if (!/stammdaten|mitarbeiter|app_state|rpc/i.test(u)) return;
  let t = ""; try { t = await r.text(); } catch {} if (r.status() >= 400) { let body=""; try { body = r.request().postData() || ""; } catch {} log.push(`ERR ${r.status()} ${u.slice(-60)} req=${body.slice(0,200)} resp=${t.slice(0,200)}`); }
  log.push(`${r.status()} ${u.replace(/^https:\/\/[^/]+/, "").slice(0, 140)} len=${t.length} hatId=${t.includes(process.env.MID || "1px9qbi")}`); });
await p.goto("https://josan-app-staging.josan-cockpit.workers.dev/");
const r = await anmeldenVt2609ImFenster(p, { karte: { konto: "p-rolle-mitarbeiter@josan-test.invalid" }, sekunden: 90 }); await p.waitForTimeout(8000);
const txt = await p.evaluate(() => document.body.innerText.slice(0, 120).replace(/\n/g, " | "));
console.log("lebt", r.lebt, r.zustand, "TEXT:", txt); console.log(log.join("\n"));
await b.close();
