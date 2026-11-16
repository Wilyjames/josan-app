// ============================================================
//  SIM5-2026-10-21 · CHAPITRE 11 · BLANC-Fuhrpark-02 — SONDE FORENSIQUE v3.
//
//  Ne clique JAMAIS le bouton de signature, ne dessine PAS sur le canevas :
//  cette sonde se contente de lire la géométrie du sheet (clientHeight vs
//  scrollHeight : le volet est-il DÉJÀ plus haut que sa fenêtre visible ?)
//  et d'interroger `document.elementFromPoint(x, y)` aux coordonnées EXACTES
//  que chap11-outils.mjs#signer() utiliserait pour tracer — AVANT tout geste
//  de souris — afin de savoir SANS AMBIGUÏTÉ si ces coordonnées retombent
//  bien sur le <canvas> de signature ou sur un autre élément (ex. le fond
//  `.modal-bg`, qui ferme le volet au clic). Aucune écriture tentée.
// ============================================================
import { writeFileSync, mkdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, nouveauGeste } from "./comptes.mjs";
import { navigieren, wiederholtPruefen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { dossierPreuve } from "./aides.mjs";
import { remplirParLabel, labelLoc } from "./chap11-outils.mjs";

const RUN_DIR = join(new URL(".", import.meta.url).pathname.replace(/^\/([A-Za-z]):/, "$1:"), "..", "..");
const pfadJournal = join(RUN_DIR, "evidence", "chap11-journal", "s054-rueckgabe-forensique-v3.json");
const journal = [];
const noter = (etape, ok, detail) => { journal.push({ etape, ok, detail, t: new Date().toISOString() }); console.log(`${ok ? "OK  " : "ECH "} ${etape} :: ${detail || ""}`); };

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const c = await ouvrirCompte(browser, "p-rolle-fuhrpark");
  const { page } = c;
  const dir = dossierPreuve("BLANC-Fuhrpark-02-v3-forensique");
  try {
    nouveauGeste("S054-rueckgabe-forensique-v3");
    await navigieren(page, "/fzprotokoll");
    await page.reload({ waitUntil: "load" });
    await wiederholtPruefen(async () => ({ ok: (await page.evaluate(() => document.body.innerText.length)) > 500 }), { timeoutMs: 15000, taktMs: 500 });
    await page.waitForTimeout(600);

    const carte = page.locator(".kf-item", { hasText: "SIM5-VA" }).filter({ has: page.locator("button", { hasText: "Protokoll unterschreiben" }) }).first();
    await carte.locator("button", { hasText: "Protokoll unterschreiben" }).first().click();
    const modal = page.locator(".modal.ma-mat-sheet").first();
    await modal.waitFor({ state: "visible", timeout: 10000 });
    noter("sheet-ouvert", true, "ok");

    const segActif = await modal.locator(".seg2 button.on").innerText().catch(() => "(absent)");
    if (!/Rückgabe/.test(segActif)) { await modal.locator("button", { hasText: "Rückgabe" }).first().click(); await page.waitForTimeout(300); }

    const maField = labelLoc(modal, "Mitarbeiter").locator("input").first();
    if (await maField.count()) await maField.fill("Alice Muster");
    await remplirParLabel(modal, "Kilometerstand", "145");
    await remplirParLabel(modal, "Zustand des Fahrzeugs", "Sonde forensique v3 — aucune signature tentee.");
    await page.waitForTimeout(200);

    // 1) Le volet lui-même : est-il plus haut que ce qu'il montre ?
    const geomModal = await modal.evaluate((el) => ({
      clientHeight: el.clientHeight, scrollHeight: el.scrollHeight, scrollTop: el.scrollTop,
      rect: el.getBoundingClientRect().toJSON ? el.getBoundingClientRect().toJSON() : null,
      overflowY: getComputedStyle(el).overflowY, maxHeight: getComputedStyle(el).maxHeight,
    }));
    noter("geometrie-modal", true, JSON.stringify(geomModal));

    const geomViewport = await page.evaluate(() => ({ innerWidth: window.innerWidth, innerHeight: window.innerHeight }));
    noter("geometrie-viewport", true, JSON.stringify(geomViewport));

    // 2) Le canevas : sa boîte EXACTE, et les deux points que signer() viserait.
    const canvas = modal.locator("canvas").first();
    const box = await canvas.boundingBox();
    noter("canvas-boundingbox", !!box, JSON.stringify(box));
    if (box) {
      const x0 = box.x + box.width * 0.2, y0 = box.y + box.height * 0.5;
      const x1 = box.x + box.width * 0.8, y1 = box.y + box.height * 0.3;

      // 3) LE TEST DÉCISIF : quel élément document.elementFromPoint() rend-il
      //    à CES coordonnées, EXACTEMENT celles que signer() utiliserait ?
      //    Aucun clic, aucune souris : une lecture pure.
      const hit = await page.evaluate(([px, py]) => {
        const el = document.elementFromPoint(px, py);
        if (!el) return { trouve: false };
        const chemin = [];
        let n = el;
        for (let i = 0; i < 6 && n; i++) { chemin.push(n.tagName + (n.className ? "." + String(n.className).replace(/\s+/g, ".") : "")); n = n.parentElement; }
        return { trouve: true, tag: el.tagName, classe: el.className, estLeCanevas: el.tagName === "CANVAS", chemin };
      }, [x0, y0]);
      noter("element-au-point-y0", hit.estLeCanevas === true, `point=(${x0.toFixed(1)},${y0.toFixed(1)}) :: ${JSON.stringify(hit)}`);

      const hit2 = await page.evaluate(([px, py]) => {
        const el = document.elementFromPoint(px, py);
        if (!el) return { trouve: false };
        const chemin = [];
        let n = el;
        for (let i = 0; i < 6 && n; i++) { chemin.push(n.tagName + (n.className ? "." + String(n.className).replace(/\s+/g, ".") : "")); n = n.parentElement; }
        return { trouve: true, tag: el.tagName, classe: el.className, estLeCanevas: el.tagName === "CANVAS", chemin };
      }, [x1, y1]);
      noter("element-au-point-y1", hit2.estLeCanevas === true, `point=(${x1.toFixed(1)},${y1.toFixed(1)}) :: ${JSON.stringify(hit2)}`);

      // 4) Le bouton de signature lui-même : est-il DANS la zone visible/cliquable
      //    (pas seulement présent dans le DOM) au moment où on voudrait le viser ?
      const bouton = modal.locator("button", { hasText: "Rückgabe verbindlich unterschreiben" }).first();
      const boxBouton = await bouton.boundingBox().catch(() => null);
      noter("bouton-signature-boundingbox", !!boxBouton, JSON.stringify(boxBouton));
      if (boxBouton) {
        const hitBtn = await page.evaluate(([px, py]) => {
          const el = document.elementFromPoint(px, py);
          return el ? { tag: el.tagName, classe: el.className, estLeBouton: !!(el.closest && el.closest("button") && /unterschreiben/i.test(el.closest("button").textContent || "")) } : { trouve: false };
        }, [boxBouton.x + boxBouton.width / 2, boxBouton.y + boxBouton.height / 2]);
        noter("element-au-point-bouton", hitBtn.estLeBouton === true, JSON.stringify(hitBtn));
      }
    }

    await page.screenshot({ path: join(dir, "forensique-etat-rempli.png") }).catch(() => {});
    // On referme PROPREMENT par Abbrechen (bouton nommé), jamais par un clic
    // hors-volet : cette sonde ne doit laisser AUCUNE écriture, et ne doit
    // pas non plus se faire passer pour un clic accidentel sur le fond.
    const abbrechen = modal.locator("button", { hasText: "Abbrechen" }).first();
    if (await abbrechen.count()) { await abbrechen.click().catch(() => {}); }

    await fermerCompte(c);
  } catch (e) {
    noter("ERREUR", false, e.stack || e.message);
    await page.screenshot({ path: join(dir, "99-erreur.png") }).catch(() => {});
    await fermerCompte(c).catch(() => {});
  } finally {
    await browser.close().catch(() => {});
  }
  mkdirSync(join(RUN_DIR, "evidence", "chap11-journal"), { recursive: true });
  const avantJ = existsSync(pfadJournal) ? JSON.parse(readFileSync(pfadJournal, "utf8")) : [];
  writeFileSync(pfadJournal, JSON.stringify([...avantJ, ...journal], null, 2) + "\n");
  console.log("journal ecrit:", pfadJournal);
}
main().catch((e) => { console.error(e.stack || e.message); process.exit(2); });
