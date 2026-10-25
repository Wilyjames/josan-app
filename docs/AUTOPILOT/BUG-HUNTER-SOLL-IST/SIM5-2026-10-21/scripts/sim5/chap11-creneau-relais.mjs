// SIM5 — creneau relais (Fuhrpark, apres STAGING SAIN). UNE SEULE CONNEXION.
// Mandat du coordinateur : Soll + A12 (champ « Fahrer » au depot papier,
// pour un conducteur qui n'est PAS le conducteur courant).
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, nouveauGeste } from "./comptes.mjs";
import { navigieren, wiederholtPruefen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { dossierPreuve } from "./aides.mjs";
import { choisirParLabel, remplirParLabel, labelLoc } from "./chap11-outils.mjs";

const RUN_DIR = join(new URL(".", import.meta.url).pathname.replace(/^\/([A-Za-z]):/, "$1:"), "..", "..");
const pfadJournal = join(RUN_DIR, "evidence", "chap11-journal", "creneau-relais.json");
const journal = [];
const noter = (etape, ok, detail) => { journal.push({ etape, ok, detail, t: new Date().toISOString() }); console.log(`${ok ? "OK  " : "ECH "} ${etape} :: ${String(detail || "").slice(0, 300)}`); };

async function allerVue(page, vue, timeoutMs = 30000) {
  await navigieren(page, `/${vue}`);
  const r = await wiederholtPruefen(async () => {
    const t = await page.evaluate(() => document.body.innerText);
    return { ok: t.length > 500 && !/Wird geladen/i.test(t) };
  }, { timeoutMs, taktMs: 1000 });
  return r.ok;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const c = await ouvrirCompte(browser, "p-rolle-fuhrpark");
  const { page } = c;
  try {
    const build_servi = await page.evaluate(() => {
      const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.src);
      const idx = s.find((x) => /index-.*\.js/.test(x || ""));
      return idx ? idx.split("/").pop() : null;
    });
    noter("build_servi", build_servi === "index-6_SYAMZ3.js", build_servi);
    if (build_servi !== "index-6_SYAMZ3.js") {
      noter("ARRET", false, `build_servi inattendu (${build_servi}), BLOCKED_ENV — arret immediat sans geste.`);
      return;
    }

    // ---- A12 : champ « Fahrer » au depot papier (SIM5-VB, deja conducteur Cem/M03) ----
    const ok1 = await allerVue(page, "fzprotokoll", 30000);
    noter("fzprotokoll-charge", ok1, ok1 ? "ok" : "non charge sous 30s");
    if (ok1) {
      const dir = dossierPreuve("creneau-relais-A12");
      // Ouvrir le dossier du vehicule SIM5-VB (dans la liste) pour acceder au bouton du postfach papier
      const carteVB = page.locator('[data-anker="fzprotokoll"]', { hasText: "SIM5-VB" }).first();
      const presenteVB = await carteVB.count();
      noter("carte-VB-trouvee", presenteVB > 0, `count=${presenteVB}`);
      if (presenteVB > 0) {
        await carteVB.screenshot({ path: join(dir, "00-carte-vb.png") }).catch(() => {});
        // Chercher un bouton d'upload papier (texte "Papier" ou "hochladen")
        const btnPapier = carteVB.locator("button", { hasText: /Papier|hochladen/i }).first();
        const btnPapierCount = await btnPapier.count();
        noter("bouton-papier-trouve", btnPapierCount > 0, `count=${btnPapierCount}`);
        if (btnPapierCount > 0) {
          nouveauGeste("creneau-A12-depot-papier");
          await btnPapier.click({ timeout: 8000 }).catch((e) => noter("clic-bouton-papier", false, e.message));
          await page.waitForTimeout(500);
          const form = page.locator(".modal, .fp-form, form").last();
          await form.waitFor({ state: "visible", timeout: 8000 }).catch(() => {});
          const texteForm = await form.innerText().catch(() => "");
          noter("formulaire-depot-papier-ouvert", texteForm.length > 20, texteForm.slice(0, 400));
          // ELEMENT ONLY (jamais fullPage) : l'arriere-plan de cette vue porte des
          // noms reels hors des cinq employes du jeu (demandes MA, historique
          // protocoles) — capturer la page entiere les laisserait fuiter.
          await form.screenshot({ path: join(dir, "01-formulaire-depot.png") }).catch(() => {});
          // Chercher un champ « Fahrer »
          const lblFahrer = labelLoc(form, "Fahrer");
          const fahrerCount = await lblFahrer.count();
          noter("champ-Fahrer-present", fahrerCount > 0, `count=${fahrerCount} — A12 ${fahrerCount > 0 ? "CONSTRUIT" : "TOUJOURS ABSENT"}`);
          if (fahrerCount > 0) {
            // Essayer de nommer un AUTRE conducteur que le courant (Cem est déjà sur VB) : choisir Daria Muster si JosanWahl
            const choix = await choisirParLabel(page, form, "Fahrer", "Daria Muster").catch((e) => ({ ok: false, grund: e.message }));
            noter("choisir-fahrer-autre-conducteur", choix.ok, choix.ok ? choix.texte : choix.grund);
          }
          // Fermer sans soumettre si on n'a pas de preuve de champ-safe (ne pas polluer l'etat si le champ n'existe pas / comportement incertain) —
          // mais si le champ Fahrer EXISTE et accepte le choix, on continue avec un depot minimal pour vérifier la persistance.
          if (fahrerCount > 0) {
            // tenter de localiser et remplir un champ "Bezeichnung"/"Notiz" minimal si présent, puis Speichern SEULEMENT si le formulaire semble complet
            const btnSpeichern = form.locator("button", { hasText: /Speichern|Hochladen|Abschicken/i }).first();
            const btnSpeichernCount = await btnSpeichern.count();
            noter("bouton-speichern-trouve", btnSpeichernCount > 0, `count=${btnSpeichernCount}`);
          }
          // Fermer le formulaire proprement (Abbrechen/Escape) pour cette passe de reconnaissance
          const btnAbbrechen = form.locator("button", { hasText: /Abbrechen|Schließen|×/i }).first();
          if (await btnAbbrechen.count()) await btnAbbrechen.click().catch(() => {});
          else await page.keyboard.press("Escape").catch(() => {});
        }
      }
    }

    // ---- Soll : verification rapide des trois ecarts (lecture seule, sans ecriture risquee) ----
    const ok2 = await allerVue(page, "fzzuord", 20000);
    noter("fzzuord-charge", ok2, ok2 ? "ok" : "non charge");
    if (ok2) {
      const carteVA = page.locator('[data-anker="fzzuord"]', { hasText: "SIM5-VA" }).first();
      const texteVA = await carteVA.innerText().catch(() => "");
      noter("ABW-FUHRPARK-03-VA-etat", true, texteVA.includes("NIEMAND") ? "toujours NIEMAND ZUGEORDNET (ecart ouvert)" : texteVA.slice(0, 200));
    }
  } finally {
    writeFileSync(pfadJournal, JSON.stringify({ journal }, null, 2));
    await fermerCompte(c);
    await browser.close();
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
