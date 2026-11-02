import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const c = await ouvrirCompte(browser, "p-rolle-material", { pfad: "/material" });
  try {
    await navigieren(c.page, "/material");
    await c.page.waitForTimeout(2000);
    await c.page.locator('[data-anker="mat-volet-woche"]').click();
    await c.page.waitForTimeout(1000);
    await c.page.locator(".wp .jw-knopf").first().click();
    await c.page.waitForTimeout(300);
    await c.page.locator('[role="listbox"] [role="option"]', { hasText: "KW 45" }).first().click();
    await c.page.waitForTimeout(1000);
    const data = await c.page.evaluate(() => {
      const out = {};
      document.querySelectorAll('[data-anker="mat.baustelle"]').forEach((bloc) => {
        const whole = bloc.textContent || "";
        const m = whole.match(/MUSTERSTADT [A-E][^·]*?(?= - )/i);
        const titre = m ? m[0].trim() : whole.slice(0, 40);
        if (!/MUSTERSTADT D|MUSTERSTADT E/i.test(whole)) return;
        const rows = [...bloc.querySelectorAll('[data-anker="mat.position"]')];
        out[titre] = rows.map((r) => {
          const tds = [...r.querySelectorAll("td")];
          return tds.map((td) => {
            const inp = td.querySelector("input");
            if (inp) return inp.value;
            const sel = td.querySelector("select");
            if (sel) return sel.value;
            return td.textContent.trim();
          });
        });
      });
      return out;
    });
    console.log(JSON.stringify(data, null, 1));
  } finally {
    await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
}
main().catch((e) => { console.error(e); process.exit(2); });
