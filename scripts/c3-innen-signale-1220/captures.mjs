// P-INNEN-SIGNALE · captures PNG des pages écrites par captures.test.jsx : node scripts/c3-innen-signale-1220/captures.mjs <dossier> <domaine…>
// Le haut de page (compteurs) et la section « Signale » (details ouverts), 1440 et 390 de large.
import { chromium } from "playwright";
const [dir, ...domaenen] = process.argv.slice(2);
const b = await chromium.launch();
for (const d of domaenen) for (const z of (process.env.CAP_PAAR || "aus,an").split(",")) for (const w of [1440, 390]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 }, deviceScaleFactor: 1 });
  await p.goto(`file://${dir}/${d}-${z}.html`);
  await p.evaluate(() => document.querySelectorAll("details").forEach((x) => { x.open = true; }));
  await p.screenshot({ path: `${dir}/${d}-${z}-${w}-kopf.png`, fullPage: false });
  const el = p.locator("summary", { hasText: /^Signale/ }).first();
  if (await el.count()) await el.evaluate((x) => x.scrollIntoView({ block: "start" }));
  else { const ng = p.locator("p.pi-nicht", { hasText: "Signale: nicht gelesen" }).first(); if (await ng.count()) await ng.evaluate((x) => x.scrollIntoView({ block: "center" })); }
  await p.screenshot({ path: `${dir}/${d}-${z}-${w}-signale.png`, fullPage: false });
  await p.close();
}
await b.close();
