// ============================================================
//  T15-B · CHAPITRE 18 — S089-M04 / S089-M05 (mode DENY) et S091.
//
//  CE QUE LA MESURE DOIT ÉTABLIR POUR S089.DENY : « Seul M03 est responsable
//  LN de B ; un autre MA, même Sakra ailleurs, ne dépose pas comme
//  responsable de B sans affectation explicite. » Un DENY ne se prouve pas
//  sur un seul écran : on balaye TOUT l'espace du salarié (les sept onglets
//  de `ma-tabbar`) et on cherche la moindre porte de dépôt LN — l'entrée du
//  contrat (« Anträge → Leistungsnachweise »), « LN selbst hochladen »,
//  « Rückgabe », « Als unterschrieben anerkennen ». Absence partout = DENY
//  observé ; présence quelque part = à instruire, jamais un DENY deviné.
//
//  AUCUNE ÉCRITURE : navigation et lecture seulement.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, nouveauGeste, abandonsDuGeste } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";

const MOTS_LN = [/leistungsnachweis/i, /\bLNW?\b/, /selbst hochladen/i, /r[üu]ckgabe/i, /als unterschrieben/i, /unterschrieben anerkennen/i];
const ONGLETS = ["heute", "plan", "stunden", "chat", "material", "antr", "profil"];

function lireBuild(page) {
  return page.evaluate(() => {
    const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
    const i = s.find((x) => /index-.*\.js/.test(x || ""));
    return i ? i.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

async function balayerMa(page, konto, dir) {
  const vus = [];
  for (const t of ONGLETS) {
    const anc = `ma-tab-${t}`;
    const loc = page.locator(`[data-anker="${anc}"]`).first();
    const present = await loc.count().then((n) => n > 0).catch(() => false);
    if (!present) { vus.push({ onglet: t, present: false }); continue; }
    await loc.click({ timeout: 8000 }).catch(() => {});
    await page.waitForTimeout(3500);
    const texte = await page.locator("body").innerText().catch(() => "");
    const ancres = await page.evaluate(() => Array.from(document.querySelectorAll("[data-anker]"))
      .filter((e) => e.offsetParent !== null || e.getClientRects().length > 0)
      .map((e) => e.getAttribute("data-anker"))).catch(() => []);
    const touches = MOTS_LN.filter((rx) => rx.test(texte)).map((rx) => String(rx));
    const ancresLn = ancres.filter((a) => /ln|nachweis|unterschrieb|rueckgabe|rückgabe/i.test(a || ""));
    await page.screenshot({ path: join(dir, `${konto}-${t}.png`) }).catch(() => {});
    vus.push({ onglet: t, present: true, url: page.url(), mots_ln_dans_le_texte: touches, ancres_ln: ancresLn,
      extrait: texte.replace(/\n{2,}/g, "\n").slice(0, 900) });
  }
  return vus;
}

const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
const sortie = { chapitre: 18, quand: new Date().toISOString(), lot: "T15-B", comptes: {} };
try {
  for (const konto of ["p-sim5-m04", "p-sim5-m05"]) {
    const id = `S089-${konto.slice(-3).toUpperCase()}`;
    const dir = dossierPreuve(id);
    nouveauGeste(id);
    const c = await ouvrirCompte(browser, konto, { pfad: "/ma/heute" });
    try {
      const build = await lireBuild(c.page);
      await c.page.waitForTimeout(6000);
      const identite = await c.page.locator('[data-anker="ma-gruss"]').innerText().catch(() => null);
      const onglets = await balayerMa(c.page, konto, dir);
      const aucuneporteLn = onglets.every((o) => !o.present || (o.mots_ln_dans_le_texte.length === 0 && o.ancres_ln.length === 0));
      sortie.comptes[konto] = { id, build_servi: build, identite, onglets, aucune_porte_ln: aucuneporteLn,
        abandons_garde: abandonsDuGeste().map((a) => `${a.methode} ${a.host}${a.pfad}`) };
      console.log(`${konto} (${identite}) build=${build} aucune_porte_ln=${aucuneporteLn}`);
      for (const o of onglets) console.log(`  ${o.onglet}: present=${o.present} mots=${JSON.stringify(o.mots_ln_dans_le_texte)} ancres_ln=${JSON.stringify(o.ancres_ln)}`);
    } finally { await fermerCompte(c).catch(() => {}); }
  }
} catch (e) {
  sortie.echec = String((e && e.message) || e);
  console.log("ECHEC: " + sortie.echec);
} finally { await browser.close().catch(() => {}); }
writeFileSync(join(dossierPreuve("S089-journal"), "chap18-balayage.json"), JSON.stringify(sortie, null, 2));
console.log("journal écrit");
