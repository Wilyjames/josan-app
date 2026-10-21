// SIM5 chapitre 12 — verifie (lecture seule) si les logements H-A/H-B/H-C de
// la fixture existent deja parmi les Unterkuenfte du staging. Lecture
// RESTREINTE au seul NOM du logement (b.uk-name, src/modules/unterkunft/
// components/UnterkunftHaeuser.jsx:418) : jamais la carte entiere (qui porte
// les occupants, personnes reelles du staging a cote des cinq du jeu —
// CONSIGNES-SIM5.md §7).
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const r = { quand: new Date().toISOString(), konto: "p-rolle-unterkunft" };
  let c;
  try {
    c = await ouvrirCompte(browser, "p-rolle-unterkunft", { pfad: "/unterkunft" });
    r.build_servi = await lireBuild(c.page);
    await navigieren(c.page, "/unterkunft");
    await c.page.waitForTimeout(1200);
    await c.page.locator('[data-anker="unterkunft.seg-haeuser"]').click({ timeout: 5000 }).catch(() => {});
    await c.page.waitForTimeout(900);
    // Nom SEUL (pas la carte) — strip de l'icone et du type eventuel.
    r.noms_logements = await c.page.locator('b.uk-name').evaluateAll((els) => els.map((e) => e.textContent.replace(/^🏠\s*/, "").replace(/^\+\s*/, "").trim()));
    r.h_a_present = r.noms_logements.includes("H-A");
    r.h_b_present = r.noms_logements.includes("H-B");
    r.h_c_present = r.noms_logements.includes("H-C");
  } catch (e) { r.erreur = e.message; }
  finally { if (c) await fermerCompte(c).catch(() => {}); await browser.close().catch(() => {}); }
  const dir = dossierPreuve("S058-COMMUN");
  const pfad = join(dir, `logements-h-a-b-c-verification-${r.quand.replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2));
}
main();
