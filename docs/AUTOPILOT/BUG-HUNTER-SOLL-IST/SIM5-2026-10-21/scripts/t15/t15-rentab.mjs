// T15 · /rentab + /finanzen : relever les sélecteurs de période réels, puis
// choisir le mois financier 2026-11 et lire les lignes « Musterstadt ».
// Mesure seule : les <select> de période ne changent aucune donnée.
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, STAGING } from "../sim5/comptes.mjs";
import { ankommen, navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const SORTIE = join(import.meta.dirname, "..", "..", "evidence", "t15-rentab");
mkdirSync(SORTIE, { recursive: true });
const KONTO = "p-rolle-master";

const lire = () => {
  const m = document.querySelector("main.main") || document.querySelector("main");
  const txt = (m?.innerText || "");
  return {
    pfad: location.pathname,
    selects: Array.from(document.querySelectorAll("main select")).map((s, i) => ({
      i, valeur: s.value,
      options: Array.from(s.options).map((o) => ({ v: o.value, t: (o.textContent || "").trim() })).slice(0, 30),
    })),
    musterstadt: (txt.match(/Musterstadt [ABC][^\n]{0,80}/g) || []).slice(0, 10),
    texte: txt.replace(/\s+/g, " ").trim().slice(0, 2500),
    tableaux: Array.from(document.querySelectorAll("main table")).map((t) => ({
      entetes: Array.from(t.querySelectorAll("thead th")).map((x) => (x.innerText || "").trim()),
      total_lignes: t.querySelectorAll("tbody tr").length,
      lignes: Array.from(t.querySelectorAll("tbody tr")).map((tr) => Array.from(tr.querySelectorAll("td,th")).map((td) => (td.innerText || "").trim()))
        .filter((l) => l.join(" ").includes("Musterstadt") || /Summe|Gesamt|Total/i.test(l.join(" "))).slice(0, 20),
    })),
  };
};

const releve = { konto: KONTO, staging: STAGING, horodatage: new Date().toISOString(), etapes: [] };
const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
let c = null;
try {
  c = await ouvrirCompte(browser, KONTO);
  const { page } = c;
  releve.arrivee = await ankommen(page, STAGING, "/");
  releve.build = await page.evaluate(() => (Array.from(document.querySelectorAll("script[src]")).map((x) => x.src).find((u) => /index-[\w-]+\.js/.test(u)) || "").match(/index-[\w-]+\.js/)?.[0] || null);
  console.log("build :", releve.build);

  for (const pfad of ["/rentab", "/finanzen"]) {
    await navigieren(page, pfad); await page.waitForTimeout(3000);
    let e = await page.evaluate(lire);
    releve.etapes.push({ pfad, passage: "ouverture", ...e });
    console.log(`\n=== ${pfad} (ouverture) : ${e.selects.length} select(s), Musterstadt x${e.musterstadt.length}`);
    for (const s of e.selects) console.log(`   select[${s.i}] = « ${s.valeur} » ; options: ${s.options.map((o) => o.v).slice(0, 14).join(" | ")}`);

    // Choisir une option de période qui nomme 2026-11, si elle existe.
    for (const s of e.selects) {
      const cible = s.options.find((o) => /2026-11|November 2026|2026\.11/.test(o.v + " " + o.t));
      if (!cible) continue;
      await page.locator("main select").nth(s.i).selectOption(cible.v).catch(() => {});
      await page.waitForTimeout(3000);
      const e2 = await page.evaluate(lire);
      releve.etapes.push({ pfad, passage: `select[${s.i}]=${cible.v}`, ...e2 });
      console.log(`   -> select[${s.i}] mis à « ${cible.v} » (${cible.t}) : Musterstadt x${e2.musterstadt.length}`);
      for (const mm of e2.musterstadt) console.log(`      ${mm}`);
      for (const t of e2.tableaux) for (const l of t.lignes) console.log(`      LIGNE ${JSON.stringify(l)}`);
      break;
    }
  }
} catch (e) { releve.erreur = e.message; console.error("ERREUR :", e.message); }
finally { if (c) await fermerCompte(c).catch(() => {}); await browser.close().catch(() => {}); }
const f = join(SORTIE, `rentab-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
writeFileSync(f, JSON.stringify(releve, null, 1));
console.log("\nrelevé écrit :", f);
