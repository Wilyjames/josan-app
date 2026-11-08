// SIM5-2026-10-21 · TRAIN QM · Diagnostic en LECTURE SEULE (aucune
// suppression, aucune connexion forcee) : ouvrir le compte p-rolle-qm
// NORMALEMENT (meme etat enregistre que d'habitude, rien touche) et tracer
// CHAQUE requete reseau (methode, chemin, statut, age depuis navigation)
// pendant l'attente du demarrage, pour voir PRECISEMENT sur quoi le
// chargement reste bloque plutot que de simplement constater « encore
// charge » apres N secondes.
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { hausInDerSeite } from "./aides.mjs";

(async () => {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  let c;
  const requetes = [];
  try {
    c = await ouvrirCompte(browser, "p-rolle-qm", { pfad: "/postfach" });
    const t0 = Date.now();
    c.page.on("request", (req) => {
      requetes.push({ t: Date.now() - t0, methode: req.method(), url: req.url(), phase: "envoyee" });
    });
    c.page.on("requestfailed", (req) => {
      requetes.push({ t: Date.now() - t0, methode: req.method(), url: req.url(), phase: "echouee", motif: req.failure() && req.failure().errorText });
    });
    c.page.on("response", (res) => {
      requetes.push({ t: Date.now() - t0, methode: res.request().method(), url: res.url(), phase: "reponse", statut: res.status() });
    });
    let h = await c.page.evaluate(hausInDerSeite);
    let deadline = Date.now() + 75000;
    while (!h.haus && !h.formular && Date.now() < deadline) { await c.page.waitForTimeout(1000); h = await c.page.evaluate(hausInDerSeite); }
    const secondes = Math.round((Date.now() - t0) / 1000);
    console.log("haus/formular atteint =", !!(h.haus || h.formular), "en", secondes, "s");

    // Compacter : regrouper par URL (sans querystring longue), dernier état
    const parUrl = new Map();
    for (const r of requetes) {
      const u = r.url.replace(/^https?:\/\/[^/]+/, "").split("?")[0];
      const cur = parUrl.get(u) || { url: u, envoyees: 0, reponses: [], echecs: [] };
      if (r.phase === "envoyee") cur.envoyees++;
      if (r.phase === "reponse") cur.reponses.push({ t: r.t, statut: r.statut });
      if (r.phase === "echouee") cur.echecs.push({ t: r.t, motif: r.motif });
      parUrl.set(u, cur);
    }
    const resume = Array.from(parUrl.values()).sort((a, b) => b.envoyees - a.envoyees);
    console.log("REQUETES PAR URL (triees par nb d'envois) :");
    for (const r of resume) {
      console.log(`  ${r.url}  envoyees=${r.envoyees}  reponses=[${r.reponses.map((x) => x.statut + "@" + x.t + "ms").join(",")}]  echecs=[${r.echecs.map((x) => x.motif + "@" + x.t + "ms").join(",")}]`);
    }
    console.log("TOTAL requetes brutes capturees:", requetes.length);
    const txt = (await c.page.locator("body").innerText()).replace(/\s+/g, " ").trim().slice(0, 400);
    console.log("EXTRAIT:", txt);
  } finally {
    if (c) await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
})().catch((e) => { console.error("ERREUR:", e.message); process.exit(1); });
