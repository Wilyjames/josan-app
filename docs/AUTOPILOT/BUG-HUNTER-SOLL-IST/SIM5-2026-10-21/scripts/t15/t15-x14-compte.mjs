// ============================================================
//  T15 · X14-ACCOUNT — « Déconnexion/reconnexion M01→M02 : caches, pièces
//  et commandes restent au bon propriétaire. »
//  Mesure seule : on OUVRE chaque compte à son tour (un compte = une
//  session navigateur à la fois, le contexte précédent est FERMÉ avant),
//  on LIT ses onglets, et on cherche l'identité de l'AUTRE dans sa session.
//  Aucune écriture.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, STAGING } from "../sim5/comptes.mjs";
import { ankommen, navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const SORTIE = join(import.meta.dirname, "..", "..", "evidence", "t15-x14");
mkdirSync(SORTIE, { recursive: true });

const IDENTITES = { "p-sim5-m01": "Alice Muster", "p-sim5-m02": "Benoit Muster" };
const AUTRES = ["Alice Muster", "Benoit Muster", "Cem Muster", "Daria Muster", "Elena Beispiel"];
const ONGLETS = ["/ma/plan", "/ma/dokumente", "/ma/lohn", "/ma/material"];

const lire = (noms) => {
  const m = document.querySelector("main.main") || document.querySelector("main") || document.body;
  const t = (m.innerText || "");
  return {
    pfad: location.pathname,
    qui_est_nomme: Object.fromEntries(noms.map((n) => [n, t.includes(n)])),
    texte: t.replace(/\s+/g, " ").trim().slice(0, 1600),
    refus: Array.from(document.querySelectorAll(".jg-err,[role=alert]")).map((x) => (x.innerText || "").trim()).filter(Boolean).slice(0, 4),
  };
};

const releve = { staging: STAGING, horodatage: new Date().toISOString(), identites: IDENTITES, comptes: [] };
const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
try {
  for (const konto of Object.keys(IDENTITES)) {
    const bloc = { konto, proprietaire_attendu: IDENTITES[konto], ecrans: [] };
    let c = null;
    try {
      c = await ouvrirCompte(browser, konto);           // un seul contexte vivant à la fois
      const { page } = c;
      bloc.arrivee = await ankommen(page, STAGING, "/");
      bloc.build = await page.evaluate(() => (Array.from(document.querySelectorAll("script[src]")).map((x) => x.src).find((u) => /index-[\w-]+\.js/.test(u)) || "").match(/index-[\w-]+\.js/)?.[0] || null);
      bloc.accueil = await page.evaluate(lire, AUTRES);
      console.log(`\n=== ${konto} (attendu : ${IDENTITES[konto]}) — arrivée ${bloc.arrivee.ok ? "ok" : "REFUS : " + bloc.arrivee.grund}`);
      console.log(`    accueil ${bloc.accueil.pfad} — nommés : ${JSON.stringify(bloc.accueil.qui_est_nomme)}`);
      for (const p of ONGLETS) {
        const nav = await navigieren(page, p).catch((e) => ({ ok: false, grund: e.message.slice(0, 120) }));
        await page.waitForTimeout(1800);
        const e = await page.evaluate(lire, AUTRES);
        bloc.ecrans.push({ demande: p, nav, ...e });
        const etrangers = Object.entries(e.qui_est_nomme).filter(([n, v]) => v && n !== IDENTITES[konto]).map(([n]) => n);
        console.log(`    ${nav.ok ? "ok   " : "REFUS"} ${p} -> ${e.pfad} | propriétaire nommé: ${e.qui_est_nomme[IDENTITES[konto]]} | AUTRES nommés: ${etrangers.length ? etrangers.join(", ") : "aucun"}`);
      }
    } catch (e) { bloc.erreur = e.message.slice(0, 220); console.log(`    ÉCHEC ${konto} : ${bloc.erreur}`); }
    finally { if (c) await fermerCompte(c).catch(() => {}); }   // FERMÉ avant le compte suivant
    releve.comptes.push(bloc);
  }
} catch (e) { releve.erreur = e.message; console.error("ERREUR :", e.message); }
finally { await browser.close().catch(() => {}); }
const f = join(SORTIE, `x14-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
writeFileSync(f, JSON.stringify(releve, null, 1));
console.log("\nrelevé écrit :", f);
