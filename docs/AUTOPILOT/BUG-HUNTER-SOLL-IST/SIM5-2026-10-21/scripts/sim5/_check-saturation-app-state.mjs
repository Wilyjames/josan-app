// Lecture seule : diagnostic de la panne rencontree en cherchant la cloture
// d'octobre dans le Verlauf (double timeout sur [data-anker="verlauf"]).
// Isole la cause reelle en tracant chaque requete supabase/workers.dev du
// chargement initial de /antr sous p-rolle-chefin (compte deja connecte,
// etat sauvegarde). Aucune ecriture, aucun geste de test.
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  try {
    const c = await ouvrirCompte(browser, "p-rolle-chefin", { pfad: "/antr" });
    const requetes = [];
    c.page.on("request", (r) => { if (/supabase|workers\.dev/.test(r.url())) requetes.push({ url: r.url(), methode: r.method(), etat: "en cours" }); });
    c.page.on("requestfinished", async (r) => {
      const e = requetes.find((x) => x.url === r.url() && x.etat === "en cours");
      if (e) { const resp = await r.response().catch(() => null); e.etat = resp ? `fini ${resp.status()}` : "fini sans reponse"; }
    });
    c.page.on("requestfailed", (r) => {
      const e = requetes.find((x) => x.url === r.url() && x.etat === "en cours");
      if (e) e.etat = `ECHEC ${r.failure()?.errorText || "?"}`;
    });
    await c.page.waitForLoadState("networkidle", { timeout: 20000 }).catch((e) => console.log("networkidle timeout:", e.message));
    const enCours = requetes.filter((r) => r.etat === "en cours");
    const finis = requetes.filter((r) => r.etat !== "en cours");
    console.log(`requetes terminees : ${finis.length} ; requetes restees "en cours" (jamais finies, jamais en echec) : ${enCours.length}`);
    console.log("premieres restees en cours :", JSON.stringify(enCours.slice(0, 5).map((r) => r.url)));
    const bodyTxt = await c.page.locator("body").innerText().catch(() => null);
    console.log("ecran a la fin :", (bodyTxt || "").trim().split("\n").slice(0, 3).join(" / "));
    await fermerCompte(c);
  } finally { await browser.close().catch(() => {}); }
}
main().catch((e) => { console.error("ECHEC", e); process.exit(2); });
