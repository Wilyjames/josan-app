// Joue une sonde u-* du couloir (scripts/v10/schirm/proben) contre le monde LOCAL
// (Vite, ?dev=dispo, tuile Administrator) au lieu du staging. Usage :
//   node scripts/v10/abdeckung-455/lot-h-probe-lokal.mjs u-schicht-detail
//
// WORTLAUT 473, LOT H2 : LE MONDE LOCAL EST JETABLE. Sous ?dev=dispo le magasin vit en mémoire et renaît
// du semis à chaque chargement. Ce lanceur pose donc JOSAN_U310_JETABLE=1 : une sonde qui, sur le
// staging partagé, se refusait un geste sans porte de retour ou exigeait un objet marqué « U310 », peut
// ici poser sa précondition par le geste de l'écran et jouer sur un objet du semis. Sur le staging la
// variable n'est jamais posée (schirm.mjs ne la connaît pas) : la prudence du couloir y reste entière.
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { starten, BASE, warte } from "./lot-h-lib.mjs";

process.env.JOSAN_U310_JETABLE = process.env.JOSAN_U310_JETABLE || "1";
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
