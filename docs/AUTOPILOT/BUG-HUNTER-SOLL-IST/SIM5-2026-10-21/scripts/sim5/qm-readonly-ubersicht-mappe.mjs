// SIM5-2026-10-21 · TRAIN QM · Lecture seule (QM-Übersicht + Audit-Mappe),
// pour le balayage ordonné par le coordinateur cloud, sans aucune écriture.
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { hausInDerSeite, navigieren } from "./aides.mjs";

(async () => {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  let c;
  try {
    c = await ouvrirCompte(browser, "p-rolle-qm", { pfad: "/qmcockpit" });
    let h = await c.page.evaluate(hausInDerSeite);
    let deadline = Date.now() + 60000;
    while (!h.haus && !h.formular && Date.now() < deadline) { await c.page.waitForTimeout(1000); h = await c.page.evaluate(hausInDerSeite); }
    await c.page.waitForTimeout(1200);
    console.log("build_servi:", await c.page.evaluate(() => Array.from(document.querySelectorAll('script[src]')).map((s) => s.getAttribute("src")).find((s) => /index-.*\.js/.test(s || "")) || null));
    console.log("qmcockpit:", (await c.page.locator("body").innerText()).replace(/\s+/g, " ").trim().slice(0, 600));
    await navigieren(c.page, "/auditmappe");
    await c.page.waitForTimeout(1500);
    console.log("auditmappe:", (await c.page.locator("body").innerText()).replace(/\s+/g, " ").trim().slice(0, 600));
  } finally {
    if (c) await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
})().catch((e) => { console.error("ERREUR:", e.message); process.exit(1); });
