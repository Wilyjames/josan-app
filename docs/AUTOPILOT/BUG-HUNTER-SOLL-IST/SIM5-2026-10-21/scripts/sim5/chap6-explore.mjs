// ============================================================
//  SIM5-2026-10-21 · CHAPITRE 6 · EXPLORATION — lire l'etat reel du
//  Wochenplan (Kasten) sous p-rolle-einsatzleiter AVANT tout geste
//  d'ecriture. Ne cree rien : relit seulement.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen, hausInDerSeite } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const r = {};
  const c = await ouvrirCompte(browser, "p-rolle-einsatzleiter", { pfad: "/plan" });
  const dir = dossierPreuve("S027-explore");
  try {
    r.build_servi = await c.page.evaluate(() => {
      const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
      const idx = s.find((x) => /index-.*\.js/.test(x || ""));
      return idx ? idx.replace(/^.*\//, "") : null;
    }).catch(() => null);
    const posee = await wiederholtPruefen(async () => {
      const h = await c.page.evaluate(hausInDerSeite);
      return { ok: h.haus || h.profilwahl || h.formular, ...h };
    }, { timeoutMs: 90000, taktMs: 500 });
    r.maison_posee = posee;
    const nav = await navigieren(c.page, "/plan");
    r.navigation = nav;
    await c.page.waitForTimeout(2000);
    r.pathname = await c.page.evaluate(() => location.pathname);
    // Semaine affichee : son lundi, et la liste des Baustellen deja ecrites.
    r.etat_semaine = await c.page.evaluate(() => {
      const semaineTxt = (document.querySelector(".week-picker, [data-anker='week-picker']") || {}).innerText || null;
      const noms = Array.from(document.querySelectorAll(".k2-name")).map((e) => (e.value !== undefined ? e.value : e.textContent) || "");
      const titresLignes = Array.from(document.querySelectorAll(".wm-zl-name")).map((e) => (e.textContent || "").trim());
      return { semaineTxt, noms_kasten_ouverts: noms, titres_lignes_wochenboard: titresLignes };
    }).catch((e) => ({ erreur: e.message }));
    await c.page.screenshot({ path: join(dir, "plan-ouvert.png"), fullPage: false }).catch(() => {});
    // Les boutons "+ Baustelle" de la ligne neuve, un par jour.
    r.boutons_ajout = await c.page.evaluate(() => {
      const bs = Array.from(document.querySelectorAll(".wm-linie-neu .wm-slot"));
      return bs.map((b, i) => ({ index: i, disabled: !!b.disabled, titre: b.getAttribute("title") }));
    }).catch((e) => ({ erreur: e.message }));
    // Les jours de la semaine affichee (en-tetes de colonnes).
    r.jours_entetes = await c.page.evaluate(() => {
      return Array.from(document.querySelectorAll(".wm-woche")[0] ? [] : []); // placeholder, lu autrement ci-dessous
    }).catch(() => null);
    r.entetes_colonnes = await c.page.evaluate(() => {
      const cols = document.querySelectorAll("[data-tag]");
      return Array.from(new Set(Array.from(cols).map((c) => c.getAttribute("data-tag"))));
    }).catch((e) => ({ erreur: e.message }));
    // Les clients deja connus de l'app (pour verifier KUNDE-MUSTER existe).
    r.html_longueur = await c.page.evaluate(() => document.body.innerHTML.length);
    r.bouton_woche_anlegen = await c.page.evaluate(() => {
      const bs = Array.from(document.querySelectorAll("button"));
      const b = bs.find((x) => /Woche anlegen/i.test(x.textContent || ""));
      return b ? { present: true, texte: b.textContent.trim() } : { present: false };
    }).catch((e) => ({ erreur: e.message }));
    r.texte_visible_extrait = await c.page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").trim().slice(0, 800)).catch(() => null);
  } catch (e) {
    r.erreur_en_cours_de_route = e.message;
  } finally {
    await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  const pfad = join(dir, `EXPLORE-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  mkdirSync(dir, { recursive: true });
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
