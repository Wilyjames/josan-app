// ============================================================
//  SIM5-2026-10-21 · Lecture demandee par O1 (via la principale) : la
//  file hors-ligne "Ausstand" (AUSSTAND_KEY = "ausstand:schreiben",
//  src/lib/storage.js:822-838) porte-t-elle une entree pour
//  plan:week:<tag KW45> apres le geste ? D'abord lecture seule (meme
//  profil de compte, etat deja laisse par les gestes precedents) ; si
//  rien n'est visible, UN SEUL geste de plus sur M01 (toujours la meme
//  ligne, pi=0, deja prouvee a froid deux fois).
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen, hausInDerSeite, waehlen } from "./aides.mjs";

const NOM = "Alice Muster";
const BI_CIBLE = 0;
const ZEILE_CIBLE = 0;

async function lireAusstand(page) {
  return page.evaluate(() => {
    let brut = null;
    try { brut = localStorage.getItem("ausstand:schreiben"); } catch { brut = "ILLISIBLE"; }
    let objet = null;
    try { objet = brut ? JSON.parse(brut) : null; } catch { objet = "ILLISIBLE_JSON"; }
    return { brut, cles: objet && typeof objet === "object" ? Object.keys(objet) : null, objet };
  });
}

async function selectionnerKW45(page) { await waehlen(page, ".wp", ["KW", "45"], { timeoutMs: 8000 }); await page.waitForTimeout(800); }

async function listerLignes(page) {
  return page.evaluate(() => Array.from(document.querySelectorAll('[data-anker="wochenplan.zeile"]'))
    .map((z, i) => ({ i, nom: (z.querySelector(".wm-zl-name")?.textContent || "").trim() })));
}

async function ouvrirParIndex(page, i) {
  await page.locator('[data-anker="wochenplan.zeile"]').nth(i).click();
  return wiederholtPruefen(async () => ({ ok: (await page.locator("#k2-detail").count()) > 0 }), { timeoutMs: 8000, taktMs: 300 });
}

function clean(x) { return (x || "").toString().trim(); }

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const dir = dossierPreuve("M01-AUSSTAND");
  const out = { quand_debut: new Date().toISOString() };
  const c = await ouvrirCompte(browser, "p-rolle-einsatzleiter", { pfad: "/plan" });
  try {
    await wiederholtPruefen(async () => { const h = await c.page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 90000, taktMs: 500 });
    out.build_servi = await c.page.evaluate(() => {
      const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
      const idx = s.find((x) => /index-.*\.js/.test(x || ""));
      return idx ? idx.replace(/^.*\//, "") : null;
    }).catch(() => null);

    out.ausstand_avant_geste = await lireAusstand(c.page);

    await selectionnerKW45(c.page);
    const lignes = await listerLignes(c.page);
    const ligne = lignes.find((l) => l.nom === "Musterstadt A - déroulement nominal");
    if (!ligne) throw new Error("ligne introuvable");
    await ouvrirParIndex(c.page, ligne.i);

    const bi = await c.page.locator('#k2-detail [data-anker="kasten.duplizieren"]').first().getAttribute("data-id").catch(() => null);
    out.bi_relu = bi;
    const gemeldetAvant = await c.page.locator(`#k2-detail [data-anker="k2-gemeldet"][data-kasten="${BI_CIBLE}"][data-zeile="${ZEILE_CIBLE}"] [data-anker="k2-gemeldet-feld"]`).first().inputValue().catch(() => null);
    out.gemeldet_avant = gemeldetAvant;

    if (clean(gemeldetAvant) && clean(gemeldetAvant) !== NOM) {
      out.statut = "NON_EXERCE"; out.raison = "zeile=0 porte deja une autre valeur -- rien joue";
    } else {
      // Le geste, une seule fois de plus -- deja prouve a froid deux fois.
      const conteneur = c.page.locator(`#k2-detail [data-anker="k2-gemeldet"][data-kasten="${BI_CIBLE}"][data-zeile="${ZEILE_CIBLE}"]`).first();
      const feld = conteneur.locator('[data-anker="k2-gemeldet-feld"]');
      await feld.click();
      await feld.press("Control+A").catch(() => {});
      await feld.press("Delete").catch(() => {});
      await feld.type(NOM, { delay: 45 });
      const liste = conteneur.locator('[data-anker="k2-gemeldet-zeile"]');
      const trouve = await wiederholtPruefen(async () => {
        const n = await liste.count();
        for (let i = 0; i < n; i++) { const t = (await liste.nth(i).innerText().catch(() => "")).trim(); if (t.startsWith(NOM)) return { ok: true, i }; }
        return { ok: false };
      }, { timeoutMs: 5000, taktMs: 200 });
      out.heure_clic_sur_le_nom = new Date().toISOString();
      if (trouve.ok) {
        await liste.nth(trouve.i).click({ timeout: 8000 });
        await feld.blur().catch(() => {});
      }
      out.geste_ok = trouve.ok;
      out.valeur_relue_juste_apres = await feld.inputValue().catch(() => null);

      await c.page.waitForTimeout(3000); // laisser une chance a un debounce 400ms + marge large.
      out.ausstand_juste_apres = await lireAusstand(c.page);

      await c.page.waitForTimeout(2000);
      out.ausstand_apres_marge_supplementaire = await lireAusstand(c.page);

      out.statut = "LU";
    }

    out.quand_fin = new Date().toISOString();
  } catch (e) {
    out.erreur_fatale = e.message;
    await c.page.screenshot({ path: join(dir, "echec.png"), fullPage: true }).catch(() => {});
  } finally {
    await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  mkdirSync(dir, { recursive: true });
  const pfad = join(dir, `ausstand-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(out, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(out, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
