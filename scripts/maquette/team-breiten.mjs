// 08.11.2026 · KOMM-DESIGN-3 — Team à 768 et 1024 px, clair et sombre (la palette n'a pas d'image à ces largeurs :
// contrôle à l'œil, pas de seuil). Monde dev ?dev=dispo&welt=komm, horloge du jour des images.
// KOMM-DESIGN-4 : le thème de l'app est un INTERRUPTEUR (bouton « Hell / Dunkel », ui.theme → data-theme), pas
// prefers-color-scheme — le sombre se pose en cliquant dessus. Plus 390 et 1440 en sombre (ordre de A).
// Usage : node scripts/maquette/team-breiten.mjs <sortie>  → <sortie>/<largeur>-<thème>-<vue>.png
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { chromium } from "../lib/playwright-garde.mjs";
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const [sortie] = process.argv.slice(2);
if (!sortie) { console.error("usage : team-breiten.mjs <sortie>"); process.exit(2); }
fs.mkdirSync(sortie, { recursive: true });
const PORT = 5199, BASE = process.env.SONDE_BASIS || `http://127.0.0.1:${PORT}`;   // sondes-garde : le serveur vient du lanceur
const vite = process.env.SONDE_BASIS ? { kill() {} } : spawn("npx", ["vite", "--port", String(PORT), "--host", "127.0.0.1", "--strictPort"], { cwd: ROOT, stdio: "ignore" });   // sondes-garde : pas de vite enfant sous le lanceur
for (let i = 0; i < 120; i++) { try { if ((await fetch(BASE + "/")).ok) break; } catch { /* pas encore */ } await new Promise((r) => setTimeout(r, 500)); }
const browser = await chromium.launch();
const klick = async (pa, a) => { const t = await pa.$(`[data-anker="${a}"]`); if (t) { await t.evaluate((e) => e.click()); await pa.waitForTimeout(500); } };
try {
  for (const [w, h, schemas] of [[390, 844, ["dark"]], [768, 1024, ["light", "dark"]], [1024, 768, ["light", "dark"]], [1440, 900, ["dark"]]]) for (const schema of schemas) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: schema, timezoneId: "Europe/Berlin", locale: "de-DE" });
    const pa = await ctx.newPage();
    await pa.clock.setFixedTime(new Date("2026-11-12T10:00:00+01:00"));
    await pa.goto(BASE + "/?dev=dispo&welt=komm", { waitUntil: "domcontentloaded", timeout: 120000 });
    await pa.waitForSelector(".pw-tile, .side-grp-items", { timeout: 120000 });
    if (await pa.$(".pw-tile")) await pa.$eval(".pw-tile", (e) => e.click());
    await pa.waitForSelector('[data-view="showroom"]', { state: "attached", timeout: 60000 });
    const dunkel = () => pa.evaluate(() => document.documentElement.getAttribute("data-theme") === "dark");
    if ((schema === "dark") !== (await dunkel())) {
      await pa.$eval('button[aria-label="Hell / Dunkel"], button[title="Hell / Dunkel"]', (e) => e.click());
      await pa.waitForTimeout(600);
      if ((schema === "dark") !== (await dunkel())) throw new Error("interrupteur de thème sans effet (" + w + ", " + schema + ")");
    }
    await pa.$eval('[data-view="showroom"]', (e) => e.click());
    await pa.waitForTimeout(600);
    for (const a of ["zentrale.kommunikation.showroom", "zentrale.kommunikation.team.showroom"]) await klick(pa, a);
    await pa.waitForSelector("#komm-maquette.teamapp", { state: "attached", timeout: 30000 });
    await pa.$eval("#komm-maquette", (e) => e.scrollIntoView());
    await pa.waitForTimeout(1500);
    for (const [vue, rail] of [["chats", null], ["mitteilungen", "bell"], ["antraege", "antr"]]) {
      if (rail) await klick(pa, "team.rail." + rail); else await klick(pa, "team.zeile.team");
      await pa.waitForTimeout(800);
      await pa.screenshot({ path: path.join(sortie, `${w}-${schema}-${vue}.png`) });
      console.log(w, schema, vue);
    }
    await ctx.close();
  }
} finally { await browser.close(); vite.kill(); }
