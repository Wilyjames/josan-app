// ============================================================
//  T15 · CHAPITRE 4 · S018 — chaque p-sim5-m0X consulte « Meine
//  Unterweisungen & Schulungen » (lecture seule, ancre 🛡).
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const MA = [
  { id: "p-sim5-m01", nom: "Alice Muster" },
  { id: "p-sim5-m02", nom: "Benoit Muster" },
  { id: "p-sim5-m03", nom: "Cem Muster" },
  { id: "p-sim5-m04", nom: "Daria Muster" },
  { id: "p-sim5-m05", nom: "Elena Beispiel" },
];

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

async function uneSession(browser, ma) {
  const o = { ma: ma.id, nom: ma.nom };
  try {
    const c = await ouvrirCompte(browser, ma.id, { pfad: "/ma/profil" });
    await wiederholtPruefen(async () => {
      const n = await c.page.locator(".maapp, nav.tabbar").count().catch(() => 0);
      return { ok: n > 0 };
    }, { timeoutMs: 90000, taktMs: 1500 });
    o.build_servi = await lireBuild(c.page);
    o.nav = await navigieren(c.page, "/ma/profil");
    await wiederholtPruefen(async () => {
      const n = await c.page.locator('section.sec:has(span.sec-n:text("🛡"))').count().catch(() => 0);
      return { ok: n > 0 };
    }, { timeoutMs: 45000, taktMs: 1000 });
    const sec = c.page.locator('section.sec:has(span.sec-n:text("🛡"))').first();
    o.section_trouvee = await sec.count().then((n) => n > 0).catch(() => false);
    if (o.section_trouvee) {
      await wiederholtPruefen(async () => {
        const t = await sec.innerText().catch(() => "");
        return { ok: !/wird geladen/i.test(t) };
      }, { timeoutMs: 20000, taktMs: 800 });
      o.texte = (await sec.innerText().catch(() => "")).replace(/\s+/g, " ").trim();
      await sec.screenshot({ path: join(dossierPreuve("S018-" + ma.id), "unterweisungen.png") }).catch(() => {});
    }
    await fermerCompte(c);
  } catch (e) {
    o.erreur = e.message;
  }
  return o;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const resultat = { quand: new Date().toISOString(), S018: {} };
  try {
    for (const ma of MA) resultat.S018[ma.id] = await uneSession(browser, ma);
  } finally {
    await browser.close().catch(() => {});
  }
  const dirJ = dossierPreuve("S018-journal");
  writeFileSync(join(dirJ, `RESULTAT-${new Date().toISOString().replace(/[:.]/g, "-")}.json`), JSON.stringify(resultat, null, 2) + "\n");
  console.log(JSON.stringify(resultat, null, 2));
}
main();
