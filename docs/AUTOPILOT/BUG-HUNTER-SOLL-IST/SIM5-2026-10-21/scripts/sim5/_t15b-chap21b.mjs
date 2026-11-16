// T15-B · CH21 — le QM ne peut PAS préparer le Kontrollbogen (« fehlt die
// Berechtigung für Dateien und Postfach »). Un autre profil habilité le
// peut-il ? Sans cette contre-mesure, on ne saurait pas distinguer un rôle
// correctement borné d'un parcours que PERSONNE ne peut jouer.
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, nouveauGeste } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";

const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
const out = { chapitre: 21, sujet: "qui peut preparer le Kontrollbogen ?", quand: new Date().toISOString(), profils: {} };
const dir = dossierPreuve("CH21");
try {
  for (const konto of ["p-rolle-einsatzleiter", "p-rolle-verwaltung", "p-rolle-master"]) {
    nouveauGeste(`S106-${konto}`);
    const c = await ouvrirCompte(browser, konto, { pfad: "/postfach" });
    const rec = {};
    try {
      await c.page.waitForTimeout(10000);
      const loc = c.page.locator('[data-anker="bau-postfach.kontrolle"]').first();
      rec.porte = await loc.count().then((n) => n > 0).catch(() => false);
      if (rec.porte) {
        await loc.click({ timeout: 9000 }).catch(() => {});
        await c.page.waitForTimeout(7000);
        const t = await c.page.locator("body").innerText().then((x) => x.replace(/\n{2,}/g, "\n")).catch(() => "");
        rec.manque_berechtigung = /fehlt die Berechtigung/i.test(t);
        rec.refus_lus = (t.match(/🔒[^\n]{0,160}/g) || []).slice(0, 4);
        rec.freigabe_bouton = await c.page.evaluate(() => Array.from(document.querySelectorAll("button,[role=button]"))
          .map((e) => ({ t: (e.innerText || "").trim().slice(0, 60), off: e.disabled === true }))
          .filter((b) => /freigeb|vorbereit|kontrollbogen/i.test(b.t))).catch(() => []);
        rec.ancres = await c.page.evaluate(() => [...new Set(Array.from(document.querySelectorAll("[data-anker]"))
          .map((e) => e.getAttribute("data-anker")).filter((a) => a && /kontrolle\./i.test(a)))]).catch(() => []);
        const i = t.indexOf("Kontrolle");
        rec.extrait = t.slice(i > 0 ? i : 0, (i > 0 ? i : 0) + 900);
        await c.page.screenshot({ path: join(dir, `S106-kontrolle-${konto}.png`), fullPage: true }).catch(() => {});
      }
      out.profils[konto] = rec;
      console.log(`=== ${konto} porte=${rec.porte} manque_berechtigung=${rec.manque_berechtigung}`);
      console.log(` refus: ${JSON.stringify(rec.refus_lus)}`);
      console.log(` boutons: ${JSON.stringify(rec.freigabe_bouton)}`);
      console.log(` ancres: ${JSON.stringify(rec.ancres)}`);
    } finally { await fermerCompte(c).catch(() => {}); }
  }
} catch (e) { out.echec = String((e && e.message) || e); console.log("ECHEC " + out.echec); }
finally { await browser.close().catch(() => {}); }
writeFileSync(join(dir, "chap21-kontrollbogen-droits.json"), JSON.stringify(out, null, 2));
console.log("journal écrit");
