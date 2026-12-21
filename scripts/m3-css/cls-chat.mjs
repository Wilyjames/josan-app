// =============================================================================
//  M3.audit-admin · W11-chat-cls — QU'EST-CE QUI BOUGE ?
//  On ne corrige rien tant qu'on n'a pas le nœud et ses rectangles avant/après.
//  Deux mesures SÉPARÉES, parce que la sonde d'audit les additionne :
//   (A) OUVERTURE à fenêtre FIXE — c'est le CLS que voit la personne ;
//   (B) après un REDIMENSIONNEMENT — un changement de largeur déplace tout par construction,
//       et la sonde remet son compteur à zéro JUSTE AVANT, donc elle peut compter la secousse
//       du redimensionnement comme si elle venait de la page.
// =============================================================================
import { pruefe, abriter, weltPruefen, maMid } from "./abri.mjs";
if (!process.env.VITEST) { console.error("INTERDIT hors vitest (A …1mqz)"); process.exit(2); }
import { createServer } from "vite"; import { chromium } from "playwright"; import fs from "node:fs";

const OBS = () => {
  window.__ev = [];
  const des = (n) => { if (!n || n.nodeType !== 1) return String(n); const c = typeof n.className === "string" ? n.className.trim().split(/\s+/).slice(0, 3).join(".") : ""; return n.tagName.toLowerCase() + (n.id ? "#" + n.id : "") + (c ? "." + c : "") + (n.getAttribute("data-anker") ? `[${n.getAttribute("data-anker")}]` : ""); };
  const r = (x) => (x ? `${Math.round(x.x)},${Math.round(x.y)} ${Math.round(x.width)}×${Math.round(x.height)}` : "—");
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__ev.push({ v: +e.value.toFixed(4), t: Math.round(e.startTime), s: [...(e.sources || [])].slice(0, 4).map((s) => ({ n: des(s.node), av: r(s.previousRect), ap: r(s.currentRect) })) }); }).observe({ type: "layout-shift", buffered: true }); } catch { /* pas de layout-shift */ }
};
const vide = () => { const e = window.__ev; window.__ev = []; return e; };

const srv = await createServer({ configFile: "vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await srv.listen(); pruefe(srv);
const basis = "http://127.0.0.1:" + srv.httpServer.address().port;
const b = await chromium.launch(); const fremd = []; const out = [];

for (const theme of ["dunkel", "hell"]) for (const largeur of [320, 360, 412, 1280]) {
  const ctx = await b.newContext({ hasTouch: largeur <= 1180, viewport: { width: largeur, height: largeur < 500 ? 780 : 900 }, colorScheme: theme === "dunkel" ? "dark" : "light", reducedMotion: "reduce" });
  if (theme === "dunkel") await ctx.addInitScript(() => { try { localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* */ } });
  await ctx.addInitScript(OBS);
  await abriter(ctx, fremd);
  const p = await ctx.newPage(); p.setDefaultTimeout(30000);
  await p.goto(basis + "/?dev=ma&mid=" + maMid() + "&welt=ma"); await weltPruefen(p);
  await p.waitForSelector('[data-anker^="ma-tab-"]', { timeout: 120000 }); await p.waitForTimeout(1500);
  await p.evaluate(() => document.querySelector('[data-anker="ma-tab-chat"]')?.click()); await p.waitForTimeout(1500);
  // (A) ouverture, fenêtre FIXE
  await p.evaluate(vide);
  const ouvert = await p.evaluate(() => { const e = [...document.querySelectorAll('button,[role="button"]')].find((n) => n.getClientRects().length && /Neue(r)? (Nachricht|Chat)/.test((n.textContent || "") + (n.getAttribute("aria-label") || ""))); if (!e) return false; e.click(); return true; });
  await p.waitForTimeout(2000);
  const a = await p.evaluate(vide);
  // (B) après un redimensionnement de 1 px, voile DÉJÀ ouvert
  await p.setViewportSize({ width: largeur + 1, height: largeur < 500 ? 780 : 900 });
  await p.evaluate(vide); await p.waitForTimeout(500);
  const bb = await p.evaluate(vide);
  const som = (e) => +e.reduce((s, x) => s + x.v, 0).toFixed(4);
  out.push(`\n=== ${largeur}px ${theme} · ouvreur trouvé=${ouvert}`);
  out.push(`  (A) OUVERTURE, fenêtre fixe   CLS ${som(a)}  (${a.length} secousse·s)`);
  for (const e of a.slice(0, 4)) { out.push(`       ${e.v} à ${e.t}ms`); for (const s of e.s) out.push(`         ${s.n}  ${s.av}  →  ${s.ap}`); }
  out.push(`  (B) après redimensionnement   CLS ${som(bb)}  (${bb.length} secousse·s)`);
  for (const e of bb.slice(0, 3)) { out.push(`       ${e.v} à ${e.t}ms`); for (const s of e.s) out.push(`         ${s.n}  ${s.av}  →  ${s.ap}`); }
  await ctx.close();
}
await b.close(); await srv.close();
fs.writeFileSync(process.env.M3_SORTIE || "cls-chat.txt", out.join("\n") + "\n");
globalThis.__M3_ERGEBNIS = { fremd };
