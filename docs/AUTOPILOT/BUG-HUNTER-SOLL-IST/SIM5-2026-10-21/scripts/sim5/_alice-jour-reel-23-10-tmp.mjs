// ============================================================
//  SIM5-2026-10-21 · CRENEAU OUVERT (decision deleguee) — planifier UNE
//  Schicht a Alice Muster (M01) le JOUR REEL 23.10.2026 (Vendredi,
//  KW43 19.10-25.10.26), 08:00-18:30, une connexion, rien d'autre.
//  Si la serrure de planification (tuer(), einsatzsteuerung/logic.js
//  ~l.490-520) ou un role refuse, le motif est rendu TEL QUEL, sans
//  contourner. Capture bornee a #k2-detail (jamais une liste de
//  personnes en plein ecran).
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen, hausInDerSeite, waehlen } from "./aides.mjs";

const NOM = "Alice Muster";
const HEURES_VOULUES = "08:00-18:30";
const JOUR_CIBLE = "Fr"; // 23.10.2026 = vendredi de KW43 (19.10-25.10.26).

async function selectionnerKW43(page) { await waehlen(page, ".wp", ["KW", "43"], { timeoutMs: 8000 }); await page.waitForTimeout(800); }

async function listerLignes(page) {
  return page.evaluate(() => Array.from(document.querySelectorAll('[data-anker="wochenplan.zeile"]'))
    .map((z, i) => ({ i, nom: (z.querySelector(".wm-zl-name")?.textContent || "").trim() })));
}

async function ouvrirParIndex(page, i) {
  await page.locator('[data-anker="wochenplan.zeile"]').nth(i).click();
  return wiederholtPruefen(async () => ({ ok: (await page.locator("#k2-detail").count()) > 0 }), { timeoutMs: 8000, taktMs: 300 });
}

async function fermerDetail(page) {
  await page.locator("#k2-detail .k2-close").first().click({ timeout: 5000 }).catch(() => {});
  await page.waitForTimeout(250);
}

async function lireEtatKasten(page) {
  return page.evaluate(() => {
    const bi = document.querySelector('#k2-detail [data-anker="kasten.duplizieren"]')?.getAttribute("data-id") || null;
    const jours = Array.from(document.querySelectorAll("#k2-detail .k2-days .daychip.on")).map((d) => d.textContent.trim());
    const uhrzeit = document.querySelector('#k2-detail [data-anker="kasten-uhrzeit"]')?.value || "";
    const funktions = Array.from(document.querySelectorAll('#k2-detail [data-anker="k2-funktion"]')).map((s) => ({ zeile: s.getAttribute("data-zeile"), valeur: s.value || "" }));
    const gemeldets = Array.from(document.querySelectorAll('#k2-detail [data-anker="k2-gemeldet"] [data-anker="k2-gemeldet-feld"]')).map((s) => ({
      zeile: s.closest('[data-anker="k2-gemeldet"]')?.getAttribute("data-zeile"), valeur: (s.value || "").trim(),
    }));
    return { bi: bi != null ? Number(bi) : null, jours, uhrzeit, nPersonnes: funktions.length, funktions, gemeldets };
  });
}

async function captureCadree(page, chemin) {
  const box = await page.locator("#k2-detail").boundingBox().catch(() => null);
  if (box) await page.screenshot({ path: chemin, clip: box }).catch(() => {});
  else await page.screenshot({ path: chemin, fullPage: false }).catch(() => {});
}

function clean(x) { return (x || "").toString().trim(); }

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const dir = dossierPreuve("ALICE-JOUR-REEL-23-10");
  const out = { quand_debut: new Date().toISOString(), nom: NOM, jour_reel: "2026-10-23", heures_voulues: HEURES_VOULUES };

  const c = await ouvrirCompte(browser, "p-rolle-einsatzleiter", { pfad: "/plan" });
  const erreursConsole = [];
  c.page.on("console", (msg) => { if (msg.type() === "error" || msg.type() === "warning") erreursConsole.push({ horodatage: new Date().toISOString(), type: msg.type(), texte: msg.text() }); });

  try {
    await wiederholtPruefen(async () => { const h = await c.page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 90000, taktMs: 500 });
    out.build_servi = await c.page.evaluate(() => {
      const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
      const idx = s.find((x) => /index-.*\.js/.test(x || ""));
      return idx ? idx.replace(/^.*\//, "") : null;
    }).catch(() => null);

    await selectionnerKW43(c.page);
    const lignes = await listerLignes(c.page);
    out.cartographie_fr = [];
    for (const l of lignes) {
      const ouvert = await ouvrirParIndex(c.page, l.i);
      if (!ouvert.ok) continue;
      const etat = await lireEtatKasten(c.page);
      if ((etat.jours || []).includes(JOUR_CIBLE)) out.cartographie_fr.push({ i: l.i, nom: l.nom, ...etat });
      await fermerDetail(c.page);
    }

    const dejaBonneHeure = out.cartographie_fr.find((e) => (e.uhrzeit || "").replace(/\s+/g, "") === HEURES_VOULUES.replace(/\s+/g, ""));
    const videDePersonne = out.cartographie_fr.find((e) => (e.nPersonnes || 0) === 0);
    const cible = dejaBonneHeure || videDePersonne;
    out.creneau_choisi = cible ? { i: cible.i, nom: cible.nom, bi: cible.bi, uhrzeit_avant: cible.uhrzeit, methode: dejaBonneHeure ? "uhrzeit_deja_bonne" : "jour_sans_personne" } : null;

    if (!cible) {
      out.statut = "NON_EXERCE";
      out.raison = "aucun Kasten actif le Fr de KW43 ne porte deja 08:00-18:30 et aucun n'est libre de toute personne -- poser cette heure toucherait un autre nom. Rien invente.";
    } else {
      await ouvrirParIndex(c.page, cible.i);
      const bi = cible.bi;
      const pi = cible.nPersonnes || 0;

      if (!dejaBonneHeure) {
        const champ = c.page.locator('#k2-detail [data-anker="kasten-uhrzeit"]').first();
        await champ.click({ timeout: 5000 });
        await champ.press("Control+A").catch(() => {});
        await champ.press("Delete").catch(() => {});
        await champ.type(HEURES_VOULUES, { delay: 30 });
        await champ.blur().catch(() => {});
        out.uhrzeit_ecrite = await champ.inputValue().catch(() => null);
        await c.page.waitForTimeout(300);
      }

      if (pi > 0) {
        // Une ligne de fonction doit exister pour que le nom puisse se poser -- sinon .btn-addp.
      } else {
        await c.page.locator("#k2-detail .btn-addp").first().click({ timeout: 8000 }).catch(() => {});
        await c.page.waitForTimeout(250);
        const sel = c.page.locator(`#k2-detail [data-anker="k2-funktion"][data-kasten="${bi}"][data-zeile="${pi}"]`).first();
        const options = await sel.locator("option").allTextContents().catch(() => []);
        out.fonctions_disponibles = options;
        const fonctionAlice = options.find((o) => /150\s*SA/i.test(o)) || options.find((o) => clean(o)) || null;
        if (fonctionAlice) { await sel.selectOption({ label: fonctionAlice }).catch(() => {}); await sel.evaluate((el) => el.dispatchEvent(new Event("change", { bubbles: true }))).catch(() => {}); }
        out.fonction_choisie = fonctionAlice;
      }

      const conteneur = c.page.locator(`#k2-detail [data-anker="k2-gemeldet"][data-kasten="${bi}"][data-zeile="${pi}"]`).first();
      const feld = conteneur.locator('[data-anker="k2-gemeldet-feld"]');
      await feld.waitFor({ state: "visible", timeout: 8000 }).catch(() => {});
      await feld.click().catch(() => {});
      await feld.press("Control+A").catch(() => {});
      await feld.press("Delete").catch(() => {});
      await feld.type(NOM, { delay: 45 }).catch(() => {});
      const liste = conteneur.locator('[data-anker="k2-gemeldet-zeile"]');
      const trouve = await wiederholtPruefen(async () => {
        const n = await liste.count();
        for (let i = 0; i < n; i++) { const t = (await liste.nth(i).innerText().catch(() => "")).trim(); if (t.startsWith(NOM)) return { ok: true, i }; }
        return { ok: false };
      }, { timeoutMs: 5000, taktMs: 200 });
      out.nom_dans_la_liste = trouve.ok;
      out.texte_liste_si_absent = trouve.ok ? null : await liste.allTextContents().catch(() => []);

      if (trouve.ok) {
        await liste.nth(trouve.i).click({ timeout: 8000 });
        await feld.blur().catch(() => {});
        out.valeur_relue_juste_apres = await feld.inputValue().catch(() => null);
      }

      await c.page.waitForTimeout(3000);
      out.toasts = await c.page.locator('[data-testid="toast"]').allTextContents().catch(() => []);
      // Refus de la serrure/role : [data-anker] "<...>-refus" role=status, ou [role=alert].
      out.refus_ecran = await c.page.locator('[role="status"], [role="alert"]').allTextContents().catch(() => []);
      await captureCadree(c.page, join(dir, "apres-geste.png"));

      out.kasten_juste_apres = await lireEtatKasten(c.page);
      await fermerDetail(c.page);

      await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
      await wiederholtPruefen(async () => { const h = await c.page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 90000, taktMs: 500 });
      await selectionnerKW43(c.page);
      const lignesApres = await listerLignes(c.page);
      const ligneApres = lignesApres.find((l) => l.nom === cible.nom);
      if (ligneApres) {
        await ouvrirParIndex(c.page, ligneApres.i);
        out.kasten_apres_reload = await lireEtatKasten(c.page);
        await captureCadree(c.page, join(dir, "apres-reload.png"));
        await fermerDetail(c.page);
      }

      const gemeldetApresReload = (out.kasten_apres_reload?.gemeldets || []).find((g) => Number(g.zeile) === pi)?.valeur || null;
      out.schicht_apparait = gemeldetApresReload === NOM;
      out.statut = !trouve.ok ? "REFUS_SANS_ACCES_LISTE"
        : out.schicht_apparait ? "EXERCE" : "ECHEC_NON_PERSISTANT";
    }

    out.erreurs_console = erreursConsole;
    out.quand_fin = new Date().toISOString();
  } catch (e) {
    out.erreur_fatale = e.message;
    await c.page.screenshot({ path: join(dir, "echec.png"), fullPage: true }).catch(() => {});
  } finally {
    await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  mkdirSync(dir, { recursive: true });
  const pfad = join(dir, `alice-jour-reel-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(out, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(out, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
