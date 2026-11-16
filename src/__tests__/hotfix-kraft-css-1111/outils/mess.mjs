import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
const WURZEL = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../../../..");
const SEITE = "/src/__tests__/hotfix-kraft-css-1111/browser/ma-eingang.html";
const server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
await server.listen();
const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch();
const schuss = process.argv[2] || "";

async function mess(width, height, mobile) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, isMobile: mobile, hasTouch: mobile });
  const p = await ctx.newPage();
  const fehler = [];
  p.on("console", (m) => m.type() === "error" && fehler.push(m.text()));
  await p.goto(basis + SEITE, { waitUntil: "networkidle" });
  await p.waitForSelector('[data-ordnung="ma-eingang-gruppe"]');
  const r = await p.evaluate(() => {
    const q = (s, root = document) => [...root.querySelectorAll(s)];
    const box = (el) => { const b = el.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) }; };
    const gruppen = q('[data-ordnung="ma-eingang-gruppe"]').map((g) => {
      const kopf = g.querySelector(".lnp-g-kopf");
      const b = kopf.querySelector("b"), zahl = kopf.querySelector(".lnp-zahl");
      const cs = getComputedStyle(b);
      const zeilen = q(".lnp-zeile", g).map((z) => {
        const t = z.querySelector(".lnp-titel"), chip = z.querySelector(".wchip"), meta = z.querySelector(".lnp-meta");
        const tb = box(t), cb = chip ? box(chip) : null;
        return { id: z.dataset.id, zeile: box(z), titel: { ...tb, zeilen: Math.round(tb.h / parseFloat(getComputedStyle(t).lineHeight || 16)), lh: getComputedStyle(t).lineHeight, ws: getComputedStyle(t).whiteSpace, ov: getComputedStyle(t).textOverflow, scrollW: t.scrollWidth, clientW: t.clientWidth },
          chip: cb, meta: meta ? box(meta) : null,
          kopfRichtung: getComputedStyle(z.querySelector(".lnp-kopf")).flexDirection };
      });
      return { schluessel: g.dataset.gruppe, gruppe: box(g), kopf: box(kopf), label: { ...box(b), fs: cs.fontSize, fw: cs.fontWeight, farbe: cs.color }, zahl: zahl ? box(zahl) : null, zeilen };
    });
    const liste = document.querySelector('[data-anker="kraftstoff.ma-eingang-liste"]');
    const chips = q('[data-anker="kraftstoff.ma-eingang-ordnung"] .chip-pick').map((c) => ({ wert: c.dataset.wert, ...box(c) }));
    const lcs = liste ? getComputedStyle(liste) : null;
    return { gruppen, chips, liste: liste ? { ...box(liste), overflowY: lcs.overflowY, maxH: lcs.maxHeight, scrollH: liste.scrollHeight, clientH: liste.clientHeight } : null,
      listeGap: getComputedStyle(document.querySelector(".lnp-liste")).gap };
  });
  if (schuss) await p.screenshot({ path: `${schuss}-${width}x${height}.png`, fullPage: false });
  console.log(`\n===== ${width}x${height} ${mobile ? "TEL" : "BUREAU"} =====`);
  console.log("chips:", JSON.stringify(r.chips));
  console.log("liste:", JSON.stringify(r.liste));
  console.log("listeGap:", r.listeGap);
  for (const g of r.gruppen) {
    console.log(`-- groupe ${g.schluessel} box=${JSON.stringify(g.gruppe)} kopf=${JSON.stringify(g.kopf)} label fs=${g.label.fs} fw=${g.label.fw} col=${g.label.farbe} box=${JSON.stringify(g.label)} zahl=${JSON.stringify(g.zahl)}`);
    for (const z of g.zeilen) console.log(`   zeile ${z.id} box=${JSON.stringify(z.zeile)} kopfDir=${z.kopfRichtung} titel=${JSON.stringify(z.titel)} chip=${JSON.stringify(z.chip)} meta=${JSON.stringify(z.meta)}`);
  }
  if (fehler.length) console.log("CONSOLE-ERREURS:", fehler.slice(0, 5));
  await ctx.close();
}
await mess(412, 915, true);
await mess(1920, 1080, false);
await browser.close(); await server.close();
