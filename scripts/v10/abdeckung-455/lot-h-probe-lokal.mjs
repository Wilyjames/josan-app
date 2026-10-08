// Joue une sonde u-* du couloir (scripts/v10/schirm/proben) contre le monde LOCAL
// (Vite, ?dev=dispo, tuile Administrator) au lieu du staging. Usage :
//   node scripts/v10/abdeckung-455/lot-h-probe-lokal.mjs u-schicht-detail
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { starten, BASE, warte } from "./lot-h-lib.mjs";

const name = process.argv[2];
const mod = await import(pathToFileURL(resolve("scripts/v10/schirm/proben", name + ".schirm.mjs")).href);
const { browser, page } = await starten();
const log = [];
const o = {
  base: BASE + "/?dev=dispo",
  ok: (c, t) => { log.push((c ? "ok   " : "FAIL ") + t); console.log((c ? "ok   " : "FAIL ") + t); return c; },
  mesure: (n, v) => { log.push("mesure " + n); },
  attendre: warte,
  info: () => {}, log: () => {},
};
try { await mod.probe.joue(page, o); } catch (e) { console.log("ABBRUCH", String(e.stack || e).slice(0, 600)); }
finally { await browser.close(); }
