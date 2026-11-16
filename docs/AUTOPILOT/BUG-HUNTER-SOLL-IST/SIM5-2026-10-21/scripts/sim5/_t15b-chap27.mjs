// ============================================================
//  T15-B · CHAPITRE 27 — S132 (Lage : chaque métier retrouve son prochain
//  travail), S133 (Deine Dossiers : offen / aufgeschoben), S134 (Josan
//  Assistent), S135 (Entscheidungen : direction et Teamleiter).
//  Lecture seule : aucun dossier différé ni résolu, aucune question posée
//  à l'Assistent qui déclencherait une action, aucune décision appliquée.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, nouveauGeste } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";

const MOTS = ["nicht gemessen", "Dossier", "Offen", "Aufgeschoben", "aufschieben", "Erledigen", "Später",
  "Warum", "Dimension", "Entscheidung", "Entscheidungen", "Vorschlag", "Assistent", "Auftrag",
  "annehmen", "ablehnen", "Keine", "Lage", "Quelle", "Herkunft"];
const mots = (t) => { const o = {}; for (const w of MOTS) o[w] = (t.match(new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi")) || []).length; return o; };
const anc = (page, rx) => page.evaluate((s) => [...new Set(Array.from(document.querySelectorAll("[data-anker]"))
  .map((e) => e.getAttribute("data-anker")).filter((a) => a && new RegExp(s, "i").test(a)))], rx).catch(() => []);

const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
const out = { chapitre: 27, quand: new Date().toISOString(), lot: "T15-B", profils: {} };
const dir = dossierPreuve("CH27");
try {
  for (const konto of ["p-rolle-chefin", "p-rolle-statistiker", "p-rolle-qm"]) {
    nouveauGeste(`CH27-${konto}`);
    const c = await ouvrirCompte(browser, konto, { pfad: "/lage" });
    const rec = {};
    try {
      await c.page.waitForTimeout(10000);
      // S132 / S133 : la Lage
      const t = await c.page.locator("body").innerText().then((x) => x.replace(/\n{2,}/g, "\n")).catch(() => "");
      rec.lage = { url: c.page.url(), mots: mots(t), ancres: await anc(c.page, "josan|lage|dossier|aufgeschob") };
      rec.lage.boutons = await c.page.evaluate(() => Array.from(document.querySelectorAll("button,[role=button]"))
        .map((e) => ({ t: (e.innerText || "").trim().slice(0, 40), off: e.disabled === true }))
        .filter((b) => b.t && /erledig|später|spaeter|warum|aufschie|offen|öffnen|oeffnen/i.test(b.t)).slice(0, 14)).catch(() => []);
      const i = Math.max(t.indexOf("Nach Nutzung ordnen"), 0);
      rec.lage.extrait = t.slice(i + 40, i + 1500);
      await c.page.screenshot({ path: join(dir, `lage-${konto}.png`), fullPage: true }).catch(() => {});
      // S135 : Entscheidungen — présent ou non selon le profil
      rec.a_entscheidungen = await c.page.evaluate(() => !!document.querySelector('[data-anker="menue-eintrag-entscheidungen"]')).catch(() => null);
      if (rec.a_entscheidungen) {
        await c.page.locator('[data-anker="menue-eintrag-entscheidungen"]').first().click({ timeout: 9000 }).catch(() => {});
        await c.page.waitForTimeout(8000);
        const te = await c.page.locator("body").innerText().then((x) => x.replace(/\n{2,}/g, "\n")).catch(() => "");
        rec.entscheidungen = { url: c.page.url(), mots: mots(te), ancres: await anc(c.page, "entscheid|vorschlag") };
        const j = Math.max(te.indexOf("Nach Nutzung ordnen"), 0);
        rec.entscheidungen.extrait = te.slice(j + 40, j + 1200);
        await c.page.screenshot({ path: join(dir, `entscheidungen-${konto}.png`), fullPage: true }).catch(() => {});
      }
      // S134 : le Josan-Assistent
      if (await c.page.locator('[data-anker="menue-eintrag-assistent"]').first().count().then((n) => n > 0).catch(() => false)) {
        await c.page.locator('[data-anker="menue-eintrag-assistent"]').first().click({ timeout: 9000 }).catch(() => {});
        await c.page.waitForTimeout(8000);
        const ta = await c.page.locator("body").innerText().then((x) => x.replace(/\n{2,}/g, "\n")).catch(() => "");
        rec.assistent = { url: c.page.url(), mots: mots(ta), ancres: await anc(c.page, "assist|josan|auftrag") };
        const k = Math.max(ta.indexOf("Nach Nutzung ordnen"), 0);
        rec.assistent.extrait = ta.slice(k + 40, k + 1200);
        await c.page.screenshot({ path: join(dir, `assistent-${konto}.png`), fullPage: true }).catch(() => {});
      }
      out.profils[konto] = rec;
      console.log(`\n=== ${konto}`);
      console.log(` lage ${rec.lage.url} mots=${JSON.stringify(rec.lage.mots)}`);
      console.log(`  ancres=${JSON.stringify(rec.lage.ancres)}`);
      console.log(`  boutons=${JSON.stringify(rec.lage.boutons.map((b) => b.t))}`);
      console.log(` entscheidungen: ${rec.a_entscheidungen ? rec.entscheidungen.url + " ancres=" + JSON.stringify(rec.entscheidungen.ancres) : "PAS D ENTREE"}`);
      console.log(` assistent: ${rec.assistent ? rec.assistent.url + " ancres=" + JSON.stringify(rec.assistent.ancres) : "pas d entree"}`);
    } finally { await fermerCompte(c).catch(() => {}); }
  }
} catch (e) { out.echec = String((e && e.message) || e); console.log("ECHEC " + out.echec); }
finally { await browser.close().catch(() => {}); }
writeFileSync(join(dir, "chap27.json"), JSON.stringify(out, null, 2));
console.log("\njournal écrit");
