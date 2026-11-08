// FIX-TANK · point 3 — BANC NAVIGATEUR : en monde palette, les semis Tank / Material / Fuhrpark (demo/maB3Palette.js,
// seedAlles) ne lèvent AUCUNE bannière « Neue Benachrichtigung » à l'ouverture. Ils passent par paletteSaatWarten : la
// cloche attend la fin du semis et ne prend pas ses avis pour des arrivées.
// Horloge figée au lundi 09.11.2026 10:00 (sinon « Nicht stören » cache les bannières et le banc ne voit rien).
// Hôtes externes coupés. Une bannière en 12 s sur Tank, Material ou Heute → ROUGE (exit 1).
// Mutant vérifié le 08.11 : `paletteSaatWarten(` retiré de maB3/seedPalette.maB3.js → 4 bannières à ~4,3 s
// (Material übernommen, Material-Rückgabe akzeptiert / nicht akzeptiert, Fahrzeug zugeordnet) → ROUGE.
// Usage : npx vite --port 5199 --strictPort & ; node scripts/fix-tank/saat-banner.cjs [port]
const { chromium } = require("playwright");
const port = process.argv[2] || "5199";
const LOKAL = new Set(["127.0.0.1", "localhost"]);
async function messen(b, tab) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId: "Europe/Berlin" });
  await ctx.route("**/*", (r) => (LOKAL.has(new URL(r.request().url()).hostname) ? r.continue() : r.abort()));
  const p = await ctx.newPage();
  await p.clock.setFixedTime(new Date("2026-11-09T09:00:00Z"));
  await p.addInitScript(() => {
    window.__T0 = performance.now(); window.__B = [];
    new MutationObserver(() => {
      for (const t of document.querySelectorAll(".toast, .toasts > *, [role=status], [role=alert]")) {
        const s = t.textContent.trim().slice(0, 90);
        if (/Neue Benachrichtigung/.test(s) && !window.__B.some((x) => x.s === s)) window.__B.push({ ms: Math.round(performance.now() - window.__T0), s });
      }
    }).observe(document, { subtree: true, childList: true, characterData: true });
  });
  await p.goto(`http://127.0.0.1:${port}/?dev=ma&welt=palette&mid=ma-13`);
  await p.waitForSelector(".maapp", { timeout: 60000 });
  if (tab !== "Heute") await p.getByRole("button", { name: new RegExp("^" + tab) }).last().click({ timeout: 10000 });
  await p.waitForTimeout(12000);
  const r = await p.evaluate(() => window.__B);
  await ctx.close();
  return r;
}
(async () => {
  const b = await chromium.launch(); let rot = 0;
  for (const tab of ["Tank", "Material", "Heute"]) {
    const B = await messen(b, tab);
    console.log(`saat-banner · ${tab}: ${B.length} Banner${B.length ? " → " + B.map((x) => x.ms + " ms " + x.s).join(" | ") : ""}`);
    rot += B.length;
  }
  await b.close(); process.exit(rot ? 1 : 0);
})().catch((e) => { console.log("saat-banner · Fehler:", e.message.slice(0, 200)); process.exit(2); });
