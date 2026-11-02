// T15-B · CH22/S111 — « Neue Audit-Mappe » est désactivé chez le QM.
// Est-ce le rôle, ou personne ne peut-il en créer ? Contre-mesure sur
// master (Administrator) et Einsatzleitung. Lecture seule : on ne clique pas.
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, nouveauGeste } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";

const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
const out = { chapitre: 22, sujet: "qui peut creer une Audit-Mappe ?", quand: new Date().toISOString(), profils: {} };
try {
  for (const konto of ["p-rolle-master", "p-rolle-einsatzleiter"]) {
    nouveauGeste(`S111-${konto}`);
    const c = await ouvrirCompte(browser, konto, { pfad: "/auditmappe" });
    const rec = {};
    try {
      await c.page.waitForTimeout(9000);
      rec.url = c.page.url();
      const t = await c.page.locator("body").innerText().catch(() => "");
      rec.ecran_atteint = /Audit-Mappe/i.test(t);
      rec.refus = (t.match(/🔒[^\n]{0,160}/g) || []).slice(0, 3);
      rec.bouton = await c.page.evaluate(() => {
        const b = Array.from(document.querySelectorAll("button,[role=button]")).find((e) => /Neue Audit-Mappe/i.test(e.innerText || ""));
        return b ? { t: b.innerText.trim(), off: b.disabled === true || b.getAttribute("aria-disabled") === "true", titre: b.getAttribute("title") } : null;
      }).catch(() => null);
      rec.leer = /Noch keine Audit-Mappe angelegt/i.test(t);
      await c.page.screenshot({ path: join(dossierPreuve("CH22-QM"), `S111-auditmappe-${konto}.png`), fullPage: true }).catch(() => {});
      out.profils[konto] = rec;
      console.log(`${konto}: url=${rec.url} ecran=${rec.ecran_atteint} bouton=${JSON.stringify(rec.bouton)} refus=${JSON.stringify(rec.refus)}`);
    } finally { await fermerCompte(c).catch(() => {}); }
  }
} catch (e) { out.echec = String((e && e.message) || e); console.log("ECHEC " + out.echec); }
finally { await browser.close().catch(() => {}); }
writeFileSync(join(dossierPreuve("CH22-QM"), "chap22-s111-droits.json"), JSON.stringify(out, null, 2));
console.log("journal écrit");
