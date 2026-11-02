// ============================================================
//  T15-B · LA SONDE DE LECTURE (25.10.2026) — ouvre UN compte, arrive sur UN
//  écran, et rend ce que l'écran PORTE : adresse réelle, titre, ancres
//  visibles, texte, refus lus, plus une capture. Elle n'écrit RIEN dans
//  l'app : aucune action, aucun formulaire, aucun bouton d'écriture cliqué.
//  C'est l'instrument des chapitres 18-29, qui mesurent surtout « ce profil
//  voit-il / peut-il atteindre cet objet ».
//
//  Usage : node _t15b-sonde.mjs <compte> <pfad> [--id <ID>] [--attente ms]
//          [--clic <ancre>]  (un clic de NAVIGATION seulement)
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, nouveauGeste, abandonsDuGeste } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";

const args = process.argv.slice(2);
const konto = args[0];
const pfad = args[1] || "/";
const arg = (n, d = null) => { const i = args.indexOf(`--${n}`); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d; };
const id = arg("id", `sonde-${konto}-${pfad.replace(/[^a-z0-9]+/gi, "-")}`);
const attente = Number(arg("attente", 7000));
const clic = arg("clic", null);

function lireBuild(page) {
  return page.evaluate(() => {
    const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
    const i = s.find((x) => /index-.*\.js/.test(x || ""));
    return i ? i.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
const r = { id, konto, pfad_demande: pfad, quand: new Date().toISOString() };
let c = null;
try {
  nouveauGeste(id);
  c = await ouvrirCompte(browser, konto, { pfad });
  r.build_servi = await lireBuild(c.page);
  await c.page.waitForTimeout(attente);
  if (clic) {
    const loc = c.page.locator(`[data-anker="${clic}"]`).first();
    r.clic = { ancre: clic, present: await loc.count().then((n) => n > 0).catch(() => false) };
    if (r.clic.present) { await loc.click({ timeout: 8000 }).catch((e) => { r.clic.echec = String(e.message).slice(0, 120); }); await c.page.waitForTimeout(4000); }
  }
  r.url_reelle = c.page.url();
  r.titre = await c.page.title().catch(() => null);
  r.ancres_visibles = await c.page.evaluate(() => Array.from(document.querySelectorAll("[data-anker]"))
    .filter((e) => e.offsetParent !== null || e.getClientRects().length > 0)
    .map((e) => e.getAttribute("data-anker"))).catch(() => []);
  r.refus = await c.page.evaluate(() => Array.from(document.querySelectorAll('.jg-err,[role="alert"]'))
    .map((e) => (e.innerText || "").trim()).filter(Boolean).slice(0, 10)).catch(() => []);
  r.texte = await c.page.locator("body").innerText().then((t) => t.replace(/\n{2,}/g, "\n").slice(0, 6000)).catch(() => null);
  const dir = dossierPreuve(id);
  await c.page.screenshot({ path: join(dir, "ecran.png"), fullPage: false }).catch(() => {});
  r.abandons_garde = abandonsDuGeste().map((a) => `${a.methode} ${a.host}${a.pfad}`);
  writeFileSync(join(dir, "sonde.json"), JSON.stringify(r, null, 2));
  console.log(JSON.stringify({ id: r.id, url: r.url_reelle, build: r.build_servi, ancres: r.ancres_visibles.length, refus: r.refus, abandons: r.abandons_garde.length }, null, 2));
  console.log("--- ANCRES ---\n" + r.ancres_visibles.join(" "));
  console.log("--- TEXTE ---\n" + (r.texte || "").slice(0, 3000));
} catch (e) {
  r.echec = String((e && e.message) || e);
  console.log("ECHEC: " + r.echec);
} finally {
  if (c) await fermerCompte(c).catch(() => {});
  await browser.close().catch(() => {});
}
