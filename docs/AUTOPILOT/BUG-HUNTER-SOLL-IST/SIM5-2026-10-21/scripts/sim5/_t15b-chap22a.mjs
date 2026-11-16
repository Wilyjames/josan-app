// ============================================================
//  T15-B · CHAPITRE 22, côté salarié — S108-M02..M05
//  « Le salarié signale ce qu'il constate » (entrée : Mitarbeiter →
//  mission → Abweichung melden).
//  On relève, en lecture seule : le salarié a-t-il une mission, et la porte
//  « Abweichung melden » lui est-elle offerte ? Plus l'état de ses propres
//  signalements (S108.P02 côté salarié) et ce que son espace qualité montre.
//  Aucun signalement créé.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, nouveauGeste } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";

const RX = /abweichung|melden|qualit|mangel|m[äa]ngel/i;
const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
const out = { chapitre: 22, cote: "salarie", quand: new Date().toISOString(), lot: "T15-B", comptes: {} };
const dir = dossierPreuve("CH22-MA");
try {
  for (const n of ["02", "03", "04", "05"]) {
    const konto = `p-sim5-m${n}`;
    nouveauGeste(`S108-M${n}`);
    const c = await ouvrirCompte(browser, konto, { pfad: "/ma/heute" });
    const rec = {};
    try {
      await c.page.waitForTimeout(8000);
      const t0 = await c.page.locator("body").innerText().catch(() => "");
      rec.nom = (t0.split("\n").find((l) => /Muster|Beispiel|Probe|Test/i.test(l)) || "").trim() || null;
      rec.mots_heute = {};
      for (const w of ["Abweichung", "melden", "Qualität", "Mangel", "Einsatz", "Schicht", "Baustelle"]) rec.mots_heute[w] = (t0.match(new RegExp(w, "gi")) || []).length;
      // Les ancres et boutons qui parlent d'écart, sur Heute puis sur Plan.
      const releve = async (ou) => ({
        ou, url: c.page.url(),
        ancres: await c.page.evaluate((s) => [...new Set(Array.from(document.querySelectorAll("[data-anker]"))
          .map((e) => e.getAttribute("data-anker")).filter((a) => a && new RegExp(s, "i").test(a)))], RX.source).catch(() => []),
        boutons: await c.page.evaluate((s) => Array.from(document.querySelectorAll("button,[role=button],a"))
          .map((e) => ({ a: e.getAttribute("data-anker"), t: (e.innerText || "").trim().slice(0, 44), off: e.disabled === true }))
          .filter((b) => b.t && new RegExp(s, "i").test(b.t)).slice(0, 12), RX.source).catch(() => []),
      });
      rec.heute = await releve("heute");
      // L'onglet Plan : c'est là que vivent les missions du salarié.
      await c.page.locator('[data-anker="ma-tab-plan"]').first().click({ timeout: 8000 }).catch(() => {});
      await c.page.waitForTimeout(5000);
      const tp = await c.page.locator("body").innerText().catch(() => "");
      rec.plan = await releve("plan");
      rec.plan.a_des_missions = /\d{2}\.\d{2}\.\d{4}|\d{2}\.\d{2}\.\d{2}/.test(tp) && !/Keine|keine Eins/i.test(tp.slice(0, 2000));
      rec.plan.extrait = tp.replace(/\n{2,}/g, "\n").slice(0, 900);
      await c.page.screenshot({ path: join(dir, `${konto}-plan.png`) }).catch(() => {});
      out.comptes[konto] = rec;
      console.log(`=== ${konto} (${rec.nom}) mots_heute=${JSON.stringify(rec.mots_heute)}`);
      console.log(` heute ancres=${JSON.stringify(rec.heute.ancres)} boutons=${JSON.stringify(rec.heute.boutons.map((b) => b.t))}`);
      console.log(` plan  ancres=${JSON.stringify(rec.plan.ancres)} boutons=${JSON.stringify(rec.plan.boutons.map((b) => b.t))} missions=${rec.plan.a_des_missions}`);
    } finally { await fermerCompte(c).catch(() => {}); }
  }
} catch (e) { out.echec = String((e && e.message) || e); console.log("ECHEC " + out.echec); }
finally { await browser.close().catch(() => {}); }
writeFileSync(join(dir, "chap22-ma.json"), JSON.stringify(out, null, 2));
console.log("journal écrit");
