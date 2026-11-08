// SIM5-2026-10-21 · TRAIN QM · Clause 309 du Wortlaut (ordre du coordinateur
// cloud) : « le Qualitätsmanager LIT le Lohn sans pouvoir l'écrire — lecture
// prouvée, écriture refusée avec motif. » Lecture seule : aucun clic, aucune
// écriture tentée — on lit ce que l'écran montre (ou ne montre pas) à qm.
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { hausInDerSeite, navigieren } from "./aides.mjs";

const sondeEcriture = (page) => page.evaluate(() => {
  const T = (e) => (e ? (e.textContent || "").replace(/\s+/g, " ").trim() : "");
  const boutons = Array.from(document.querySelectorAll("button")).filter((b) => {
    const t = (T(b) + " " + (b.getAttribute("data-anker") || "") + " " + (b.getAttribute("data-testid") || "")).toLowerCase();
    return /freigeb|export|abzug|abzüge|zurücknehmen/.test(t);
  });
  return boutons.map((b) => ({
    anker: b.getAttribute("data-anker") || null, testid: b.getAttribute("data-testid") || null,
    texte: T(b), disabled: !!b.disabled, title: b.getAttribute("title") || "",
  }));
});

(async () => {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  let c;
  const out = {};
  try {
    c = await ouvrirCompte(browser, "p-rolle-qm", { pfad: "/lohn" });
    let h = await c.page.evaluate(hausInDerSeite);
    let deadline = Date.now() + 90000;
    while (!h.haus && !h.formular && Date.now() < deadline) { await c.page.waitForTimeout(1000); h = await c.page.evaluate(hausInDerSeite); }
    out.charge_lohn = h.haus || h.formular || false;
    await c.page.waitForTimeout(1500);
    out.lohn_extrait = (await c.page.locator("body").innerText()).replace(/\s+/g, " ").trim().slice(0, 500);
    out.lohn_boutons_ecriture = await sondeEcriture(c.page);

    const nav = await navigieren(c.page, "/lohnauto");
    out.nav_lohnauto = nav;
    deadline = Date.now() + 60000;
    h = await c.page.evaluate(hausInDerSeite);
    while (!h.haus && !h.formular && Date.now() < deadline) { await c.page.waitForTimeout(1000); h = await c.page.evaluate(hausInDerSeite); }
    await c.page.waitForTimeout(1500);
    out.lohnauto_extrait = (await c.page.locator("body").innerText()).replace(/\s+/g, " ").trim().slice(0, 500);
    out.lohnauto_boutons_ecriture = await sondeEcriture(c.page);

    const nav2 = await navigieren(c.page, "/loehne");
    out.nav_loehne = nav2;
    deadline = Date.now() + 60000;
    h = await c.page.evaluate(hausInDerSeite);
    while (!h.haus && !h.formular && Date.now() < deadline) { await c.page.waitForTimeout(1000); h = await c.page.evaluate(hausInDerSeite); }
    await c.page.waitForTimeout(1500);
    out.loehne_extrait = (await c.page.locator("body").innerText()).replace(/\s+/g, " ").trim().slice(0, 500);
    out.loehne_boutons_ecriture = await sondeEcriture(c.page);

    console.log(JSON.stringify(out, null, 2));
  } finally {
    if (c) await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
})().catch((e) => { console.error("ERREUR:", e.message); process.exit(1); });
