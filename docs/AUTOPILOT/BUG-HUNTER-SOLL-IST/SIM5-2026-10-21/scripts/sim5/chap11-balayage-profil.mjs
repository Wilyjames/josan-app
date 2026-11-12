// Balayage de tous les ecrans accessibles au profil p-rolle-fuhrpark (ordre
// de le propriétaire : chaque module, chaque profil). LECTURE SEULE : aucune
// ecriture, aucun clic sur un bouton d'action — seulement la navigation
// d'un ecran a l'autre et la lecture de ce qui s'affiche. Deux colonnes :
// ecarts (l'ecran existe mais affiche quelque chose de visiblement casse)
// et blancs (l'ecran est vide/inaccessible, avec sa cause).
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { navigieren, wiederholtPruefen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const RUN_DIR = join(new URL(".", import.meta.url).pathname.replace(/^\/([A-Za-z]):/, "$1:"), "..", "..");
const pfadJournal = join(RUN_DIR, "evidence", "chap11-journal", "balayage-profil-fuhrpark.json");

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const c = await ouvrirCompte(browser, "p-rolle-fuhrpark");
  const { page } = c;
  const resultats = [];
  try {
    const build_servi = await page.evaluate(() => {
      const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.src);
      const idx = s.find((x) => /index-.*\.js/.test(x || ""));
      return idx ? idx.split("/").pop() : null;
    });

    const menuPret = await wiederholtPruefen(async () => ({ ok: (await page.evaluate(() => document.querySelectorAll("[data-view]").length)) > 0 }), { timeoutMs: 120000, taktMs: 1000 });
    if (!menuPret.ok) console.log("  ATTENTION : le menu n'est pas apparu en 120 s (staging probablement congestionne).");
    // Tous les [data-view] visibles dans le menu rendu pour CE profil, avec leur libelle.
    const entrees = await page.evaluate(() => {
      const vu = new Map();
      for (const el of document.querySelectorAll("[data-view]")) {
        const id = el.getAttribute("data-view");
        if (!id || vu.has(id)) continue;
        vu.set(id, (el.innerText || "").replace(/\s+/g, " ").trim());
      }
      return [...vu.entries()].map(([id, label]) => ({ id, label }));
    });
    console.log(`${entrees.length} entrées de menu trouvées pour p-rolle-fuhrpark.`);

    for (const { id, label } of entrees) {
      const t0 = Date.now();
      let etat = "inconnu", detail = "";
      try {
        await navigieren(page, `/${id}`);
        const r = await wiederholtPruefen(async () => {
          const txt = await page.evaluate(() => document.body.innerText);
          return { ok: txt.length > 300 && !/Wird geladen/i.test(txt), txt };
        }, { timeoutMs: 20000, taktMs: 500 });
        const texte = await page.evaluate(() => document.body.innerText).catch(() => "");
        const vide = texte.trim().length < 300;
        const bloque = /Wird geladen/i.test(texte);
        const refusAffiche = /Zugriff verweigert|kein Zugriff|nicht berechtigt|torWache/i.test(texte);
        const erreurJs = await page.evaluate(() => !!document.querySelector("#error-boundary, .error-boundary")).catch(() => false);
        if (erreurJs) { etat = "ECART"; detail = "error-boundary affiche"; }
        else if (bloque) { etat = "BLANC"; detail = "reste sur « Wird geladen… » plus de 20 s"; }
        else if (vide) { etat = "BLANC"; detail = `contenu trop court (${texte.trim().length} car.) — ecran vide ou refuse silencieusement`; }
        else if (refusAffiche) { etat = "BLANC"; detail = "refus de porte affiche (attendu ou non, a verifier)"; }
        else { etat = "OK"; detail = `${texte.trim().length} car. affiches en ${Date.now() - t0} ms`; }
      } catch (e) {
        etat = "ECART"; detail = `exception : ${e.message}`;
      }
      console.log(`${etat.padEnd(6)} /${id} (${label}) :: ${detail}`);
      resultats.push({ id, label, etat, detail });
    }

    writeFileSync(pfadJournal, JSON.stringify({ build_servi, mesure_le: new Date().toISOString(), resultats }, null, 2));
  } finally {
    await fermerCompte(c);
    await browser.close();
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
