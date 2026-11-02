// T15-B · CH21/S106 — « Kontrollbogen vorbereiten » est désactivé dans
// l'état initial et l'écran nomme le manque (« Ohne Tag wird keine Kontrolle
// vorbereitet »). On CHOISIT le jour — simple sélection dans un formulaire,
// rien n'est enregistré — et on regarde si le bouton s'active. On ne clique
// JAMAIS « Kontrollbogen vorbereiten » : cela produirait un document.
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, nouveauGeste } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";

const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
const out = { chapitre: 21, sujet: "S106 : le choix du jour active-t-il la preparation ?", quand: new Date().toISOString() };
const dir = dossierPreuve("CH21");
const etat = (page) => page.evaluate(() => {
  const b = Array.from(document.querySelectorAll("button,[role=button]")).find((e) => /Kontrollbogen vorbereiten/i.test(e.innerText || ""));
  const t = document.body.innerText || "";
  return { bouton_present: !!b, desactive: b ? (b.disabled === true || b.getAttribute("aria-disabled") === "true") : null,
    manko: (t.match(/Noch zu ergänzen[\s\S]{0,200}/) || [""])[0].replace(/\n{2,}/g, " | ").slice(0, 240) };
});
try {
  nouveauGeste("S106-jour");
  const c = await ouvrirCompte(browser, "p-rolle-einsatzleiter", { pfad: "/postfach" });
  try {
    await c.page.waitForTimeout(10000);
    await c.page.locator('[data-anker="bau-postfach.kontrolle"]').first().click({ timeout: 9000 }).catch(() => {});
    await c.page.waitForTimeout(6000);
    out.avant = await etat(c.page);
    // Choisir « Eine Schicht » puis le jour proposé.
    const umfang = c.page.locator('[data-anker="kontrolle.umfang-waehlen"]').first();
    if (await umfang.count().then((n) => n > 0).catch(() => false)) { await umfang.click({ timeout: 6000 }).catch(() => {}); await c.page.waitForTimeout(2500); }
    out.apres_umfang = await etat(c.page);
    const jour = c.page.locator('[data-anker="kontrolle.tag-waehlen"]').first();
    out.jour_present = await jour.count().then((n) => n > 0).catch(() => false);
    if (out.jour_present) { await jour.click({ timeout: 6000 }).catch((e) => { out.jour_clic_echec = String(e.message).slice(0, 110); }); await c.page.waitForTimeout(4000); }
    out.apres_jour = await etat(c.page);
    const t = await c.page.locator("body").innerText().catch(() => "");
    out.extrait = (t.slice(t.indexOf("Kontrolle"), t.indexOf("Kontrolle") + 900) || "").replace(/\n{2,}/g, "\n");
    await c.page.screenshot({ path: join(dir, "S106-apres-choix-du-jour.png"), fullPage: true }).catch(() => {});
  } finally { await fermerCompte(c).catch(() => {}); }
} catch (e) { out.echec = String((e && e.message) || e); console.log("ECHEC " + out.echec); }
finally { await browser.close().catch(() => {}); }
writeFileSync(join(dir, "chap21-s106-jour.json"), JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2).slice(0, 2200));
