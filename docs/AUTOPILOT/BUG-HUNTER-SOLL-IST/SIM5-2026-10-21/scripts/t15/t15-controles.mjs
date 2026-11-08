// T15 · Relever les COMMANDES réelles d'un écran (boutons, ancres, widgets
// de période), pour pouvoir choisir une période sans rien deviner.
// Mesure seule : ne clique rien, ne modifie rien.
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, STAGING } from "../sim5/comptes.mjs";
import { ankommen, navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const arg = (n, d = null) => { const i = process.argv.indexOf(`--${n}`); return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : d; };
const KONTO = arg("konto", "p-rolle-master");
const PFADE = (arg("pfad", "/rentab") || "").split(",").map((s) => s.trim()).filter(Boolean);
const SORTIE = join(import.meta.dirname, "..", "..", "evidence", "t15-controles");
mkdirSync(SORTIE, { recursive: true });

const dump = () => {
  const m = document.querySelector("main.main") || document.querySelector("main");
  return {
    pfad: location.pathname,
    boutons: Array.from(m.querySelectorAll("button")).map((b) => ({ texte: (b.innerText || "").trim().slice(0, 45), anker: b.getAttribute("data-anker"), aria: b.getAttribute("aria-label"), presse: b.getAttribute("aria-pressed") })).filter((x) => x.texte || x.anker).slice(0, 80),
    ancres: Array.from(new Set(Array.from(m.querySelectorAll("[data-anker]")).map((x) => x.getAttribute("data-anker")))).slice(0, 80),
    selects: Array.from(m.querySelectorAll("select")).length,
    entete: (m.innerText || "").replace(/\s+/g, " ").slice(0, 1200),
  };
};

const releve = { konto: KONTO, staging: STAGING, horodatage: new Date().toISOString(), ecrans: [] };
const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
let c = null;
try {
  c = await ouvrirCompte(browser, KONTO);
  const { page } = c;
  releve.arrivee = await ankommen(page, STAGING, "/");
  releve.build = await page.evaluate(() => (Array.from(document.querySelectorAll("script[src]")).map((x) => x.src).find((u) => /index-[\w-]+\.js/.test(u)) || "").match(/index-[\w-]+\.js/)?.[0] || null);
  for (const pfad of PFADE) {
    const nav = await navigieren(page, pfad).catch((e) => ({ ok: false, grund: e.message }));
    await page.waitForTimeout(3200);
    const d = await page.evaluate(dump);
    releve.ecrans.push({ demande: pfad, nav, ...d });
    console.log(`\n==== ${pfad} -> ${d.pfad} (${d.selects} select) ====`);
    console.log("ENTÊTE:", d.entete.slice(0, 500));
    console.log("ANCRES:", d.ancres.join(", ").slice(0, 900));
    console.log("BOUTONS:", d.boutons.map((b) => b.texte || `[${b.anker}]`).join(" | ").slice(0, 1200));
  }
} catch (e) { releve.erreur = e.message; console.error("ERREUR :", e.message); }
finally { if (c) await fermerCompte(c).catch(() => {}); await browser.close().catch(() => {}); }
const f = join(SORTIE, `controles-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
writeFileSync(f, JSON.stringify(releve, null, 1));
console.log("\nrelevé écrit :", f);
