// ============================================================
//  APRÈS-A · 08.11 — BANC NAVIGATEUR du lien « Kraftstoff » de MA Tank (b[role=button] dans .mx-lead).
//  Dev local seulement (vite sur 127.0.0.1, hôtes externes coupés), monde palette, contexte TACTILE.
//  Aux largeurs 320, 360, 390 et 414, la sonde du kit (scripts/recette/sonde.mjs) ne doit pas relever le lien
//  parmi les cibles <44, et le lien doit tenir sur UNE ligne (un seul rectangle).
//  MUTANT (exigé) : la règle insécable retirée par une feuille injectée (white-space:normal) → à 360 le lien se
//  recoupe et redevient une cible <44 : le banc DOIT le voir, sinon il est rouge.
//  Usage : node scripts/recette/tank-kraftstoff-banc.mjs [--port 5245]   → code 0 = tenu.
// ============================================================
import { chromium } from "../lib/playwright-garde.mjs";
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SONDE } from "./sonde.mjs";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const i = process.argv.indexOf("--port"); const PORT = Number(i >= 0 ? process.argv[i + 1] : 5245);
const BASE = `http://127.0.0.1:${PORT}`;
if (await fetch(BASE + "/").then(() => true, () => false)) { console.error(`port ${PORT} déjà pris — rien mesuré`); process.exit(2); }
const vite = spawn(path.join(ROOT, "node_modules", ".bin", "vite"), ["--port", String(PORT), "--host", "127.0.0.1", "--strictPort"], { cwd: ROOT, stdio: "ignore", detached: true });
const stop = () => { try { process.kill(-vite.pid, "SIGTERM"); } catch { /* parti */ } };
process.on("exit", stop);
for (let n = 0; n < 180; n++) { try { if ((await fetch(BASE + "/")).ok) break; } catch { /* pas encore */ } await new Promise((r) => setTimeout(r, 500)); }

const browser = await chromium.launch();
let fehler = 0;
const pruefe = (ok, was) => { console.log(`${ok ? "ok   " : "ROUGE"} ${was}`); if (!ok) fehler++; };
async function messen(w, mutant) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 800 }, hasTouch: true, isMobile: true, timezoneId: "Europe/Berlin", locale: "de-DE" });
  await ctx.route("**/*", (r) => { const u = new URL(r.request().url()); return ["127.0.0.1", "localhost"].includes(u.hostname) || u.protocol === "data:" ? r.continue() : r.abort(); });
  const pa = await ctx.newPage();
  await pa.clock.setFixedTime(new Date("2026-11-12T10:00:00+01:00"));
  await pa.goto(`${BASE}/?dev=ma&welt=palette&mid=ma-13`);
  await pa.waitForSelector('[data-anker="ma-tabbar"]', { timeout: 120000 });
  await pa.click('[data-anker="ma-tab-tank"]');
  await pa.waitForSelector(".mx-lead b[role=button]", { timeout: 30000 });
  await pa.waitForTimeout(800);
  if (mutant) await pa.addStyleTag({ content: ".maapp .mx-lead b[role=button]{white-space:normal!important}" });
  const zeilen = await pa.$$eval(".mx-lead b[role=button]", (l) => l.filter((e) => e.offsetParent).map((e) => e.getClientRects().length));
  const s = await pa.evaluate(SONDE, { racine: null, tel: true });
  await ctx.close();
  return { zeilen, rouge: s.petits.filter((p) => p.startsWith("Kraftstoff ")) };
}
try {
  for (const w of [320, 360, 390, 414]) {
    const r = await messen(w, false);
    pruefe(r.zeilen.length > 0 && r.zeilen.every((n) => n === 1), `${w} : lien sur une seule ligne (${r.zeilen.join(",")} rectangle(s))`);
    pruefe(r.rouge.length === 0, `${w} : zone de toucher ≥ 44${r.rouge.length ? " — " + r.rouge.join(" ; ") : ""}`);
  }
  const m = await messen(360, true);
  pruefe(m.rouge.length > 0 && m.zeilen.some((n) => n > 1), `MUTANT 360 sans nowrap : le lien se recoupe et redevient <44 (mutant tué) — ${m.rouge.join(" ; ") || "rien vu"}`);
} finally { await browser.close(); stop(); }
console.log(fehler ? `${fehler} rouge(s)` : "banc vert");
process.exit(fehler ? 1 : 0);
