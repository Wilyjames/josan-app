// ============================================================
//  SIM5-2026-10-21 · CHAPITRE 6 · S028 — EXPLORATION AVANT ECRITURE.
//  Relit l'etat reel des Kasten A/B/C sur KW45 (jours actifs, lignes de
//  personnes deja presentes, spuren ouvertes) AVANT tout geste
//  d'affectation d'equipe. Ne cree rien.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen, hausInDerSeite, waehlen } from "./aides.mjs";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const r = {};
  const dir = dossierPreuve("S028-explore");
  const c = await ouvrirCompte(browser, "p-rolle-einsatzleiter", { pfad: "/plan" });
  try {
    await wiederholtPruefen(async () => { const h = await c.page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 90000, taktMs: 500 });
    r.build_servi = await c.page.evaluate(() => {
      const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
      const idx = s.find((x) => /index-.*\.js/.test(x || ""));
      return idx ? idx.replace(/^.*\//, "") : null;
    }).catch(() => null);
    await waehlen(c.page, ".wp", ["KW", "45"], { timeoutMs: 8000 }).catch((e) => { r.selectionKW45_erreur = e.message; });
    await c.page.waitForTimeout(800);
    r.lignes_wochenboard = await c.page.evaluate(() => Array.from(document.querySelectorAll('[data-anker="wochenplan.zeile"]'))
      .map((z) => (z.querySelector(".wm-zl-name")?.textContent || "").trim()));
    await c.page.screenshot({ path: join(dir, "wochenboard-kw45.png"), fullPage: false }).catch(() => {});

    // Pour chacune des lignes dont le titre contient "A -", "B -", "C -",
    // ouvrir le detail et lire : jours actifs, lignes de personnes
    // deja presentes (b.pers), spur posee, et le contenu brut de la premiere
    // cellule funktion/gemeldet de chaque jour si une ligne existe.
    r.kaesten = [];
    for (let i = 0; i < r.lignes_wochenboard.length; i++) {
      const nom = r.lignes_wochenboard[i];
      if (!/Musterstadt (A|B|C) -/.test(nom)) continue;
      const ligne = c.page.locator('[data-anker="wochenplan.zeile"]').nth(i);
      await ligne.click();
      await wiederholtPruefen(async () => ({ ok: (await c.page.locator("#k2-detail").count()) > 0 }), { timeoutMs: 8000, taktMs: 300 });
      const detail = await c.page.evaluate(() => {
        const jours = Array.from(document.querySelectorAll("#k2-detail .k2-days .daychip.on")).map((d) => d.textContent.trim());
        const funktionSelects = Array.from(document.querySelectorAll('#k2-detail [data-anker="k2-funktion"]')).map((s) => ({
          tag: s.getAttribute("data-tag"), kasten: s.getAttribute("data-kasten"), zeile: s.getAttribute("data-zeile"), valeur: s.value,
        }));
        const gemeldetInputs = Array.from(document.querySelectorAll('#k2-detail [data-anker="k2-gemeldet"]')).map((s) => ({
          tag: s.getAttribute("data-tag"), kasten: s.getAttribute("data-kasten"), zeile: s.getAttribute("data-zeile"), valeur: s.value,
        }));
        const spurLabel = document.querySelector("#k2-detail .k2-werkzeug-t em")?.textContent || null;
        return { jours, funktionSelects, gemeldetInputs, spurLabel };
      }).catch((e) => ({ erreur: e.message }));
      r.kaesten.push({ nom, index_wochenboard: i, ...detail });
      await c.page.screenshot({ path: join(dir, `detail-${nom.replace(/[^A-Za-z0-9]/g, "_")}.png`), fullPage: false }).catch(() => {});
      await c.page.locator("#k2-detail .k2-close").first().click({ timeout: 5000 }).catch(() => {});
      await c.page.waitForTimeout(300);
    }
  } catch (e) {
    r.erreur_en_cours_de_route = e.message;
  } finally {
    await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  const pfad = join(dir, `S028-explore-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  mkdirSync(dir, { recursive: true });
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
