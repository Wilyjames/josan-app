// ============================================================
//  T15 · RECONNAISSANCE — ce que le staging PORTE réellement.
//  Mesure seule : aucun clic d'écriture, aucune création d'objet.
//  Lit le menu réel (l'app nomme ses propres écrans), puis relève
//  l'état des écrans qui portent les nombres des 56 oracles.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, STAGING } from "../sim5/comptes.mjs";
import { ankommen, navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const SORTIE = join(import.meta.dirname, "..", "..", "evidence", "t15-recon");
mkdirSync(SORTIE, { recursive: true });

const KONTO = process.argv.includes("--konto")
  ? process.argv[process.argv.indexOf("--konto") + 1] : "p-rolle-master";

// Les écrans à relever, nommés par leur adresse littérale.
const ECRANS = (process.argv.includes("--ecrans")
  ? process.argv[process.argv.indexOf("--ecrans") + 1].split(",")
  : ["/lohnauto", "/monat", "/statistik", "/rentabilitaet", "/material", "/kraftstoff", "/fahrgemeinschaft", "/unterkunft"]);

const releve = { konto: KONTO, staging: STAGING, horodatage: new Date().toISOString(), menu: null, build: null, ecrans: [] };

const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
let c = null;
try {
  c = await ouvrirCompte(browser, KONTO);
  const { page } = c;
  const arr = await ankommen(page, STAGING, "/");
  releve.arrivee = arr;
  if (!arr.ok) { console.error("ARRIVÉE REFUSÉE :", arr.grund); }

  // Le build réellement servi (jamais deviné).
  releve.build = await page.evaluate(() => {
    const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.src);
    const e = s.find((u) => /index-[A-Za-z0-9_-]+\.js/.test(u));
    return e ? (e.match(/index-[A-Za-z0-9_-]+\.js/) || [null])[0] : null;
  });

  // Le MENU RÉEL : l'app nomme ses écrans elle-même.
  releve.menu = await page.evaluate(() => {
    const liens = Array.from(document.querySelectorAll("nav.side-nav a, nav.side-nav button, nav.tabbar a, nav.tabbar button"));
    return liens.map((a) => ({
      texte: (a.innerText || "").trim().slice(0, 60),
      href: a.getAttribute("href") || null,
    })).filter((x) => x.texte || x.href);
  });

  for (const pfad of ECRANS) {
    const n = await navigieren(page, pfad).catch((e) => ({ ok: false, grund: e.message }));
    const etat = await page.evaluate(() => ({
      pfad: location.pathname,
      titre: (document.querySelector("h1, h2")?.innerText || "").trim().slice(0, 120),
      // le texte visible, tronqué : de quoi lire un nombre ou un « vide »
      texte: (document.body.innerText || "").replace(/\s+/g, " ").trim().slice(0, 1800),
      lignes: document.querySelectorAll("table tbody tr").length,
      refus: (document.querySelector(".jg-err, [role=alert]")?.innerText || "").trim().slice(0, 200) || null,
    }));
    releve.ecrans.push({ demande: pfad, navigation: n, etat });
    console.log(`${n.ok ? "ok   " : "REFUS"} ${pfad} -> ${etat.pfad} | ${etat.lignes} ligne(s) | ${etat.titre.slice(0, 50)}`);
  }
} catch (e) {
  releve.erreur = e.message;
  console.error("ERREUR :", e.message);
} finally {
  if (c) await fermerCompte(c).catch(() => {});
  await browser.close().catch(() => {});
}
const f = join(SORTIE, `recon-${KONTO}-${Date.now()}.json`);
writeFileSync(f, JSON.stringify(releve, null, 1));
console.log("relevé écrit :", f);
