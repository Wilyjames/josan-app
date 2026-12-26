// Z3 · 26.12.2026 — der abgelehnte Befund im Durchführungs-Board (BefundWartetHinweis.jsx), im Bild : 1440 und 390, hell und dunkel, dann « Verwerfen ». Erfundene Welt.
// node scripts/netz-1226/bild-befund.mjs --karte <CLES.tsv> --dist <build> --bilder <dossier> --tag -3
import fs from "node:fs"; import path from "node:path";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }, AUS = path.resolve(arg("bilder")); fs.mkdirSync(AUS, { recursive: true });
const TAG = Number(arg("tag", 0)) * 86400000, verschieben = (off) => { if (!off) return; const D = Date; globalThis.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + off); } static now() { return D.now() + off; } }; }; verschieben(TAG);
const { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs"), b = await bankStarten({ karte: path.resolve(arg("karte")), dist: path.resolve(arg("dist")), bauen: false, an: ["notifications=tables", "notifications:kv=aus"] });
let rot = 0; for (const breite of [1440, 390]) {
  const s = await b.sitzung({ drole: "einsatzleiter", breite, planspiel: false, ruhig: 350, init: `(${verschieben})(${TAG})` }), p = s.page, geh = async () => { await s.geh("/lage"); await s.geh("/durchfuehrung"); await p.waitForTimeout(4000); };
  await geh(); await p.evaluate(() => { const uid = window.storage.kontoId(); localStorage.setItem("josan:durchfuehrung:befund:warten:" + uid, JSON.stringify([{ id: "x|b0:t0:p0", am: new Date().toISOString(), gesehen: "offen", fehler: "Inzwischen anders festgestellt", args: { tag: "21.12-27.12.26", name: "Dario Beispiel", schichtKey: "b0:t0:p0", status: "nicht_durchgefuehrt", grundId: "nicht_erschienen", datumLabel: "Mo 21.12.", baustelle: "Beispielhausen Bf" } }])); });
  await geh(); const z = p.locator('[data-anker="durchfuehrung.befund-abgelehnt"]'), da = await z.count(); if (da !== 1) rot++; console.log(breite, "Zeile da :", da, da ? JSON.stringify(await z.innerText()) : "", da ? JSON.stringify(await z.boundingBox()) : "", "quer :", await p.evaluate(() => document.documentElement.scrollWidth - innerWidth));
  if (da) { await z.scrollIntoViewIfNeeded(); await p.waitForTimeout(400); } await p.screenshot({ path: path.join(AUS, `befund-${breite}-hell.png`) });
  await p.evaluate(() => { document.documentElement.setAttribute("data-theme", "dark"); }); await p.waitForTimeout(500); await p.screenshot({ path: path.join(AUS, `befund-${breite}-dunkel.png`) });
  if (da) { await z.locator("button").click(); await p.waitForTimeout(500); const n = await z.count(); if (n) rot++; console.log(breite, "nach Verwerfen :", n); } await s.ctx.close(); }
await b.zu(); process.exit(rot ? 1 : 0);
