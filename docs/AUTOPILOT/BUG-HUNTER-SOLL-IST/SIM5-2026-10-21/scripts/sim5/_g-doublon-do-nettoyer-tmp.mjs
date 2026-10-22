// ============================================================
//  SIM5-2026-10-21 · G porte DEUX lignes "Do" (persistance differee des
//  essais de 13h34/13h38 UTC + ma recreation de 21h14 UTC, decouvert par
//  cartographie independante 21h15). On inspecte les deux AVANT de choisir
//  laquelle supprimer (jamais a l'aveugle), puis on supprime la plus
//  RECENTE (celle que je viens de recreer, redondante) si aucun MA n'y est
//  nomme (regle neuve §0 bis : lire le nom du sujet avant tout clic qui ecrit).
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen, hausInDerSeite, waehlen } from "./aides.mjs";

const TITRE = "Musterstadt G - essai fuhrpark";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const dir = dossierPreuve("S027-DEF-G-doublon-Do");
  const out = {};
  const c = await ouvrirCompte(browser, "p-rolle-master", { pfad: "/plan" });
  try {
    await wiederholtPruefen(async () => { const h = await c.page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 90000, taktMs: 500 });
    await c.page.locator(".wp").first().waitFor({ state: "visible", timeout: 30000 });
    await waehlen(c.page, ".wp", ["KW", "45"], { timeoutMs: 8000 });
    await c.page.waitForTimeout(800);
    await c.page.locator('[data-anker="wochenplan.zeile"]').first().waitFor({ state: "attached", timeout: 15000 });
    const lignes = await c.page.evaluate((titre) => Array.from(document.querySelectorAll('[data-anker="wochenplan.zeile"]'))
      .map((z, i) => ({ i, nom: (z.querySelector(".wm-zl-name")?.textContent || "").trim() }))
      .filter((l) => l.nom === titre), TITRE);
    out.lignes_G = lignes;

    const details = [];
    for (const l of lignes) {
      await c.page.locator('[data-anker="wochenplan.zeile"]').nth(l.i).click();
      await wiederholtPruefen(async () => ({ ok: (await c.page.locator("#k2-detail").count()) > 0 }), { timeoutMs: 8000, taktMs: 300 });
      const det = await c.page.evaluate(() => {
        const jours = Array.from(document.querySelectorAll("#k2-detail .k2-days .daychip.on")).map((d) => d.textContent.trim());
        const bi = document.querySelector('#k2-detail [data-anker="kasten.duplizieren"]')?.getAttribute("data-id") || null;
        const gemeldetInputs = Array.from(document.querySelectorAll('#k2-detail [data-anker="k2-gemeldet"]')).map((s) => (s.value || "").trim());
        const pnr = document.querySelector('[data-anker="kasten-pnr"]')?.value || null;
        return { bi, jours, gemeldetInputs, pnr };
      });
      details.push({ i: l.i, ...det });
      await c.page.screenshot({ path: join(dir, `detail-i${l.i}-bi${det.bi}.png`), fullPage: false }).catch(() => {});
      await c.page.locator("#k2-detail .k2-close").first().click({ timeout: 5000 }).catch(() => {});
      await c.page.waitForTimeout(250);
    }
    out.details = details;

    const doublonsDo = details.filter((d) => d.jours.includes("Do"));
    out.doublonsDo = doublonsDo;
    if (doublonsDo.length !== 2) {
      out.refus = `attendu exactement 2 lignes "Do", trouve ${doublonsDo.length} — rien supprime par prudence`;
    } else {
      // garder le bi le plus PETIT (le plus ancien, premiere persistance reelle),
      // supprimer le plus GRAND (le doublon introduit par ma recreation de 21h14).
      const tri = [...doublonsDo].sort((a, b) => Number(a.bi) - Number(b.bi));
      const aGarder = tri[0];
      const aSupprimer = tri[1];
      out.decision = { aGarder: aGarder.bi, aSupprimer: aSupprimer.bi };
      const sujetNomme = (aSupprimer.gemeldetInputs || []).filter((v) => v && !/^unbekannt$/i.test(v));
      if (sujetNomme.length) {
        out.refus = `la ligne a supprimer (bi=${aSupprimer.bi}) porte un nom (${sujetNomme.join(",")}) -- regle neuve §0 bis : aucun clic qui ecrit sur un sujet, rien supprime par prudence`;
      } else {
        const ligneASupprimer = details.find((d) => d.bi === aSupprimer.bi);
        const iASupprimer = lignes.find((l) => l.i === ligneASupprimer.i).i;
        await c.page.locator('[data-anker="wochenplan.zeile"]').nth(iASupprimer).click();
        const ouvert = await wiederholtPruefen(async () => ({ ok: (await c.page.locator("#k2-detail").count()) > 0 }), { timeoutMs: 8000, taktMs: 300 });
        out.kasten_ouvert_pour_suppression = ouvert.ok;
        if (ouvert.ok) {
          const biVerifie = await c.page.locator('#k2-detail [data-anker="kasten.duplizieren"]').first().getAttribute("data-id").catch(() => null);
          out.bi_verifie_avant_clic = biVerifie;
          if (biVerifie !== aSupprimer.bi) {
            out.refus = `bi relu (${biVerifie}) ne correspond pas a la cible (${aSupprimer.bi}) -- rien supprime par prudence`;
          } else {
            const btn = c.page.locator('#k2-detail [data-anker="kasten.baustelle-loeschen"]');
            out.bouton_present = await btn.count();
            await btn.first().click({ timeout: 8000 }).catch((e) => { out.clic_erreur = e.message; });
            await c.page.waitForTimeout(500);
            const motChamp = c.page.locator(".frage-box input.frage-voll");
            out.mot_champ_present = await motChamp.count();
            if (out.mot_champ_present) await motChamp.fill("LÖSCHEN");
            const confirme = c.page.locator(".frage-box button", { hasText: /l.schen|ja\b/i });
            out.boutons_confirmation = await confirme.count();
            if (await confirme.count()) await confirme.first().click({ timeout: 8000 }).catch((e) => { out.confirm_erreur = e.message; });
            await c.page.waitForTimeout(1000);
            out.toasts_apres = await c.page.locator('[data-testid="toast"]').allTextContents().catch(() => []);
            await c.page.screenshot({ path: join(dir, "apres-suppression.png"), fullPage: false }).catch(() => {});
          }
        }
      }
    }

    // Relecture finale apres rechargement complet.
    await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
    await wiederholtPruefen(async () => { const h = await c.page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 90000, taktMs: 500 });
    await waehlen(c.page, ".wp", ["KW", "45"], { timeoutMs: 8000 }).catch(() => {});
    await c.page.waitForTimeout(1000);
    out.lignes_G_apres_reload = await c.page.evaluate((titre) => Array.from(document.querySelectorAll('[data-anker="wochenplan.zeile"]'))
      .map((z) => (z.querySelector(".wm-zl-name")?.textContent || "").trim())
      .filter((n) => n === titre), TITRE).then((arr) => arr.length);
  } catch (e) {
    out.erreur_fatale = e.message;
  } finally {
    await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  mkdirSync(dir, { recursive: true });
  const pfad = join(dir, `doublon-Do-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(out, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(out, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
