// Connexion combinee (relais remplace l'horloge, 22.10) : build_servi,
// verification chapitre 6 (Baustelle G), geste SAP-Nr/Share-ID sur une
// Schicht KW45 (nommee si possible, sinon une de mes Baustellen D/E/F/G avec
// motif explicite). Toutes les heures sont reelles UTC a la seconde.
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen, hausInDerSeite, waehlen, fuellen } from "./aides.mjs";

function maintenant() { return new Date().toISOString(); }

async function listerLignes(page) {
  return page.evaluate(() => Array.from(document.querySelectorAll('[data-anker="wochenplan.zeile"]'))
    .map((z, i) => ({ i, nom: (z.querySelector(".wm-zl-name")?.textContent || "").trim() })));
}

async function ouvrirEtLireKasten(page, i) {
  await page.locator('[data-anker="wochenplan.zeile"]').nth(i).click();
  await wiederholtPruefen(async () => ({ ok: (await page.locator("#k2-detail").count()) > 0 }), { timeoutMs: 8000, taktMs: 300 });
  const bi = await page.locator('#k2-detail [data-anker="kasten.duplizieren"]').first().getAttribute("data-id").catch(() => null);
  const joursOn = await page.locator("#k2-detail .k2-days .daychip.on").allTextContents().catch(() => []);
  const noms = await page.locator('#k2-detail [data-anker="k2-gemeldet-feld"]').allInnerTexts().catch(() => []);
  return { bi, joursOn, noms };
}

async function main() {
  const out = { evenements: [] };
  const log = (e) => { const ev = { heure_UTC: maintenant(), ...e }; out.evenements.push(ev); console.log(JSON.stringify(ev)); };
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const dir = dossierPreuve("RELAIS-COMBINE");
  const KONTO = "p-rolle-einsatzleiter";
  log({ etape: "debut_connexion", compte: KONTO });
  const c = await ouvrirCompte(browser, KONTO, { pfad: "/plan" });
  try {
    const posee = await wiederholtPruefen(async () => {
      const h = await c.page.evaluate(hausInDerSeite);
      return { ok: h.haus || h.profilwahl || h.formular, ...h };
    }, { timeoutMs: 100000, taktMs: 1000 });
    log({ etape: "maison_posee", compte: KONTO, url: "/plan", ...posee });
    if (!posee.haus) throw new Error(`la maison ne s'est pas posee (formular=${posee.formular}, profilwahl=${posee.profilwahl}) -- session probablement perimee ou refusee`);
    const build = await c.page.evaluate(() => {
      const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
      const idx = s.find((x) => /index-.*\.js/.test(x || ""));
      return idx ? idx.replace(/^.*\//, "") : null;
    }).catch(() => null);
    log({ etape: "build_servi", compte: KONTO, url: "/plan", valeur: build });
    out.build_servi = build;

    await c.page.locator(".wp").first().waitFor({ state: "visible", timeout: 30000 });
    await waehlen(c.page, ".wp", ["KW", "45"], { timeoutMs: 8000 });
    await c.page.waitForTimeout(800);
    log({ etape: "KW45_selectionnee", compte: KONTO, url: "/plan" });

    // ---- CHAPITRE 6 : verification Baustelle G ----
    const lignes = await listerLignes(c.page);
    const lignesG = lignes.filter((l) => l.nom === "Musterstadt G - essai fuhrpark");
    const resultatsG = [];
    for (const l of lignesG) {
      const r = await ouvrirEtLireKasten(c.page, l.i);
      resultatsG.push({ i: l.i, ...r });
      await c.page.locator("#k2-detail .k2-close").first().click({ timeout: 5000 }).catch(() => {});
      await c.page.waitForTimeout(200);
    }
    log({ etape: "chapitre6_verification_G", compte: KONTO, url: "/plan", n_lignes: lignesG.length, jours_trouves: resultatsG.map((r) => r.joursOn).flat() });
    out.chapitre6_G = resultatsG;

    // ---- SAP-Nr / Share-ID : chercher une Schicht A/B/C NOMMEE ----
    const lignesABC = lignes.filter((l) => /Musterstadt (A|B|C) -/.test(l.nom));
    let cible = null;
    for (const l of lignesABC) {
      const r = await ouvrirEtLireKasten(c.page, l.i);
      const nomme = r.noms.some((n) => n && n.trim().length > 0);
      if (nomme) { cible = { i: l.i, nomLigne: l.nom, ...r }; await c.page.waitForTimeout(100); break; }
      await c.page.locator("#k2-detail .k2-close").first().click({ timeout: 5000 }).catch(() => {});
      await c.page.waitForTimeout(200);
    }
    log({ etape: "recherche_schicht_nommee_ABC", compte: KONTO, url: "/plan", trouvee: !!cible, detail: cible ? { nomLigne: cible.nomLigne, noms: cible.noms } : null });

    let cibleFinale = cible;
    let motifFallback = null;
    if (!cible) {
      // Repli : Baustelle D, Lundi (ma propre Baustelle, deja verifiee 5/5), sans nom (aucune n'est nommee a ce jour).
      if (cible) await c.page.locator("#k2-detail .k2-close").first().click().catch(() => {});
      const lignesD = lignes.filter((l) => l.nom === "Musterstadt D - essai planning");
      if (lignesD.length) {
        const r = await ouvrirEtLireKasten(c.page, lignesD[0].i);
        cibleFinale = { i: lignesD[0].i, nomLigne: lignesD[0].nom, ...r };
        motifFallback = "aucune Schicht A/B/C ne porte de nom a ce jour (dokumentRegel toujours bloque) -- repli sur Baustelle D (propre a S1-planung) pour prouver le mecanisme SAP-Nr/Share-ID ; S1-ma ne verra rien sur SON compte tant qu'aucun nom n'est pose.";
        log({ etape: "repli_sans_nom", compte: KONTO, url: "/plan", cible: lignesD[0].nom, motif: motifFallback });
      }
    }

    if (cibleFinale && cibleFinale.bi != null) {
      const avantSap = await c.page.locator('[data-anker="kasten-sap"]').first().inputValue().catch(() => null);
      const avantShare = await c.page.locator('[data-anker="kasten-shareid"]').first().inputValue().catch(() => null);
      const sapVal = "SAP-9001234";
      const shareVal = "FWD-SHARE-5678";
      const rSap = await fuellen(c.page, "kasten-sap", sapVal, { timeoutMs: 8000 }).catch((e) => ({ ok: false, grund: e.message }));
      const rShare = await fuellen(c.page, "kasten-shareid", shareVal, { timeoutMs: 8000 }).catch((e) => ({ ok: false, grund: e.message }));
      log({ etape: "sap_share_saisis", compte: KONTO, url: "/plan", cible: cibleFinale.nomLigne, bi: cibleFinale.bi, sap_avant: avantSap, share_avant: avantShare, sap_voulu: sapVal, share_voulu: shareVal, r_sap: rSap, r_share: rShare });
      await c.page.waitForTimeout(1200);
      await c.page.screenshot({ path: join(dir, "avant-reload.png"), fullPage: false }).catch(() => {});
      await c.page.locator("#k2-detail .k2-close").first().click({ timeout: 5000 }).catch(() => {});
      await c.page.waitForTimeout(300);

      await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
      await wiederholtPruefen(async () => { const h = await c.page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 100000, taktMs: 1000 });
      await waehlen(c.page, ".wp", ["KW", "45"], { timeoutMs: 8000 });
      await c.page.waitForTimeout(800);
      const lignes2 = await listerLignes(c.page);
      const ligneApres = lignes2.find((l) => l.nom === cibleFinale.nomLigne);
      let apresReload = null;
      if (ligneApres) {
        const r2 = await ouvrirEtLireKasten(c.page, ligneApres.i);
        const sapApres = await c.page.locator('[data-anker="kasten-sap"]').first().inputValue().catch(() => null);
        const shareApres = await c.page.locator('[data-anker="kasten-shareid"]').first().inputValue().catch(() => null);
        apresReload = { bi: r2.bi, sap: sapApres, share: shareApres };
        await c.page.screenshot({ path: join(dir, "apres-reload.png"), fullPage: false }).catch(() => {});
      }
      log({ etape: "sap_share_releve_apres_reload", compte: KONTO, url: "/plan", cible: cibleFinale.nomLigne, apres_reload: apresReload });
      out.sap_share = { cible: cibleFinale.nomLigne, motif_fallback: motifFallback, sap_voulu: sapVal, share_voulu: shareVal, apres_reload: apresReload };
    } else {
      log({ etape: "sap_share_IMPOSSIBLE", compte: KONTO, url: "/plan", raison: "aucune cible trouvee (ni nommee, ni Baustelle D disponible)" });
    }

    out.ok = true;
  } catch (e) {
    out.erreur = e.message;
    await c.page.screenshot({ path: join(dir, "erreur.png"), fullPage: true }).catch(() => {});
  } finally {
    log({ etape: "fin_connexion" });
    await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  mkdirSync(dir, { recursive: true });
  const pfad = join(dir, `relais-combine-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(out, null, 2) + "\n");
  console.log("ECRIT:", pfad);
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
