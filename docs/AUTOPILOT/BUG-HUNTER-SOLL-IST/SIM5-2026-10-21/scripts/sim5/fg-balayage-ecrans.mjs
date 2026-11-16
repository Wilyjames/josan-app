// ============================================================
//  SIM5-2026-10-21 · train Fahrgemeinschaft · BALAYAGE DE TOUS LES ECRANS.
//  Lecture SEULE (aucune ecriture tentee) : ouvre p-rolle-fahrgemeinschaft,
//  visite CHAQUE entree de menu reellement presente dans le DOM pour ce
//  profil (cf. fg-balayage-menu.mjs), et note pour chacune : l'adresse
//  atteinte, un refus eventuel, le texte visible en tete d'ecran, un indice
//  de contenu (vide normal / donnees du jeu / donnees d'une autre campagne),
//  et une capture de l'EN-TETE SEULEMENT (jamais une liste de personnes).
// ============================================================
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, nouveauGeste } from "./comptes.mjs";
import { dossierPreuve, hausInDerSeite, wiederholtPruefen, refusGelesen } from "./aides.mjs";

const ECRANS = [
  "lage", "assistent", "monat", "plan", "quartal", "bilanz", "postfach",
  "datencenter", "msgs", "abwesenheiten", "todos", "unterkunft",
  "fahrgemeinschaft", "fzliste", "fzzuord", "abweichungen", "dokumentation",
  "konto", "showroom",
];

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  nouveauGeste("fg:balayage-ecrans");
  const resultats = [];
  let build_servi = null;
  try {
    const c = await ouvrirCompte(browser, "p-rolle-fahrgemeinschaft", { pfad: "/" });
    const consoleErreurs = [];
    c.page.on("pageerror", (e) => consoleErreurs.push({ ecran: "?", texte: String(e.message || e).slice(0, 300) }));
    try {
      build_servi = await c.page.evaluate(() => {
        const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
        const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
        return idx ? idx.replace(/^.*\//, "") : null;
      }).catch(() => null);
      const attenteMaison = await wiederholtPruefen(async () => {
        const h = await c.page.evaluate(hausInDerSeite).catch(() => ({}));
        return { ok: !!h.haus, ...h };
      }, { timeoutMs: 90000, taktMs: 1000 });
      console.error("attente maison :", JSON.stringify(attenteMaison));
      if (!attenteMaison.ok) {
        resultats.push({ id: "__maison__", erreur: `la maison ne s'est pas posée dans le budget : ${JSON.stringify(attenteMaison)}` });
      }

      for (const id of ECRANS) {
        const avantErreurs = consoleErreurs.length;
        const entree = {};
        try {
          const btn = c.page.locator(`[data-anker="menue-eintrag-${id}"]`).first();
          const present = await btn.count();
          if (!present) { entree.clic = false; entree.note = "bouton de menu introuvable au moment du clic (inattendu, vu dans le relevé initial)"; resultats.push({ id, ...entree }); continue; }
          await btn.click({ timeout: 8000 });
          await c.page.waitForTimeout(1200);
          // Attendre la fin d'un éventuel chargement (spinner générique .boot/#boot0, ou texte WIRD GELADEN)
          await wiederholtPruefen(async () => {
            const t = await c.page.evaluate(() => document.body.innerText).catch(() => "");
            return { ok: !/WIRD GELADEN/.test(t) };
          }, { timeoutMs: 15000, taktMs: 500 }).catch(() => {});
          entree.clic = true;
          entree.pathname = await c.page.evaluate(() => location.pathname);
          entree.refus = await refusGelesen(c.page).catch(() => null);
          entree.titre_ecran = await c.page.locator('[data-anker="schale-schirm-titel"]').first().innerText().catch(() => null);
          const texte = (await c.page.evaluate(() => {
            const m = document.querySelector("main.main");
            return m ? m.innerText : document.body.innerText;
          }).catch(() => "")).slice(0, 2000);
          entree.longueur_texte_contenu = texte.length;
          entree.premieres_lignes_contenu = texte.split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 12);
          entree.mentionne_vide = /keine daten|noch keine|nichts geplant|nichts zu tun|keine eintr|leer\b/i.test(texte);
          entree.mentionne_campagne_etrangere = /VT2609|BE-EL2|BE-S63|U310\b/.test(texte);
          const dir = dossierPreuve("fg-balayage");
          await c.page.screenshot({ path: join(dir, `${id}-entete.png`), clip: { x: 0, y: 0, width: 1440, height: 260 } }).catch((e) => { entree.capture_erreur = e.message; });
          const nouvellesErreurs = consoleErreurs.slice(avantErreurs);
          for (const e of nouvellesErreurs) e.ecran = id;
          entree.erreurs_console_js = nouvellesErreurs.map((e) => e.texte);
        } catch (e) {
          entree.erreur = e.message;
        }
        resultats.push({ id, ...entree });
      }
    } finally {
      await fermerCompte(c);
    }
  } catch (e) {
    resultats.push({ id: "__global__", erreur: e.message });
  } finally {
    await browser.close().catch(() => {});
  }
  const out = { build_servi, mesure_le: new Date().toISOString(), resultats };
  writeFileSync(join(dossierPreuve("fg-balayage"), "ecrans-resultat.json"), JSON.stringify(out, null, 2));
  console.log(JSON.stringify(out, null, 2));
}

main().catch((e) => { console.error("fg-balayage-ecrans.mjs :", e.message); process.exit(2); });
