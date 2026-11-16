// ============================================================
//  SIM5-2026-10-21 · CHAPITRE 11 (TRAIN FUHRPARK) · REPRISE BLANC-Fuhrpark-02.
//
//  But : trancher entre (a) un double envoi provoqué par une liste périmée
//  (famille d'ABW-FUHRPARK-01 : écran déjà ouvert qui ne se rafraîchit pas
//  seul après une écriture) et (b) une restitution (Rückgabe) qui ne s'écrit
//  vraiment pas. Règle du cadre : le DOM du sheet se lit AVANT tout
//  remplissage, chaque état s'écrit dans le journal, un écart ne se pose que
//  si la restitution échoue malgré un remplissage certainement correct.
//
//  Protocole :
//   1. Navigation FRAÎCHE (page.goto, pas de réutilisation d'un onglet déjà
//      ouvert) vers /fzprotokoll : la liste vient donc du serveur, pas d'un
//      état client périmé.
//   2. Ouverture de la carte SIM5-VA, DUMP COMPLET du sheet (labels, valeur
//      des boutons segment, bouton de signature) AVANT un seul clic.
//   3. Si l'onglet actif n'est pas Rückgabe, bascule, puis RE-DUMP pour
//      confirmer que le formulaire a bien changé de forme (champs Bedingungen
//      /Schäden absents en Rückgabe, présents en Übernahme — logic.js).
//   4. Remplissage sans ambiguïté de libellé (Mitarbeiter, Kilometerstand,
//      Zustand des Fahrzeugs — les trois champs que protokollFehler exige),
//      lecture de `.fp-form-fehler` AVANT de signer (doit être vide).
//   5. Signature, clic sur le bouton exact « Rückgabe verbindlich
//      unterschreiben », lecture de `.fp-form-fehler` si le volet ne se ferme
//      pas (c'est la porte qui NOMME son refus — doctrine n°83, logic.js).
//   6. Rechargement COMPLET de la page (jamais une navigation SPA) puis
//      relecture des lignes SIM5-VA : compte des Übernahme/Rückgabe.
// ============================================================
import { writeFileSync, mkdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, nouveauGeste } from "./comptes.mjs";
import { navigieren, wiederholtPruefen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { dossierPreuve } from "./aides.mjs";
import { remplirParLabel, signer, labelLoc } from "./chap11-outils.mjs";

const RUN_DIR = join(new URL(".", import.meta.url).pathname.replace(/^\/([A-Za-z]):/, "$1:"), "..", "..");
const pfadJournal = join(RUN_DIR, "evidence", "chap11-journal", "s054-rueckgabe-dom-first.json");
const journal = [];
const noter = (etape, ok, detail) => { journal.push({ etape, ok, detail, t: new Date().toISOString() }); console.log(`${ok ? "OK  " : "ECH "} ${etape} :: ${detail || ""}`); };

async function dumpSheet(modal, titre) {
  const labels = await modal.locator("label.lbl").allInnerTexts();
  const segActif = await modal.locator(".seg2 button.on").innerText().catch(() => "(absent)");
  const segTous = await modal.locator(".seg2 button").allInnerTexts();
  const boutons = await modal.locator("button").allInnerTexts();
  const fehler = await modal.locator(".fp-form-fehler").innerText().catch(() => "");
  const dump = {
    titre,
    labels: labels.map((l) => l.replace(/\s+/g, " ").trim()),
    segment_actif: segActif.trim(),
    segments: segTous.map((s) => s.replace(/\s+/g, " ").trim()),
    boutons: boutons.map((b) => b.replace(/\s+/g, " ").trim()).filter(Boolean),
    fehler_visible: fehler.trim(),
  };
  noter(`DOM-dump :: ${titre}`, true, JSON.stringify(dump));
  return dump;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const c = await ouvrirCompte(browser, "p-rolle-fuhrpark");
  const { page } = c;
  try {
    nouveauGeste("S054-rueckgabe-VA-dom-first");

    // 1) Navigation FRAÎCHE : rechargement complet, pas une réutilisation de
    //    liste déjà en mémoire (c'est exactement le soupçon ABW-FUHRPARK-01).
    await page.goto(page.url().replace(/\/$/, "") || undefined, { waitUntil: "load" }).catch(() => {});
    await navigieren(page, "/fzprotokoll");
    await page.reload({ waitUntil: "load" });
    await wiederholtPruefen(async () => ({ ok: (await page.evaluate(() => document.body.innerText.length)) > 500 }), { timeoutMs: 15000, taktMs: 500 });
    await page.waitForTimeout(600);

    // Lecture AVANT tout clic : combien de lignes SIM5-VA, quels libellés.
    const lignesAvant = await page.locator("tr", { hasText: "SIM5-VA" }).allInnerTexts().catch(() => []);
    noter("S054-lecture-avant-geste", true, `lignes SIM5-VA au tableau avant le geste : ${JSON.stringify(lignesAvant.map((t) => t.replace(/\s+/g, " ").trim()))}`);

    const carte = page.locator(".kf-item", { hasText: "SIM5-VA" }).filter({ has: page.locator("button", { hasText: "Protokoll unterschreiben" }) }).first();
    const carteCompte = await carte.count();
    noter("S054-carte-trouvee", carteCompte > 0, `cartes SIM5-VA avec bouton « Protokoll unterschreiben » : ${carteCompte}`);
    if (carteCompte === 0) {
      // Capture de ce que montre réellement la carte SIM5-VA, pour ne pas
      // conclure dans le vide si le libellé du bouton a changé.
      const carteBrute = page.locator(".kf-item", { hasText: "SIM5-VA" }).first();
      const texteCarte = await carteBrute.innerText().catch((e) => `(illisible : ${e.message})`);
      noter("S054-carte-texte-brut", false, texteCarte.replace(/\s+/g, " ").trim());
      throw new Error("carte SIM5-VA sans bouton « Protokoll unterschreiben » trouvée — voir S054-carte-texte-brut");
    }
    await carte.locator("button", { hasText: "Protokoll unterschreiben" }).first().click();
    const modal = page.locator(".modal.ma-mat-sheet").first();
    await modal.waitFor({ state: "visible", timeout: 10000 });

    // 2) DUMP COMPLET AVANT TOUT REMPLISSAGE.
    const dumpInitial = await dumpSheet(modal, "a l'ouverture, avant tout remplissage");

    // 3) Bascule sur Rückgabe si besoin, puis RE-DUMP.
    if (!/Rückgabe/.test(dumpInitial.segment_actif)) {
      await modal.locator("button", { hasText: "Rückgabe" }).first().click();
      await page.waitForTimeout(400);
    }
    const dumpApresBascule = await dumpSheet(modal, "apres bascule sur l'onglet Rueckgabe (avant remplissage)");
    noter("S054-forme-rueckgabe-confirmee", !dumpApresBascule.labels.some((l) => /Schriftliche Bedingungen|Ich habe die schriftlichen|Schäden und Strafen/.test(l)),
      `en Rückgabe, les champs Übernahme (Bedingungen/Schäden) doivent être ABSENTS — labels relus : ${JSON.stringify(dumpApresBascule.labels)}`);

    // 4) Remplissage sans ambiguïté de libellé.
    const maField = labelLoc(modal, "Mitarbeiter").locator("input").first();
    const maFieldCompte = await maField.count();
    noter("S054-champ-mitarbeiter-present", maFieldCompte > 0, `champ Mitarbeiter visible (maVorgabe=null attendu depuis le bouton Fuhrpark) : ${maFieldCompte > 0}`);
    if (maFieldCompte) await maField.fill("Alice Muster");
    await remplirParLabel(modal, "Kilometerstand", "145");
    await remplirParLabel(modal, "Zustand des Fahrzeugs", "Fahrzeug zurückgegeben, keine neuen Schäden (SIM5 chapitre 11, reprise DOM-first).");

    const fehlerAvantSignature = await modal.locator(".fp-form-fehler").innerText().catch(() => "");
    noter("S054-fehler-avant-signature", fehlerAvantSignature.trim() === "", `.fp-form-fehler avant signature (doit être vide) : « ${fehlerAvantSignature.trim()} »`);

    const canvas = modal.locator("canvas").first();
    await signer(page, canvas);
    await page.waitForTimeout(500);
    const signe = await modal.locator(".signatur-fuss .fns").innerText().catch(() => "");
    noter("S054-signature-VA-rueckgabe", /unterschrieben/.test(signe), `état de la signature : « ${signe.trim()} »`);

    // Dernier DUMP juste avant le clic de confirmation — c'est l'état exact
    // que le bouton voit.
    await dumpSheet(modal, "juste avant le clic de signature finale");

    const bouton = modal.locator("button", { hasText: "Rückgabe verbindlich unterschreiben" }).first();
    const boutonCompte = await bouton.count();
    const boutonVisible = boutonCompte ? await bouton.isVisible().catch(() => false) : false;
    noter("S054-bouton-signature-trouve", boutonCompte > 0 && boutonVisible, `bouton « Rückgabe verbindlich unterschreiben » : count=${boutonCompte} visible=${boutonVisible}`);

    if (boutonCompte > 0) {
      await bouton.click({ timeout: 10000 });
      const r = await wiederholtPruefen(async () => ({ ok: (await modal.count()) === 0 }), { timeoutMs: 15000, taktMs: 500 });
      if (!r.ok) {
        // Le volet ne s'est PAS fermé : la porte a-t-elle PARLÉ (doctrine
        // n°83) ? C'est la lecture qui distingue un vrai refus nommé d'un
        // silence suspect.
        const fehlerApres = await modal.locator(".fp-form-fehler").innerText().catch(() => "(aucun .fp-form-fehler trouvé)");
        noter("S054.P04-rueckgabe-VA-dom-first", false, `le volet ne s'est pas refermé ; .fp-form-fehler lu : « ${fehlerApres.trim()} »`);
      } else {
        noter("S054.P04-rueckgabe-VA-dom-first", true, "Rückgabe signée et enregistrée (Alice Muster, 145 km) — volet refermé");
      }
    } else {
      noter("S054.P04-rueckgabe-VA-dom-first", false, "bouton de signature introuvable à ce stade — rien cliqué, pas de nouvelle écriture tentée");
    }

    // 6) RECHARGEMENT COMPLET (jamais une navigation SPA) puis relecture.
    await page.goto(page.url(), { waitUntil: "load" });
    await navigieren(page, "/fzprotokoll");
    await page.reload({ waitUntil: "load" });
    await wiederholtPruefen(async () => ({ ok: (await page.evaluate(() => document.body.innerText.length)) > 500 }), { timeoutMs: 15000, taktMs: 500 });
    await page.waitForTimeout(600);

    const lignesVA = page.locator("tr", { hasText: "SIM5-VA" });
    await lignesVA.first().waitFor({ state: "visible", timeout: 15000 }).catch(() => {});
    const texteVA = await lignesVA.allInnerTexts();
    const texteVAProp = texteVA.map((t) => t.replace(/\s+/g, " ").trim());
    const nbUebernahme = texteVAProp.filter((t) => /Übernahme/.test(t)).length;
    const nbRueckgabe = texteVAProp.filter((t) => /Rückgabe/.test(t)).length;
    noter("S054.P05-protokolle-relus-dom-first", true, `SIM5-VA après rechargement complet — Übernahme:${nbUebernahme} Rückgabe:${nbRueckgabe} :: ${JSON.stringify(texteVAProp)}`);

    if (nbRueckgabe > 0) {
      const dir = dossierPreuve("S054");
      const ligneRG = page.locator("tr", { hasText: "SIM5-VA" }).filter({ hasText: "Rückgabe" }).first();
      await ligneRG.screenshot({ path: join(dir, "protokoll-rueckgabe-VA-dom-first.png") }).catch(() => {});
    }

    const buildServi = await page.evaluate(() => {
      const s = Array.from(document.scripts).map((x) => x.src).find((u) => /\/assets\/index-[\w-]+\.js/.test(u));
      return s ? s.split("/").pop() : "(introuvable)";
    }).catch(() => "(introuvable)");
    noter("S054-build-servi", true, buildServi);

    await fermerCompte(c);
  } catch (e) {
    noter("ERREUR", false, e.stack || e.message);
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
