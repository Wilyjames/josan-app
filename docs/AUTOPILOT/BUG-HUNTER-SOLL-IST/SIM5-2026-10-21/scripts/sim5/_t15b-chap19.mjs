// ============================================================
//  T15-B · CHAPITRE 19 — S096 (Nachtrag de C, Projektmanager) et S097
//  (conséquence commerciale : Nachträge puis Rentabilität je Baustelle).
//
//  Le chantier C n'existe pas (fait transversal du rendu). La mesure utile
//  qui reste, et qu'on fait ici : le MÉCANISME existe-t-il, et que
//  propose-t-il ? On relève, en lecture seule, les projets réellement
//  offerts au Projektmanager, les portes « Nachtrag-Kandidaten » /
//  « Nachtrag frei erfassen » / « PDF (für den Kunden) », puis chez le
//  Statistiker la « Rentabilität je Baustelle » et sa distinction
//  prévision / facture / paiement (assertion S097.N01).
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, nouveauGeste, abandonsDuGeste } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";

const MOTS_NACHTRAG = ["Nachtrag", "Nachträge", "Nachtrag-Kandidaten", "frei erfassen", "für den Kunden", "PDF"];
const MOTS_RENTA = ["Rentabilität", "je Baustelle", "Prognose", "Rechnung", "Zahlung", "bezahlt", "Erlös", "Kosten", "Ergebnis"];

function build(page) {
  return page.evaluate(() => {
    const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
    const i = s.find((x) => /index-.*\.js/.test(x || "")); return i ? i.replace(/^.*\//, "") : null;
  }).catch(() => null);
}
async function lire(page, mots) {
  const t = await page.locator("body").innerText().catch(() => "");
  const c = {}; for (const w of mots) c[w] = (t.match(new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi")) || []).length;
  return { compte: c, texte: t.replace(/\n{2,}/g, "\n") };
}
async function ancres(page, rx) {
  return page.evaluate((s) => [...new Set(Array.from(document.querySelectorAll("[data-anker]"))
    .map((e) => e.getAttribute("data-anker")).filter((a) => a && new RegExp(s, "i").test(a)))], rx).catch(() => []);
}

const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
const out = { chapitre: 19, quand: new Date().toISOString(), lot: "T15-B", ecrans: {} };
const dir = dossierPreuve("S096-S097");
try {
  // --- S096 : le Projektmanager et ses projets ---
  nouveauGeste("S096");
  let c = await ouvrirCompte(browser, "p-rolle-projektmanager", { pfad: "/" });
  try {
    await c.page.waitForTimeout(9000);
    const menu = await ancres(c.page, "menue-eintrag");
    const r = { build_servi: await build(c.page), url: c.page.url(), entrees_menu: menu };
    const l = await lire(c.page, MOTS_NACHTRAG);
    r.mots_accueil = l.compte;
    r.menu_texte = l.texte.slice(0, 1400);
    await c.page.screenshot({ path: join(dir, "pm-accueil.png") }).catch(() => {});
    // Chercher un écran de projets / rentabilité parmi les entrées du menu.
    for (const cible of ["rentabilitaet", "projekte", "projekt", "quartal", "monat", "bilanz"]) {
      const anc = menu.find((a) => a.toLowerCase().includes(cible));
      if (!anc) continue;
      await c.page.locator(`[data-anker="${anc}"]`).first().click({ timeout: 8000 }).catch(() => {});
      await c.page.waitForTimeout(7000);
      const ll = await lire(c.page, [...MOTS_NACHTRAG, ...MOTS_RENTA, "Muster A", "Muster B", "Muster C"]);
      r[`ecran_${cible}`] = { url: c.page.url(), mots: ll.compte, ancres_nachtrag: await ancres(c.page, "nachtrag|renta|projekt"),
        extrait: ll.texte.slice(0, 1500) };
      await c.page.screenshot({ path: join(dir, `pm-${cible}.png`) }).catch(() => {});
    }
    r.abandons = abandonsDuGeste().length;
    out.ecrans.projektmanager = r;
    console.log("=== PM menu:", JSON.stringify(menu));
    console.log("mots accueil:", JSON.stringify(r.mots_accueil));
    for (const k of Object.keys(r)) if (k.startsWith("ecran_")) console.log(` ${k} -> ${r[k].url} mots=${JSON.stringify(r[k].mots)} ancres=${JSON.stringify(r[k].ancres_nachtrag)}`);
  } finally { await fermerCompte(c).catch(() => {}); }

  // --- S097 : le Statistiker et la Rentabilität je Baustelle ---
  nouveauGeste("S097");
  c = await ouvrirCompte(browser, "p-rolle-statistiker", { pfad: "/" });
  try {
    await c.page.waitForTimeout(9000);
    const menu = await ancres(c.page, "menue-eintrag");
    const r = { build_servi: await build(c.page), url: c.page.url(), entrees_menu: menu };
    for (const cible of ["monat", "renta", "bilanz", "quartal"]) {
      const anc = menu.find((a) => a.toLowerCase().includes(cible));
      if (!anc) continue;
      await c.page.locator(`[data-anker="${anc}"]`).first().click({ timeout: 8000 }).catch(() => {});
      await c.page.waitForTimeout(8000);
      const ll = await lire(c.page, [...MOTS_RENTA, ...MOTS_NACHTRAG, "Muster A", "Muster B", "Muster C"]);
      r[`ecran_${cible}`] = { url: c.page.url(), mots: ll.compte, ancres: await ancres(c.page, "renta|baustelle|nachtrag|prognose|zahlung"),
        extrait: ll.texte.slice(0, 2200) };
      await c.page.screenshot({ path: join(dir, `stat-${cible}.png`) }).catch(() => {});
      console.log(` STAT ${cible} -> ${c.page.url()} mots=${JSON.stringify(ll.compte)}`);
      console.log(`  ancres=${JSON.stringify(r[`ecran_${cible}`].ancres)}`);
    }
    r.abandons = abandonsDuGeste().length;
    out.ecrans.statistiker = r;
  } finally { await fermerCompte(c).catch(() => {}); }
} catch (e) { out.echec = String((e && e.message) || e); console.log("ECHEC " + out.echec); }
finally { await browser.close().catch(() => {}); }
writeFileSync(join(dir, "chap19.json"), JSON.stringify(out, null, 2));
console.log("journal écrit");
