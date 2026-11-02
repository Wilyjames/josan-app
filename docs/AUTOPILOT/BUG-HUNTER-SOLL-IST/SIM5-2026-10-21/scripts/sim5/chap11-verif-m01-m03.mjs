// Verification de la relecture S1-ma (12h40) : M01 ne voit pas son vehicule
// malgre une Ubernahme signee, M03 pas son protocole papier. LECTURE SEULE,
// AUCUNE ecriture, AUCUN clic qui modifie l etat : on lit seulement le chip
// "Aktueller Fahrer" (f.mitarbeiterId) et l Historie de chaque vehicule sur
// /fzzuord, compare au mecanisme lu dans src/modules/fuhrpark/logic.js et
// FuhrparkBereich.jsx (deux autorites distinctes : periode bornee vs
// "Aktueller Fahrer (sofort)").
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { navigieren, wiederholtPruefen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { dossierPreuve } from "./aides.mjs";

const RUN_DIR = join(new URL(".", import.meta.url).pathname.replace(/^\/([A-Za-z]):/, "$1:"), "..", "..");
const pfadJournal = join(RUN_DIR, "evidence", "chap11-journal", "verif-m01-m03.json");
const journal = [];
const noter = (etape, detail) => { journal.push({ etape, detail, t: new Date().toISOString() }); console.log(`${etape} :: ${JSON.stringify(detail)}`); };

async function allerVue(page, vue) {
  await navigieren(page, `/${vue}`);
  const r1 = await wiederholtPruefen(async () => {
    const t = await page.evaluate(() => document.body.innerText);
    return { ok: t.length > 500 && !/Wird geladen/i.test(t) };
  }, { timeoutMs: 60000, taktMs: 1000 });
  if (!r1.ok) {
    // staging charge (congestion mesuree ce jour par la coordination) :
    // un second essai, rechargement complet, avant de conclure a un blanc.
    await page.reload({ waitUntil: "domcontentloaded", timeout: 90000 }).catch(() => {});
    await wiederholtPruefen(async () => {
      const t = await page.evaluate(() => document.body.innerText);
      return { ok: t.length > 500 && !/Wird geladen/i.test(t) };
    }, { timeoutMs: 60000, taktMs: 1000 });
  }
  await page.waitForTimeout(500);
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const c = await ouvrirCompte(browser, "p-rolle-fuhrpark");
  const { page } = c;
  try {
    const build_servi = await page.evaluate(() => {
      const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.src);
      const idx = s.find((x) => /index-.*\.js/.test(x || ""));
      return idx ? idx.split("/").pop() : null;
    });
    noter("build_servi", build_servi);

    await allerVue(page, "fzzuord");
    const dir = dossierPreuve("verif-m01-m03");
    await page.screenshot({ path: join(dir, "_fzzuord-pleine-page.png"), fullPage: true }).catch(() => {});
    const texteComplet = await page.evaluate(() => document.body.innerText).catch(() => "(illisible)");
    noter("_texte_page_fzzuord", texteComplet.slice(0, 3000));

    for (const plaque of ["SIM5-VA", "SIM5-VB", "SIM5-VC"]) {
      const carte = page.locator(".kf-item", { hasText: plaque }).first();
      const present = await carte.count();
      if (!present) { noter(plaque, { erreur: "carte introuvable" }); continue; }
      const chip = carte.locator(".kf-chip.grau").first();
      const chipTexte = (await chip.count()) ? (await chip.innerText()).trim() : null;

      // Ouvrir l'Historie si un bouton existe (lecture seule : juste un bascule d'affichage local).
      const histBtn = carte.locator("button", { hasText: "Historie" }).first();
      if (await histBtn.count()) await histBtn.click();
      await page.waitForTimeout(300);
      const lignes = carte.locator(".fp-hist-z");
      const n = await lignes.count();
      const historie = [];
      for (let i = 0; i < n; i++) {
        const t = (await lignes.nth(i).innerText()).replace(/\s+/g, " ").trim();
        historie.push(t);
      }
      await carte.screenshot({ path: join(dir, `${plaque}.png`) }).catch(() => {});
      noter(plaque, { chip_aktueller_fahrer: chipTexte, historie_entries: n, historie });
    }
    // ---- fzprotokoll : etat actuel des protocoles de SIM5-VA/VB/VC (lecture seule,
    // AUCUN clic sur "Protokoll unterschreiben", pour ne pas rejouer le geste qui perd le protocole) ----
    await allerVue(page, "fzprotokoll");
    for (const plaque of ["SIM5-VA", "SIM5-VB", "SIM5-VC"]) {
      const carte = page.locator(".kf-item", { hasText: plaque }).first();
      if (!(await carte.count())) { noter(`${plaque}-protokoll`, { erreur: "carte introuvable" }); continue; }
      const texte = (await carte.innerText()).replace(/\s+/g, " ").trim();
      await carte.screenshot({ path: join(dir, `${plaque}-protokoll.png`) }).catch(() => {});
      noter(`${plaque}-protokoll`, { texte: texte.slice(0, 1500) });
    }
  } finally {
    writeFileSync(pfadJournal, JSON.stringify({ build_servi: journal.find((j) => j.etape === "build_servi")?.detail, journal }, null, 2));
    await fermerCompte(c);
    await browser.close();
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
