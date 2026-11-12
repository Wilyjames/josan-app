#!/usr/bin/env node
// ============================================================
//  PROFILS 1111 · M2.p-ma-f · SONDE CSS — chaque écran du Mitarbeiter dans les 4 tailles
//  360×740, 390×844, 820×1180, 1440×900 : débordement horizontal, champs < 16 px,
//  cibles < 44 px, contrastes < 4,5:1, textes coupés, barres fixes (zone sûre).
//
//    node scripts/profils-1111/ma-f-css.mjs [--dist <dir>] [--json <dossier>] [--captures <dossier>] [--tailles 360x740,390x844]
//  Sortie 0 = aucune faute dure (débordement de page, champ < 16 px) ; 1 = au moins une ; 2 = banc cassé.
//  Les relevés (JSON courts, sans nom de personne : classes et chiffres seulement) vont dans --json.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { bancOuvrir, mesureCss, arg, TAILLES } from "./ma-f-banc.mjs";

const JSON_DIR = arg("json", null);
const CAP = arg("captures", null);
const tailles = arg("tailles", null) ? arg("tailles").split(",").map((t) => t.split("x").map(Number)) : TAILLES;
const clic = async (page, sel, opt = {}) => { await page.locator(sel).first().click({ timeout: 6000, ...opt }); await page.waitForTimeout(700); };
const texteClic = async (page, re) => { await page.getByText(re).first().click({ timeout: 6000 }); await page.waitForTimeout(700); };

/** Les écrans : [nom, geste]. Chaque geste part d'un état NEUF (rechargement → Plan), pour qu'une feuille restée ouverte ne fausse pas le suivant. */
const tab = (t) => async (page) => clic(page, `[data-anker="ma-tab-${t}"]`);
const menu = async (p) => clic(p, '[data-anker="ma-kopf-menu"]');
export const ECRANS = [
  ["plan", async () => {}],
  ["plan-schicht-blatt", async (p) => { await clic(p, '[data-anker="ma-plan-karte"]'); }],
  ["plan-naechste-woche", async (p) => { await clic(p, 'button[aria-label="Nächste Woche"], button:has-text("Nächste Woche")'); }],
  ["heute", tab("heute")],
  ["heute-abweichung", async (p) => { await tab("heute")(p); await clic(p, '[data-anker="heute.abweichung"]'); }],
  ["stunden", tab("stunden")],
  ["stunden-nachtragen", async (p) => { await tab("stunden")(p); await texteClic(p, /Jetzt nachtragen/); }],
  ["team", tab("chat")],
  ["team-chat-disposition", async (p) => { await tab("chat")(p); await texteClic(p, /Einsatzplan, Schichten/); }],
  ["team-antraege", async (p) => { await tab("chat")(p); await clic(p, '[data-anker="ma-team-b1.antraege"]'); }],
  ["einreichen-antrag-stellen", async (p) => { await tab("chat")(p); await texteClic(p, /^Antrag stellen$/); }],
  ["tank", tab("tank")],
  ["tank-neue-anfrage", async (p) => { await tab("tank")(p); await texteClic(p, /^Neue Anfrage$/); }],
  ["material", tab("material")],
  ["material-qr", async (p) => { await tab("material")(p); await texteClic(p, /QR-Code scannen/); }],
  ["kopf-menu", menu],
  ["profil", async (p) => { await menu(p); await texteClic(p, /^Profil$/); }],
  ["suche", async (p) => { await menu(p); await texteClic(p, /^Suchen$/); }],
  ["deine-lage", async (p) => { await menu(p); await clic(p, '[data-anker="ma-kopf-lage"]'); }],
  ["tutorial", async (p) => { await menu(p); await clic(p, '[data-anker="ma-tutorial"]'); }],
  ["glocke", async (p) => { await clic(p, '[data-anker="schale-glocke-knopf"]'); }],
  ["josan", async (p) => { await clic(p, '[data-anker="josan-knopf"]'); }],
];
export async function neuf(page, APP) {
  await page.goto(APP + "/ma/plan", { waitUntil: "commit" });
  await page.waitForSelector('[data-anker="ma-tab-plan"]', { timeout: 60000 });
  await page.waitForFunction(() => !document.querySelector(".boot") && document.querySelectorAll('[data-anker="ma-plan-karte"]').length > 0, null, { timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(900);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  let banc;
  try { banc = await bancOuvrir(); } catch (e) { console.error("BANC CASSÉ : " + e.message); process.exit(2); }
  let dures = 0;
  const resume = [];
  for (const [w, h] of tailles) {
    const { page, ctx } = await banc.ma({ largeur: w, hauteur: h });
    const releve = { taille: `${w}x${h}`, ecrans: {} };
    for (const [nom, geste] of ECRANS) {
      let m;
      try { await neuf(page, banc.APP); await geste(page); await page.waitForTimeout(500); m = await page.evaluate(mesureCss); m.chemin = await page.evaluate(() => location.pathname); }
      catch (e) { m = { rate: String(e.message || e).split("\n")[0].slice(0, 160) }; }
      releve.ecrans[nom] = m;
      if (CAP) { fs.mkdirSync(CAP, { recursive: true }); await page.screenshot({ path: path.join(CAP, `${w}-${nom}.png`) }).catch(() => {}); }
      if (!m.rate) { if (m.debordePage > 1) dures++; dures += m.champsPetits; }
      resume.push(`${w}x${h} ${nom.padEnd(28)} ${m.rate ? "GESTE RATÉ : " + m.rate : `déborde ${m.debordePage} · hors ${m.nHors} · champs<16 ${m.champsPetits}/${m.champs.length} · cibles<44 ${m.nCibles} · contraste ${m.nContrastes} · coupés ${m.nCoupes} · <12px ${m.petits}`}`);
    }
    if (JSON_DIR) { fs.mkdirSync(JSON_DIR, { recursive: true }); fs.writeFileSync(path.join(JSON_DIR, `ma-f-css-${w}x${h}.json`), JSON.stringify(releve, null, 1)); }
    await ctx.close();
  }
  console.log(resume.join("\n"));
  console.log(JSON.stringify({ etrangeres: banc.stat.etrangeres, erreursPage: [...new Set(banc.stat.erreursPage)].slice(0, 10), console: [...new Set(banc.stat.console)].slice(0, 10), dures }));
  await banc.fermer();
  process.exit(dures ? 1 : 0);
}
