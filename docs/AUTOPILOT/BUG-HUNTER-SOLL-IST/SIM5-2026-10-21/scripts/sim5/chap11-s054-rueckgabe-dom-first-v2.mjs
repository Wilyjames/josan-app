// ============================================================
//  SIM5-2026-10-21 · CHAPITRE 11 (TRAIN FUHRPARK) · BLANC-Fuhrpark-02, v2.
//
//  La v1 (chap11-s054-rueckgabe-dom-first.mjs) a montré le sheet Rückgabe
//  PRÉSENT à l'ouverture (bouton de signature visible dans le DOM-dump
//  initial), sans aucune erreur de validation (.fp-form-fehler vide) après
//  remplissage — puis DISPARU (0 élément .modal.ma-mat-sheet) avant même
//  l'appel à signer(), donc avant tout clic sur le bouton de signature.
//  Cette v2 ne change RIEN au protocole de remplissage : elle ajoute
//  seulement des SONDES passives (console, réseau, capture après CHAQUE
//  champ) pour trouver LE MOMENT exact de la disparition, sans jamais
//  cliquer un bouton de fermeture nous-mêmes.
// ============================================================
import { writeFileSync, mkdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, nouveauGeste } from "./comptes.mjs";
import { navigieren, wiederholtPruefen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { dossierPreuve } from "./aides.mjs";
import { remplirParLabel, signer, labelLoc } from "./chap11-outils.mjs";

const RUN_DIR = join(new URL(".", import.meta.url).pathname.replace(/^\/([A-Za-z]):/, "$1:"), "..", "..");
const pfadJournal = join(RUN_DIR, "evidence", "chap11-journal", "s054-rueckgabe-dom-first-v2.json");
const journal = [];
const t0 = Date.now();
const noter = (etape, ok, detail) => { const dt = Date.now() - t0; journal.push({ etape, ok, detail, dt_ms: dt, t: new Date().toISOString() }); console.log(`[${String(dt).padStart(6)}ms] ${ok ? "OK  " : "ECH "} ${etape} :: ${detail || ""}`); };

async function modalCompte(page) {
  return page.locator(".modal.ma-mat-sheet").count();
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const c = await ouvrirCompte(browser, "p-rolle-fuhrpark");
  const { page } = c;

  // Sondes passives : jamais d'action, seulement un relevé horodaté.
  page.on("console", (msg) => noter("console", true, `[${msg.type()}] ${msg.text()}`.slice(0, 300)));
  page.on("pageerror", (err) => noter("pageerror", false, String(err && err.message || err)));
  page.on("response", (res) => {
    const u = res.url();
    if (/\/rest\/v1\/|\/auth\/v1\/|supabase/.test(u)) {
      noter("reseau", res.ok(), `${res.status()} ${res.request().method()} ${u.replace(/^https?:\/\/[^/]+/, "")}`);
    }
  });
  page.on("framenavigated", (fr) => { if (fr === page.mainFrame()) noter("navigation", true, fr.url()); });

  const dir = dossierPreuve("BLANC-Fuhrpark-02-v2");

  try {
    nouveauGeste("S054-rueckgabe-VA-dom-first-v2");

    await navigieren(page, "/fzprotokoll");
    await page.reload({ waitUntil: "load" });
    await wiederholtPruefen(async () => ({ ok: (await page.evaluate(() => document.body.innerText.length)) > 500 }), { timeoutMs: 15000, taktMs: 500 });
    await page.waitForTimeout(600);

    const carte = page.locator(".kf-item", { hasText: "SIM5-VA" }).filter({ has: page.locator("button", { hasText: "Protokoll unterschreiben" }) }).first();
    noter("carte-trouvee", (await carte.count()) > 0, `cartes SIM5-VA : ${await carte.count()}`);
    await carte.locator("button", { hasText: "Protokoll unterschreiben" }).first().click();
    const modal = page.locator(".modal.ma-mat-sheet").first();
    await modal.waitFor({ state: "visible", timeout: 10000 });
    noter("sheet-ouvert", true, `modaux présents juste après ouverture : ${await modalCompte(page)}`);
    await page.screenshot({ path: join(dir, "01-ouverture.png") }).catch(() => {});

    const segActif = await modal.locator(".seg2 button.on").innerText().catch(() => "(absent)");
    noter("segment-a-ouverture", true, segActif.trim());
    if (!/Rückgabe/.test(segActif)) {
      await modal.locator("button", { hasText: "Rückgabe" }).first().click();
      await page.waitForTimeout(400);
      noter("modal-apres-bascule", true, `présents=${await modalCompte(page)}`);
    }

    const maField = labelLoc(modal, "Mitarbeiter").locator("input").first();
    if (await maField.count()) await maField.fill("Alice Muster");
    noter("apres-fill-mitarbeiter", true, `modaux présents=${await modalCompte(page)}`);
    await page.screenshot({ path: join(dir, "02-apres-mitarbeiter.png") }).catch(() => {});

    await remplirParLabel(modal, "Kilometerstand", "145");
    noter("apres-fill-kilometerstand", true, `modaux présents=${await modalCompte(page)}`);
    await page.screenshot({ path: join(dir, "03-apres-kilometerstand.png") }).catch(() => {});

    const presentAvantZustand = await modalCompte(page);
    if (presentAvantZustand > 0) {
      await remplirParLabel(modal, "Zustand des Fahrzeugs", "Fahrzeug zurückgegeben, keine neuen Schäden (SIM5 chapitre 11, v2 instrumente).");
    }
    noter("apres-fill-zustand", true, `modaux présents=${await modalCompte(page)}`);
    await page.screenshot({ path: join(dir, "04-apres-zustand.png") }).catch(() => {});

    const presentApresZustand = await modalCompte(page);
    if (presentApresZustand > 0) {
      const fehler = await modal.locator(".fp-form-fehler").innerText().catch(() => "");
      noter("fehler-avant-signature", fehler.trim() === "", `« ${fehler.trim()} »`);

      const canvas = modal.locator("canvas").first();
      const box = await canvas.boundingBox().catch(() => null);
      noter("canvas-boundingbox", !!box, box ? JSON.stringify(box) : "(canvas introuvable — modal déjà parti ?)");
      if (box) {
        await signer(page, canvas);
        await page.waitForTimeout(300);
        noter("apres-signature", true, `modaux présents=${await modalCompte(page)}`);
        await page.screenshot({ path: join(dir, "05-apres-signature.png") }).catch(() => {});

        const presentApresSig = await modalCompte(page);
        if (presentApresSig > 0) {
          const bouton = modal.locator("button", { hasText: "Rückgabe verbindlich unterschreiben" }).first();
          const bOk = (await bouton.count()) > 0 && await bouton.isVisible().catch(() => false);
          noter("bouton-signature-trouve", bOk, `count=${await bouton.count()}`);
          if (bOk) {
            await bouton.click({ timeout: 10000 });
            const r = await wiederholtPruefen(async () => ({ ok: (await modal.count()) === 0 }), { timeoutMs: 15000, taktMs: 500 });
            if (!r.ok) {
              const fehlerApres = await modal.locator(".fp-form-fehler").innerText().catch(() => "(aucun)");
              noter("S054.P04-v2", false, `sheet non refermé ; fehler=« ${fehlerApres.trim()} »`);
            } else {
              noter("S054.P04-v2", true, "Rückgabe signée, sheet refermé");
            }
          } else {
            noter("S054.P04-v2", false, "bouton de signature introuvable après signature tracée — rien cliqué");
          }
        } else {
          noter("S054.P04-v2", false, "sheet disparu PENDANT/APRÈS le tracé de la signature, AVANT tout clic sur le bouton de validation");
        }
      } else {
        noter("S054.P04-v2", false, "canvas introuvable avant même de signer — sheet déjà parti");
      }
    } else {
      noter("S054.P04-v2", false, "sheet disparu AVANT le remplissage de Zustand des Fahrzeugs (entre Kilometerstand et Zustand)");
    }

    // Relecture à froid, navigation complète.
    await page.goto(page.url(), { waitUntil: "load" });
    await navigieren(page, "/fzprotokoll");
    await page.reload({ waitUntil: "load" });
    await wiederholtPruefen(async () => ({ ok: (await page.evaluate(() => document.body.innerText.length)) > 500 }), { timeoutMs: 15000, taktMs: 500 });
    await page.waitForTimeout(600);
    const lignesVA = page.locator("tr", { hasText: "SIM5-VA" });
    const texteVA = (await lignesVA.allInnerTexts()).map((t) => t.replace(/\s+/g, " ").trim());
    const nbUebernahme = texteVA.filter((t) => /Übernahme/.test(t)).length;
    const nbRueckgabe = texteVA.filter((t) => /Rückgabe/.test(t)).length;
    noter("relecture-finale", true, `Übernahme:${nbUebernahme} Rückgabe:${nbRueckgabe} :: ${JSON.stringify(texteVA)}`);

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
