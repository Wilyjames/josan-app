// Chapitre 11 (train Fuhrpark) — recap final avant rendu : nettoyage des
// artefacts de test sur SIM5-VA (periode Cem Muster, doublon eventuel),
// relecture fzkosten (depense manuelle S057.P02/P03), relecture fztuev
// (format de date), relecture fzprotokoll (doublon Ubernahme VA).
// Un seul contexte navigateur, lecture d'abord, correction d'artefact de jeu
// seulement si surement un artefact de mesure (motif ecrit, jamais la
// periode reelle de la fixture).
import { writeFileSync, mkdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, nouveauGeste } from "./comptes.mjs";
import { navigieren, wiederholtPruefen, refusGelesen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { dossierPreuve } from "./aides.mjs";
import { remplirParLabel, dateParLabel, choisirParLabel } from "./chap11-outils.mjs";

const RUN_DIR = join(new URL(".", import.meta.url).pathname.replace(/^\/([A-Za-z]):/, "$1:"), "..", "..");
const pfadJournal = join(RUN_DIR, "evidence", "chap11-journal", "recap-final.json");
const journal = [];
const noter = (etape, ok, detail) => { journal.push({ etape, ok, detail, t: new Date().toISOString() }); console.log(`${ok ? "OK  " : "ECH "} ${etape} :: ${detail || ""}`); };

async function allerVue(page, vue) {
  await navigieren(page, `/${vue}`);
  await wiederholtPruefen(async () => ({ ok: (await page.evaluate(() => document.body.innerText.length)) > 500 }), { timeoutMs: 15000, taktMs: 500 });
  await page.waitForTimeout(500);
}

async function retirerLigne(page, carte, matcheur, motif) {
  const ligne = carte.locator(".fp-hist-z", matcheur).first();
  if (!(await ligne.count())) return { ok: true, grund: "déjà absente" };
  await ligne.locator("button", { hasText: "löschen" }).first().click();
  const dlg = page.locator('[role="dialog"]').first();
  await dlg.waitFor({ state: "visible", timeout: 10000 });
  // Le libelle visible est « Grund (Pflicht) » : l'input porte CE texte
  // complet en aria-label (confirme par une lecture du DOM reel du dialogue,
  // pas par le texte du <div class="hint frage-lbl">), jamais juste « Grund ».
  const champ = dlg.locator('input[aria-label^="Grund"]').first();
  const visible = await champ.waitFor({ state: "visible", timeout: 8000 }).then(() => true).catch(() => false);
  if (!visible) {
    const html = await dlg.innerHTML().catch(() => "(illisible)");
    // ne JAMAIS laisser le dialogue ouvert par-dessus l'écran : il mangerait
    // tous les clics du geste suivant.
    await dlg.locator("button.m-x, button", { hasText: "Abbrechen" }).first().click().catch(() => {});
    await wiederholtPruefen(async () => ({ ok: (await page.locator('[role="dialog"]').count()) === 0 }), { timeoutMs: 5000, taktMs: 200 }).catch(() => {});
    return { ok: false, grund: `champ Grund introuvable — dialogue : ${html.replace(/\s+/g, " ").slice(0, 600)}` };
  }
  await champ.fill(motif);
  await page.waitForTimeout(300);
  const okBtn = dlg.locator("button.btn-prim").first();
  await wiederholtPruefen(async () => ({ ok: !(await okBtn.isDisabled()) }), { timeoutMs: 5000, taktMs: 200 });
  await okBtn.click();
  const r = await wiederholtPruefen(async () => ({ ok: (await page.locator('[role="dialog"]').count()) === 0 }), { timeoutMs: 10000, taktMs: 300 });
  return r;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const c = await ouvrirCompte(browser, "p-rolle-fuhrpark");
  const { page } = c;
  try {
    // ---- 1. fzzuord : nettoyage des artefacts de mesure sur SIM5-VA ----
    nouveauGeste("recap-fzzuord-VA");
    await allerVue(page, "fzzuord");
    {
      const carte = page.locator('[data-anker="fuhrpark-zuordnen-periode"]', { hasText: "SIM5-VA" }).first();
      await carte.waitFor({ state: "visible", timeout: 15000 });
      await carte.locator("button", { hasText: "Historie" }).first().click();
      await page.waitForTimeout(500);
      const avant = (await carte.locator(".fp-hist").innerText().catch(() => "")).replace(/\s*\n\s*/g, " | ").trim();
      noter("recap-VA-historie-avant", true, avant);

      // Seule la ligne « von 02.11.26 bis 02.11.26 » (Alice Muster) est la
      // période réelle de la fixture (V-A, assignment_from=assignment_until
      // =2026-11-02) : tout le reste au dossier est un artefact des essais de
      // mesure du 21.10 (période de test Cem Muster, affectation « sofort »
      // AKTIV, affectation ponctuelle 21.10-21.10 déjà terminée) et se retire,
      // avec son motif, un par un, jamais la ligne du 02.11.26.
      const CIBLES = [
        { match: { hasText: "Cem Muster" }, id: "cem-test", motif: "Nettoyage (train Fuhrpark, chapitre 11) : artefact de la mesure S053.P02 (essai de correction/retrait), sans rapport avec la fixture." },
        { match: { hasText: "AKTIV" }, id: "sofort-alice", motif: "Nettoyage (train Fuhrpark, chapitre 11) : affectation « sofort » posée par erreur pendant les essais de mesure S053 — la seule affectation voulue pour SIM5-VA est la période du 02.11.2026 au 02.11.2026 (Alice Muster, fixture)." },
        { match: { hasText: "beendet" }, id: "ponctuelle-21-10", motif: "Nettoyage (train Fuhrpark, chapitre 11) : affectation ponctuelle du 21.10.2026 posée par erreur pendant les essais de mesure S053, déjà terminée — sans rapport avec la période réelle du 02.11.2026 (fixture)." },
      ];
      for (const cible of CIBLES) {
        try {
          const ligne = carte.locator(".fp-hist-z", cible.match).first();
          const n = await ligne.count();
          if (n && /02\.11\.26/.test(await ligne.innerText().catch(() => ""))) {
            noter(`recap-retrait-${cible.id}`, true, "ligne ciblée EST la période réelle (02.11.26) — on ne retire rien");
            continue;
          }
          const r = await retirerLigne(page, carte, cible.match, cible.motif);
          noter(`recap-retrait-${cible.id}`, r.ok, JSON.stringify(r));
        } catch (e) {
          noter(`recap-retrait-${cible.id}`, false, `ERREUR : ${e.message}`);
        }
        await page.waitForTimeout(400);
      }
      await carte.locator("button", { hasText: "Historie" }).first().click().catch(() => {});
      await page.waitForTimeout(400);
      await carte.locator("button", { hasText: "Historie" }).first().click().catch(() => {});
      await page.waitForTimeout(400);
      const apres = (await carte.locator(".fp-hist").innerText().catch(() => "")).replace(/\s*\n\s*/g, " | ").trim();
      noter("recap-VA-historie-apres", true, apres);
      const dir = dossierPreuve("S053");
      await carte.screenshot({ path: join(dir, "historie-finale-VA.png") }).catch(() => {});
    }

    // ---- 2. fzprotokoll : essai PROPRE, isolé, d'une Rückgabe sur SIM5-VA
    // (le dossier ne porte que 2 Übernahme identiques et 0 Rückgabe malgré
    // un geste S054.P04 lu « ferme » lors de la passe précédente — on
    // reproduit une dernière fois, proprement, avant de conclure à l'écart).
    try {
      nouveauGeste("recap-fzprotokoll-rueckgabe-VA");
      await allerVue(page, "fzprotokoll");
      const table1 = page.locator("table", { hasText: "ART" }).first();
      const avantN = await table1.locator("tr", { hasText: "SIM5-VA" }).count();
      noter("recap-protokolle-VA-avant", true, `lignes SIM5-VA avant essai : ${avantN}`);

      const carte = page.locator(".kf-item", { hasText: "SIM5-VA" }).filter({ has: page.locator('[role="button"], button', { hasText: "Protokoll unterschreiben" }) }).first();
      await carte.locator('[role="button"], button', { hasText: "Protokoll unterschreiben" }).first().click();
      const modal = page.locator(".modal.ma-mat-sheet").first();
      await modal.waitFor({ state: "visible", timeout: 8000 });
      const artDefaut = (await modal.innerText().catch(() => "")).slice(0, 120).replace(/\s+/g, " ");
      noter("recap-sheet-ouvert", true, `sheet ouvert pour SIM5-VA, aperçu : ${artDefaut}`);
      // Force Rückgabe explicitement (le sheet peut déjà le proposer par défaut).
      await modal.locator("button", { hasText: "Rückgabe" }).first().click();
      await page.waitForTimeout(200);
      // Les libellés du sheet en mode Rückgabe ne sont pas supposés : on les
      // lit d'abord (règle « jamais au hasard »).
      const labels = await modal.locator("label.lbl").allInnerTexts();
      noter("recap-rueckgabe-labels", true, JSON.stringify(labels.map((l) => l.replace(/\s+/g, " ").trim())));
      const maField = modal.locator('label.lbl', { hasText: "Mitarbeiter" }).locator("input").first();
      if (await maField.count()) await maField.fill("Alice Muster");
      const labelKm = labels.find((l) => /Kilometer/.test(l)) || "Kilometerstand";
      const labelZustand = labels.find((l) => /Zustand/.test(l)) || "Zustand des Fahrzeugs";
      await remplirParLabel(modal, labelKm.replace(/\s+/g, " ").trim(), "145");
      await remplirParLabel(modal, labelZustand.replace(/\s+/g, " ").trim(), "Fahrzeug zurückgegeben, keine neuen Schäden (SIM5 chapitre 11, essai propre recap).");
      // Toute case à cocher visible du sheet (le texte exact n'est pas
      // supposé — lu, pas deviné) : une Rückgabe peut porter sa propre clause.
      const cases = modal.locator('input[type="checkbox"]');
      const nCases = await cases.count();
      for (let i = 0; i < nCases; i++) { if (!(await cases.nth(i).isChecked())) await cases.nth(i).click().catch(() => {}); }
      noter("recap-rueckgabe-cases-cochees", true, `${nCases} case(s) à cocher trouvée(s) et cochée(s)`);
      const canvas = modal.locator("canvas").first();
      const box = await canvas.boundingBox();
      if (box) {
        const x0 = box.x + box.width * 0.2, y0 = box.y + box.height * 0.5;
        const x1 = box.x + box.width * 0.8, y1 = box.y + box.height * 0.3;
        await page.mouse.move(x0, y0);
        await page.mouse.down();
        await page.mouse.move((x0 + x1) / 2, y0 - 20, { steps: 5 });
        await page.mouse.move(x1, y1, { steps: 5 });
        await page.mouse.up();
      }
      await page.waitForTimeout(300);
      const bouton = modal.locator("button", { hasText: "Rückgabe verbindlich unterschreiben" }).first();
      const bOk = await bouton.waitFor({ state: "visible", timeout: 8000 }).then(() => true).catch(() => false);
      if (!bOk) {
        const boutons = await modal.locator("button").allInnerTexts();
        noter("recap-rueckgabe-boutons-dispo", false, `bouton de signature introuvable — boutons du sheet : ${JSON.stringify(boutons.map((b) => b.replace(/\s+/g, " ").trim()))}`);
        throw new Error("bouton Rückgabe verbindlich unterschreiben introuvable");
      }
      await bouton.click();
      const r = await wiederholtPruefen(async () => ({ ok: (await modal.count()) === 0 }), { timeoutMs: 15000, taktMs: 300 });
      const refus = !r.ok ? await modal.locator(".fp-form-fehler").innerText().catch(() => null) : null;
      noter("recap-rueckgabe-essai-ferme", r.ok, r.ok ? "sheet fermé sans refus (succès apparent)" : `sheet resté ouvert — refus : ${refus}`);
      if (!r.ok) {
        await modal.locator("button", { hasText: "Abbrechen" }).first().click().catch(() => {});
        await wiederholtPruefen(async () => ({ ok: (await modal.count()) === 0 }), { timeoutMs: 5000, taktMs: 300 }).catch(() => {});
      }

      // Rechargement COMPLET (nouvelle navigation, pas la mémoire de session)
      // avant de relire le tableau — seule preuve qui compte ici.
      await allerVue(page, "fzprotokoll");
      const table2 = page.locator("table", { hasText: "ART" }).first();
      const lignesVA2 = table2.locator("tr", { hasText: "SIM5-VA" });
      const n2 = await lignesVA2.count();
      const textes2 = [];
      for (let i = 0; i < n2; i++) textes2.push((await lignesVA2.nth(i).innerText()).replace(/\s+/g, " ").trim());
      const uebernahme2 = textes2.filter((t) => /Übernahme/.test(t)).length;
      const rueckgabe2 = textes2.filter((t) => /Rückgabe/.test(t)).length;
      noter("recap-protokolle-VA-apres", rueckgabe2 > 0, `après rechargement complet — lignes=${n2}, Übernahme=${uebernahme2}, Rückgabe=${rueckgabe2} :: ${JSON.stringify(textes2)}`);
      const dir = dossierPreuve("S054");
      await table2.screenshot({ path: join(dir, "protokolle-table-apres-essai-propre.png") }).catch(() => {});
    } catch (e) { noter("recap-fzprotokoll-rueckgabe-ERREUR", false, e.stack || e.message); }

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
