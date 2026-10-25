// SIM5 · S1 · SEMIS KW45 — RECON 3 : ouvrir le Kasten du lundi 02.11 sur
// « Musterstadt A - déroulement nominal » et relever les champs qui portent
// les NOMS des deux postes (100 SI · Name fehlt, 150 SA · Name fehlt).
// Aucune saisie, aucun Speichern. Le journal d'ecritures est releve.
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, waehlen } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

const COMPTE = "p-rolle-master";
function journal(context, lignes, hote) {
  const f = (resp) => { try {
    const m = resp.request().method(); if (!["POST","PATCH","PUT","DELETE"].includes(m)) return;
    const u = new URL(resp.url()); if (hote && u.host !== hote) return;
    const k = u.searchParams.get("key");
    lignes.push({ t: new Date().toISOString(), m, chemin: u.pathname, clef: k ? k.replace(/^eq\./,"") : null, statut: resp.status() });
  } catch {} };
  context.on("response", f); return () => context.off("response", f);
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const r = { quand: new Date().toISOString(), compte: COMPTE, aucune_saisie: true };
  const dir = dossierPreuve("semis-kw45-recon");
  const c = await ouvrirCompte(browser, COMPTE, { pfad: "/" });
  const ecr = []; const off = journal(c.context, ecr, supabaseHosts().staging);
  try {
    const page = c.page;
    await navigieren(page, "/plan/kw45-2026");
    await page.waitForTimeout(2500);
    await waehlen(page, ".wp", ["KW", "45"], { timeoutMs: 10000 }).catch(() => {});
    await page.waitForTimeout(1500);

    const carte = page.locator('.wm-linie').nth(0).locator('[data-anker="wochenplan.karte"]').first();
    r.carte_titre = await carte.getAttribute("title").catch(() => null);
    await carte.click({ timeout: 10000 }).catch((e) => { r.clic_erreur = e.message; });
    await page.waitForTimeout(2500);

    r.detail_present = await page.locator("#k2-detail").count().catch(() => 0);
    r.detail_texte = await page.locator("#k2-detail").first().innerText().then((t) => t.slice(0, 5000)).catch(() => null);
    r.champs = await page.evaluate(() => {
      const d = document.querySelector("#k2-detail"); if (!d) return null;
      return [...d.querySelectorAll("input,select,textarea,button")].map((e) => ({
        tag: e.tagName.toLowerCase(), type: e.getAttribute("type"), classe: e.className,
        anker: e.getAttribute("data-anker"), ph: e.getAttribute("placeholder"),
        titre: e.getAttribute("title"), valeur: (e.value || "").slice(0, 60),
        texte: (e.innerText || "").replace(/\s+/g, " ").trim().slice(0, 60),
      }));
    }).catch((e) => ({ erreur: e.message }));
    await page.locator("#k2-detail").first().screenshot({ path: join(dir, "kasten-A-lundi.png") }).catch(() => {});
    r.ecritures = ecr;
  } catch (e) { r.erreur_fatale = e.message; }
  finally { off(); await fermerCompte(c); await browser.close().catch(() => {}); }
  const pfad = join(dir, `recon3-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
