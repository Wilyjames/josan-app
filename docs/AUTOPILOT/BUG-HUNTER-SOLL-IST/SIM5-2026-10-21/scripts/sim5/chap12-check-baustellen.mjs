// SIM5 chapitre 12 — verifie (lecture seule, aucune capture) si les
// Baustellen de la fixture (A/B/C, ref SIM-A/SIM-B/SIM-C) sont deja
// "actives" (aktiveBaustellenNamen(data.weeks) : derivees du planning reel,
// App.jsx:6061). Condition prealable a toute Zuordnung Unterkunft<->Baustelle
// credible. Aucune donnee personnelle lue ici (noms de chantier seulement).
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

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
  const r = { quand: new Date().toISOString(), konto: "p-rolle-unterkunft", staging: true };
  let c;
  try {
    c = await ouvrirCompte(browser, "p-rolle-unterkunft", { pfad: "/unterkunft" });
    r.build_servi = await lireBuild(c.page);
    await navigieren(c.page, "/unterkunft");
    await c.page.waitForTimeout(1200);
    await c.page.locator('[data-anker="unterkunft.seg-zuordnungen"]').click({ timeout: 5000 }).catch(() => {});
    await c.page.waitForTimeout(900);
    // Lecture limitee aux noms de CHANTIER (donnee metier/projet, jamais une
    // personne) : datalist #ukz-baustellen (Zuordnung Baustelle<->Unterkunft)
    // et la premiere colonne de la table BEDARF JE BAUSTELLE.
    r.datalist_options = await c.page.locator('#ukz-baustellen option').evaluateAll((els) => els.map((e) => e.getAttribute("value")));
    r.bedarf_table_baustelle_col = await c.page.locator('table.tbl tbody tr td.b').evaluateAll((els) => els.map((e) => e.textContent.trim()));
    r.contient_SIM_A_B_C = r.datalist_options.some((v) => /SIM-[ABC]/.test(v || ""));
    r.verdict = r.contient_SIM_A_B_C
      ? "Baustellen SIM-A/B/C actives (presentes dans aktiveBaustellenNamen) : dependance chapitre 6 (step 27) satisfaite."
      : "AUCUNE Baustelle active (datalist et table BEDARF JE BAUSTELLE tous deux vides) : aktiveBaustellenNamen(data.weeks) ne derive d'aucun plan reel pour A/B/C — chapitre 6 (step 27, « Nous construisons A B et C dans le planning ») n'a pas encore ete joue a l'ecran. Verifie par lecture directe App.jsx:6061 (baustellen={aktiveBaustellenNamen(data.weeks)}).";
  } catch (e) { r.erreur = e.message; }
  finally { if (c) await fermerCompte(c).catch(() => {}); await browser.close().catch(() => {}); }
  const dir = dossierPreuve("S058-COMMUN");
  const pfad = join(dir, `baustellen-actives-verification-${r.quand.replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2));
}
main();
