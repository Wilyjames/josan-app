// SIM5-2026-10-21 · TRAIN QM · Diagnostic : le blocage persistant de ce
// compte (p-rolle-qm, 7 essais consécutifs bloqués sur « Wird geladen »,
// même après le fix staging 18h) pourrait tenir à l'état LOCAL de ce
// compte, pas au staging lui-même — `ausstand:schreiben` (localStorage)
// porte deux entrées laissées en attente depuis 13h40 (state:notifv2,
// state:eventlog), bien avant l'incident CPU. Hypothèse : leur reprise au
// démarrage retombe dans la même chaîne bloquante que le reste de la
// campagne (sSeriell/réseau, O2 pas encore déployé). Essai contrôlé :
// ouvrir le MÊME compte (mêmes cookies/jeton), mais retirer CETTE clé
// locale avant la première exécution de script, et voir si le bootstrap
// aboutit alors normalement.
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { hausInDerSeite } from "./aides.mjs";

(async () => {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  let c;
  try {
    // ouvrirCompte navigue déjà une fois (pfad par défaut) ; on veut purger
    // AVANT cette navigation, donc on ouvre sur about:blank-like minimal
    // puis on repasse par la même mécanique de contexte en insérant un
    // addInitScript avant de rouvrir la page réelle.
    c = await ouvrirCompte(browser, "p-rolle-qm", { pfad: "/postfach" });
    // Le contexte est déjà sur /postfach (bloqué). On coupe, on retire la
    // clé dans CE contexte (elle est partagée par storageState au prochain
    // fermerCompte), puis on referme sans naviguer davantage.
    const avant = await c.page.evaluate(() => {
      try { return { present: localStorage.getItem("ausstand:schreiben") != null }; } catch (e) { return { erreur: e.message }; }
    }).catch((e) => ({ erreur: e.message }));
    console.log("ausstand present avant purge:", JSON.stringify(avant));
    await c.page.evaluate(() => { try { localStorage.removeItem("ausstand:schreiben"); } catch (e) {} }).catch(() => {});
    const apresPurgeImmediat = await c.page.evaluate(() => {
      try { return { present: localStorage.getItem("ausstand:schreiben") != null }; } catch (e) { return { erreur: e.message }; }
    }).catch((e) => ({ erreur: e.message }));
    console.log("ausstand present juste apres purge (meme page) :", JSON.stringify(apresPurgeImmediat));

    // Rechargement COMPLET pour revoir le bootstrap sans cette clé.
    await c.page.reload({ waitUntil: "load" }).catch(() => {});
    let h = await c.page.evaluate(hausInDerSeite);
    const t0 = Date.now();
    let deadline = Date.now() + 90000;
    while (!h.haus && !h.formular && Date.now() < deadline) { await c.page.waitForTimeout(1000); h = await c.page.evaluate(hausInDerSeite); }
    const secondes = Math.round((Date.now() - t0) / 1000);
    console.log("apres purge + reload : haus/formular atteint =", !!(h.haus || h.formular), "en", secondes, "s");
    const txt = (await c.page.locator("body").innerText()).replace(/\s+/g, " ").trim().slice(0, 400);
    console.log("EXTRAIT:", txt);
    const apresReload = await c.page.evaluate(() => {
      try { return { present: localStorage.getItem("ausstand:schreiben") != null }; } catch (e) { return { erreur: e.message }; }
    }).catch((e) => ({ erreur: e.message }));
    console.log("ausstand present apres reload :", JSON.stringify(apresReload));
  } finally {
    if (c) await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
})().catch((e) => { console.error("ERREUR:", e.message); process.exit(1); });
