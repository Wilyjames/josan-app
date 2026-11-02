// ============================================================
//  SIM5-2026-10-21 · CHAPITRE 1 · S002 — version patiente (la machine est
//  chargee par plusieurs sessions concurrentes : jusqu'a 45 s avant de
//  conclure, comme le demande CONSIGNES-SIM5.md §4-5).
// ============================================================
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser, schirmAdresse, navigieren, toastsHolen, wiederholtPruefen } from "./aides.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";
import { TOAST_QUELLE } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { writeFileSync } from "node:fs";
import { join } from "node:path";

const EMPLOYES = [
  { id: "M01", name: "Alice Muster", email: "p-sim5-m01@josan-test.invalid" },
  { id: "M02", name: "Benoit Muster", email: "p-sim5-m02@josan-test.invalid" },
  { id: "M03", name: "Cem Muster", email: "p-sim5-m03@josan-test.invalid" },
  { id: "M04", name: "Daria Muster", email: "p-sim5-m04@josan-test.invalid" },
  { id: "M05", name: "Elena Beispiel", email: "p-sim5-m05@josan-test.invalid" },
];

async function attendreTable(page, { timeoutMs = 90000 } = {}) {
  return wiederholtPruefen(async () => {
    const n = await page.evaluate(() => document.querySelectorAll("tr[data-ma]").length);
    return { ok: n > 0, n };
  }, { timeoutMs, taktMs: 1500 });
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const resultats = [];
  const ecritures = [];
  try {
    const hotes = supabaseHosts();
    const c = await ouvrirCompte(browser, "p-rolle-verwaltung");
    journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
    await c.page.evaluate(TOAST_QUELLE);
    const { pfad } = schirmAdresse("stamm", new Date().toISOString().slice(0, 10), { profil: "disposition" });
    const nav = await navigieren(c.page, pfad);
    console.log("navigation:", JSON.stringify(nav));
    const attente = await attendreTable(c.page);
    console.log("table chargee:", JSON.stringify(attente));
    if (!attente.ok) {
      writeFileSync(join(dossierPreuve("S002-journal"), "BLOCAGE-chargement.json"),
        JSON.stringify({ quand: new Date().toISOString(), grund: "la table Stammdaten ne s'est pas posee en 45 s" }, null, 2));
      throw new Error("la table Stammdaten ne s'est pas posee en 45 s — BLOCKED_ENV");
    }
    await toastsHolen(c.page);

    for (const emp of EMPLOYES) {
      const r = { id: emp.id, nom: emp.name };
      let ligne = c.page.locator(`tr[data-ma="${emp.name}"]`).last();
      let existe = await ligne.count();
      if (!existe) {
        await c.page.locator("button.btn-addp").first().click();
        const attenteLigne = await wiederholtPruefen(async () => {
          const n = await c.page.locator('tr[data-ma="Neuer Mitarbeiter"]').count();
          return { ok: n > 0, n };
        }, { timeoutMs: 15000, taktMs: 500 });
        if (!attenteLigne.ok) { r.erreur = "la ligne « Neuer Mitarbeiter » ne s'est pas posee apres le clic"; resultats.push(r); continue; }
        const nouvelleLigne = c.page.locator('tr[data-ma="Neuer Mitarbeiter"]').last();
        const champNom = nouvelleLigne.locator("td").nth(0).locator("input");
        await champNom.fill(emp.name);
        await champNom.press("Enter");
        const attenteNom = await wiederholtPruefen(async () => {
          const n = await c.page.locator(`tr[data-ma="${emp.name}"]`).count();
          return { ok: n > 0, n };
        }, { timeoutMs: 10000, taktMs: 400 });
        r.fiche_creee = attenteNom.ok;
        ligne = c.page.locator(`tr[data-ma="${emp.name}"]`).last();
      } else {
        r.fiche_deja_existante = true;
      }
      // Email : pose si absent ou different.
      const champEmail = ligne.locator('td[data-lbl="E-Mail"] input');
      const emailActuel = await champEmail.inputValue().catch(() => "");
      if (emailActuel !== emp.email) {
        await champEmail.fill(emp.email);
        await champEmail.press("Enter");
        await wiederholtPruefen(async () => {
          const v = await champEmail.inputValue().catch(() => "");
          return { ok: v === emp.email };
        }, { timeoutMs: 8000, taktMs: 400 });
      }
      r.email_final = await champEmail.inputValue().catch(() => "");

      const dir = dossierPreuve(`S002-${emp.id}`);
      await ligne.screenshot({ path: join(dir, "fiche-prete.png") }).catch(() => {});

      // Konto / invitation.
      const kontoTexte = () => ligne.locator("td").nth(7).innerText().then((t) => t.replace(/\s+/g, " ").trim()).catch(() => "");
      r.konto_avant = await kontoTexte();
      const bouton = ligne.locator("td").nth(7).locator("button", { hasText: "Einladen" });
      if (await bouton.count()) {
        await bouton.first().click();
        const attenteInvite = await wiederholtPruefen(async () => {
          const t = await kontoTexte();
          return { ok: t !== "Einladen" && t !== "", texte: t };
        }, { timeoutMs: 20000, taktMs: 1000 });
        r.invitation_tentee = true;
        r.konto_apres = attenteInvite.texte || (await kontoTexte());
        r.toasts = await toastsHolen(c.page);
        await ligne.screenshot({ path: join(dir, "fiche-apres-invitation.png") }).catch(() => {});
      } else {
        r.invitation_tentee = false;
        r.konto_apres = r.konto_avant;
      }
      resultats.push(r);
      console.log(`${emp.id} ${emp.name} :`, JSON.stringify(r));
    }

    await fermerCompte(c);
  } catch (e) {
    console.error("ECHEC:", e.message);
    resultats.push({ erreur_generale: e.message });
  } finally {
    await browser.close().catch(() => {});
  }
  const dirJ = dossierPreuve("S002-journal");
  writeFileSync(join(dirJ, `PATIENT-${new Date().toISOString().replace(/[:.]/g, "-")}.json`), JSON.stringify({ resultats, ecritures }, null, 2) + "\n");
  console.log("=== RESULTATS FINAUX ===");
  console.log(JSON.stringify(resultats, null, 2));
}
main();
